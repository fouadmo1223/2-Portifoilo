// Prepares the local pictures: a tiny blurred preview for each, and a 640px copy in a `640` folder beside it.
// Run after adding pictures to public/work or public/portrait: node scripts/pictures.mjs
import { mkdirSync, readdirSync, writeFileSync } from 'node:fs'
import sharp from 'sharp'

const files = [...readdirSync('public/work').map((f) => `/work/${f}`), '/portrait/fouad.webp'].filter((f) => f.endsWith('.webp'))
for (const dir of ['work', 'portrait']) mkdirSync(`public/${dir}/640`, { recursive: true })
const entries = await Promise.all(files.map(async (f) => {
  await sharp(`public${f}`).resize({ width: 640, withoutEnlargement: true }).webp({ quality: 74 }).toFile(`public${f.replace(/\/([^/]+)$/, '/640/$1')}`)
  const tiny = await sharp(`public${f}`).resize(12).webp({ quality: 40 }).toBuffer()
  return [f, `data:image/webp;base64,${tiny.toString('base64')}`]
}))
writeFileSync('content/blur.json', `${JSON.stringify(Object.fromEntries(entries), null, 1)}\n`)
console.log(`${entries.length} pictures`)
