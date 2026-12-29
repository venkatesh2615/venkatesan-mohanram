import { crystal } from './crystal.js'
const { sin, cos, PI, abs } = Math
const tau = PI * 2
const points = Array.from({ length: 550 }, (_, i) => [
  (i * 0.618034) % 1,
  (i * 0.414213562) % 1,
  (i * 0.262538) % 1,
])
function light(c, x, y, r, color, power = 1) {
  const grad = c.createRadialGradient(x, y, 0, x, y, r)
  grad.addColorStop(0, color)
  grad.addColorStop(1, color.slice(0, 7) + '00')
  c.globalAlpha = power
  c.fillStyle = grad
  c.fillRect(x - r, y - r, r * 2, r * 2)
  c.globalAlpha = 1
}
function dot(c, x, y, r, color) {
  c.beginPath()
  c.arc(x, y, r, 0, tau)
  c.fillStyle = color
  c.fill()
}
function starfield(c, w, h, t, { still, x, y }) {
  const off = still ? 0 : scrollY
  for (const [a, b, d] of points) {
    if ((w < 790 && d < 0.72) || (w >= 790 && d < 0.18)) continue
    const u = (a * w + sin(t * 0.15 + a * 15) * 12 + x * d * 12 + w) % w
    const v = (((b * h - t * (d + 1) * 1.6 - off * (0.04 + d * 0.065) + y * d * 16) % h) + h) % h
    c.globalAlpha = (0.43 + 0.26 * sin(t + d * 30)) * (0.22 + d * 0.6)
    c.fillStyle = d > 0.9 ? '#ffdfae' : '#b1d3f6'
    c.fillRect(u, v, 1 + d * 0.8, 1 + d * 0.8)
    if (d > 0.98) light(c, u, v, 5, '#80d6ff', 0.14)
  }
  c.globalAlpha = 1
  // Off-axis orbital paths recede behind the foreground.
  for (let j = 0; j < 4; j++) {
    const rx = w * (0.82 + j * 0.042),
      ry = h * (0.27 + j * 0.016),
      ang = -0.27 + 0.06 * sin(t * 0.12)
    c.save()
    c.translate(w * 0.54, h * 0.63 + sin(t * 0.17) * h * 0.04 - off * 0.017)
    c.rotate(ang)
    c.beginPath()
    c.ellipse(0, 0, rx, ry, 0, 0, tau)
    c.strokeStyle = w < 790 ? '#87acff0d' : j === 0 ? '#8acbff21' : '#92bfff11'
    c.lineWidth = 0.8
    c.stroke()
    const a = t * 0.085 + j * 0.71 + 4
    light(c, rx * cos(a), ry * sin(a), 14, '#59aaff', 0.38)
    dot(c, rx * cos(a), ry * sin(a), 1.8, '#bbdefc')
    c.restore()
  }
}
// The six HTML buttons are the projected junctions of the orbit.
function network(c, w, h, t, { index, x, y }) {
  const r = Math.min(w, h) * 0.224
  const gold = '#ffce88',
    ice = '#82e6ff'
  const accent = [ice, '#b4acff', gold, '#89ffe4', ice, gold][index]
  c.translate(w / 2, h / 2)
  c.globalCompositeOperation = 'lighter'
  light(c, 0, 0, r * 1.97, accent, 0.15)
  c.beginPath()
  c.ellipse(0, 0, w * 0.32, h * 0.32, 0, 0, tau)
  c.strokeStyle = '#80d8ff36'
  c.stroke()
  c.beginPath()
  c.ellipse(0, 0, w * 0.328, h * 0.329, 0, 0, tau)
  c.setLineDash([1, 6])
  c.strokeStyle = '#98ccff77'
  c.stroke()
  c.setLineDash([])
  for (let i = 0; i < 6; i++) {
    const a = (i * PI) / 3 - PI / 2,
      dx = 0.37 * w * cos(a),
      dy = 0.36 * h * sin(a)
    const on = index === i
    c.beginPath()
    c.moveTo(0, 0)
    c.lineTo(dx, dy)
    c.strokeStyle = on ? gold : '#74c7ff60'
    c.lineWidth = on ? 1.7 : 0.8
    c.stroke()
    const d = (0.57 + i * 0.015 + t * (on ? 0.45 : 0.19)) % 1
    light(c, dx * d, dy * d, on ? 15 : 6, on ? gold : ice, 0.65)
    dot(c, dx * d, dy * d, on ? 2.4 : 1.35, 'white')
  }
  // Sample a spherical field and rotate it in 3D before projecting.
  const spin = t * 0.27 + x * 0.42,
    tilt = 0.46 + 0.27 * sin(0.48 * t) + y * 0.4
  const cy = cos(spin),
    sy = sin(spin),
    cx = cos(tilt),
    sx = sin(tilt)
  const proj = (a, b, d) => {
    const xx = cy * a + sy * d,
      zz = cy * d - sy * a,
      yy = b * cx - zz * sx,
      z = zz * cx + b * sx
    const k = (r * 3.9) / (4 - z)
    return [k * xx, k * yy, z]
  }
  for (let i = 0; i < points.length; i++) {
    const a = (2 * i) / points.length - 1,
      b = i * 2.39996,
      s = Math.sqrt(1 - a * a) * 0.91
    const [u, v, z] = proj(s * cos(b), a * 0.91, s * sin(b))
    c.globalAlpha = 0.27 + (z + 0.97) * 0.31
    c.fillStyle = i % 5 ? accent : gold
    c.fillRect(u, v, 1.3 + z, 1.3 + z)
  }
  c.globalAlpha = 1
  for (let j = 0; j < 28; j++) {
    c.beginPath()
    const f = j / 28,
      phi = f * PI + t * 0.13
    for (let i = 0; i <= 108; i++) {
      const u = (tau * i) / 108,
        dist = 0.86 + 0.074 * sin(3 * u - 2 * t + f * 4)
      const [a, b] = proj(dist * cos(u) * cos(phi), dist * sin(u), dist * cos(u) * sin(phi))
      c.lineTo(a, b)
    }
    c.strokeStyle = accent + (j % 4 ? '35' : '80')
    c.lineWidth = 0.65
    c.stroke()
  }
  for (let j = 0; j < 3; j++) {
    c.save()
    c.rotate(-0.5 + j * 0.45 + 0.16 * sin(t * 0.4))
    const rx = r * (1.51 - j * 0.075),
      ry = r * (0.37 + 0.14 * sin(t * 0.54 + j))
    const a = t * (0.62 + j * 0.24) + j * 3.2,
      color = j === 1 ? gold : ice
    c.beginPath()
    c.ellipse(0, 0, rx, ry, 0, 0, tau)
    c.strokeStyle = color + '70'
    c.lineWidth = 1
    c.stroke()
    c.beginPath()
    c.ellipse(0, 0, rx, ry, 0, a - 0.57, a)
    c.strokeStyle = color
    c.lineWidth = 1.3
    c.stroke()
    light(c, rx * cos(a), ry * sin(a), r * 0.22, color, 0.7)
    dot(c, rx * cos(a), ry * sin(a), r * 0.037, '#fff')
    c.restore()
  }
  light(c, 0, 0, r * 0.59, accent, 0.67)
  light(c, 0, 0, r * 0.24, '#fff8de', 0.83)
}

