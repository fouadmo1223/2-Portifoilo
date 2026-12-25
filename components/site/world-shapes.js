// The shapes the light can take. Each builder fills positions (a unit box around 0, y up, z towards you),
// colours and point sizes for exactly N points. Points are in random order, so drawing fewer only thins a shape out.

const BLUE = [95, 125, 255]
const PALE = [176, 190, 255]
const ICE = [233, 236, 246]
const SKIN = [243, 184, 147]
const DEEP = [58, 76, 170]
const TAU = Math.PI * 2

// A small seeded generator, so the drawing is the same on every visit.
const seeded = (s) => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }

function canvasOf(img, w, h) {
  const c = typeof OffscreenCanvas === 'undefined' ? Object.assign(document.createElement('canvas'), { width: w, height: h }) : new OffscreenCanvas(w, h)
  const x = c.getContext('2d', { willReadFrequently: true })
  x.drawImage(img, 0, 0, w, h)
  return x.getImageData(0, 0, w, h).data
}
const load = async (src) => createImageBitmap(await (await fetch(src)).blob())

function sheet(N) {
  const pos = new Float32Array(N * 3)
  const col = new Uint8Array(N * 4)
  return { pos, col, put(i, x, y, z, c, size) { pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z; col[i * 4] = c[0]; col[i * 4 + 1] = c[1]; col[i * 4 + 2] = c[2]; col[i * 4 + 3] = size } }
}

// Drawing with parts: every part has a weight (its share of the points) and a function that returns one point on it.
function build(N, parts, seed = 7) {
  const r = seeded(seed)
  const s = sheet(N)
  const total = parts.reduce((a, p) => a + p.w, 0)
  let sum = 0
  const edge = parts.map((p) => (sum += p.w / total))
  for (let i = 0; i < N; i++) {
    const k = r()
    const p = parts[Math.max(0, edge.findIndex((e) => k <= e))]
    const [x, y, z] = p.at(r)
    s.put(i, x + (r() - 0.5) * 0.004, y + (r() - 0.5) * 0.004, z + (r() - 0.5) * 0.004, p.c, p.s ?? 90)
  }
  return s
}
const line = (a, b, c, w = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), s) => ({ w, c, s, at: (r) => { const t = r(); return a.map((v, i) => v + (b[i] - v) * t) } })
const fill = (x, y, w, h, z, c, k = 1.4, s) => ({ w: w * h * k * 6, c, s, at: (r) => [x + r() * w, y - r() * h, z] })
const frame = (x, y, w, h, z, c, k = 1, s) => ({ w: (w + h) * 2 * k, c, s, at: (r) => { const t = r() * (w + h) * 2; return t < w ? [x + t, y, z] : t < w + h ? [x + w, y - (t - w), z] : t < 2 * w + h ? [x + (t - w - h), y - h, z] : [x, y - (t - 2 * w - h), z] } })
const box = (x, y, w, h, z, d, c, k = 1, face = 0.5) => [frame(x, y, w, h, z, c, k), frame(x, y, w, h, z - d, c, k * 0.8), ...[[x, y], [x + w, y], [x, y - h], [x + w, y - h]].map(([a, b]) => line([a, b, z], [a, b, z - d], c, d * k)), fill(x, y, w, h, z, c, face, 60)]
const ring = (cx, cy, z, rx, ry, c, k = 1, flat = false, from = 0, to = TAU, s) => ({ w: ((rx + ry) / 2) * (to - from) * k, c, s, at: (r) => { const t = from + r() * (to - from); return flat ? [cx + Math.cos(t) * rx, cy, z + Math.sin(t) * ry] : [cx + Math.cos(t) * rx, cy + Math.sin(t) * ry, z] } })
const ball = (cx, cy, cz, q, c, k = 1, s) => ({ w: q * 6 * k, c, s, at: (r) => { const u = r() * 2 - 1; const t = r() * TAU; const m = Math.sqrt(1 - u * u) * q; return [cx + Math.cos(t) * m, cy + u * q, cz + Math.sin(t) * m] } })
const tube = (cx, y, cz, q, h, c, k = 1, s) => ({ w: h * q * 9 * k, c, s, at: (r) => { const t = r() * TAU; return [cx + Math.cos(t) * q, y - r() * h, cz + Math.sin(t) * q] } })

