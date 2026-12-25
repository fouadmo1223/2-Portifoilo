'use client'

import { Fragment, useRef } from 'react'
import { ArrowDown, ArrowDownToLine } from 'lucide-react'
import { gsap, useGSAP } from '@/components/motion/gsap'
import { useSmoothScroll } from '@/components/motion/smooth-scroll'
import { CV_FILES } from '@/content/sections'
import { Img } from './img'
import { Clock } from './clock'

const at = (ms) => ({ '--d': `${ms}ms` })

// The opening shot. The figure is drawn by <World /> inside .hero-slot, with the name on either side of the face.
export function Hero({ c, profile, locale }) {
  const { scrollTo } = useSmoothScroll()
  const rtl = locale === 'ar'
  const root = useRef(null)
  // On a wide screen the shot holds while the figure breaks into light, and the words make way.
  useGSAP(() => {
    gsap.matchMedia().add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
      const way = rtl ? -1 : 1
      gsap.timeline({ scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom bottom', scrub: 0.6 }, defaults: { ease: 'power2.in', duration: 1 } })
        .to('.hero-side', { autoAlpha: 0, y: -70, duration: 0.55 }, 0)
        .to('.hero-tops', { autoAlpha: 0, duration: 0.4 }, 0)
        .to('.hero-word:first-child', { xPercent: -45 * way, autoAlpha: 0 }, 0.05)
        .to('.hero-word:last-child', { xPercent: 45 * way, autoAlpha: 0 }, 0.05)
    })
  }, { scope: root })

  return (
    <section id="top" ref={root} data-tone="ink" className="hero">
      <div className="hero-stage">
      <div className="hero-slot" data-still="" data-shape="portrait" role="img" aria-label={c.portraitAlt}>
        {/* The same photo, plain: there from the first moment, and for good where the light cannot be drawn. */}
        <Img src="/portrait/cut.webp" alt="" fill unoptimized loading="eager" fetchPriority="high" className="hero-plain" />
      </div>
      <div className="hero-in-wrap">
        <div className="hero-tops">
          <p className="hero-in" style={at(900)}>{c.role}</p>
          <p className="hero-in hero-now" style={at(980)}>
            <span className="flex items-center gap-2.5"><span aria-hidden="true" className={`size-2 rounded-full ${profile.available ? 'animate-pulse-dot bg-skin' : 'bg-soft'}`} />{profile.available ? c.panel.open : c.panel.busy}</span>
            <span>{profile.location}, <Clock timezone={profile.timezone} locale={locale} /></span>
          </p>
        </div>
        <h1 className="hero-title">
          <span className="sr-only">{profile.name}, {c.role}</span>
          {profile.name.split(' ').map((word, w, all) => {
            const before = all.slice(0, w).join('').length
            // Arabic letters join, so there the whole word moves; elsewhere each letter does.
            return <Fragment key={word}>{w > 0 && ' '}<span aria-hidden="true" className="hero-word">{(rtl ? [word] : [...word]).map((ch, i) => <span key={i} className="hero-letter" style={at(300 + (rtl ? w * 160 : (before + i) * 38))}>{ch}</span>)}</span></Fragment>
          })}
        </h1>
        <div className="hero-side">
          <p className="hero-in hero-lead" style={at(700)}>{c.headline}</p>
          <p className="hero-in mt-4 text-soft" style={at(800)}>{c.intro}</p>
          <div className="hero-in mt-7 flex flex-wrap gap-3" style={at(900)}>
            <a href="#work" onClick={(e) => { e.preventDefault(); scrollTo('#work') }} className="btn">{c.work}<ArrowDown className="size-4" aria-hidden="true" /></a>
            <a href={CV_FILES.fullstack} target="_blank" rel="noreferrer" className="btn btn-line">{c.cv}<ArrowDownToLine className="size-4" aria-hidden="true" /></a>
          </div>
        </div>
      </div>
      </div>
    </section>
  )
}
