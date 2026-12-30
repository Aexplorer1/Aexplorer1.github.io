function point(node: HTMLElement) {
  return [node.offsetLeft, node.offsetTop] as const
}

// Offsets are card centers, before the transforms used to enlarge photographs.
export function connectField(graph: HTMLElement) {
  const cards = Array.from(graph.querySelectorAll<HTMLElement>('.field-card:not(.field-card--satellite)'))
  const extras = Array.from(graph.querySelectorAll<HTMLElement>('.field-card--satellite'))
  const trace = graph.querySelector<SVGPathElement>('[data-field-thread]')
  const rails = graph.querySelector<SVGPathElement>('[data-field-rails]')
  const spine = graph.querySelector<SVGPathElement>('[data-field-spine]')
  if (!trace || !rails || !spine)
    return

  let active: string | undefined
  function select(key?: string) {
    if (key === active)
      return
    active = key
    const card = cards.find(node => node.dataset.node === key)
    if (!card || !extras[0]?.offsetWidth) {
      trace?.classList.remove('is-linked')
      return
    }
    const [x, y] = point(card)
    const paths = extras.filter(node => node.dataset.node === key && node.offsetWidth).map((node) => {
      const [u, v] = point(node)
      const a = (x + u) / 2 + (v - y) * 0.18
      const b = (y + v) / 2 - (u - x) * 0.18
      return `M${x} ${y}Q${a} ${b} ${u} ${v}`
    })
    trace?.setAttribute('d', paths.join(''))
    trace?.classList.add('is-linked')
  }

  const resize = () => {
    const previous = active
    active = undefined
    trace.classList.remove('is-linked')
    if (extras[0]?.offsetWidth) {
      select(previous)
      return
    }
    // Compact layouts have either one, two or three columns. Follow the
    // actual image rows so no desktop line ends in the middle of a caption.
    const rows = new Map<number, number[]>()
    for (const card of cards) {
      const [x, y] = point(card)
      if (!rows.has(y))
        rows.set(y, [])
      rows.get(y)?.push(x)
    }
    const strokes: string[] = []
    const turns: string[] = []
    let last = 0
    for (const [y, cols] of rows) {
      for (let i = 1; i < cols.length; i++) {
        const x = cols[i - 1]
        const u = cols[i]
        strokes.push(`M${x} ${y}Q${(x + u) / 2} ${y - 14} ${u} ${y}Q${(x + u) / 2} ${y + 10} ${x} ${y}`)
      }
      if (last && cols.length === 2) {
        const mid = (cols[0] + cols[1]) / 2
        for (const x of cols) {
          const a = mid + (x < mid
            ? -7
            : 7)
          turns.push(`M${x} ${last}C${a} ${last} ${a} ${last} ${a} ${(last + y) / 2}S${a} ${y} ${x} ${y}`)
        }
      }
      if (last && cols.length === 1)
        turns.push(`M${cols[0]} ${last}V${y}`)
      last = y
    }
    rails.setAttribute('d', strokes.join(''))
    spine.setAttribute('d', turns.join(''))
  }
  const observer = new ResizeObserver(resize)
  observer.observe(graph)
  const label = graph.querySelector('.field-label')
  if (label)
    observer.observe(label)
  document.addEventListener('astro:before-swap', () => observer.disconnect(), { once: true })
  return select
}