const objects = {
  // A browser window with a dashboard standing off the page.
  web: () => [
    ...box(-0.5, 0.33, 1, 0.66, 0, 0.06, BLUE, 1.5, 0.22),
    line([-0.5, 0.25, 0], [0.5, 0.25, 0], BLUE), ...[SKIN, PALE, BLUE].map((c, i) => ball(-0.455 + i * 0.045, 0.29, 0.01, 0.012, c, 2.4)),
    fill(-0.47, 0.22, 0.15, 0.51, 0.02, DEEP, 1), ...[0, 1, 2, 3, 4].map((i) => fill(-0.45, 0.18 - i * 0.07, 0.11, 0.022, 0.05, i === 1 ? SKIN : PALE, 5)),
    ...[0, 1, 2].flatMap((i) => [frame(-0.28 + i * 0.255, 0.21, 0.23, 0.13, 0.07, ICE, 1), fill(-0.26 + i * 0.255, 0.18, 0.09, 0.025, 0.08, ICE, 6), fill(-0.26 + i * 0.255, 0.135, 0.17, 0.014, 0.08, BLUE, 5)]),
    ...[0.1, 0.16, 0.13, 0.22, 0.19, 0.27].flatMap((h, i) => box(-0.27 + i * 0.075, -0.27 + h, 0.045, h, 0.12, 0.06, i === 5 ? SKIN : BLUE, 0.7, 3)),
    ring(0.35, -0.13, 0.12, 0.105, 0.105, DEEP, 2), ring(0.35, -0.13, 0.13, 0.105, 0.105, SKIN, 5, false, -0.6, 3.4), ring(0.35, -0.13, 0.12, 0.075, 0.075, BLUE, 1.5),
  ],
  // A database, with requests circling it.
  api: () => [
    ...[0.32, 0.06, -0.2].flatMap((y, i) => [
      tube(0, y, 0, 0.27, 0.19, i === 1 ? PALE : BLUE, 1, 70), ring(0, y, 0, 0.27, 0.27, ICE, 3.4, true), ring(0, y - 0.19, 0, 0.27, 0.27, BLUE, 2.4, true),
      ...[0, 1, 2].map((k) => ball(-0.13 + k * 0.05, y - 0.1, 0.235, 0.012, k ? PALE : SKIN, 5)), fill(0.03, y - 0.09, 0.11, 0.018, 0.25, ICE, 5),
    ]),
    { w: 0.3, c: BLUE, at: (r) => { const t = r() * TAU; const q = 0.27 * Math.sqrt(r()); return [Math.cos(t) * q, 0.32, Math.sin(t) * q] } },
    ring(0, 0.04, 0, 0.5, 0.42, DEEP, 1.4, true), ...[0.4, 1.7, 2.9, 4.1, 5.4].map((t, i) => ball(Math.cos(t) * 0.5, 0.04, Math.sin(t) * 0.42, 0.022, i % 2 ? SKIN : ICE, 3)),
  ],
  // An agent in the middle, passing work between its tools.
  auto: () => {
    const n = [[-0.44, 0.02, 0, 0.06, SKIN], [0, 0.02, 0.06, 0.13, BLUE], [0.4, 0.3, -0.04, 0.055, ICE], [0.46, 0.02, 0.08, 0.055, PALE], [0.4, -0.27, -0.02, 0.055, ICE], [-0.17, -0.36, 0.1, 0.045, PALE], [0.13, -0.38, 0.12, 0.045, PALE], [-0.2, 0.34, -0.08, 0.045, SKIN]]
    return [...n.map(([x, y, z, q, c]) => ball(x, y, z, q, c, q > 0.1 ? 2 : 1.6)), ring(0, 0.02, 0.06, 0.18, 0.18, PALE, 1.4), ring(0, 0.02, 0.06, 0.2, 0.2, BLUE, 1.6, true),
      ...n.filter((_, i) => i !== 1).map(([x, y, z, , c]) => ({ w: 0.5, c: c === ICE ? BLUE : c, at: (r) => { const t = r(); const b = Math.sin(t * Math.PI) * 0.05; return [x * t, 0.02 + (y - 0.02) * t + b, 0.06 + (z - 0.06) * t] } }))]
  },
  mobile: () => [
    ...box(-0.25, 0.5, 0.5, 1, 0.03, 0.06, BLUE, 1.9, 0.12), frame(-0.228, 0.478, 0.456, 0.956, 0.035, PALE, 1), fill(-0.06, 0.46, 0.12, 0.02, 0.045, ICE, 6),
    fill(-0.2, 0.41, 0.4, 0.24, 0.05, DEEP, 1.2), ring(0, 0.29, 0.07, 0.07, 0.07, SKIN, 3), ...[0, 1, 2].flatMap((i) => [frame(-0.2, 0.13 - i * 0.14, 0.4, 0.11, 0.06, PALE, 0.8), fill(-0.18, 0.11 - i * 0.14, 0.07, 0.07, 0.07, i === 1 ? SKIN : BLUE, 4), fill(-0.08, 0.1 - i * 0.14, 0.2, 0.016, 0.07, ICE, 5), fill(-0.08, 0.06 - i * 0.14, 0.13, 0.012, 0.07, BLUE, 5)]),
    fill(-0.2, -0.34, 0.4, 0.075, 0.1, SKIN, 4), line([-0.07, -0.45, 0.05], [0.07, -0.45, 0.05], ICE, 0.3),
    ...box(0.17, 0.3, 0.3, 0.11, 0.2, 0.03, ICE, 1, 0.8), fill(0.2, 0.26, 0.17, 0.02, 0.21, SKIN, 5), ...box(-0.46, -0.06, 0.28, 0.1, 0.17, 0.03, BLUE, 1, 0.8), fill(-0.43, -0.1, 0.15, 0.018, 0.18, ICE, 5),
  ],
  shops: () => {
    const A = [[-0.3, 0.2], [0.3, 0.2], [0.37, -0.46], [-0.37, -0.46]]
    const side = (z, c, k) => A.map((a, i) => line([...a, z], [...A[(i + 1) % 4], z], c, k))
    const wall = (z, c, w) => ({ w, c, s: 60, at: (r) => { const t = r(); const q = 0.3 + t * 0.07; return [(r() * 2 - 1) * q, 0.2 - t * 0.66, z] } })
    return [...side(0.12, ICE, 1), ...side(-0.12, BLUE, 0.8), ...A.map((a) => line([...a, 0.12], [...a, -0.12], PALE, 0.35)), wall(0.12, BLUE, 2.2), wall(-0.12, DEEP, 0.8),
      ring(0, 0.2, 0.12, 0.15, 0.25, SKIN, 5, false, 0, Math.PI), ring(0, 0.2, -0.12, 0.15, 0.25, PALE, 3, false, 0, Math.PI), ball(-0.15, 0.17, 0.125, 0.014, SKIN, 5), ball(0.15, 0.17, 0.125, 0.014, SKIN, 5),
      ring(0, -0.05, 0.135, 0.13, 0.12, ICE, 5, false, Math.PI, TAU), ...[-0.13, 0.13].map((x) => ball(x, -0.05, 0.135, 0.014, ICE, 4))]
  },
  // A gauge close to the top of its range.
  care: () => {
    const a = (t) => Math.PI * (1.18 - t * 1.36)
    const tick = Array.from({ length: 41 }, (_, i) => { const t = a(i / 40); const q = i % 5 ? 0.41 : 0.375; return line([Math.cos(t) * q, Math.sin(t) * q - 0.08, 0.02], [Math.cos(t) * 0.44, Math.sin(t) * 0.44 - 0.08, 0.02], i > 32 ? SKIN : ICE, i % 5 ? 0.06 : 0.16) })
    const n = a(0.9)
    return [ring(0, -0.08, 0, 0.5, 0.5, BLUE, 2.4, false, a(1), a(0)), ring(0, -0.08, -0.07, 0.5, 0.5, DEEP, 1.4, false, a(1), a(0)), { w: 1.7, c: DEEP, s: 60, at: (r) => { const t = a(r()); return [Math.cos(t) * 0.5, Math.sin(t) * 0.5 - 0.08, -r() * 0.07] } },
      ...[0, 1, 2, 3].map((k) => ring(0, -0.08, 0.03, 0.29 + k * 0.012, 0.29 + k * 0.012, SKIN, 1.8, false, n, a(0))), ring(0, -0.08, 0.03, 0.3, 0.3, DEEP, 1, false, a(1), n), ...tick,
      ...[-0.012, 0, 0.012].map((d) => line([d, -0.08, 0.08], [Math.cos(n) * 0.36, Math.sin(n) * 0.36 - 0.08, 0.08], ICE, 0.5)), ball(0, -0.08, 0.08, 0.035, SKIN, 3), ...[0, 1, 2].map((i) => fill(-0.13, -0.26 - i * 0.05, 0.26 - i * 0.05, 0.02, 0.04, i ? BLUE : ICE, 6))]
  },
  // Your message, on its way.
  plane: () => {
    const P = [[0.5, 0.2, 0], [-0.5, 0.12, 0.34], [-0.3, -0.06, 0.05], [-0.24, -0.34, 0], [-0.3, -0.06, -0.05], [-0.5, 0.12, -0.34]]
    const tri = (a, b, c, col, w) => ({ w, c: col, at: (r) => { let u = r(); let v = r(); if (u + v > 1) { u = 1 - u; v = 1 - v } return a.map((x, i) => x + (b[i] - x) * u + (c[i] - x) * v) } })
    return [tri(P[0], P[1], P[2], BLUE, 2), tri(P[0], P[4], P[5], BLUE, 2), tri(P[0], P[2], P[3], SKIN, 1), tri(P[0], P[4], P[3], PALE, 1), ...[[0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [1, 2], [2, 3], [3, 4], [4, 5]].map(([a, b]) => line(P[a], P[b], ICE, 0.45))]
  },
}

async function portrait(N, base) {
  const img = await load(`${base}/portrait/cut.webp`)
  const probe = canvasOf(img, 100, 100)
  let hit = 0
  for (let i = 3; i < probe.length; i += 4) if (probe[i] > 140) hit++
  // The finest grid whose dots all fit in the budget, so the picture has no holes.
  let G = Math.ceil(Math.sqrt(N / (hit / 1e4))) + 3
  let px
  let found
  do {
    G -= 2
    px = canvasOf(img, G, G)
    found = []
    for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) if (px[(y * G + x) * 4 + 3] > 140) found.push(y * G + x)
  } while (found.length > N)
  const r = seeded(3)
  for (let i = found.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [found[i], found[j]] = [found[j], found[i]] }
  const s = sheet(N)
  for (let i = 0; i < N; i++) {
    const k = found[i % found.length]
    const y = Math.floor(k / G)
    const x = k % G
    const c = [px[k * 4], px[k * 4 + 1], px[k * 4 + 2]]
    const lum = (c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11) / 255
    // Every other row steps half a dot, like a printed photograph.
    s.put(i, (x + (y % 2) * 0.5) / G - 0.5, 0.5 - y / G, (lum - 0.3) * 0.05, c, i < found.length ? 200 : 0)
  }
  return { ...s, dot: 1.3 / (G * (200 / 255)) }
}

