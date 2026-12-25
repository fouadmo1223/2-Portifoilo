'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { ArrowUpRight } from 'lucide-react'
import { ScrollTrigger, useGSAP, prefersReducedMotion } from '@/components/motion/gsap'
import { useSmoothScroll } from '@/components/motion/smooth-scroll'
import { Img } from './img'
import { TransitionLink } from './page-transition'

// Each project's own colours (paint, ink, accent), the light it leaves on the page, and more real captures of its site.
const LOOK = {
  wyngo: { paint: '#4f4fdc', ink: '#ffffff', hot: '#dcf552', glow: '78 104 255', more: ['roll/wyngo-2'] },
  nourscene: { paint: '#371a49', ink: '#f7effc', hot: '#86e6d5', glow: '190 104 236', more: ['roll/nourscene-3', 'roll/nourscene-5'] },
  'souq-front': { paint: '#74232a', ink: '#fbf5ea', hot: '#f3c9a4', glow: '240 120 84', more: ['roll/souq-3', 'roll/souq-5'] },
  'al-nasr-store': { paint: '#f6d21f', ink: '#0b1433', hot: '#0b1433', glow: '243 205 46', more: ['roll/alnasr-3', 'roll/alnasr-5'] },
  marginalia: { paint: '#0f4146', ink: '#f3f0e6', hot: '#ffb27a', glow: '92 196 190', more: ['roll/marginalia-2', 'roll/marginalia-5'] },
  'nibras-website': { paint: '#e9e6de', ink: '#17140f', hot: '#8a4b06', glow: '242 178 70', more: ['nibrascourses'] },
}
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const ease = (t) => t * t * t * (t * (6 * t - 15) + 10)
const out = (t) => 1 - (1 - t) ** 3
const WIPE = 0.3 // how much of a step the next colour takes to rise over this one

