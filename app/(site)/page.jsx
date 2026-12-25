import './night.css'
import { getSiteData } from '@/lib/data'
import { getLocale } from '@/lib/locale'
import { localizeSite } from '@/lib/localize'
import { SITE_URL } from '@/lib/site-url'
import { getContent } from '@/content/site'
import { HashScroll } from '@/components/site/hash-scroll'
import { World } from '@/components/site/world'
import { Hero } from '@/components/site/hero'
import { Dive } from '@/components/site/dive'
import { About } from '@/components/site/about'
import { Selected } from '@/components/site/selected'
import { Archive } from '@/components/site/archive'
import { Experience } from '@/components/site/experience'
import { Capabilities } from '@/components/site/capabilities'
import { Automation } from '@/components/site/automation'
import { Tools } from '@/components/site/tools'
import { OpenSource } from '@/components/site/open-source'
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

// What each service is built with.
const SKILLS = {
  web: 'React, Next.js, TypeScript, Astro, Redux Toolkit, Tailwind CSS, GSAP',
  api: 'Node.js, Express, Nest.js, Laravel, PostgreSQL, MongoDB, Redis, Socket.io',
  auto: 'n8n, RAG, Supabase, Pinecone, WhatsApp, Telegram, Google Workspace',
  mobile: 'React Native, TypeScript, Redux Toolkit',
  shops: 'Shopify, Zid, Webflow',
  care: 'Core Web Vitals, SEO, Docker, GitHub Actions, Jest',
}

export default async function HomePage() {
  const [data, locale] = await Promise.all([getSiteData(), getLocale()])
  const site = localizeSite(data, locale)
  const c = getContent(locale)
  const job = site.experience.find((e) => e.current)
  const now = new Date()

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema(site.profile, job)).replace(/</g, '\\u003c') }} />
      <World />
      <main id="main" className="night" data-tone="ink">
        <Hero c={c.hero} profile={site.profile} locale={locale} />
        <Dive c={c.statement} />
        <About c={c.about} profile={site.profile} job={job} numbers={c.highlights} facts={c.hero.panel} />
        <Experience c={c.experience} items={site.experience} locale={locale} now={now.toISOString()} />
        <Capabilities c={c.capabilities} skills={SKILLS} />
        <Automation c={c.automation} />
        <Tools c={c.tools} projects={site.projects.map(({ slug, title, technologies }) => ({ slug, title, technologies }))} />
        <OpenSource c={c.openSource} />
        <Selected c={c.selected} />
        <Archive c={c.archive} projects={site.projects} stacks={site.filters} />
        <Contact c={c.contact} profile={site.profile} open={c.availability} />
      </main>
      <HashScroll />
    </>
  )
}
