import { getSiteData } from '@/lib/data'
import { getLocale } from '@/lib/locale'
import { localizeSite } from '@/lib/localize'
import { SITE_URL } from '@/lib/site-url'
import { getContent } from '@/content/site'
import { HashScroll } from '@/components/site/hash-scroll'
import { Hero } from '@/components/site/hero'
import { Statement } from '@/components/site/statement'
import { About } from '@/components/site/about'
import { Expertise } from '@/components/site/expertise'
import { Selected } from '@/components/site/selected'
import { Spotlight } from '@/components/site/spotlight'
import { Archive } from '@/components/site/archive'
import { Experience } from '@/components/site/experience'
import { Process } from '@/components/site/process'
import { Capabilities } from '@/components/site/capabilities'
import { Automation } from '@/components/site/automation'
import { Tools } from '@/components/site/tools'
import { Highlights } from '@/components/site/highlights'
import { OpenSource } from '@/components/site/open-source'
import { Availability } from '@/components/site/availability'
import { Contact } from '@/components/site/contact'

export const metadata = { alternates: { canonical: '/' } }

const personSchema = (profile, job) => ({
  '@context': 'https://schema.org',
  '@type': 'ProfilePage',
  mainEntity: {
    '@type': 'Person',
    name: profile.name,
    jobTitle: profile.title,
    url: SITE_URL,
    image: `${SITE_URL}/portrait/fouad.webp`,
    email: `mailto:${profile.email}`,
    address: { '@type': 'PostalAddress', addressLocality: 'Mansoura', addressCountry: 'EG' },
    alumniOf: profile.education.map((e) => ({ '@type': 'EducationalOrganization', name: e.place })),
    ...(job ? { worksFor: { '@type': 'Organization', name: job.company } } : {}),
    knowsAbout: ['React', 'Next.js', 'TypeScript', 'React Native', 'Node.js', 'Nest.js', 'MongoDB', 'PostgreSQL', 'n8n'],
    sameAs: profile.socialLinks.map((s) => s.url),
  },
})

export default async function HomePage() {
  const [data, locale] = await Promise.all([getSiteData(), getLocale()])
  const site = localizeSite(data, locale)
  const c = getContent(locale)
  const job = site.experience.find((e) => e.current)
  const now = new Date()

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema(site.profile, job)).replace(/</g, '\\u003c') }} />
      <main id="main">
        <Hero c={c.hero} profile={site.profile} job={job} locale={locale} projects={site.projects.length} />
        <Statement c={c.statement} />
        <About c={c.about} profile={site.profile} job={job} />
        <Expertise c={c.expertise} />
        <Selected c={c.selected} />
        <Spotlight c={c.spotlight} />
        <Archive c={c.archive} projects={site.projects} stacks={site.filters} />
        <Experience c={c.experience} items={site.experience} locale={locale} now={now.toISOString()} />
        <Process c={c.process} />
        <Capabilities c={c.capabilities} />
        <Automation c={c.automation} />
        <Tools c={c.tools} projects={site.projects.map(({ slug, title, technologies }) => ({ slug, title, technologies }))} />
        <Highlights c={c.highlights} />
        <OpenSource c={c.openSource} />
        <Availability c={c.availability} topics={c.contact.topics} profile={site.profile} locale={locale} />
        <Contact c={c.contact} place={site.profile.location} />
      </main>
      <HashScroll />
    </>
  )
}
