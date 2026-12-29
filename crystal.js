// A cut obsidian prism. The front table is kept near the viewer so the etched
// mark remains readable. A moving studio light sweeps the bevels independently.
const palettes = [
  [255, 176, 111],
  [113, 215, 255],
  [201, 165, 255],
]
const paths = [
  [
    [0, -0.45],
    [0.212, -0.254],
    [0.207, 0.235],
    [0, 0.411],
    [-0.206, 0.253],
    [-0.216, -0.253],
  ],
  [
    [0, -0.447],
    [0.248, -0.228],
    [0.2, 0.26],
    [0, 0.418],
    [-0.2, 0.26],
    [-0.248, -0.228],
  ],
  [
    [0, -0.46],
    [0.21, -0.24],
    [0.235, 0.177],
    [0, 0.43],
    [-0.235, 0.177],
    [-0.21, -0.24],
  ],
]
function prism(i) {
  const outline = paths[i],
    faces = []
  const rings = [
    [1, -0.04],
    [1, 0.01],
    [0.81, 0.108],
    [0.74, 0.13],
  ].map(([s, z], n) => outline.map(([x, y], k) => [x * s, y * (n === 2 ? 0.748 : n === 3 ? 0.665 : s), z]))
  for (let j = 0; j < 3; j++) {
    for (let k = 0; k < 6; k++) {
      const p = rings[j][k],
        q = rings[j][(k + 1) % 6],
        r = rings[j + 1][(k + 1) % 6],
        s = rings[j + 1][k]
      faces.push([p, q, s], [s, q, r])
    }
  }
  faces.push(rings[3])
  return faces
}
export function crystal(i) {
  const geo = prism(i),
    tone = palettes[i]
  const color = (lum, a = 1) =>
    'rgba(' + tone.map((v) => Math.round(Math.min(255, v * lum))).join(',') + ',' + a + ')'
  return (c, w, h, t, { still, x, y }) => {
    const phase = t * 0.94 + i * 2.1
    const el = c.canvas.parentElement
    const over = !still && el.matches(':hover')
    const yaw = 0.245 * Math.sin(phase * 0.67) + 0.22 * x
    const pitch = 0.08 * Math.cos(phase * 0.73) + 0.18 * y
    const cx = Math.cos(pitch),
      sx = Math.sin(pitch),
      cy = Math.cos(yaw),
      sy = Math.sin(yaw)
    const bob = 0.017 * Math.sin(phase)
    c.translate(w * 0.5, h * (0.48 + bob))
    c.scale(h, h)
    el.querySelector('.emblem').style.transform =
      'translate(' + yaw * 68 + '%, ' + (bob - 0.12 * pitch) * 460 + '%)'
    const project = ([px, py, pz]) => {
      const tx = px * cy + pz * sy,
        tz = pz * cy - px * sy
      const ty = py * cx - tz * sx,
        z = tz * cx + py * sx
      return [tx / (1 - z * 0.48), ty / (1 - z * 0.48), z]
    }
    const faces = geo
      .map((v, n) => {
        const points = v.map(project)
        return { points, n, z: points.reduce((sum, a) => a[2] + sum, 0) / points.length }
      })
      .sort((a, b) => a.z - b.z)
    const glint = 0.42 * Math.cos(phase * 1.17)
    c.lineJoin = 'round'
    for (const { points, n } of faces) {
      const [a, b, d] = points
      const u = b.map((k, j) => k - a[j]),
        v = d.map((k, j) => k - a[j])
      const nx = u[1] * v[2] - u[2] * v[1],
        ny = u[2] * v[0] - u[0] * v[2],
        nz = u[0] * v[1] - u[1] * v[0]
      if (nz < 0) continue
      const norm = Math.hypot(nx, ny, nz)
      const spec = Math.pow(
        Math.max(0, (nx * Math.cos(phase) + ny * Math.sin(phase) + nz * 0.8) / norm / 1.281),
        14,
      )
      const bright = 0.27 + 0.14 * Math.sin(n * 79) + (0.16 * ny) / norm + spec * 0.91
      c.beginPath()
      for (const [x, y] of points) c.lineTo(x, y)
      c.closePath()
      if (points.length === 6) {
        const g = c.createLinearGradient(-0.14, -0.35, 0.16, 0.33)
        g.addColorStop(0, color(0.35))
        g.addColorStop(0.33, '#0b1024')
        g.addColorStop(0.67, '#040916')
        g.addColorStop(1, color(0.23))
        c.fillStyle = g
        c.fill()
        c.save()
        c.clip()
        for (let j = 0; j < 110; j++) {
          c.fillStyle = color(0.9, 0.3 + 0.2 * Math.sin(t + j))
          c.fillRect(0.35 * (((j * 0.618) % 1) - 0.5), 0.46 * (((j * 0.3712) % 1) - 0.5), 0.002, 0.002)
        }
        const gloss = c.createLinearGradient(-0.14, glint - 0.16, 0.1, glint + 0.13)
        gloss.addColorStop(0, color(1, 0))
        gloss.addColorStop(0.48, color(1, 0.04))
        gloss.addColorStop(0.49, color(1, 0.19))
        gloss.addColorStop(0.74, color(1, 0))
        c.fillStyle = gloss
        c.fill()
        c.restore()
        c.strokeStyle = color(1.14, 0.85)
        c.lineWidth = 0.002
        c.stroke()
      } else {
        const g = c.createLinearGradient(a[0], a[1], d[0], d[1])
        g.addColorStop(0, color(bright * 1.68))
        g.addColorStop(0.28, color(bright))
        g.addColorStop(0.72, color(bright * 0.26))
        g.addColorStop(1, color(bright * 0.7))
        c.fillStyle = g
        c.fill()
        c.lineWidth = 0.002
        c.strokeStyle = color(1.15, 0.24 + spec * 0.65)
        c.stroke()
      }
    }
    c.beginPath()
    for (const [x, y] of paths[i].map(([x, y]) => project([x, y, 0.009]))) c.lineTo(x, y)
    c.closePath()
    c.strokeStyle = color(1.32, over ? 1 : 0.69)
    c.lineWidth = over ? 0.005 : 0.0025
    c.shadowColor = color(1)
    c.shadowBlur = over ? 22 : 11
    c.stroke()
    c.shadowBlur = 0
    for (let j = 0; j < 34; j++) {
      const px = 0.36 * Math.sin(j * 9.1 + t * 0.15),
        py = 0.84 * (0.5 - ((j * 0.637 + t * 0.05) % 1))
      if (Math.abs(px) < 0.23) continue
      c.fillStyle = color(1.3, 0.58 + 0.4 * Math.sin(j + t))
      c.fillRect(px, py, 0.004, 0.004)
    }
  }
}