// Rotating voxels break away from the observatory and enter the gates.
const corners = Array.from({ length: 8 }, (_, i) => [i & 1 ? 1 : -1, i & 2 ? 1 : -1, i & 4 ? 1 : -1])
const sides = [
  [0, 1, 3, 2],
  [4, 6, 7, 5],
  [0, 4, 5, 1],
  [2, 3, 7, 6],
  [0, 2, 6, 4],
  [1, 5, 7, 3],
]
function cube(c, x, y, s, a, color) {
  const ca = cos(a),
    sa = sin(a),
    cb = cos(a * 0.76),
    sb = sin(a * 0.76)
  const v = corners.map(([px, py, pz]) => {
    const z = pz * ca - px * sa
    return [x + s * (px * ca + pz * sa), y + s * (py * cb - z * sb)]
  })
  for (const [i, face] of sides.entries()) {
    const [p, q, r, u] = face.map((j) => v[j])
    if ((q[0] - p[0]) * (u[1] - p[1]) < (q[1] - p[1]) * (u[0] - p[0])) continue
    c.beginPath()
    c.moveTo(...p)
    c.lineTo(...q)
    c.lineTo(...r)
    c.lineTo(...u)
    c.closePath()
    c.fillStyle = color + ['22', '66', '44', '33', '55', '28'][i]
    c.strokeStyle = color + 'd0'
    c.lineWidth = 0.72
    c.fill()
    c.stroke()
  }
}
function debris(c, w, h, t, { era, scroll, x }) {
  const narrow = w <= 560
  const ay = narrow ? 0.33 : 0.55
  const u = narrow ? 0.5 : 0.242
  // Carry a stream from the brass sphere to each milestone in turn.
  const palette = c.createLinearGradient(w * 0.24, 0, w * 0.95, 0)
  palette.addColorStop(0, '#ffae3a')
  palette.addColorStop(0.23, '#ffe0a8')
  palette.addColorStop(0.55, '#b1b2ff')
  palette.addColorStop(1, '#64ebff')
  c.globalCompositeOperation = 'lighter'
  function trail(f, offset) {
    const a = offset * 0.19 + f * tau * 1.56 - t * 0.76,
      spread = Math.sin(f * PI)
    const px = narrow ? 0.495 - f * 0.33 + f * f * 0.78 : 0.236 + 0.69 * f
    const py = narrow ? 0.255 + 0.47 * f : 0.432 + f * 0.14
    return [
      w * (px + sin(a) * spread * (narrow ? 0.07 : 0.007)),
      h * (py + Math.sin(f * tau) * 0.087 + sin(a) * 0.043 * spread),
    ]
  }
  for (let j = 0; j < 23; j++) {
    c.beginPath()
    for (let k = 0; k <= 110; k++) c.lineTo(...trail(k / 110, j))
    c.strokeStyle = palette
    c.globalAlpha = j % 7 === 0 ? 0.65 : 0.15
    c.lineWidth = j % 7 === 0 ? 1.2 : 0.6
    c.stroke()
  }
  for (let i = 0; i < 110; i++) {
    const f = (points[i][2] + t * 0.14) % 1
    const [px, py] = trail(f, i % 24)
    const size = points[i][1]
    c.globalAlpha = Math.min(1, f * 6, (1 - f) * 5)
    if (i % 9 === 0) {
      cube(c, px, py, 1 + size * 3, i + t * 0.84, f < 0.4 ? '#ffb24b' : '#85ddff')
    } else {
      dot(c, px, py, size * 1.5 + 0.25, '#fffbf2')
      if (i % 3 === 0) light(c, px, py, 8, f < 0.37 ? '#ffac37' : '#66cfff', 0.62)
    }
  }
  c.globalAlpha = 1
  for (let j = 0; j < 5; j++) {
    c.beginPath()
    for (let i = 0; i <= 100; i++) {
      const a = i / 100
      const b = ay + 0.105 * sin(a * 5 + j * 0.085 + t * 0.35) * a + (narrow ? 0.34 * a : -0.22 * a)
      c.lineTo((u + a * (1 - u)) * w, b * h)
    }
    c.strokeStyle = j === 1 ? '#adfaff8c' : '#56c8ff29'
    c.stroke()
  }
  for (let i = 0; i < 115; i++) {
    const [a, b, d] = points[i]
    const f = (a + t * (0.027 + 0.04 * b) + 0.03 * scroll) % 1
    const px = (u + 0.012 + f * (1 - u) + x * 0.03 * d) * w
    const py =
      (ay + (b - 0.5) * (0.29 + 0.42 * f) + sin(a * 60 + t) * 0.038 + (narrow ? 0.26 * f : -0.16 * f)) * h
    c.globalAlpha = Math.min(1, f * 7, (1 - f) * 9) * (0.42 + 0.58 * d)
    const color = f < 0.27 ? '#ffbe65' : f < 0.6 ? '#a6d9ff' : '#52edff'
    if (d > 0.78) cube(c, px, py, h * (d - 0.74) * 0.064 + 1, t * 0.45 + a * 11, color)
    else dot(c, px, py, d * 2 + 0.5, color)
  }
  c.globalAlpha = 1
  light(
    c,
    w * (narrow ? 0.2 + era * 0.3 : 0.435 + era * 0.193),
    h * (narrow ? 0.75 : 0.5),
    w * 0.17,
    ['#fb9b40', '#9079ec', '#33bcff'][era],
    0.24,
  )
}

