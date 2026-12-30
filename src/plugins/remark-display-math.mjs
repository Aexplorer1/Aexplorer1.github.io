import { visit } from 'unist-util-visit'

// Some Markdown editors accept a display fence attached to the first or last
// line of TeX. remark-math takes the first line as metadata and can consume
// everything up to the next standalone fence, including subsequent headings.
// Only inspect parsed math nodes. Code fences, inline code and currency are
// left alone, and a missing closing delimiter is never guessed.
function splitFence(node, source) {
  if (!node.value.includes('$$') || !node.position)
    return
  const start = node.position.start.offset
  const indent = source.slice(source.lastIndexOf('\n', start - 1) + 1, start)
  if (indent.trim())
    return
  const lines = source.slice(start, node.position.end.offset).split(/\r?\n/)
  if (!/^\$\$[^$]*$/.test(lines[0]))
    return
  const body = lines[0].slice(2).trim()
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i]
    if (!line.trim() || /^\s*(?:#|~~~|`{3})/.test(line))
      return
    if (!line.includes('$$'))
      continue
    if (!/^[^$]*[^$\\\s][ \t]*\$\$[ \t]*$/.test(line))
      return
    lines[i] = line.replace(/\$\$\s*$/, () => `\n${indent}$$`)
    lines[0] = body
      ? `$$\n${indent}${body}`
      : '$$'
    return {
      start,
      end: node.position.end.offset,
      text: lines.join('\n'),
    }
  }
}

export function remarkDisplayMath() {
  const processor = this
  return (tree, file) => {
    let source = String(file)
    if (!source.includes('$$'))
      return
    // One swallowed section may contain another. Reparse only when a real
    // closing delimiter has been isolated. Each pass frees at least one block.
    for (;;) {
      const patches = []
      visit(tree, 'math', (node) => {
        const patch = splitFence(node, source)
        if (patch)
          patches.push(patch)
      })
      if (!patches.length)
        return tree
      for (const { start, end, text } of patches.reverse())
        source = source.slice(0, start) + text + source.slice(end)
      tree = processor.parse(source)
    }
  }
}
