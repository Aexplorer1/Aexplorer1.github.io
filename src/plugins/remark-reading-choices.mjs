import { toString } from 'mdast-util-to-string'
import { SKIP, visit } from 'unist-util-visit'

function element(tagName, properties, children = []) {
  return {
    type: 'element',
    tagName,
    properties,
    children,
  }
}

const text = value => ({ type: 'text', value })

function choiceBody(kind, id, copy) {
  const properties = {
    id,
    className: ['choice-copy'],
  }
  if (kind === 'compare') {
    const image = copy.find(child => child.type === 'image')
    if (!image?.alt || !/^\.\/_images\/[\w.-]+\.(?:png|jpe?g|webp)$/i.test(image.url))
      throw new Error(':::compare needs a captioned image from the local _images folder')
    return element('figure', properties, [
      element('img', { src: image.url, alt: image.alt }),
      element('figcaption', {}, [
        text(image.alt),
      ]),
    ])
  }

  const nodes = copy.map(child => child.type === 'emphasis'
    ? element('em', {}, [
        text(toString(child)),
      ])
    : text(toString(child)))
  return element('div', properties, nodes)
}

// Keep the list readable in Markdown and feeds. Native radio buttons make
// the same interaction work with keyboard, touch and scripting disabled.
export function remarkReadingChoices() {
  return (tree) => {
    let number = 0
    visit(tree, 'containerDirective', (node) => {
      if (!['choice', 'views', 'compare'].includes(node.name))
        return
      const [heading, list] = node.children
      if (!heading?.data?.directiveLabel || list?.type !== 'list' || list.children.length < 2 || node.children.length !== 2)
        throw new Error(`Expected a labelled list in :::${node.name}`)

      const group = `reading-options-${++number}`
      const controls = list.children.flatMap((item, i) => {
        const [label, ...copy] = item.children[0]?.children ?? []
        if (item.children.length !== 1 || label?.type !== 'strong' || !toString(label).trim() || !toString(copy).trim())
          throw new Error(`Use **label** followed by an explanation in :::${node.name}`)
        const id = `${group}-${i}`
        const body = `${id}-copy`
        return [
          element('input', {
            id,
            name: group,
            type: 'radio',
            value: String(i),
            checked: node.name !== 'choice' && i === 0,
            ariaControls: body,
          }),
          element('label', {
            htmlFor: [id],
          }, [
            text(toString(label)),
          ]),
          choiceBody(node.name, body, copy),
        ]
      })
      node.data = {
        hName: 'fieldset',
        hProperties: {
          className: ['reading-choices', 'no-heti'],
          dataKind: node.name,
        },
        hChildren: [
          element('legend', {}, [
            text(toString(heading)),
          ]),
          element('div', {
            className: ['choice-options'],
          }, controls),
        ],
      }
      return SKIP
    })
  }
}
