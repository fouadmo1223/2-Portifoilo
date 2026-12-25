import { isCloudinary } from './image'

// A deep page colour taken from an uploaded cover. Cloudinary sends a tiny uncompressed copy, so no image library is needed.
// Returns undefined when the colour cannot be read, which leaves the stored one alone.
export async function colourOfCover(src) {
  if (!isCloudinary(src)) return undefined
  try {
    const res = await fetch(src.replace('/image/upload/', '/image/upload/w_32,h_20,c_fill,f_bmp/'), { signal: AbortSignal.timeout(6000) })
    if (!res.ok) return undefined
    const b = Buffer.from(await res.arrayBuffer())
    if (b.toString('latin1', 0, 2) !== 'BM') return undefined
    const [start, w, h, size] = [b.readUInt32LE(10), b.readInt32LE(18), Math.abs(b.readInt32LE(22)), b.readUInt16LE(28) / 8]
    if (size < 3) return undefined
    const row = Math.ceil((w * size) / 4) * 4
    const bins = Array.from({ length: 24 }, () => [0, 0])
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = start + y * row + x * size
      const [bl, g, r] = [b[i] / 255, b[i + 1] / 255, b[i + 2] / 255]
      const hi = Math.max(r, g, bl); const c = hi - Math.min(r, g, bl)
      if (c < 0.08) continue
      const hue = (((hi === r ? (g - bl) / c : hi === g ? (bl - r) / c + 2 : (r - g) / c + 4) + 6) % 6) * 60
      const bin = bins[Math.floor(hue / 15) % 24]
      bin[0] += c; bin[1] += hue * c
    }
    const best = bins.reduce((a, x) => (x[0] > a[0] ? x : a))
    return best[0] < w * h * 0.012 ? hex(228, 0.2, 0.19) : hex(best[1] / best[0], 0.6, 0.19)
  } catch { return undefined }
}

function hex(h, s, l) {
  const a = s * Math.min(l, 1 - l)
  return `#${[0, 8, 4].map((n) => { const k = (n + h / 30) % 12; return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, '0') }).join('')}`
}
