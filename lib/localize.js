import { pick, pickList } from './i18n'
import { COVERS, REPLACED, TITLES } from '@/content/covers'

// A fresh capture stands in for an old cover until a new one is uploaded in the dashboard.
export const hasCapture = (p) => Boolean(COVERS[p.slug]) && (p.thumbnail === REPLACED[p.slug] || p.thumbnail.startsWith('/work/'))
export const coverOf = (p) => (hasCapture(p) ? `/work/${COVERS[p.slug]}.webp` : p.thumbnail)
export const titleOf = (p, locale) => pick(TITLES[p.slug] ?? p.title, locale)

// Stored summaries were cut at a fixed length, some in the middle of a sentence. Keep the whole sentences.
export const shortOf = (p, locale) => {
  const text = pick(p.shortDescription, locale).trim()
  if (text.length < 120 || /[.!?…؟]["')»]?$/.test(text)) return text
  const end = Math.max(...['. ', '! ', '? ', '؟ '].map((m) => text.lastIndexOf(m)))
  return end > 40 ? text.slice(0, end + 1) : `${text.replace(/[\s،,;:]+\S*$/, '')}…`
}

// Some projects were added twice, from two dashboards. The same live address and repository means the same project.
function unique(projects) {
  const seen = new Set()
  return projects.filter((p) => {
    const key = p.liveUrl && p.githubUrl ? `${p.liveUrl}|${p.githubUrl}`.replace(/\/+(?=\||$)/g, '').toLowerCase() : p.slug
    return seen.has(key) ? false : seen.add(key)
  })
}

const project = (p, locale) => ({
  id: p._id,
  slug: p.slug,
  title: titleOf(p, locale),
  short: shortOf(p, locale),
  category: p.category,
  filters: p.filters ?? [],
  technologies: p.technologies ?? [],
  year: p.year ?? null,
  thumbnail: coverOf(p),
  paint: hasCapture(p) ? '' : p.paint || '',
  liveUrl: p.liveUrl,
  githubUrl: p.githubUrl,
  storePassword: p.storePassword || '',
  featured: p.featured,
})

// Turns { en, ar } documents into plain strings for one language,
// so client components receive small, ready-to-render props.
export function localizeSite(data, locale) {
  const p = data.profile
  return {
    profile: {
      name: pick(p.name, locale),
      title: pick(p.title, locale),
      stack: p.stack,
      introduction: pick(p.introduction, locale),
      biography: pick(p.biography, locale),
      philosophy: pick(p.philosophy, locale),
      email: p.email,
      phones: p.phones ?? [],
      location: pick(p.location, locale),
      timezone: p.timezone || 'Africa/Cairo',
      cvUrl: p.cvUrl,
      available: p.available !== false,
      education: (p.education ?? []).map((e) => ({ title: pick(e.title, locale), place: pick(e.place, locale), period: pick(e.period, locale) })),
      socialLinks: p.socialLinks ?? [],
    },
    projects: unique(data.projects).map((x) => project(x, locale)),
    filters: (data.filters ?? []).map((f) => ({ key: f.key, label: f.label })),
    experience: data.experience.map((e) => ({
      id: e._id,
      company: pick(e.company, locale),
      position: pick(e.position, locale),
      location: pick(e.location, locale),
      description: pick(e.description, locale),
      achievements: pickList(e.achievements, locale),
      start: e.startDate,
      end: e.endDate,
      current: e.current,
      technologies: e.technologies ?? [],
    })),
  }
}
