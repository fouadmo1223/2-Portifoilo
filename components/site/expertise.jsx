'use client'

import { useEffect, useRef } from 'react'
import { gsap, ScrollTrigger, useGSAP, prefersReducedMotion } from '@/components/motion/gsap'
import { useSmoothScroll } from '@/components/motion/smooth-scroll'
import { useLocale } from './locale-provider'

const TONES = { ui: 'ink', motion: 'code', api: 'ice', data: 'ink', auto: 'code', ops: 'ice' }
const CODE = '{}[]<>/=;:$#&*01'
const ROWS = 7
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))

// How each word behaves. `t` is seconds since it came on screen, `x` and `y` the pointer inside it (or null).
const ACTS = {
  // Interface: a selected letter stretches, the way a component does.
  ui({ ls, t, x, w, frame }) {
    const at = x ?? w * (0.5 - 0.5 * Math.cos(t * 0.7))
    let best = ls[0]
    for (const l of ls) {
      l.v += (Math.exp(-(((l.c - at) / (w * 0.13)) ** 2)) - l.v) * 0.12
      l.el.style.transform = `scaleY(${1 + l.v * 0.62})`
      if (Math.abs(l.c - at) < Math.abs(best.c - at)) best = l
    }
    const h = best.h * 0.74 * (1 + best.v * 0.62)
    frame.style.transform = `translate(${best.x}px, ${best.y + best.h * 0.87 - h}px)`
    frame.style.width = `${best.w}px`
    frame.style.height = `${h}px`
    frame.firstChild.textContent = `${Math.round(best.w)} × ${Math.round(h)}`
  },
  // Motion: the letters ride a wave, and a fast pointer makes it bigger.
  motion({ ls, t, speed, s }) {
    s.amp = (s.amp ?? 0) + ((0.1 + clamp(speed / 40) * 0.26) * clamp(t * 1.4) - (s.amp ?? 0)) * 0.05
    ls.forEach((l, i) => { const a = t * 2.1 - i * 0.62; l.el.style.transform = `translateY(${Math.sin(a) * s.amp * l.h}px) rotate(${Math.cos(a) * s.amp * 52}deg)` })
  },
  // API and auth: nothing is readable until it has been checked.
  api({ ls, t, x, w }) {
    ls.forEach((l, i) => {
      if (x !== null && Math.abs(l.c - x) < w * 0.05) l.until = t + 0.45
      const locked = t < 0.35 + i * 0.13 || t < (l.until ?? 0)
      if (locked) { if (Math.floor(t * 18) !== l.beat) { l.beat = Math.floor(t * 18); l.el.textContent = CODE[(Math.random() * CODE.length) | 0] } } else if (l.el.textContent !== l.ch) l.el.textContent = l.ch
      l.el.style.opacity = locked ? 0.45 : 1
    })
  },
  // Data: the word is stored in rows, and the rows sort themselves.
  data({ rows, t, y, x, w, h }) {
    rows.forEach((r, i) => {
      const settle = Math.exp(-Math.max(0, t - 0.15 - i * 0.07) * 3.4)
      const near = y === null ? 0 : Math.exp(-((((i + 0.5) / ROWS - y / h) * 5) ** 2)) * ((x / w - 0.5) * 0.34)
      r.v = (r.v ?? 0) + (near - (r.v ?? 0)) * 0.1
      r.el.style.transform = `translateX(${((i % 2 ? 1 : -1) * (0.16 + (i * 37 % 11) / 40) * settle + r.v) * w}px)`
    })
  },
  // Automation: one trigger, and every letter fires the next.
  auto({ ls, t, x, w, dot, s }) {
    if (x !== null && s.was === null) s.from = t
    s.was = x
    const p = ((t - (s.from ?? 0)) % 3.4) / 2.3
    const at = p * (w * 1.1) - w * 0.05
    for (const l of ls) {
      const hit = Math.exp(-(((l.c - at) / (w * 0.055)) ** 2))
      l.el.style.transform = `translateY(${-hit * l.h * 0.17}px)`
      l.el.style.opacity = l.c < at || p > 1 ? 1 : 0.38
    }
    dot.style.transform = `translateX(${clamp(at, 0, w)}px)`
    dot.style.opacity = p > 1.02 ? 0 : 1
  },
  // Delivery: each letter lands, one at a time, and stays put.
  ops({ ls, t, x, w }) {
    ls.forEach((l, i) => {
      if (x !== null && Math.abs(l.c - x) < l.w * 0.5 && t > (l.at ?? 0) + 1.1) l.at = t
      const again = l.at !== undefined
      const k = Math.max(0, t - (again ? l.at : 0.1 + i * 0.09))
      const top = again ? 0.42 : 2.6
      const bounce = again ? Math.max(0, Math.sin(Math.min(1, k / 0.55) * Math.PI)) * top : k < 0.42 ? (1 - (k / 0.42) ** 2) * top : Math.max(0, Math.sin(clamp((k - 0.42) / 0.3) * Math.PI)) * 0.13
      l.el.style.transform = `translateY(${-bounce * l.h}px)`
    })
  },
}

