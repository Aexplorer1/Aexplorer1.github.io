import { visit } from 'unist-util-visit'

function element(tagName, properties, children = []) {
  return {
    type: 'element',
    tagName,
    properties,
    children,
  }
}

// Fast path for short, strictly linear diagrams with literal labels. Never
// guess at branches, links, styles, HTML or direction. Mermaid handles those.
function simpleSequence(source) {
  const [header, ...rows] = source.trim().split(/\r?\n/).map(line => line.trim())
  if (!/^(?:flowchart|graph) LR;?$/.test(header) || !rows.length || rows.length > 4)
    return
  const nodes = new Map()
  let previous
  for (const row of rows) {
    const match = /^(\w+)(?:\[([\p{L}\p{N} -]{1,10})\])?\s*-->\s*(\w+)\[([\p{L}\p{N} -]{1,10})\];?$/u.exec(row)
    if (!match)
      return
    const [, from, label, to, next] = match
    if (!previous && label)
      nodes.set(from, label)
    if (!nodes.has(from) || nodes.has(to) || (previous && previous !== from) || (label && nodes.get(from) !== label))
      return
    nodes.set(to, next)
    previous = to
  }
  return Array.from(nodes.values())
}

// The native SVG follows the paper/ink theme even without JavaScript. Text is
// measured in ems, so an unusually wide sequence can scroll without shrinking.
function renderSequence(steps, number) {
  const arrow = `flow-arrow-${number}`
  const children = [
    element('defs', {}, [
      element('marker', {
        id: arrow,
        markerWidth: 6,
        markerHeight: 6,
        refX: 5,
        refY: 3,
        orient: 'auto',
      }, [
        element('path', { d: 'M0 0L6 3L0 6Z' }),
      ]),
    ]),
  ]
  const gap = 6
  const units = steps.reduce((sum, label) => sum + label.length + 1, 0)
  const unit = (98 - gap * (steps.length - 1)) / units
  const percent = n => `${n.toFixed(3)}%`
  let x = 1
  for (const [index, label] of steps.entries()) {
    const width = unit * (label.length + 1)
    if (index > 0) {
      children.push(element('line', {
        x1: percent(x - gap),
        x2: percent(x - 0.3),
        y1: '50%',
        y2: '50%',
        markerEnd: `url(#${arrow})`,
      }))
    }
    children.push(element('rect', {
      x: percent(x),
      y: '7%',
      width: percent(width),
      height: '86%',
      rx: 2,
    }))
    children.push(element('text', {
      x: percent(x + width / 2),
      y: '50%',
      dy: '.35em',
      textAnchor: 'middle',
    }, [
      { type: 'text', value: label },
    ]))
    x += width + gap
  }
  return element('svg', {
    role: 'img',
    ariaLabel: steps.join(' → '),
    style: `min-width:${(100 / unit).toFixed(2)}em`,
    width: '100%',
    height: '3.25em',
  }, children)
}

export function rehypeMermaid() {
  return (tree) => {
    let number = 0
    visit(tree, 'element', (node) => {
      if (node.tagName !== 'pre' || node.children.length !== 1)
        return
      const code = node.children[0]
      if (code.tagName !== 'code' || !code.properties?.className?.includes('language-mermaid'))
        return
      node.properties.className = ['mermaid']
      node.children = code.children
      const steps = code.children.length === 1 && code.children[0].type === 'text' && simpleSequence(code.children[0].value)
      if (steps) {
        node.properties.dataStaticFlow = ''
        node.children = [
          renderSequence(steps, ++number),
        ]
      }
    })
  }
}