async function globe(N, base) {
  const W = 720
  const H = 360
  const px = canvasOf(await load(`${base}/world.png`), W, H)
  const r = seeded(11)
  const s = sheet(N)
  const at = (lat, lon, q = 0.5) => { const a = (lat * Math.PI) / 180; const b = (lon * Math.PI) / 180; return [Math.cos(a) * Math.sin(b) * q, Math.sin(a) * q, Math.cos(a) * Math.cos(b) * q] }
  const home = [31.04, 31.38]
  const ends = [[24.71, 46.68], [21.49, 39.19], [25.2, 55.27], [52.52, 13.4], [51.5, -0.12]]
  const beacon = Math.round(N * 0.025)
  const arcs = Math.round(N * 0.06)
  for (let i = 0; i < N; i++) {
    if (i % 40 === 0 && i / 40 < beacon) { // the pin over Mansoura
      const t = r()
      const p = at(home[0] + (r() - 0.5) * 2.2 * (1 - t), home[1] + (r() - 0.5) * 2.2 * (1 - t), 0.5 + t * 0.11)
      s.put(i, ...p, SKIN, 150); continue
    }
    if (i % 16 === 1 && i / 16 < arcs) {
      const e = ends[Math.floor(r() * ends.length)]
      const t = r()
      const a = at(...home)
      const b = at(...e)
      const m = a.map((v, k) => v + (b[k] - v) * t)
      const l = Math.hypot(...m)
      const q = 0.5 + Math.sin(t * Math.PI) * 0.07
      s.put(i, ...m.map((v) => (v / l) * q), SKIN, 100); continue
    }
    for (;;) {
      const u = r() * 2 - 1
      const lon = r() * 360 - 180
      const lat = (Math.asin(u) * 180) / Math.PI
      const land = px[(Math.min(H - 1, Math.floor(90 * 2 - lat * 2)) * W + Math.floor((lon + 180) * 2)) * 4] > 120
      if (!land && r() > 0.085) continue
      s.put(i, ...at(lat, lon), land ? (r() > 0.75 ? ICE : BLUE) : DEEP, land ? 105 : 60)
      break
    }
  }
  return s
}