// Every project takes the whole screen in its own colour: the name first, then the real site, page by page.
export function Selected({ c }) {
  const root = useRef(null)
  const { scrollTo } = useSmoothScroll()
  const [on, setOn] = useState(0)
  const [near, setNear] = useState(false)
  const n = c.items.length

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect() } }, { rootMargin: '160% 0px' })
    io.observe(root.current)
    return () => io.disconnect()
  }, [])
  useEffect(() => { document.documentElement.style.setProperty('--world-tint', LOOK[c.items[on].slug].glow) }, [on, c.items])

  useGSAP(() => {
    if (prefersReducedMotion()) return
    const parts = [...root.current.querySelectorAll('.show-item')].map((el) => ({
      el, name: el.querySelector('.show-name'), screen: el.querySelector('.show-screen'), phone: el.querySelector('.show-phone'),
      say: [...el.querySelectorAll('.show-say > *')], pages: [...el.querySelectorAll('.show-page')], big: { x: 0, y: 0, s: 1 },
    }))
    let at = 0
    const render = () => parts.forEach(({ el, name, screen, phone, say, pages, big }, i) => {
      const a = i ? at - i : Math.max(0, at) // -WIPE..0 rising, then settling, then turning pages
      const seen = a > -WIPE && a < 1.001
      el.style.visibility = seen ? 'visible' : 'hidden'
      if (!seen) return
      const rise = i ? clamp((a + WIPE) / WIPE) : 1
      el.style.clipPath = rise < 1 ? `circle(${ease(rise) * 135}vmax at 50% 112%)` : 'none'
      // The name fills the screen, then takes its place in the column.
      const set = ease(clamp((a + 0.07) / 0.29))
      const k = 1 + (big.s - 1) * (1 - set)
      name.style.transform = set < 1 ? `translate(${big.x * (1 - set)}px, ${big.y * (1 - set)}px) scale(${k})` : 'none'
      const up = out(clamp((a + 0.02) / 0.3))
      screen.style.transform = `translate3d(0, ${(1 - up) * 105}svh, 0)`
      phone.style.transform = `translate3d(0, ${(1 - out(clamp((a - 0.06) / 0.3))) * 120}svh, 0)`
      say.forEach((p, j) => {
        const v = out(clamp((a - 0.14 - j * 0.025) / 0.14))
        p.style.opacity = v
        p.style.transform = `translateY(${(1 - v) * 2.2}rem)`
      })
      // The pages of the site slide over each other.
      const turn = clamp((a - 0.32) / 0.42) * (pages.length - 1)
      pages.forEach((p, j) => {
        const come = ease(clamp(turn - j + 1))
        const go = ease(clamp(turn - j))
        p.style.transform = `translate3d(0, ${(j ? (1 - come) * 100 : 0) - go * 28}%, 0)`
      })
    })
    const measure = () => {
      const W = root.current.clientWidth
      const H = innerHeight
      parts.forEach(({ el, name, big }) => {
        name.style.transform = 'none'
        const box = el.getBoundingClientRect()
        const r = name.getBoundingClientRect()
        big.s = Math.max(1, Math.min((W * 0.92) / r.width, (H * 0.6) / r.height))
        big.x = W / 2 - (r.left - box.left + r.width / 2)
        big.y = H * 0.53 - (r.top - box.top + r.height / 2)
      })
      render()
    }
    const update = (self) => { at = self.progress * (n - 0.15); render(); setOn(clamp(Math.floor(at + WIPE * 0.45), 0, n - 1)) }
    ScrollTrigger.create({ trigger: root.current, start: 'top top', end: 'bottom bottom', onUpdate: update, onRefresh: (self) => { measure(); update(self) } })
    document.fonts?.ready.then(() => root.current && measure())
  }, { scope: root })

  const go = (i) => {
    const el = root.current
    if (prefersReducedMotion()) { el.querySelectorAll('.show-item')[i].scrollIntoView(); return }
    scrollTo(el.getBoundingClientRect().top + scrollY + (el.offsetHeight - innerHeight) * ((i + 0.33) / (n - 0.15)), { duration: 1.5 })
  }

  return (
    <section id="work" ref={root} data-shape="tunnel" data-lead="0.6" data-cover="" className="show" style={{ '--n': n }} aria-labelledby="work-title">
      <div className="show-stage">
        <h2 id="work-title" className="sr-only">{c.title}</h2>
        {c.items.map((p, i) => {
          const look = LOOK[p.slug]
          return (
            <article key={p.slug} className="show-item" data-on={on === i || undefined} style={{ '--paint': look.paint, '--ink': look.ink, '--hot': look.hot }}>
              <div className="show-text">
                <h3 className="show-name"><span>{p.name}</span></h3>
                <div className="show-say">
                  <p className="show-line">{p.line}</p>
                  <p className="show-more">{p.text}</p>
                  <p className="show-stack" dir="ltr">{p.stack.join(', ')}</p>
                  <div className="show-links">
                    <TransitionLink href={`/work/${p.slug}`} className="show-read" onFocus={(e) => { if (e.currentTarget.matches(':focus-visible') && on !== i) go(i) }}>{c.read}<span className="sr-only">: {p.name}</span></TransitionLink>
                    <a href={p.live} target="_blank" rel="noreferrer">{c.live}<ArrowUpRight className="size-4 rtl:-scale-x-100" aria-hidden="true" /></a>
                    {p.code && <a href={p.code} target="_blank" rel="noreferrer" className="max-sm:!hidden">{c.code}<ArrowUpRight className="size-4 rtl:-scale-x-100" aria-hidden="true" /></a>}
                  </div>
                </div>
              </div>
              <div className="show-set">
                <TransitionLink href={`/work/${p.slug}`} tabIndex={-1} aria-hidden="true" className="show-screen">
                  <span className="show-page">{(near || i === 0) && <Img src={`/work/${p.image}.webp`} alt="" fill sizes="(min-width: 1024px) 62vw, 92vw" className="object-cover object-top" />}</span>
                  {look.more.map((s) => <span key={s} className="show-page">{near && <Image src={`/work/${s}.webp`} alt="" fill unoptimized className="object-cover object-top" />}</span>)}
                </TransitionLink>
                <div className="show-phone" aria-hidden="true">{(near || i === 0) && <Img src={`/work/${p.phone}.webp`} alt="" fill sizes="(min-width: 1024px) 15vw, 26vw" className="object-cover object-top" />}</div>
              </div>
            </article>
          )
        })}
        <ol className="show-index wrap" style={{ color: LOOK[c.items[on].slug].ink }}>
          {c.items.map((p, i) => <li key={p.slug}><button type="button" onClick={() => go(i)} aria-current={on === i || undefined}>{p.name}</button></li>)}
        </ol>
      </div>
    </section>
  )
}
