import { getPublishedSlugs } from '@/lib/data'

import { SITE_URL as base } from '@/lib/site-url'

export default async function sitemap() {
  let projects = []
  try { projects = await getPublishedSlugs() } catch {}
  return [
    { url: base, changeFrequency: 'weekly', priority: 1 },
    ...projects.map((p) => ({ url: `${base}/work/${p.slug}`, lastModified: p.updatedAt, priority: 0.7 })),
  ]
}
