'use client'

import { useEffect, useRef, useState } from 'react'
import { ArrowDownToLine } from 'lucide-react'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import { useSmoothScroll } from '@/components/motion/smooth-scroll'
import { useLocale } from './locale-provider'
import { TransitionLink, usePageTransition } from './page-transition'
import { CV_FILES } from '@/content/sections'

const BAR = ['work', 'about', 'experience', 'automation', 'contact']

// A row of cells across the top. A solid block slides to the one you point at, and rests on the one you are in.
export function Nav({ sections, classic, email }) {
  const { t, locale, setLocale, pending } = useLocale()
  const isHome = usePathname() === '/'
  const { scrollTo, lenis } = useSmoothScroll()
  const { navigate } = usePageTransition()
  const [active, setActive] = useState('top')
  const [open, setOpen] = useState(false)
  const [shown, setShown] = useState('top')
  const [over, setOver] = useState(null)
  const bar = useRef(null)
  const [solid, setSolid] = useState(false)
  const sheet = useRef(null)
  const head = useRef(null)
  const toggle = useRef(null)
  const marker = useRef(null)

  // The line stays put. It only gains a solid ground once the page has moved under it,
  // with a gap between the two thresholds so it cannot flicker.
  useEffect(() => {
    const onScroll = () => setSolid((on) => scrollY > (on ? 20 : 60))
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!isHome) return
    const seen = new IntersectionObserver((entries) => { for (const e of entries) if (e.isIntersecting) setActive(e.target.id) }, { rootMargin: '-48% 0px -50% 0px' })
    sections.forEach((s) => { const el = document.getElementById(s.id); if (el) seen.observe(el) })
    return () => seen.disconnect()
  }, [isHome, sections])

  // The block sits under the cell in use; the line along the bottom fills as the page is read.
  const lit = over ?? (isHome && BAR.includes(active) ? active : null)
  useEffect(() => {
    const link = lit && head.current.querySelector(`[data-bar="${lit}"]`)
    const m = marker.current
    if (!link) { m.style.scale = '1 0'; return }
    Object.assign(m.style, { scale: '1 1', left: `${link.offsetLeft}px`, width: `${link.offsetWidth}px` })
  }, [lit, locale])
  useEffect(() => {
    const read = () => { bar.current.style.transform = `scaleX(${scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)})` }
    read()
    window.addEventListener('scroll', read, { passive: true })
    return () => window.removeEventListener('scroll', read)
  }, [])
  const openMenu = () => { if (!open) setShown(isHome ? active : 'top'); setOpen((v) => !v) }

  // While the menu is open: stop the page, keep focus inside, close on Escape.
  useEffect(() => {
    if (!open) return
    lenis?.stop()
    document.documentElement.style.overflow = 'hidden'
    const button = toggle.current
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false)
      if (e.key !== 'Tab') return
      const stops = [button, ...sheet.current.querySelectorAll('a:not([tabindex="-1"]), button')].filter((x) => x.offsetParent !== null)
      const i = stops.indexOf(document.activeElement)
      e.preventDefault()
      stops[(i + (e.shiftKey ? -1 : 1) + stops.length) % stops.length].focus()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      document.documentElement.style.removeProperty('overflow')
      lenis?.start()
      button?.focus({ preventScroll: true })
    }
  }, [open, lenis])

  const go = (id) => (e) => {
    e.preventDefault()
    setOpen(false)
    if (isHome) requestAnimationFrame(() => scrollTo(id === 'top' ? 0 : `#${id}`))
    else navigate(`/#${id}`)
  }
  const label = (id) => sections.find((s) => s.id === id)?.label
  const language = (cls) => <button type="button" onClick={() => setLocale(locale === 'ar' ? 'en' : 'ar')} disabled={pending} lang={locale === 'ar' ? 'en' : 'ar'} className={cls}>{t.a11y.language}</button>
  const index = Math.max(0, sections.findIndex((x) => x.id === shown))

  return (
    <>
      <a href="#main" className="btn fixed start-4 top-4 z-[90] -translate-y-24 focus:translate-y-0">{t.a11y.skip}</a>
      <header ref={head} data-tone="ink" data-solid={(solid && !open) || undefined} data-open={open || undefined} className="bar">
        <TransitionLink href="/" onClick={isHome ? go('top') : undefined} className="bar-name">{locale === 'ar' ? 'فؤاد محمد' : 'Fouad Mohamed'}</TransitionLink>
        <nav aria-label={t.a11y.main} className="bar-nav" onPointerLeave={() => setOver(null)}>
          <span ref={marker} aria-hidden="true" className="bar-block" />
          <ul>
            {BAR.map((id) => <li key={id}><a data-bar={id} data-lit={lit === id || undefined} href={`/#${id}`} onClick={go(id)} onPointerEnter={(e) => e.pointerType === 'mouse' && setOver(id)} onFocus={() => setOver(id)} onBlur={() => setOver(null)} aria-current={isHome && active === id ? 'location' : undefined}><span data-text={label(id)}>{label(id)}</span></a></li>)}
          </ul>
        </nav>
        <div className="bar-end">
          {language('bar-cell max-md:!hidden')}
          <button ref={toggle} type="button" aria-expanded={open} aria-controls="menu-sheet" onClick={openMenu} className="bar-menu">
            <span className="bar-roll"><span>{t.a11y.menu}</span><span aria-hidden="true">{t.a11y.close}</span></span>
            <span aria-hidden="true" className="bar-sign"><i /><i /><i /><i /></span>
          </button>
        </div>
        <span ref={bar} aria-hidden="true" className="bar-read" />
      </header>

      <div id="menu-sheet" ref={sheet} role="dialog" aria-modal="true" aria-label={t.a11y.menu} inert={!open} data-tone="ink" data-open={open || undefined} className="map" data-lenis-prevent>
        <ol className="map-list">
          {sections.map((s, i) => (
            <li key={s.id} style={{ '--i': i }}><a href={`/#${s.id}`} onClick={go(s.id)} onPointerEnter={() => setShown(s.id)} onFocus={() => setShown(s.id)} data-on={shown === s.id || undefined} aria-current={isHome && active === s.id ? 'location' : undefined}><span>{s.label}</span></a></li>
          ))}
        </ol>
        {/* The page itself in miniature; it winds to the section you point at. */}
        <div className="map-page" aria-hidden="true" dir="ltr">
          {open && <div className="map-tilt"><div className="map-strip" style={{ '--at': index }}>
            {sections.map((s, i) => <a key={s.id} href={`/#${s.id}`} tabIndex={-1} onClick={go(s.id)} data-on={i === index || undefined}><Image src={`/menu/${s.id}.webp`} alt="" width={960} height={540} loading="eager" unoptimized /></a>)}
          </div></div>}
        </div>
        <div className="map-foot">
          {language('md:hidden')}
          <a href={`mailto:${email}`} className="link-quiet" dir="ltr">{email}</a>
          <a href={CV_FILES.fullstack} target="_blank" rel="noreferrer" className="link-quiet inline-flex items-center gap-2">{t.nav.cv}<ArrowDownToLine className="size-4" aria-hidden="true" /></a>
          <a href={classic} target="_blank" rel="noreferrer" className="link-quiet">{t.nav.classic}</a>
        </div>
      </div>
    </>
  )
}
