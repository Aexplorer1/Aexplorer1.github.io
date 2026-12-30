// The same closed curve is sampled twice, at build time for the light SVG
// outline, and at screen resolution for the interactive drawing.
export function traceCurve(
  offset: number,
  phase: number,
  span: number,
  x: number,
  y: number,
  steps: number,
  point: (u: number, v: number) => void,
) {
  const { cos, sin } = Math
  const fold = 0.37 * sin(offset * 2.8 + x * 0.22)
  for (let j = 0; j < steps; j++) {
    const t = j * 2 * Math.PI / steps
    const r = 1 + offset * (0.45 + 0.29 * sin(2 * t + phase + 0.41)) + 0.14 * sin(3 * t + offset * 2.2 + y * 0.5)
    point(cos(t) * r * span + fold * sin(t), sin(t) * r * 0.83 + 0.16 * sin(2 * t + phase + offset * 1.4))
  }
}

export function openingOutline() {
  const groups = ['', '']
  for (let i = 0; i <= 10; i++) {
    const points: [number, number][] = []
    traceCurve(i / 10 - 0.5, -1.2, 1.42, 0, 0, 19, (u, v) => {
      points.push([
        Math.round(104 * u),
        Math.round(104 * v),
      ])
    })
    const midpoint = (k: number) => {
      const [x, y] = points[k % points.length]
      const [a, b] = points[(k + 1) % points.length]
      return `${Math.round((x + a) / 2)} ${Math.round((y + b) / 2)}`
    }
    const segments = points.map(([x, y], k) => `Q${x} ${y} ${midpoint(k)}`)
    groups[i < 7
      ? 0
      : 1] += `M${midpoint(points.length - 1)}${segments.join('')}Z`
  }
  return groups
}
