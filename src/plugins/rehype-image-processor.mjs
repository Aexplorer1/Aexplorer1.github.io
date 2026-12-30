import { visit } from 'unist-util-visit'

// A copied editor inserted an empty, transparent 1 × 1 drag handle after
// otherwise valid images. Never remove arbitrary data URLs or authored art.
function isDragHandle(node) {
  return node.tagName === 'img'
    && !node.properties.alt
    && node.properties.title === '点击并拖拽以移动'
    && node.properties.src === 'data:image/gif;base64,R0lGODlhAQABAPABAP///wAAACH5BAEKAAAALAAAAAABAAEAAAICRAEAOw=='
}

function createFigure(imgNode, isInGallery = false) {
  const altText = imgNode.properties?.alt
  const shouldSkipCaption = !altText || altText.startsWith('_')
  if (shouldSkipCaption && !isInGallery) {
    return imgNode
  }

  const children = [imgNode]

  if (!shouldSkipCaption) {
    children.push({
      type: 'element',
      tagName: 'figcaption',
      properties: {},
      children: [
        { type: 'text', value: altText },
      ],
    })
  }

  return {
    type: 'element',
    tagName: 'figure',
    properties: isInGallery
      ? {
          className: ['gallery-item'],
        }
      : {},
    children,
  }
}

export function rehypeImageProcessor() {
  return (tree) => {
    visit(tree, 'element', (node, index, parent) => {
      if (node.tagName === 'img' && /^https?:\/\//i.test(node.properties.src)) {
        node.properties.loading ??= 'lazy'
        node.properties.decoding ??= 'async'
      }

      // Skip non-paragraph elements, empty paragraphs, and orphaned nodes
      if (node.tagName !== 'p' || !node.children || node.children.length === 0 || !parent) {
        return
      }

      if (node.children.some(isDragHandle)) {
        node.children = node.children.filter(child => !isDragHandle(child))
        if (node.children.every(child => child.type === 'text' && !child.value.replaceAll('\u200B', '').trim())) {
          parent.children.splice(index, 1)
          return index
        }
      }

      // Collect images from paragraph
      const imgNodes = []
      for (const child of node.children) {
        if (child.tagName === 'img') {
          imgNodes.push(child)
        }
        else if (child.type !== 'text' || child.value.trim() !== '') {
          return // Skip paragraphs with non-image content
        }
      }

      if (imgNodes.length === 0) {
        return
      }

      const isInGallery = parent?.properties?.className?.includes('gallery-container')

      // Gallery container: convert images to figures
      if (isInGallery) {
        const figures = imgNodes.map(imgNode => createFigure(imgNode, true))
        parent.children.splice(index, 1, ...figures)
        return
      }

      // Single image: convert to figure in non-gallery containers
      if (imgNodes.length === 1) {
        const figure = createFigure(imgNodes[0], false)
        if (figure !== imgNodes[0]) {
          // Only replace if conversion happened
          node.tagName = 'figure'
          node.properties = figure.properties
          node.children = figure.children
        }
        return
      }

      // Multiple images: unwrap in non-gallery containers
      parent.children.splice(index, 1, ...imgNodes)
    })
  }
}
