import { Archivo, Alexandria } from 'next/font/google'
import { getLocale } from '@/lib/locale'
import { dirOf } from '@/lib/i18n'
import { SITE_URL } from '@/lib/site-url'
import './globals.css'

// One Latin family with a width axis, one Arabic companion with the same broad stance.
const archivo = Archivo({ subsets: ['latin'], axes: ['wdth'], variable: '--font-archivo', display: 'swap' })
const alexandria = Alexandria({ subsets: ['arabic'], variable: '--font-alexandria', display: 'swap', preload: false })

const COPY = {
  en: { title: 'Fouad Mohamed, Full Stack Developer', description: 'Full stack developer in Mansoura, Egypt. I build web and mobile products end to end with React, Next.js, Node, Nest and MongoDB, plus n8n automations, in Arabic and English.' },
  ar: { title: 'فؤاد محمد، مطوّر ويب متكامل', description: 'مطوّر ويب متكامل في المنصورة، مصر. أبني منتجات ويب وموبايل من البداية للنهاية بـ React وNext.js وNode وNest وMongoDB، مع أتمتة n8n، بالعربية والإنجليزية.' },
}

export async function generateMetadata() {
  const locale = await getLocale()
  const { title, description } = COPY[locale]
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: title, template: locale === 'ar' ? '%s | فؤاد محمد' : '%s | Fouad Mohamed' },
    description,
    authors: [{ name: 'Fouad Mohamed', url: SITE_URL }],
    openGraph: { type: 'website', url: '/', siteName: 'Fouad Mohamed', title, description, locale: locale === 'ar' ? 'ar_EG' : 'en_US' },
    twitter: { card: 'summary_large_image', title, description },
  }
}

export const viewport = { themeColor: '#08090c', colorScheme: 'dark' }

export default async function RootLayout({ children }) {
  const locale = await getLocale()
  return (
    <html lang={locale} dir={dirOf(locale)} className={`${archivo.variable} ${alexandria.variable}`} suppressHydrationWarning>
      <body suppressHydrationWarning>{children}</body>
    </html>
  )
}
