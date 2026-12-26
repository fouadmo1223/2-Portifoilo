import { getLocale } from '@/lib/locale'
import { getContent } from '@/content/site'
import { getIndex, CLASSIC_URL } from '@/content/sections'
import { LocaleProvider } from '@/components/site/locale-provider'
import { SmoothScroll } from '@/components/motion/smooth-scroll'
import { PageTransition } from '@/components/site/page-transition'
import { Nav } from '@/components/site/nav'
import { Footer } from '@/components/site/footer'
import { getSiteData } from '@/lib/data'
import { localizeSite, titleOf } from '@/lib/localize'
import { Cursor } from '@/components/site/cursor'
import { Splash } from '@/components/site/splash'
import { Chatbot } from '@/components/site/chatbot'
import { hasCapture } from '@/lib/localize'

export default async function SiteLayout({ children }) {
  const [data, locale] = await Promise.all([getSiteData(), getLocale()])
  const { profile } = localizeSite(data, locale)
  const c = getContent(locale)
  const sections = getIndex(c, locale)
  return (
    <LocaleProvider locale={locale}>
      <Splash name={profile.name} rtl={locale === 'ar'} />
      <SmoothScroll>
        <PageTransition names={Object.fromEntries(data.projects.map((p) => [p.slug, titleOf(p, locale)]))} paints={Object.fromEntries(data.projects.filter((p) => p.paint && !hasCapture(p)).map((p) => [p.slug, p.paint]))} sections={sections} home={locale === 'ar' ? 'فؤاد محمد' : 'Fouad Mohamed'}>
          <Nav sections={sections} classic={CLASSIC_URL} email={profile.email} />
          {children}
          <Footer profile={profile} sections={sections} closing={c.contact.closing} cv={{ full: c.availability.cvFull, front: c.availability.cvFront }} year={new Date().getFullYear()} />
          <Chatbot />
          <Cursor />
        </PageTransition>
      </SmoothScroll>
    </LocaleProvider>
  )
}
