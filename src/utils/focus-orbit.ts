import { traceCurve } from './focus-curve'

const turn = Math.PI * 2
const { cos, sin } = Math
const mix = (from: number, to: number, t: number) => from + (to - from) * t

function smooth(start: number, end: number, value: number) {
  const t = Math.max(0, Math.min(1, (value - start) / (end - start)))
  return t * t * (3 - 2 * t)
}

// Entry is optional. The headline, buttons and all navigation remain native HTML.
export function createFocusOrbit(entry: HTMLElement, cards: HTMLElement[], initial: number) {
  const canvas = entry.querySelector<HTMLCanvasElement>('[data-entry-ink]')
  if (!canvas)
    return
  let context
  try {
    context = canvas.getContext('2d')
  }
  catch {
    // Canvas may be restricted. Keep the server-rendered outline.
    return
  }
  if (!context)
    return

  const g = context
  const controller = new AbortController()
  const { signal } = controller
  const style = getComputedStyle(entry)
  const started = performance.now()
  let painted = false
  let progress = initial
  let frame = 0
  let last = started
  let tapped = -Infinity
  let x = 0
  let y = 0
  let aimX = 0
  let aimY = 0
  let width = 0
  let height = 0
  let portrait = false
  let paper = ''
  let ink = ''
  let accent = ''
  let mask: CanvasGradient
  let targets: { x: number, y: number, size: number }[] = []

  function measure() {
    width = entry.clientWidth
    height = entry.clientHeight
    if (!width || !height || !canvas)
      return
    portrait = style.getPropertyValue('--focus-portrait').trim() === '1'
    // Bound the backing store on high-DPI and ultra-wide displays.
    const resolution = Math.min(2.5, Math.max(1.25, window.devicePixelRatio), Math.sqrt(3500000 / (width * height)))
    canvas.width = Math.round(width * resolution)
    canvas.height = Math.round(height * resolution)
    g.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0)
    // Cards share the same coordinate system. Their CSS positions adapt to
    // landscape phones, portrait and the full map, independently of the orbit.
    targets = cards.map(card => ({ x: card.offsetLeft, y: card.offsetTop, size: card.offsetWidth }))
    if (portrait) {
      // Use an ellipse around the three lines, independent of screen ratio.
      mask = g.createRadialGradient(0, 0, 0, 0, 0, 0.88)
      mask.addColorStop(0, '#000')
      mask.addColorStop(0.76, 'rgba(0,0,0,.96)')
      mask.addColorStop(1, 'transparent')
    }
    else {
      mask = g.createLinearGradient(0, height * 0.32, 0, height * 0.68)
      const stops = [
        0,
        0.43,
        0.8,
        0.9,
        0.93,
        0.9,
        0.8,
        0.43,
        0,
      ]
      stops.forEach((a, i) => mask.addColorStop(i / (stops.length - 1), `rgba(0,0,0,${a})`))
    }
  }

  // A family of closed curves. Each stroke has its own phase, like the lines
  // on an engraving. Pressure changes the folds, without moving the text.
  function ribbon(phase: number, tilt: number, opacity: number) {
    const cx = width * (portrait ? 0.46 : 0.466) + width * x * 0.009
    const cy = height * (portrait ? 0.497 : 0.515) + height * y * 0.009
    const rx = portrait
      ? Math.min(width * 0.443, height * 0.345)
      : Math.min(width * 0.21, height * 0.48)
    const ry = Math.min(rx, height * (portrait ? 0.215 : 0.31), Math.max(60, (height - 148) * 0.43))
    const count = portrait ? 40 : 50
    const steps = portrait ? 144 : 192
    const span = portrait ? 1.26 : 1.42
    const a = cos(tilt)
    const b = sin(tilt)
    g.globalAlpha = opacity * (portrait ? 0.72 : 0.77)
    g.lineWidth = portrait ? 0.7 : 0.91
    const plot = (u: number, v: number) => {
      g.lineTo(cx + rx * (u * a - v * b), cy + ry * (u * b + v * a))
    }
    for (let i = 0; i < count; i++) {
      const s = i / (count - 1) - 0.5
      g.strokeStyle = i < count * 0.59
        ? ink
        : accent
      g.beginPath()
      traceCurve(s, phase, span, x, y, steps, plot)
      g.closePath()
      g.stroke()
    }
  }

  function track(t: number, dotted: boolean) {
    const u = cos(t)
    const v = sin(t)
    const dx = portrait
      ? 0.08 * u - 0.387 * v
      : dotted
        ? 0.366 * u - 0.052 * v
        : 0.405 * u + 0.051 * v
    const dy = portrait
      ? 0.325 * u + 0.08 * v
      : dotted
        ? 0.11 * u + 0.29 * v
        : -0.121 * u + 0.237 * v
    return { x: width * (0.5 + dx), y: height * (0.49 + dy) }
  }

  function draw(now: number) {
    frame = 0
    if (document.hidden || signal.aborted || progress >= 0.59)
      return
    if (!width)
      measure()
    if (!width || !height)
      return

    const dt = Math.min(60, now - last)
    last = now
    x = mix(x, aimX, 1 - Math.exp(-dt / 175))
    y = mix(y, aimY, 1 - Math.exp(-dt / 175))
    const settle = (1 - Math.min(1, (now - started) / 2350)) ** 3
    const pressure = Math.min(1, (now - tapped) / 1050)
    const pulse = sin(turn * pressure) * (1 - pressure) ** 2
    const phase = -1.46 * settle + 1.65 * pulse + 0.58 * x - 0.32 * y + 2.5 * progress
    const visible = 1 - smooth(0.06, 0.46, progress)
    const tilt = (portrait
      ? -1.23
      : -0.38) + y * 0.105 + phase * 0.068
    g.clearRect(0, 0, width, height)

    if (visible > 0) {
      ribbon(phase, tilt, visible)
      for (const dotted of portrait
        ? [false]
        : [false, true]) {
        g.beginPath()
        for (let j = 0; j < 192; j++) {
          const p = track(turn * j / 192, dotted)
          g.lineTo(p.x, p.y)
        }
        g.closePath()
        g.globalAlpha = visible * (dotted ? 0.33 : 0.64)
        g.strokeStyle = ink
        g.lineWidth = 0.75
        g.setLineDash(dotted
          ? [1, 4]
          : [])
        g.stroke()
      }
      g.setLineDash([])
      g.globalAlpha = 1
      g.globalCompositeOperation = 'destination-out'
      g.fillStyle = mask
      if (portrait) {
        g.save()
        g.translate(0, height * 0.5)
        g.scale(width, height * 0.37)
        g.fillRect(0, -1, 1, 2)
        g.restore()
      }
      else {
        g.fillRect(0, 0, width, height)
      }
      g.globalCompositeOperation = 'source-over'
    }

    // The six small bodies separate from the drawing as the map comes forward.
    const angles = portrait
      ? [2.67, 3.98, 3.24, 4.72, 0.98, 5.86]
      : [3.22, 2.36, 4.75, 1.34, 5.53, 0.24]
    const radii = [5, 10, 4, 5, 15, 6]
    g.globalAlpha = 1 - smooth(0.45, 0.59, progress)
    angles.forEach((angle, i) => {
      const target = targets[i]
      if (!target)
        return
      const pos = track(angle + phase * 0.065, !portrait && (i === 0 || i === 5))
      const t = smooth(0.035 + i * 0.012, 0.445 + i * 0.006, progress)
      const px = mix(pos.x, target.x, t)
      const py = mix(pos.y, target.y, t)
      const r = mix(radii[i] * (portrait ? 0.76 : 1), target.size * 0.38, t ** 3)
      g.beginPath()
      g.arc(px, py, r, 0, turn)
      g.fillStyle = i === 1 || i > 3
        ? accent
        : ink
      g.fill()
      g.strokeStyle = paper
      g.lineWidth = 1.5
      g.stroke()
      if (r < 7)
        return
      g.save()
      g.clip()
      g.translate(px, py)
      g.rotate(-0.61)
      g.globalAlpha *= 0.57
      g.lineWidth = 0.8
      g.beginPath()
      for (let k = -r; k <= r; k += 2.7) {
        g.moveTo(k, -r)
        g.lineTo(k, r)
      }
      g.stroke()
      g.restore()
    })

    if (!painted) {
      painted = true
      g.canvas.setAttribute('data-painted', '')
    }
    if (settle || pressure < 1 || Math.abs(x - aimX) + Math.abs(y - aimY) > 0.001)
      requestDraw()
  }

  function requestDraw() {
    if (!frame && !signal.aborted && !document.hidden && progress === 0)
      frame = requestAnimationFrame(draw)
  }

  function theme() {
    ink = style.getPropertyValue('--site-ink').trim()
    paper = style.getPropertyValue('--site-paper').trim()
    accent = style.getPropertyValue('--focus-accent').trim()
    requestDraw()
  }

  function follow(event: PointerEvent) {
    if (progress !== 0 || !width)
      return
    aimX = 2 * event.clientX / width - 1
    aimY = 2 * event.clientY / height - 1
    requestDraw()
  }

  function reset() {
    aimX = 0
    aimY = 0
    requestDraw()
  }

  entry.addEventListener('pointermove', follow, { signal, passive: true })
  entry.addEventListener('pointerleave', reset, { signal })
  entry.addEventListener('pointerdown', (event) => {
    if (event.isPrimary && event.button === 0 && !(event.target as Element).closest('a,button')) {
      tapped = performance.now()
      follow(event)
    }
  }, { signal, passive: true })
  document.addEventListener('visibilitychange', requestDraw, { signal })
  const palette = new MutationObserver(theme)
  palette.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['class'],
  })
  const size = new ResizeObserver(() => {
    width = 0
    requestDraw()
  })
  size.observe(entry)
  theme()

  return {
    setProgress(next: number) {
      if (progress === next)
        return
      progress = next
      cancelAnimationFrame(frame)
      frame = 0
      if (next >= 0.59) {
        if (canvas.width > 1) {
          width = 0
          canvas.width = canvas.height = 1
          x = y = aimX = aimY = 0
        }
        return
      }
      draw(performance.now())
    },
    destroy() {
      controller.abort()
      canvas.removeAttribute('data-painted')
      cancelAnimationFrame(frame)
      size.disconnect()
      palette.disconnect()
      canvas.width = canvas.height = 1
    },
  }
}
