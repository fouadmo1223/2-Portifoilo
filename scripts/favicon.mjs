// Builds the browser and phone icons from the illustrated portrait (made by scripts/figure.mjs): node scripts/favicon.mjs
import { writeFile } from 'node:fs/promises'
import sharp from 'sharp'

const head = await sharp('public/figure.webp').extract({ left: 40, top: 30, width: 1190, height: 1190 }).png().toBuffer()
const corners = (s) => Buffer.from(`<svg width="${s}" height="${s}"><rect width="${s}" height="${s}" rx="${s * 0.21}"/></svg>`)
const face = async (size, round = true) => {
  const small = await sharp(head).resize(size, size).sharpen({ sigma: size < 64 ? 0.6 : 0.3 }).png().toBuffer()
  return round ? sharp(small).composite([{ input: corners(size), blend: 'dest-in' }]).png({ compressionLevel: 9 }).toBuffer() : small
}

// An .ico is a small table followed by the PNG files themselves.
function ico(files) {
  const table = Buffer.alloc(6 + files.length * 16)
  table.writeUInt16LE(1, 2)
  table.writeUInt16LE(files.length, 4)
  let at = table.length
  files.forEach(([size, png], i) => {
    const o = 6 + i * 16
    table.writeUInt8(size, o)
    table.writeUInt8(size, o + 1)
    table.writeUInt16LE(1, o + 4)
    table.writeUInt16LE(32, o + 6)
    table.writeUInt32LE(png.length, o + 8)
    table.writeUInt32LE(at, o + 12)
    at += png.length
  })
  return Buffer.concat([table, ...files.map((f) => f[1])])
}

await writeFile('app/favicon.ico', ico(await Promise.all([16, 32, 48].map(async (s) => [s, await face(s)]))))
await writeFile('app/icon.png', await face(192))
// Phones round the corners themselves.
await writeFile('app/apple-icon.png', await face(180, false))