// A sheet of light seen from just above; the shader makes it roll.
function wave(N) {
  const r = seeded(5)
  const s = sheet(N)
  for (let i = 0; i < N; i++) {
    const z = -(r() ** 0.8) * 2.6 + 0.5
    s.put(i, (r() - 0.5) * (1.3 + (0.5 - z) * 1.1), 0, z, r() > 0.985 ? SKIN : r() > 0.7 ? PALE : BLUE, 70 + r() * 60)
  }
  return s
}
function tunnel(N) {
  const r = seeded(9)
  const s = sheet(N)
  for (let i = 0; i < N; i++) {
    const t = r() * TAU
    const q = 0.62 + r() ** 2 * 0.9
    s.put(i, Math.cos(t) * q, Math.sin(t) * q, -r() * 5, r() > 0.8 ? ICE : BLUE, i % 3 ? 0 : 60 + r() * 110)
  }
  return s
}
function dust(N) {
  const r = seeded(13)
  const s = sheet(N)
  for (let i = 0; i < N; i++) s.put(i, (r() - 0.5) * 2.2, (r() - 0.5) * 1.7, -r() * 1.4 + 0.25, r() > 0.93 ? SKIN : r() > 0.6 ? ICE : BLUE, i % 26 ? 0 : 40 + r() * 80)
  return s
}

export async function makeShape(key, N, base = '') {
  if (key === 'portrait') return portrait(N, base)
  if (key === 'globe') return globe(N, base)
  if (key === 'wave') return wave(N)
  if (key === 'tunnel') return tunnel(N)
  if (key === 'dust') return dust(N)
  return build(N, objects[key]())
}
