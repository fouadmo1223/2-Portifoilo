'use client'

import { Fragment, useEffect, useRef, useState } from 'react'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { gsap, ScrollTrigger, useGSAP, prefersReducedMotion } from '@/components/motion/gsap'
import { useSmoothScroll } from '@/components/motion/smooth-scroll'
import { Img } from './img'
import { TransitionLink } from './page-transition'

// Each side of the board is painted in a colour taken from the site it shows.
const PAINT = {
  wyngo: { bg: '#dfe84f', fg: '#0d1030', soft: '#3a3f4e', rule: 'rgb(13 16 48 / 0.28)' },
  nourscene: { bg: '#351a47', fg: '#f6effb', soft: '#cdb8dc', rule: 'rgb(255 255 255 / 0.25)' },
  'souq-front': { bg: '#7a2c27', fg: '#fbf5ec', soft: '#ecccc0', rule: 'rgb(255 255 255 / 0.28)' },
  'al-nasr-store': { bg: '#f3cd2e', fg: '#101633', soft: '#454024', rule: 'rgb(16 22 51 / 0.28)' },
  marginalia: { bg: '#13262c', fg: '#eef1ee', soft: '#a9bbbd', rule: 'rgb(255 255 255 / 0.22)' },
}
const BLOCKS = Array.from({ length: 12 }, (_, k) => k)
const REST = 0.66 // share of each step spent standing still before the blocks turn
const WAVE = 0.45 // how far apart the first and last block start

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const smooth = (t) => t * t * (3 - 2 * t)
const Rising = ({ text, from = 0, step = 20 }) => text.split(' ').map((w, i) => (
  <Fragment key={i}><span className="cut"><span className="board-word" style={{ '--d': `${from + i * step}ms` }}>{w}</span></span>{' '}</Fragment>
))

function Side({ p, c, side, on, hidden, next, onNext }) {
  const paint = PAINT[p.slug] ?? PAINT.marginalia
  return (
    <article data-on={on || undefined} data-side={side} inert={hidden} className="board-side" style={{ '--bg': paint.bg, '--fg': paint.fg, '--soft': paint.soft, '--rule': paint.rule, '--pop': paint.fg }}>
      <TransitionLink href={`/work/${p.slug}`} tabIndex={-1} aria-hidden="true" className="board-hit"><span className="sr-only">{c.read}</span></TransitionLink>
      <div className="board-still"><Img src={`/work/${p.image}.webp`} alt={`${p.name}: ${p.line}`} fill sizes="100vw" className="object-cover object-top" /></div>
      <div className="board-phone" aria-hidden="true"><Img src={`/work/${p.phone}.webp`} alt="" fill sizes="17vw" className="object-cover object-top" /></div>
      <div className="board-text">
        <h3 data-tag="h3" className="board-name"><Rising text={p.name} step={70} /></h3>
        <p className="board-line"><Rising text={p.line} from={90} /></p>
        <div className="board-more">
          <p className="board-item text-soft" style={{ '--d': '240ms' }}>{p.text}</p>
          <p className="board-item board-stack" dir="ltr" style={{ '--d': '310ms' }}>{p.stack.join(', ')}</p>
        </div>
        <div className="board-item board-links" style={{ '--d': '380ms' }}>
          <TransitionLink href={`/work/${p.slug}`} className="link">{c.read}</TransitionLink>
          <a href={p.live} target="_blank" rel="noreferrer" className="link-quiet inline-flex items-center gap-1">{c.live}<ArrowUpRight className="size-4 rtl:-scale-x-100" aria-hidden="true" /></a>
          {p.code && <a href={p.code} target="_blank" rel="noreferrer" className="link-quiet inline-flex items-center gap-1">{c.code}<ArrowUpRight className="size-4 rtl:-scale-x-100" aria-hidden="true" /></a>}
        </div>
        {next && <button type="button" onClick={onNext} className="board-item board-next" style={{ '--d': '460ms' }}><span>{c.next}</span><b>{next.name}</b><ArrowRight className="size-5 rtl:-scale-x-100" aria-hidden="true" /></button>}
      </div>
    </article>
  )
}