// The ring origin follows the actual feed of the radio dish, including object-fit cropping.
function signals(c, w, h, t) {
  const factor = Math.max(w / 2021, h / 778)
  const align = w <= 790 ? 0.85 : w <= 1050 ? 0.7 : 0.5
  const cx = 1473 * factor + (w - 2021 * factor) * align
  const cy = 244 * factor + (h - 778 * factor) * 0.5
  c.save()
  c.translate(cx, cy)
  c.rotate(-0.56)
  c.globalCompositeOperation = 'lighter'
  for (let i = 0; i < 4; i++) {
    const d = (t * 0.245 + i * 0.25) % 1
    c.globalAlpha = 0.55 * (1 - d) ** 2
    c.beginPath()
    c.ellipse(0, -d * h * 0.34, 12 + d * h * 0.39, 6 + d * h * 0.11, 0, 0, tau)
    c.strokeStyle = '#ffd39a'
    c.lineWidth = 1.25
    c.stroke()
  }
  light(c, 0, 0, 18, '#ffbc65', 0.64 + 0.32 * sin(t * 5))
  c.restore()
  for (let i = 0; i < 42; i++) {
    const [a, b, d] = points[i]
    light(c, a * w, b * h * 0.53, d * 4 + 0.4, '#b7d8ff', 0.45 + 0.42 * sin(i + t * 1.24))
  }
  const f = (t * 0.19) % 1
  if (f < 0.32) {
    const x = w * (0.67 - f * 0.96),
      y = h * (0.07 + f * 0.58)
    const g = c.createLinearGradient(x, y, x + w * 0.11, y - h * 0.066)
    g.addColorStop(0, '#fff1df')
    g.addColorStop(1, '#78afff00')
    c.globalAlpha = sin((f / 0.32) * PI)
    c.strokeStyle = g
    c.beginPath()
    c.moveTo(x, y)
    c.lineTo(x + w * 0.11, y - h * 0.066)
    c.stroke()
  }
}
function wave(c, w, h, t) {
  c.globalCompositeOperation = 'lighter'
  for (let j = 0; j < 36; j++) {
    const f = j / 36
    c.beginPath()
    for (let i = 0; i <= 140; i++) {
      const u = i / 140
      const a = (sin(u * 19 - t + f * 4) * 0.17 + cos(u * 10 + t * 0.85 - f * 4) * 0.16) * sin(PI * u)
      c.lineTo(w * u, h * (0.5 + a + 0.34 * (f - 0.5)))
    }
    c.lineWidth = 0.93
    c.strokeStyle = j % 5 ? '#ff904754' : '#ffe3afbd'
    c.stroke()
  }
}
function mesh(c, w, h, t) {
  const r = Math.min(w, h) * 0.39
  c.translate(w * 0.53, h * 0.5)
  c.globalCompositeOperation = 'lighter'
  const v = Array.from({ length: 52 }, (_, i) => {
    const y = i / 26 - 1,
      a = t * 0.23 + i * 2.39996,
      d = Math.sqrt(1 - y * y)
    const f = (r * 4) / (4 - d * sin(a))
    return [cos(a) * d * f, y * f, sin(a) * d]
  })
  for (const [x, y, z] of v) {
    c.beginPath()
    for (const [u, b, k] of v) {
      if (Math.hypot(x - u, y - b, r * (z - k)) < r * 0.69) {
        c.moveTo(x, y)
        c.lineTo(u, b)
      }
    }
    c.strokeStyle = z > 0 ? '#8fdcff56' : '#8c9bff24'
    c.stroke()
    light(c, x, y, 9, '#6d9bff', 0.46)
    dot(c, x, y, 1.6 + z, '#b4ebff')
  }
}

