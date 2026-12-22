'use client'

import { Fragment, useCallback, useEffect, useState } from 'react'
import { ArrowDownToLine, ArrowDown } from 'lucide-react'
import { useSmoothScroll } from '@/components/motion/smooth-scroll'
import { CV_FILES, N8N_REPO, NPM_URL } from '@/content/sections'
import { CodePortrait } from './code-portrait'
import { Clock } from './clock'

// The entrance, in ms after the portrait starts drawing itself: left column, right column, name, numbers.
const LEFT = 1300
const RIGHT = 1750
const NAME = 2450
const STATS = 3100
const at = (ms) => ({ '--d': `${ms}ms` })

// A poster: the figure stands in the middle, the name runs across the chest, the facts sit either side of the head.
export function Hero({ c, profile, job, locale, projects }) {
  const { scrollTo } = useSmoothScroll()
  const rtl = locale === 'ar'
  const p = c.panel
  // Everything waits for the drawing to start, but never longer than two seconds.
  const [go, setGo] = useState(false)
  const start = useCallback(() => setGo(true), [])
  useEffect(() => { const t = setTimeout(start, 2000); return () => clearTimeout(t) }, [start])
  // The head's centre sits at 70% / 27% of the square photo. `.hero-still` in globals.css repeats this for the first paint.
  const place = useCallback((w, h) => {
    const size = w < 768 ? w * 1.42 : w < 1024 ? w * 1.06 : Math.min(h * 1.16, w * 0.8)
    return { w: size, h: size, left: (w < 1024 ? 0.53 : rtl ? 0.5 : 0.55) * w - size * 0.7, top: w < 1024 ? 44 : h * 0.045 }
  }, [rtl])

  const facts = [
    [p.status, <span key="s" className="flex items-center gap-2.5"><span aria-hidden="true" className={`size-2 rounded-full ${profile.available ? 'animate-pulse-dot bg-skin' : 'bg-soft'}`} />{profile.available ? p.open : p.busy}</span>],
    ...(job ? [[p.now, job.company]] : []),
    [p.base, <span key="b">{profile.location}, <Clock timezone={profile.timezone} locale={locale} /></span>],
    [p.front, <bdi key="f">React, Next.js, React Native</bdi>],
    [p.back, <bdi key="k">Node, Nest, MongoDB, PostgreSQL</bdi>],
    [p.auto, <bdi key="a">n8n, RAG, WhatsApp bots</bdi>],
  ]
  const social = [...profile.socialLinks.map((s) => [s.label, s.url]), ['n8n', N8N_REPO], ['npm', NPM_URL]]
  const stats = [['2+', c.stats.years], [String(projects), c.stats.projects], ['15', c.stats.workflows], ['2', c.stats.packages]]

  return (
    <section id="top" data-tone="ink" data-portrait-area data-go={go || undefined} className="relative overflow-clip lg:h-[max(100svh,44rem)]">
      <CodePortrait place={place} onStart={start} stillClass="hero-still" alt={c.portraitAlt} className="relative h-[142vw] touch-pan-y md:max-lg:h-[106vw] lg:absolute lg:inset-0 lg:h-auto" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-[78vw] h-[calc(64vw+1px)] md:max-lg:top-[56vw] md:max-lg:h-[calc(50vw+1px)] bg-gradient-to-b from-transparent via-ink/70 to-ink lg:bottom-0 lg:top-auto lg:h-[46%]" />

      <div className="relative z-[2] flex flex-col max-md:-mt-[34vw] md:max-lg:-mt-[24vw] lg:pointer-events-none lg:absolute lg:inset-0 lg:pt-[max(6.5rem,13svh)]">
        <div className="wrap grid gap-y-10 max-lg:contents lg:grid-cols-2 lg:[&_a]:pointer-events-auto">
          <div className="max-lg:order-2 max-lg:px-[var(--gutter)] max-lg:pt-8 lg:max-w-[min(23rem,25vw)]">
            <p className="hero-in t-mid" style={at(LEFT)}>{c.headline}</p>
            <p className="hero-in mt-4 text-soft" style={at(LEFT + 130)}>{c.intro}</p>
            <div className="hero-in mt-7 flex flex-wrap gap-3" style={at(LEFT + 260)}>
              <a href="#work" onClick={(e) => { e.preventDefault(); scrollTo('#work') }} className="btn">{c.work}<ArrowDown className="size-4" aria-hidden="true" /></a>
              <a href={CV_FILES.fullstack} target="_blank" rel="noreferrer" className="btn btn-line">{c.cv}<ArrowDownToLine className="size-4" aria-hidden="true" /></a>
            </div>
          </div>
          <div className="max-lg:order-3 max-lg:px-[var(--gutter)] max-lg:pt-12 lg:w-[min(18.5rem,23vw)] lg:justify-self-end">
            <dl className="t-slim">
              {facts.map(([k, v], i) => <div key={k} style={at(RIGHT + i * 90)} className="hero-in grid grid-cols-[5.6rem_1fr] gap-3 border-b border-rule py-2.5 first:pt-0"><dt className="text-soft">{k}</dt><dd>{v}</dd></div>)}
            </dl>
            <ul style={at(RIGHT + facts.length * 90)} className="hero-in t-slim mt-4 flex flex-wrap gap-x-5 gap-y-1.5">{social.map(([label, url]) => <li key={label}><a href={url} target="_blank" rel="noreferrer" className="link-quiet">{label}</a></li>)}</ul>
          </div>
        </div>

        <div className="wrap max-lg:order-1 lg:mt-auto">
            <p style={at(NAME)} className="hero-in mb-2 flex flex-wrap items-end justify-between gap-x-8 gap-y-1"><span className="t-mid">{c.role}</span><span className="t-slim text-soft">{c.hint}</span></p>
            <h1 className="hero-name whitespace-nowrap font-display text-[10.45vw] font-[480] leading-[1.02] tracking-[-0.062em] [font-stretch:125%] max-md:whitespace-normal max-md:text-[16.2vw] max-md:leading-[0.94] min-[1760px]:text-[11.5rem] rtl:text-[16vw] rtl:leading-[1.2] rtl:min-[1760px]:text-[17.5rem] rtl:tracking-normal">
              <span className="sr-only">{profile.name}, {c.role}</span>
              <span aria-hidden="true">
                {profile.name.split(' ').map((word, w, all) => {
                  const before = all.slice(0, w).join('').length
                  // Arabic letters join, so there the whole word moves; elsewhere each letter does.
                  return <Fragment key={word}>{w > 0 && ' '}<span className="inline-block whitespace-nowrap">{(rtl ? [word] : [...word]).map((ch, i) => <span key={i} className="hero-letter" style={at(NAME + (rtl ? w * 160 : (before + i) * 38))}>{ch}</span>)}</span></Fragment>
                })}
              </span>
            </h1>
        </div>
        <div className="wrap max-lg:order-4 max-lg:py-12">
          <dl className="grid grid-cols-2 gap-6 border-t border-rule py-5 lg:grid-cols-4">
            {stats.map(([n, l], i) => (
              <div key={l} style={at(STATS + i * 110)} className="hero-in flex items-baseline gap-3">
                <dt className="t-slim order-2 text-soft">{l}</dt>
                <dd className="text-[1.55rem] font-[460] leading-none tracking-[-0.05em] [font-stretch:125%]" dir="ltr">{n}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  )
}
