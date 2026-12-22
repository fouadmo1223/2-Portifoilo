import DARK from '@/content/paint.json'
import SCREENS from '@/content/screens.json'
import { COVERS } from '@/content/covers'
import { cloudinaryLoader, isCloudinary } from './image'

// Colours chosen by hand for the leading projects; the rest take theirs from their own cover.
const HAND = {
  wyngo: { bg: '#dfe84f', fg: '#0d1030', soft: '#3a3f4e', rule: '#0d103047' },
  nourscene: { bg: '#351a47', fg: '#f6effb', soft: '#cdb8dc', rule: '#ffffff40' },
  'souq-front': { bg: '#7a2c27', fg: '#fbf5ec', soft: '#ecccc0', rule: '#ffffff47' },
  'al-nasr-store': { bg: '#f3cd2e', fg: '#101633', soft: '#454024', rule: '#10163347' },
  'al-nujoom': { bg: '#0f4a50', fg: '#effaf9', soft: '#b5d6d6', rule: '#ffffff42' },
  marginalia: { bg: '#13262c', fg: '#eef1ee', soft: '#a9bbbd', rule: '#ffffff38' },
}
export const paintOf = (slug) => HAND[slug] ?? { bg: DARK[slug] ?? '#1a2350', fg: '#eef0f7', soft: '#c0c6d8', rule: '#ffffff3d' }

// Every screen we hold for a project, as addresses a canvas can draw.
export function screensOf(project, cover) {
  const name = COVERS[project.slug] ?? project.slug
  const n = SCREENS[name] ?? 0
  const own = n > 1 ? Array.from({ length: n }, (_, i) => `/work/roll/${name}-${i + 1}.webp`) : [cover, ...(project.gallery ?? [])]
  return own.filter(Boolean).map((src) => (isCloudinary(src) ? cloudinaryLoader({ src, width: 1200 }) : src.startsWith('/work/') ? src : `/_next/image?url=${encodeURIComponent(src)}&w=1200&q=75`))
}
