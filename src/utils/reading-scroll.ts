// Native scroll containers keep selection, touch and trackpad behavior.
// Expose keyboard controls only when content doesn't fit the reading column.
export function prepareWideBlocks() {
  const content = document.getElementById('post-content')
  if (!content || content.hasAttribute('data-pan-ready'))
    return
  const blocks = Array.from(content.querySelectorAll<HTMLElement>('.katex-display, table, pre'))
  // KaTeX can break an inline equation between atoms. Promote it to a
  // scrollable line only if a single atom cannot fit in its own paragraph.
  const inline = Array.from(content.querySelectorAll<HTMLElement>('.katex'))
    .filter(node => !node.closest('table, .katex-display'))
    .map(node => ({
      node,
      parent: node.closest<HTMLElement>('p, li, dd, blockquote, h1, h2, h3, h4') ?? content,
      bases: Array.from(node.querySelectorAll<HTMLElement>(':scope > .katex-html > *')),
    }))
  if (!blocks.length && !inline.length)
    return
  content.setAttribute('data-pan-ready', '')
  const listeners = new AbortController()
  const { signal } = listeners
  const existing = new Set(blocks.filter(node => node.hasAttribute('tabindex')))
  function progress(node: HTMLElement) {
    const range = node.scrollWidth - node.clientWidth
    if (range > 0)
      node.style.setProperty('--pan-x', `${100 * node.scrollLeft / range}%`)
  }
  function measure(node: HTMLElement) {
    const width = node.clientWidth
    const overflow = node.scrollWidth > width + 1 && width > 0
    node.toggleAttribute('data-pan', overflow)
    if (node instanceof HTMLTableElement) {
      const row = node.rows[0]
      // Pin row names only if each remaining column can still be read in full.
      const cells = Array.from(row?.cells ?? [])
      const space = width - (cells[0]?.offsetWidth ?? width)
      node.toggleAttribute('data-pin-column', overflow && space > 0.59 * width && cells.slice(1).every(cell => cell.offsetWidth <= space))
    }
    if (!overflow) {
      if (!existing.has(node))
        node.removeAttribute('tabindex')
      node.removeAttribute('aria-description')
      node.style.removeProperty('--pan-size')
      node.style.removeProperty('--pan-x')
      return
    }
    if (!existing.has(node))
      node.tabIndex = 0
    node.setAttribute('aria-description', '可用左右方向键滚动')
    if (node.tagName !== 'PRE') {
      node.style.setProperty('--pan-size', `${100 * width / node.scrollWidth}%`)
      progress(node)
    }
  }

  let frame = 0
  const refresh = () => {
    frame = 0
    const changes = inline.map(({ node, parent, bases }) => {
      const width = parent.clientWidth
      const wide = width > 0 && bases.some(base => base.offsetWidth > width)
      return { node, wide }
    })
    for (const { node, wide } of changes)
      node.toggleAttribute('data-inline-wide', wide)
    for (const node of blocks)
      measure(node)
    for (const { node, wide } of changes) {
      if (wide || node.hasAttribute('data-pan'))
        measure(node)
    }
  }
  const requestRefresh = () => {
    if (!frame && !signal.aborted)
      frame = requestAnimationFrame(refresh)
  }
  const sizes = new ResizeObserver(requestRefresh)
  sizes.observe(content)
  blocks.forEach(node => sizes.observe(node))
  content.addEventListener('scroll', (event) => {
    const node = event.target
    if (node instanceof HTMLElement && node.hasAttribute('data-pan') && node.tagName !== 'PRE')
      progress(node)
  }, { signal, capture: true, passive: true })
  // WebKit can send the arrow key to the page even on a focused formula.
  content.addEventListener('keydown', (event) => {
    const node = event.target
    if (!(node instanceof HTMLElement) || !node.hasAttribute('data-pan') || event.defaultPrevented)
      return
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey)
      return
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')
      return
    event.preventDefault()
    const step = Math.max(40, Math.round(node.clientWidth / 5))
    node.scrollLeft += event.key === 'ArrowLeft'
      ? -step
      : step
  }, { signal })
  void document.fonts.ready.then(requestRefresh)
  document.addEventListener('astro:before-swap', () => {
    listeners.abort()
    cancelAnimationFrame(frame)
    sizes.disconnect()
  }, { once: true })
}