// The work as a rotating billboard: upright blocks that turn one after another to the next poster.
export function Selected({ c }) {
  const root = useRef(null)
  const board = useRef(null)
  const { scrollTo } = useSmoothScroll()
  const [near, setNear] = useState(false) // pictures are only fetched once the board is close
  const [shown, setShown] = useState(null) // the side that stands still, or -1 while the blocks turn
  const sides = c.items.length + 1
  const right = (j) => j % 2 === 0 // which end of the board side j keeps for its words

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect() } }, { rootMargin: '150% 0px' })
    io.observe(root.current)
    return () => io.disconnect()
  }, [])

  useGSAP(() => {
    if (prefersReducedMotion()) return
    const blocks = [...board.current.children]
    const heat = blocks.map(() => 0)
    const tilt = blocks.map(() => 0)
    let at = 0
    let last = -1
    let running = false

    const render = () => {
      const n = window.innerWidth < 1024 ? 6 : 12
      const i = Math.min(sides - 1, Math.floor(at))
      const t = at - i
      const lean = i === sides - 1 ? -1 : 1
      if (last !== i) {
        blocks.forEach((b) => [...b.children].forEach((f, j) => { f.style.visibility = Math.abs(j - i) < 2 ? 'visible' : 'hidden' }))
        last = i
      }
      for (let k = 0; k < n; k++) {
        const order = right(i + 1) ? 1 - k / (n - 1) : k / (n - 1)
        const p = smooth(clamp(t * (1 + WAVE) - order * WAVE))
        const peek = tilt[k] * (1 - Math.min(1, t * 8)) * lean
        const a = (p + peek) * Math.PI / 2
        const fit = 1 / (Math.abs(Math.cos(a)) + Math.abs(Math.sin(a)))
        const dip = 1 - Math.abs(Math.sin(2 * a)) * 0.03
        blocks[k].style.transform = `scale(${fit * dip}, ${dip}) perspective(1500px) translateZ(calc(var(--w) / -2)) rotateY(${-(i + p + peek) * 90}deg)`
        blocks[k].style.setProperty('--shade', Math.abs(Math.sin(2 * a)).toFixed(3))
      }
    }

    // Passing the pointer over the picture nudges the blocks, and the next poster shows at their edges.
    const cool = () => {
      let alive = false
      for (let k = 0; k < heat.length; k++) {
        heat[k] *= 0.93
        tilt[k] += (heat[k] - tilt[k]) * 0.14
        if (heat[k] > 0.002 || tilt[k] > 0.002) alive = true
        else tilt[k] = heat[k] = 0
      }
      render()
      if (!alive) { gsap.ticker.remove(cool); running = false }
    }
    const move = (e) => {
      if (e.pointerType === 'touch' || at % 1) return
      const n = window.innerWidth < 1024 ? 6 : 12
      const x = (e.clientX / window.innerWidth) * n
      const push = clamp(Math.abs(e.movementX) / 26, 0, 1)
      for (let k = 0; k < n; k++) {
        const words = at > 0 && n === 12 && (right(at) ? k > 7 : k < 4)
        if (!words) heat[k] = Math.min(0.24, heat[k] + Math.exp(-((k + 0.5 - x) ** 2) / 1.6) * push * 0.13)
      }
      if (!running) { running = true; gsap.ticker.add(cool) }
    }

    const update = (self) => {
      const raw = self.progress * sides
      const i = Math.min(sides - 1, Math.floor(raw))
      at = i === sides - 1 ? i : i + clamp((raw - i - REST) / (1 - REST))
      if (at % 1 > 0.999) at = Math.round(at)
      render()
      const ahead = window.innerWidth < 1024 ? 0.1 : 0.36
      const to = Math.ceil(at)
      setShown(at - i < 0.05 ? i : to - at < ahead ? to : -1)
    }
    ScrollTrigger.create({ trigger: root.current, start: 'top top', end: 'bottom bottom', onUpdate: update, onRefresh: update })
    const el = root.current
    el.addEventListener('pointermove', move)
    return () => { el.removeEventListener('pointermove', move); gsap.ticker.remove(cool) }
  }, { scope: root })

  const go = (j) => {
    const el = root.current
    if (prefersReducedMotion()) { el.querySelectorAll('article')[j - 1]?.scrollIntoView(); return }
    scrollTo(el.getBoundingClientRect().top + window.scrollY + (el.offsetHeight - window.innerHeight) * ((j + 0.22) / sides), { duration: 1.5 })
  }

  return (
    <section id="work" ref={root} data-tone="ink" className="board relative" style={{ '--sides': sides }} aria-labelledby="work-title">
      <div className="board-stage">
        <h2 id="work-title" data-tag="h2" className="board-title t-huge">{c.title}</h2>
        <div ref={board} aria-hidden="true" className="board-blocks">
          {BLOCKS.map((k) => (
            <div key={k} className="board-block" style={{ '--k': k }}>
              <div className="board-face" style={{ '--j': 0 }}><div className="board-print board-cover"><p className="t-huge">{c.title}</p></div></div>
              {c.items.map((p, i) => (
                <div key={p.slug} className="board-face" style={{ '--j': i + 1 }}>
                  <div className="board-print" data-side={right(i + 1) ? 'right' : 'left'} style={{ background: PAINT[p.slug]?.bg }}>
                    <div className="board-art" style={near ? { '--wide': `url(/work/${p.image}.webp)`, '--tall': `url(/work/${p.phone}.webp)` } : undefined} />
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>

        <div className="board-intro wrap" data-on={shown === 0 || undefined} inert={shown !== null && shown !== 0}>
          <p className="board-item">{c.hint}</p>
          <ul>
            {c.items.map((p, i) => <li key={p.slug} className="board-item" style={{ '--d': `${i * 60}ms` }}><button type="button" onClick={() => go(i + 1)}>{p.name}</button></li>)}
          </ul>
        </div>
        {c.items.map((p, i) => <Side key={p.slug} p={p} c={c} side={right(i + 1) ? 'right' : 'left'} on={shown === i + 1} hidden={shown !== null && shown !== i + 1} next={c.items[i + 1]} onNext={() => go(i + 2)} />)}
      </div>
    </section>
  )
}
