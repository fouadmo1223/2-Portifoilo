'use client'

import { Fragment, useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react'
import { gsap, ScrollTrigger, useGSAP, prefersReducedMotion } from '@/components/motion/gsap'
import { Cut } from '@/components/motion/cut'
import { Img } from './img'
import { StorePassword } from './store-password'
import { TransitionLink } from './page-transition'

const SHRINK = 0.955 // each card is this much smaller than the one in front of it
const clamp = (v, a, b) => Math.min(b, Math.max(a, v))

// One stack's projects as a deck of file cards. Every card shows its name on the top edge;
// the front one shows its screen. Moving on tips the front card forward and out.
function Deck({ list, c, active, setActive, api }) {
  const root = useRef(null)
  const [peek, setPeek] = useState(-1)

  useGSAP(() => {
    const el = root.current
    const cards = [...el.children]
    const still = prefersReducedMotion()
    const at = { v: 0 }
    const rise = cards.map(() => ({ v: still ? 1 : 0 }))
    const lift = cards.map(() => ({ v: 0 }))
    let goal = 0

    const place = () => {
      const edge = cards[0].firstElementChild.firstElementChild.offsetHeight
      const tall = cards[0].offsetHeight
      const room = el.clientHeight - tall
      // How many cards fit behind the front one, from the sum of their shrinking edges.
      const fit = Math.log(Math.max(0.05, 1 - (room * (1 - SHRINK)) / edge)) / Math.log(SHRINK)
      cards.forEach((card, i) => {
        const d = i - at.v
        const back = Math.max(0, d)
        const out = clamp(-d, 0, 1)
        const s = SHRINK ** back
        const y = room - (edge * (1 - s)) / (1 - SHRINK) + (1 - rise[i].v) * (tall + 80) - lift[i].v * edge * 0.75 * Math.min(1, back) + out * tall * 0.34
        const seen = clamp(fit - back + 0.35, 0, 1) * (1 - out ** 3) * Math.min(1, rise[i].v * 3)
        card.style.transformOrigin = d < 0 ? '50% 100%' : '50% 0'
        card.style.transform = `translate3d(0, ${y}px, 0) scale(${s}) rotateX(${-out * 72}deg)`
        card.style.opacity = seen
        card.style.visibility = seen > 0.01 ? 'visible' : 'hidden'
        card.style.pointerEvents = out > 0.4 ? 'none' : ''
      })
    }
    const move = (to, duration = 0.95) => gsap.to(at, { v: to, duration: still ? 0 : duration, ease: 'power3.out', overwrite: true, onUpdate: place, onComplete: place })
    const go = (i) => {
      goal = (i + cards.length) % cards.length
      setActive(goal)
      move(goal)
    }
    api.current = {
      go, step: (n) => go(goal + n),
      leave: (done) => (still ? done() : gsap.to(rise, { v: 0, duration: 0.4, ease: 'power2.in', stagger: { amount: 0.12, from: 'end' }, overwrite: true, onUpdate: place, onComplete: done })),
    }
    const raise = (i, v) => gsap.to(lift[i], { v, duration: still ? 0 : 0.45, ease: 'power3.out', overwrite: true, onUpdate: place, onComplete: place })
    api.current.raise = raise

    place()
    if (!still) gsap.to(rise, { v: 1, duration: 1.1, ease: 'expo.out', stagger: { amount: Math.min(0.5, cards.length * 0.06), from: 'end' }, onUpdate: place, scrollTrigger: { trigger: el, start: 'top 82%', once: true } })
    const size = new ResizeObserver(place)
    size.observe(el)

    // Drag: up or sideways with a mouse, sideways with a finger so the page still scrolls.
    let from = null
    const down = (e) => { if (e.button === 0) from = { x: e.clientX, y: e.clientY, at: at.v, id: e.pointerId, moved: false } }
    const drag = (e) => {
      if (!from || e.pointerId !== from.id) return
      const dx = e.clientX - from.x
      const dy = e.pointerType === 'mouse' ? e.clientY - from.y : 0
      if (!from.moved && Math.hypot(dx, dy) < 8) return
      if (!from.moved) { from.moved = true; el.setPointerCapture(from.id); el.dataset.drag = '' }
      const flow = document.documentElement.dir === 'rtl' ? 1 : -1
      const to = clamp(from.at + (flow * dx) / 150 + dy / 95, -0.3, cards.length - 0.7)
      goal = clamp(Math.round(to), 0, cards.length - 1)
      setActive(goal)
      move(to, 0.25)
    }
    const up = () => {
      if (from?.moved) { move(goal, 0.7); delete el.dataset.drag; el.dataset.dragged = ''; setTimeout(() => delete el.dataset.dragged, 60) }
      from = null
    }
    const on = { pointerdown: down, pointermove: drag, pointerup: up, pointercancel: up }
    for (const [k, f] of Object.entries(on)) el.addEventListener(k, f)
    return () => { size.disconnect(); for (const [k, f] of Object.entries(on)) el.removeEventListener(k, f) }
  }, { scope: root })

  const click = (e, i) => {
    if ('dragged' in root.current.dataset) { e.preventDefault(); e.stopPropagation(); return }
    if (i !== active && !e.metaKey && !e.ctrlKey) { e.preventDefault(); e.stopPropagation(); api.current.go(i) }
  }
  return (
    <ul ref={root} className="file-deck" data-cursor="drag" aria-label={c.title}>
      {list.map((p, i) => (
        <li key={p.id} className="file-card" style={{ zIndex: list.length - i }} data-front={i === active || undefined} onClickCapture={(e) => click(e, i)} onPointerEnter={(e) => { if (e.pointerType === 'mouse') { setPeek(i); api.current.raise(i, 1) } }} onPointerLeave={() => api.current.raise?.(i, 0)}>
          <TransitionLink href={`/work/${p.slug}`} draggable={false} onFocus={(e) => { if (e.currentTarget.matches(':focus-visible')) api.current.go(i) }} aria-current={i === active || undefined}>
            <span className="file-edge"><b>{p.title}</b><span dir="ltr">{p.technologies.slice(0, 2).join(', ')}</span></span>
            <span className="file-print">{(Math.abs(i - active) < 3 || i === peek) && <Img src={p.thumbnail} alt="" fill sizes="(max-width: 1023px) 92vw, 46vw" draggable={false} className="object-cover object-top" />}</span>
          </TransitionLink>
        </li>
      ))}
    </ul>
  )
}

// Every project, one stack at a time.
export function Archive({ c, projects, stacks = [] }) {
  const api = useRef({})
  const filters = useMemo(() => stacks.map((s) => ({ ...s, list: projects.filter((p) => p.filters.includes(s.key)) })).filter((f) => f.list.length), [projects, stacks])
  const [picked, setPicked] = useState(0) // the button that is lit
  const [open, setOpen] = useState(0) // the deck on the table, once the last one has gone down
  const [active, setActive] = useState(0)
  useEffect(() => { ScrollTrigger.refresh() }, [open])
  if (!filters.length) return null
  const list = filters[open].list
  const now = list[active] ?? list[0]

  const pick = (i) => {
    if (i === picked) return
    setPicked(i)
    api.current.leave(() => { setActive(0); setOpen(i) })
  }

  return (
    <section id="archive" data-tone="ice" className="file" aria-labelledby="archive-title">
      <div className="file-side">
        <Cut id="archive-title" text={c.title} className="t-big" />
        <div role="group" aria-label={c.filter} className="file-stacks">
          {filters.map((f, i) => (
            <button key={f.key} type="button" aria-pressed={i === picked} onClick={() => pick(i)}><span>{f.label}</span><sup>{f.list.length}</sup></button>
          ))}
        </div>
        <div className="file-now" aria-live="polite">
          <div key={now.id} className="file-swap">
            <h3 data-tag="h3" className="t-mid">{now.title.split(' ').map((w, i) => <Fragment key={i}><span className="cut"><span style={{ '--d': `${i * 45}ms` }}>{w}</span></span>{' '}</Fragment>)}</h3>
            {now.short && <p className="file-short text-soft">{now.short}</p>}
            {now.storePassword && <StorePassword value={now.storePassword} t={c.store} />}
          </div>
        </div>
        <div className="file-tools">
          <button type="button" onClick={() => api.current.step(-1)} aria-label={c.prev}><ArrowLeft className="size-5 rtl:-scale-x-100" aria-hidden="true" /></button>
          <button type="button" onClick={() => api.current.step(1)} aria-label={c.next}><ArrowRight className="size-5 rtl:-scale-x-100" aria-hidden="true" /></button>
          <span className="tabular-nums text-soft" dir="ltr">{active + 1} / {list.length}</span>
          <TransitionLink href={`/work/${now.slug}`} className="link inline-flex items-center gap-1.5">{c.open}<ArrowUpRight className="size-4 rtl:-scale-x-100" aria-hidden="true" /></TransitionLink>
        </div>
      </div>
      <Deck key={filters[open].key} list={list} c={c} active={active} setActive={setActive} api={api} />
    </section>
  )
}
