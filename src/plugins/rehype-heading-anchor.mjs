import { SKIP, visit } from 'unist-util-visit'

// KaTeX includes MathML, an annotation holding the source and a visual tree.
// Walking all three as ordinary text repeats an equation in a heading label.
function textWithoutAnnotation(node) {
  if (node.tagName === 'annotation')
    return ''
  if (node.type === 'text')
    return node.value
  return (node.children ?? []).map(textWithoutAnnotation).join('')
}

function headingParts(node) {
  if (node.type === 'text') {
    return [
      node.value.replaceAll('\u00A0', ' '),
    ]
  }
  if (node.properties?.className?.includes('katex')) {
    const math = node.children.find(child => child.properties?.className?.includes('katex-mathml'))
    if (math) {
      let tex = ''
      visit(math, 'element', (child) => {
        if (child.tagName === 'annotation' && child.properties?.encoding === 'application/x-tex')
          tex = child.children[0]?.value ?? ''
      })
      return [
        {
          tex,
          label: textWithoutAnnotation(math),
        },
      ]
    }
  }
  return (node.children ?? []).flatMap(headingParts)
}

export function rehypeHeadingAnchor() {
  return (tree, file) => {
    const mathHeadings = []
    visit(tree, 'element', (node) => {
      if (['h1', 'h2', 'h3', 'h4'].includes(node.tagName) && node.properties?.id) {
        const parts = headingParts(node)
        const headingText = parts.map(part => typeof part === 'string'
          ? part
          : part.label).join('')
        // Keep the original IDs and suffixes, including duplicate headings.
        if (parts.some(part => typeof part !== 'string'))
          mathHeadings.push({ slug: node.properties.id, parts })

        // Create anchor link
        node.children.push({
          type: 'element',
          tagName: 'a',
          properties: {
            href: `#${node.properties.id}`,
            className: ['heading-anchor-link'],
            ariaLabel: headingText
              ? `Link to ${headingText}`
              : undefined,
          },
          children: [
            {
              type: 'element',
              tagName: 'svg',
              properties: {
                'viewBox': '0 0 24 24',
                'aria-hidden': 'true',
                'fill': 'currentColor',
              },
              children: [
                {
                  type: 'element',
                  tagName: 'path',
                  properties: {
                    d: 'M2.6 21.4c2 2 5.9 2.9 8.9 0l3.5-3.5-1-1-3.5 3.5c-1.4 1.4-4.2 1.9-6.4-.3s-1.8-5-.3-6.4l3.5-3.5-1-1-3.5 3.5c-3 3-2 6.9 0 8.9ZM21.4 2.6c2 2 2.9 5.9 0 8.9L17.9 15l-1-1 3.5-3.5c1.4-1.4 1.9-4.2-.3-6.4s-5-1.8-6.4-.3l-3.5 3.5-1-1 3.5-3.5c3-3 6.9-2 8.9 0Z',
                  },
                },
                {
                  type: 'element',
                  tagName: 'path',
                  properties: {
                    d: 'm8.01 14.97 6.93-6.93 1.061 1.06-6.93 6.93z',
                  },
                },
              ],
            },
          ],
        })

        return [SKIP]
      }
    })
    if (mathHeadings.length)
      file.data.astro.frontmatter.mathHeadings = mathHeadings
  }
}