// One clock for all chapter artwork. Render only the visible surfaces.
export function init(state) {
  const layers = [starfield, network, debris, signals, wave, mesh]
  const ids = ['constellations', 'network', 'debris', 'signals', 'wave', 'mesh']
  const surfaces = ids.map((id, i) => ({ canvas: document.getElementById(id), draw: layers[i] }))
  document
    .querySelectorAll('.stone canvas')
    .forEach((canvas, i) => surfaces.push({ canvas, draw: crystal(i) }))
  const visible = new Set()
  let last = 0,
    t = 0,
    frame = 0,
    dirty = false,
    mx = 0,
    my = 0,
    x = 0,
    y = 0
  const history = document.querySelector('.history')
  const gates = Array.from(document.querySelectorAll('.gate'))
  function trigger() {
    dirty = true
    if (!frame) frame = requestAnimationFrame(tick)
  }
  const io = new IntersectionObserver((entries) => {
    for (const item of entries) {
      const scene = surfaces.find((s) => s.canvas === item.target)
      if (item.isIntersecting) visible.add(scene)
      else visible.delete(scene)
    }
    trigger()
  })
  const ro = new ResizeObserver((entries) => {
    for (const item of entries) {
      const { width: w, height: h } = item.contentRect
      const scene = surfaces.find((s) => s.canvas === item.target)
      const scale = Math.min(1.6, devicePixelRatio, Math.sqrt(1650000 / Math.max(w * h, 1)))
      Object.assign(scene, { w, h, scale })
      scene.canvas.width = Math.round(w * scale)
      scene.canvas.height = Math.round(h * scale)
    }
    trigger()
  })
  for (const s of surfaces) {
    s.ctx = s.canvas.getContext('2d')
    io.observe(s.canvas)
    ro.observe(s.canvas)
  }
  addEventListener(
    'pointermove',
    (e) => {
      mx = e.clientX / innerWidth - 0.5
      my = e.clientY / innerHeight - 0.5
    },
    { passive: true },
  )
  const surfacing = new IntersectionObserver(
    ([entry]) => {
      surfaces[0].hidden = entry.intersectionRatio > 0.99 || entry.boundingClientRect.bottom >= innerHeight
      trigger()
    },
    { threshold: [0, 0.01, 0.5, 0.99, 1] },
  )
  surfacing.observe(document.querySelector('.hero'))
  document.addEventListener('visibilitychange', trigger)
  function tick(now) {
    frame = 0
    if (document.hidden || !visible.size) return
    const frozen = state()
    if (!dirty && now - last < 32) {
      frame = requestAnimationFrame(tick)
      return
    }
    if (!frozen.still) {
      t += Math.min(0.085, (now - last) / 1000)
      x += (mx - x) * 0.1
      y += (my - y) * 0.1
    }
    last = now
    const rect = history.getBoundingClientRect()
    const scroll = frozen.still
      ? 0
      : Math.min(1, Math.max(-1, (innerHeight / 2 - rect.top - rect.height / 2) / innerHeight))
    const info = { ...frozen, x, y, scroll }
    let active = false
    for (const s of visible) {
      const { ctx: c, w, h, scale } = s
      if (!w || !h || s.hidden) continue
      active = true
      if (s === surfaces[2])
        gates.forEach((g, i) =>
          g.style.setProperty('--lift', (scroll * (i - 1) * 50 + sin(t + i) * 5).toFixed(1) + 'px'),
        )
      c.setTransform(scale, 0, 0, scale, 0, 0)
      c.clearRect(0, 0, w, h)
      c.save()
      s.draw(c, w, h, t, info)
      c.restore()
    }
    dirty = false
    if (!frozen.still && active) frame = requestAnimationFrame(tick)
  }
  return trigger
}
