// The illustrated portrait on the business card, traced from the real photo into flat tones: node scripts/figure.mjs [out]
// Shapes come only from the photo. Nothing about the face is redrawn.
import sharp from 'sharp'

const out = process.argv[2] ?? 'public/figure.webp'
const BOX = { left: 556, top: 22, width: 624, height: 700 }
const { data, info } = await sharp('public/portrait/fouad-cut.webp').extract(BOX).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
const W = info.width, H = info.height, N = W * H
let src = new Float32Array(N * 4)
for (let i = 0; i < N * 4; i++) src[i] = data[i] / 255

// Smooth inside each shape while keeping its edges, so tones become clean areas instead of noise.
const smooth = (from, R, range) => {
  const to = new Float32Array(from.length)
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 4
    let r = 0, g = 0, b = 0, n = 0
    for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) {
      const X = x + dx, Y = y + dy
      if (X < 0 || Y < 0 || X >= W || Y >= H) continue
      const j = (Y * W + X) * 4
      if (from[j + 3] < 0.4) continue
      const d = (from[i] - from[j]) ** 2 + (from[i + 1] - from[j + 1]) ** 2 + (from[i + 2] - from[j + 2]) ** 2
      const w = Math.exp(-(dx * dx + dy * dy) / (R * R) - d / range)
      r += from[j] * w; g += from[j + 1] * w; b += from[j + 2] * w; n += w
    }
    to[i] = n ? r / n : from[i]; to[i + 1] = n ? g / n : from[i + 1]; to[i + 2] = n ? b / n : from[i + 2]; to[i + 3] = from[i + 3]
  }
  return to
}
for (const [R, range] of [[3, 0.008], [3, 0.006], [3, 0.004]]) src = smooth(src, R, range)

const S = 4
const big = await sharp(Buffer.from(src.map((v) => Math.min(255, Math.max(0, v * 255)))), { raw: { width: W, height: H, channels: 4 } }).resize(W * S, H * S, { kernel: 'cubic' }).blur(2.6).raw().toBuffer()
const hex = (h) => [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16))
const SKIN = [[0.17, '#141a33'], [0.24, '#3b2430'], [0.315, '#7d4336'], [0.4, '#b86f4d'], [0.5, '#df9b72'], [0.635, '#f3b893'], [9, '#ffd3b3']].map(([t, c]) => [t, hex(c)])
const WOOL = [[0.3, '#1b2550'], [0.5, '#8f9ccb'], [0.66, '#ccd4ec'], [9, '#ffffff']].map(([t, c]) => [t, hex(c)])
const DARK = [[0.055, '#0c1020'], [0.1, '#151b38'], [0.16, '#232e63'], [9, '#3a4a94']].map(([t, c]) => [t, hex(c)])
const flat = Buffer.alloc(W * S * H * S * 4)
for (let i = 0; i < flat.length; i += 4) {
  const r = big[i] / 255, g = big[i + 1] / 255, b = big[i + 2] / 255
  const l = r * 0.3 + g * 0.59 + b * 0.11
  const warm = r - b
  const y = i / 4 / (W * S) / S // the fleece starts below the ear; anything pale above it is only the rim of the cut-out
  const x = (i / 4 % (W * S)) / S
  const wool = l > 0.24 && (x < 130 ? y > 395 : y > 520)
  const tones = warm > 0.075 ? SKIN : wool ? WOOL : DARK
  const c = tones.find(([t]) => l < t)[1]
  flat[i] = c[0]; flat[i + 1] = c[1]; flat[i + 2] = c[2]; flat[i + 3] = big[i + 3] > 170 ? 255 : 0
}
const figure = await sharp(flat, { raw: { width: W * S, height: H * S, channels: 4 } }).resize(W * 2, H * 2, { kernel: 'lanczos3' }).png().toBuffer()
await sharp({ create: { width: W * 2, height: H * 2, channels: 4, background: '#6c88ff' } }).composite([{ input: figure }]).webp({ quality: 88 }).toFile(out)