function Word({ kind, text, locale }) {
  const box = useRef(null)
  // Arabic letters join, so whole words move there instead of single letters.
  const bits = locale === 'ar' ? text.split(/( )/) : [...text]
  useEffect(() => {
    if (prefersReducedMotion()) return
    const el = box.current
    const line = el.querySelector('.craft-line')
    const ls = [...el.querySelectorAll('.craft-bit')].map((b) => ({ el: b, ch: b.textContent, v: 0 }))
    const rows = [...el.querySelectorAll('.craft-row')].map((r) => ({ el: r }))
    const frame = el.querySelector('.craft-frame')
    const dot = el.querySelector('.craft-dot')
    const m = { ls, rows, frame, dot, x: null, y: null, speed: 0, s: { was: null } }
    let t0 = 0
    const measure = () => {
      m.w = line.offsetWidth
      m.h = line.offsetHeight
      for (const l of ls) { l.el.style.width = ''; l.x = l.el.offsetLeft; l.y = l.el.offsetTop; l.w = l.el.offsetWidth; l.h = l.el.offsetHeight; l.c = l.x + l.w / 2 }
      if (kind === 'api') for (const l of ls) l.el.style.width = `${l.w}px`
    }
    const tick = (time) => { t0 ||= time; m.t = time - t0; m.speed *= 0.93; ACTS[kind](m) }
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { t0 = 0; for (const l of ls) { l.at = l.until = undefined } m.s = { was: null }; gsap.ticker.add(tick) } else gsap.ticker.remove(tick)
    }, { threshold: 0.35 })
    const size = new ResizeObserver(() => { if (kind === 'api') for (const l of ls) l.el.textContent = l.ch; measure() })
    size.observe(el)
    measure()
    io.observe(el)
    const move = (e) => { const r = line.getBoundingClientRect(); m.x = e.clientX - r.left; m.y = e.clientY - r.top; m.speed = Math.max(m.speed, Math.abs(e.movementX || 0)) }
    const leave = () => { m.x = m.y = null }
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerdown', move)
    el.addEventListener('pointerleave', leave)
    return () => { io.disconnect(); size.disconnect(); gsap.ticker.remove(tick); el.removeEventListener('pointermove', move); el.removeEventListener('pointerdown', move); el.removeEventListener('pointerleave', leave) }
  }, [kind, text])
  return (
    <div ref={box} className="craft-word" data-kind={kind} aria-hidden="true">
      <div className="craft-line">
        {kind === 'data'
          ? <><span className="craft-ghost">{text}</span>{Array.from({ length: ROWS }, (_, i) => <span key={i} className="craft-row" style={{ '--i': i }}>{text}</span>)}</>
          : bits.map((b, i) => (b === ' ' ? <span key={i}>{' '}</span> : <span key={i} className="craft-bit">{b}</span>))}
        {kind === 'ui' && <span className="craft-frame"><i /></span>}
        {kind === 'auto' && <span className="craft-wire"><i className="craft-dot" /></span>}
      </div>
    </div>
  )
}

// Six full windows laid over one another. In each, the word does the job it names.
export function Expertise({ c }) {
  const root = useRef(null)
  const { locale } = useLocale()
  const { scrollTo } = useSmoothScroll()
  useGSAP(() => {
    if (prefersReducedMotion()) return
    const panels = gsap.utils.toArray('.craft-panel')
    panels.slice(0, -1).forEach((p, i) => gsap.to(p.firstChild, { yPercent: -16, ease: 'none', scrollTrigger: { trigger: panels[i + 1], start: 'top bottom', end: 'top top', scrub: true } }))
    panels.forEach((p) => ScrollTrigger.create({ trigger: p, start: 'top 45%', onToggle: (s) => p.toggleAttribute('data-in', s.isActive || s.progress > 0) }))
  }, { scope: root })
  const go = (i) => {
    const el = root.current
    if (prefersReducedMotion()) return el.querySelectorAll('.craft-panel')[i].scrollIntoView()
    scrollTo(el.getBoundingClientRect().top + window.scrollY + i * el.firstChild.offsetHeight * 1.45, { duration: 1.4 })
  }
  return (
    <section id="expertise" ref={root} data-tone="ink" className="craft" aria-labelledby="expertise-title">
      {c.layers.map((l, i) => (
        <article key={l.key} className="craft-panel" data-tone={TONES[l.key]}>
          <div className="craft-in">
            <div className="craft-top">
              {i === 0 ? <h2 id="expertise-title" data-tag="h2" className="t-mid">{c.title}</h2> : <p className="t-mid" aria-hidden="true">{c.title}</p>}
              <ol aria-hidden={i > 0 || undefined}>
                {c.layers.map((x, k) => <li key={x.key}><button type="button" tabIndex={i > 0 ? -1 : undefined} data-on={k === i || undefined} onClick={() => go(k)}>{x.name}</button></li>)}
              </ol>
            </div>
            <h3 className="sr-only">{l.name}</h3>
            <Word kind={l.key} text={l.name} locale={locale} />
            <div className="craft-foot">
              <p className="craft-say">{l.text}</p>
              <p className="craft-item" dir="ltr" style={{ '--d': '90ms' }}>{l.items.join(', ')}</p>
              <p className="craft-item" style={{ '--d': '180ms' }}><span className="text-soft">{c.used}</span><br />{l.used.join(', ')}</p>
            </div>
          </div>
        </article>
      ))}
    </section>
  )
}
