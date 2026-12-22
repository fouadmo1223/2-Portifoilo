// Prepares the project pages: a colour for each project taken from its own cover, and the screens for its roll.
// Usage: node scripts/paint.mjs [folder with <name>-<n>.png captures]
import { existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs'
import sharp from 'sharp'
import { COVERS } from '../content/covers.js'

const hsl = (r, g, b) => { r /= 255; g /= 255; b /= 255; const M = Math.max(r, g, b), m = Math.min(r, g, b), d = M - m, l = (M + m) / 2; return [d ? ((M === r ? (g - b) / d + 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4) % 6) * 60 : 0, d ? d / (1 - Math.abs(2 * l - 1)) : 0, l] }
const hex = (h, s, l) => { const a = s * Math.min(l, 1 - l); return `#${[0, 8, 4].map((n) => { const k = (n + h / 30) % 12; return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, '0') }).join('')}` }

const colours = {}
for (const [slug, name] of Object.entries(COVERS)) {
  const { data } = await sharp(`public/work/${name}.webp`).resize(64, 40).removeAlpha().raw().toBuffer({ resolveWithObject: true })
  const bins = Array.from({ length: 24 }, () => 0)
  for (let i = 0; i < data.length; i += 3) { const [h, s, l] = hsl(data[i], data[i + 1], data[i + 2]); bins[Math.floor(h / 15) % 24] += s * (1 - Math.abs(2 * l - 1)) }
  const top = bins.indexOf(Math.max(...bins))
  const strong = bins[top] > 40
  colours[slug] = hex(strong ? top * 15 + 7.5 : 228, strong ? 0.6 : 0.2, 0.19)
}
writeFileSync('content/paint.json', `${JSON.stringify(colours, null, 1)}\n`)

const from = process.argv[2]
mkdirSync('public/work/roll', { recursive: true })
if (from && existsSync(from)) await Promise.all(readdirSync(from).filter((f) => /-\d\.png$/.test(f)).map((f) => sharp(`${from}/${f}`).resize({ width: 1200 }).webp({ quality: 70 }).toFile(`public/work/roll/${f.replace('.png', '.webp')}`)))
const count = {}
for (const f of readdirSync('public/work/roll')) { const [, name, n] = f.match(/^(.+)-(\d)\.webp$/) ?? []; if (name) count[name] = Math.max(count[name] ?? 0, +n) }
// The cover is always the first screen: it is the best picture of the top of the page.
await Promise.all(Object.keys(count).filter((n) => existsSync(`public/work/${n}.webp`)).map((n) => sharp(`public/work/${n}.webp`).resize({ width: 1200 }).webp({ quality: 74 }).toFile(`public/work/roll/${n}-1.webp`)))
writeFileSync('content/screens.json', `${JSON.stringify(count, null, 1)}\n`)
console.log(Object.keys(colours).length, 'colours', count)
