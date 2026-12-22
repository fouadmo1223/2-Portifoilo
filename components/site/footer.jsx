'use client'

import { useRef, useState } from 'react'
import { ArrowUp, ArrowUpRight, Contact, RotateCw } from 'lucide-react'
import { Cut } from '@/components/motion/cut'
import { useSmoothScroll } from '@/components/motion/smooth-scroll'
import { CLASSIC_URL, CV_FILES, N8N_REPO, NPM_URL } from '@/content/sections'
import { useLocale } from './locale-provider'
import { TransitionLink } from './page-transition'
import { CodeWord } from './code-word'
import { Clock } from './clock'
import { Card } from './card'

const Out = ({ href, children, ...rest }) => <a href={href} target="_blank" rel="noreferrer" draggable={false} {...rest}>{children}</a>
const bare = (url) => url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')

// The end of every page: my card, to spin, flip or keep, and my name set in code.
export function Footer({ profile, sections, closing, cv, year }) {
  const { t, locale } = useLocale()
  const { scrollTo } = useSmoothScroll()
  const card = useRef(null)
  const [side, setSide] = useState(0)
  const [copied, setCopied] = useState(false)
  const f = t.footer
  const copy = async () => { try { await navigator.clipboard.writeText(profile.email); setCopied(true); setTimeout(() => setCopied(false), 1800) } catch {} }

  // The card as a contact file that phones and mail apps can open.
  const save = () => {
    const [first, ...rest] = profile.name.split(' ')
    const lines = ['BEGIN:VCARD', 'VERSION:3.0', `N:${rest.join(' ')};${first};;;`, `FN:${profile.name}`, `TITLE:${profile.title}`, `EMAIL;TYPE=INTERNET:${profile.email}`, ...profile.phones.map((p) => `TEL;TYPE=CELL:${p.replace(/\s/g, '')}`), `URL:${window.location.origin}`, ...profile.socialLinks.map((s) => `URL:${s.url}`), 'END:VCARD']
    const url = URL.createObjectURL(new Blob([`${lines.join('\r\n')}\r\n`], { type: 'text/vcard;charset=utf-8' }))
    const a = Object.assign(document.createElement('a'), { href: url, download: 'fouad-mohamed.vcf' })
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  const front = (
    <>
      <div className="card-who">
        <p>{profile.title}</p>
        <p className="card-name">{profile.name.split(' ').map((w) => <span key={w}>{w}</span>)}</p>
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/figure.webp" alt="" draggable={false} loading="lazy" />
    </>
  )
  const back = (
    <>
      <p className="card-mail"><a href={`mailto:${profile.email}`} dir="ltr" draggable={false}>{profile.email}</a></p>
      <ul>
        {profile.phones.map((p) => <li key={p}><span>{f.phone}</span><a href={`tel:${p.replace(/\s/g, '')}`} dir="ltr" draggable={false}>{p}</a></li>)}
        {[...profile.socialLinks, { label: 'n8n', url: N8N_REPO }, { label: 'npm', url: NPM_URL }].map((s) => <li key={s.url}><span>{s.label}</span><Out href={s.url} dir="ltr">{bare(s.url)}</Out></li>)}
      </ul>
    </>
  )
  return (
    <footer data-tone="ink" className="end">
      <div className="end-top wrap">
        <div className="end-say">
          <Cut text={f.take} className="t-huge" />
          <p className="end-now"><span aria-hidden="true" className={`size-2 rounded-full ${profile.available ? 'animate-pulse-dot bg-skin' : 'bg-soft'}`} /><span>{profile.available ? f.open : f.busy}. {profile.location}, <Clock timezone={profile.timezone} locale={locale} /></span></p>
          <div className="end-act">
            <button type="button" className="btn" onClick={save}>{f.save}<Contact className="size-4" aria-hidden="true" /></button>
            <button type="button" className="btn btn-line" onClick={() => card.current.flip()} aria-pressed={side === 1}>{f.flip}<RotateCw className="size-4" aria-hidden="true" /></button>
            <button type="button" className="btn btn-line" onClick={copy} aria-live="polite">{copied ? t.contact.copied : t.contact.copy}</button>
          </div>
        </div>
        <Card front={front} back={back} onSide={setSide} api={card} />
      </div>

      <CodeWord text={profile.name} className="wrap h-[12vw] rtl:h-[19vw]" />

      <nav className="end-links wrap" aria-label={f.pages}>
        <ul>{sections.filter((s) => s.id !== 'top' && s.id !== 'statement').map((s) => <li key={s.id}><TransitionLink href={`/#${s.id}`} className="link-quiet">{s.label}</TransitionLink></li>)}</ul>
        <ul>
          {[[CV_FILES.fullstack, cv.full], [CV_FILES.frontend, cv.front], [CLASSIC_URL, t.nav.classic]].map(([href, label]) => <li key={href}><Out href={href} className="link-quiet inline-flex items-center gap-1">{label}<ArrowUpRight className="size-4 rtl:-scale-x-100" aria-hidden="true" /></Out></li>)}
        </ul>
      </nav>
      <div className="wrap flex flex-wrap items-center justify-between gap-x-8 gap-y-3 py-6 text-soft max-md:pb-24">
        <p>{closing}, {year}</p>
        <button type="button" onClick={() => scrollTo(0)} className="group flex items-center gap-2.5 text-fg md:me-44">{f.top}<ArrowUp className="size-4 transition-transform duration-500 ease-glide group-hover:-translate-y-1" aria-hidden="true" /></button>
      </div>
    </footer>
  )
}
