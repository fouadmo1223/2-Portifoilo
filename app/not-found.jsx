import Link from 'next/link'
import { getLocale } from '@/lib/locale'
import { getDictionary } from '@/lib/i18n'
import { CodeWord } from '@/components/site/code-word'

export const metadata = { title: 'Not found' }

export default async function NotFound() {
  const { notFound: t } = getDictionary(await getLocale())
  return (
    <main data-tone="ink" className="flex min-h-[100svh] flex-col justify-between gap-10 py-[var(--gutter)]">
      <span />
      <CodeWord text="404" className="wrap h-[38vw] max-h-[60svh]" />
      <div className="wrap flex flex-wrap items-end justify-between gap-6">
        <h1 className="t-big max-w-[12em]">{t.title}</h1>
        <Link href="/" className="btn">{t.back}</Link>
      </div>
    </main>
  )
}
