import { notFound } from 'next/navigation'
import { getProject } from '@/lib/data'
import { getLocale } from '@/lib/locale'
import { coverOf, hasCapture, shortOf, titleOf } from '@/lib/localize'
import { getDictionary, pick, pickList } from '@/lib/i18n'
import { SITE_URL } from '@/lib/site-url'
import { PHONES } from '@/content/covers'
import { paintOf, screensOf } from '@/lib/paint'
import { sizeFor } from '@/lib/title-size'
import { Roll } from '@/components/site/roll'
import { Resize } from '@/components/site/resize'
import { NextProject } from '@/components/site/next-project'

const colours = (p) => paintOf(p.slug, hasCapture(p) ? '' : p.paint)
const absolute = (src) => (src.startsWith('/') ? encodeURI(`${SITE_URL}${src}`) : src)

export async function generateMetadata({ params }) {
  const { slug } = await params
  const [data, locale] = await Promise.all([getProject(slug), getLocale()])
  if (!data) return { title: 'Not found', robots: { index: false } }
  const title = titleOf(data.project, locale)
  const description = shortOf(data.project, locale) || undefined
  return {
    title,
    description,
    alternates: { canonical: `/work/${slug}` },
    openGraph: { type: 'article', url: `/work/${slug}`, title, description, images: [{ url: absolute(coverOf(data.project)), alt: title }] },
  }
}

export default async function ProjectPage({ params }) {
  const { slug } = await params
  const [data, locale] = await Promise.all([getProject(slug), getLocale()])
  if (!data) notFound()
  const { project, next } = data
  const t = getDictionary(locale).project
  const title = titleOf(project, locale)
  const short = shortOf(project, locale)
  const paragraphs = pick(project.description, locale).split(/\n+/).filter((p) => p && p.trim() !== short.trim())
  const phone = project.phone || (PHONES[slug] && `/work/${PHONES[slug]}.webp`)
  const outside = (url) => (/^https?:\/\//.test(url || '') ? url : '')

  return (
    <>
      <main id="main">
        <Roll title={title} size={sizeFor(title)} short={short} paragraphs={paragraphs} features={pickList(project.features, locale)} stack={project.technologies} year={project.year} live={outside(project.liveUrl)} code={outside(project.githubUrl)} password={project.storePassword || ''} screens={screensOf(project, coverOf(project))} paint={colours(project)} t={t} />
        {phone && <Resize wide={coverOf(project)} tall={phone} title={title} t={t} />}
      </main>
      {next && <NextProject href={`/work/${next.slug}`} title={titleOf(next, locale)} size={sizeFor(titleOf(next, locale))} cover={coverOf(next)} paint={colours(next)} label={t.next} />}
    </>
  )
}
