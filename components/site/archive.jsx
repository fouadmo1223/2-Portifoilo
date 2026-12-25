'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react'
import { gsap, ScrollTrigger, useGSAP, prefersReducedMotion } from '@/components/motion/gsap'
import { Cut } from '@/components/motion/cut'
import BLUR from '@/content/blur.json'
import { cloudinaryUrl, isCloudinary } from '@/lib/image'
import { Img } from './img'
import { StorePassword } from './store-password'
import { TransitionLink } from './page-transition'

const clamp = (v, a, b) => Math.min(b, Math.max(a, v))
const mod = (v, n) => ((v % n) + n) % n
const SMALL = 0.72 // a neighbour, next to the screen in the middle

// The strongest colour of a screenshot, brought to one depth so white text always reads on it.
const PLAIN = ['#2b3f9e', '#7a2338', '#14594c', '#5b2f86', '#8a3f1c']
const PAINT = new Map()
function paintOf(src) {
  if (!PAINT.has(src)) PAINT.set(src, new Promise((done) => {
    // Black and white screens have no colour of their own, so their name picks one.
    const plain = PLAIN[[...src].reduce((a, ch) => a + ch.charCodeAt(0), 0) % PLAIN.length]
    const far = isCloudinary(src)
    if (!BLUR[src] && !far) { done(plain); return }
    const im = new Image()
    if (far) im.crossOrigin = 'anonymous' // or its pixels could not be read
    im.onerror = () => done(plain)
    im.onload = () => {
      const cv = document.createElement('canvas')
      cv.width = cv.height = 16
      const g = cv.getContext('2d', { willReadFrequently: true })
      g.drawImage(im, 0, 0, 16, 16)
      const d = g.getImageData(0, 0, 16, 16).data
      const bins = Array.from({ length: 12 }, () => [0, 0, 0])
      for (let i = 0; i < d.length; i += 4) {
        const [r, gr, b] = [d[i] / 255, d[i + 1] / 255, d[i + 2] / 255]
        const hi = Math.max(r, gr, b); const c = hi - Math.min(r, gr, b)
        if (c < 0.09) continue
        const h = mod(hi === r ? (gr - b) / c : hi === gr ? (b - r) / c + 2 : (r - gr) / c + 4, 6) * 60
        const bin = bins[Math.floor(h / 30) % 12]
        bin[0] += c; bin[1] += h * c; bin[2] += c * c
      }
      const best = bins.reduce((a, b) => (b[0] > a[0] ? b : a))
      if (best[0] < 3) { done(plain); return }
      done(`hsl(${Math.round(best[1] / best[0])} ${Math.round(clamp((best[2] / best[0]) * 95, 42, 68))}% 31%)`)
    }
    im.src = far ? cloudinaryUrl(src, 64) : src.replace(/\/([^/]+)$/, '/640/$1')
  }))
  return PAINT.get(src)
}

// One screen in the middle, the rest of the stack waiting at its sides. Drag, throw, or use the arrows.
function Reel({ list, c, active, setActive, api }) {
  const root = useRef(null)
  const n = list.length

  useGSAP(() => {
    const el = root.current
    const tiles = [...el.children]
    const still = prefersReducedMotion()
    const dir = document.documentElement.dir === 'rtl' ? -1 : 1
    const s = { pos: 0, rise: still ? 1 : 0, lit: 0, grab: null, move: null }
    let w; let gap; let first; let next; let loop; let half
    const at = (d) => { const a = Math.abs(d); return Math.sign(d) * (a < 1 ? a * first : first + (a - 1) * next) }
    const place = () => {
      let near = 0; let best = Infinity
      tiles.forEach((t, i) => {
        let d = i - s.pos
        if (loop) d = mod(d + n / 2, n) - n / 2
        const a = Math.abs(d)
        const x = at(d) * dir
        if (a < best) { best = a; near = i }
        const seen = Math.abs(x) < half + w
        t.style.visibility = seen ? 'visible' : 'hidden'
        if (!seen) return
        const v = clamp(s.rise * 1.6 - a * 0.3, 0, 1)
        t.style.transform = `translate3d(${x}px, ${(1 - v) * 90}px, 0) scale(${1 - (1 - SMALL) * Math.min(a, 1)})`
        t.style.opacity = v
        t.style.zIndex = a < 0.5 ? 1 : 0
      })
      if (near !== s.lit) { s.lit = near; setActive(near) }
    }
    const measure = () => {
      half = el.clientWidth / 2
      w = tiles[0].offsetWidth
      gap = Math.max(14, half * 0.035)
      first = w * (0.5 + SMALL / 2) + gap
      next = w * SMALL + gap
      // A stack goes round only when its ends meet out of sight.
      loop = first + (n / 2 - 1) * next > half + (w * SMALL) / 2
      place()
    }
    const settle = (to, time = 0.8) => {
      const goal = loop ? Math.round(to) : clamp(Math.round(to), 0, n - 1)
      s.move?.kill()
      s.move = gsap.to(s, { pos: goal, duration: still ? 0 : time, ease: 'power3.out', onUpdate: place, onComplete: place })
    }
    const go = (i) => {
      let d = i - s.pos
      if (loop) d = mod(d + n / 2, n) - n / 2
      settle(s.pos + d)
    }
    const goal = () => Math.round(s.move?.isActive() ? s.move.vars.pos : s.pos)
    api.current = {
      go,
      step: (k) => { const to = goal() + k; settle(loop ? to : mod(to, n)) },
      leave: (done) => { s.move?.kill(); if (still) done(); else gsap.to(s, { rise: 0, duration: 0.35, ease: 'power2.in', onUpdate: place, onComplete: done }) },
    }
    if (n === 3) s.pos = 1
    measure()
    if (!still) gsap.to(s, { rise: 1.6, duration: 1.1, ease: 'power3.out', onUpdate: place, scrollTrigger: { trigger: el, start: 'top 85%', once: true } })
    const size = new ResizeObserver(measure)
    size.observe(el)

    const down = (e) => { if (e.button === 0) s.grab = { x: e.clientX, from: s.pos, id: e.pointerId, moved: false, px: e.clientX, pt: e.timeStamp, v: 0 } }
    const drag = (e) => {
      const g = s.grab
      if (!g || e.pointerId !== g.id) return
      if (!g.moved) {
        if (Math.abs(e.clientX - g.x) < 8) return
        g.moved = true; s.move?.kill(); g.from = s.pos; g.x = e.clientX
        el.setPointerCapture(g.id); el.dataset.drag = ''
      }
      s.pos = g.from - ((e.clientX - g.x) * dir) / first
      if (!loop) s.pos = clamp(s.pos, -0.35, n - 0.65)
      g.v += ((-(e.clientX - g.px) * dir) / first / (Math.max(1, e.timeStamp - g.pt) / 1000) - g.v) * 0.4
      g.px = e.clientX; g.pt = e.timeStamp
      place()
    }
    const up = (e) => {
      const g = s.grab
      s.grab = null
      if (!g?.moved) return
      delete el.dataset.drag
      el.dataset.dragged = ''; setTimeout(() => delete el.dataset.dragged, 60)
      const v = e.timeStamp - g.pt > 90 ? 0 : clamp(g.v, -9, 9)
      settle(s.pos + v * 0.32, 0.8 + Math.abs(v) * 0.07)
    }
    const on = { pointerdown: down, pointermove: drag, pointerup: up, pointercancel: up }
    for (const [k, f] of Object.entries(on)) el.addEventListener(k, f)
    return () => { size.disconnect(); s.move?.kill(); for (const [k, f] of Object.entries(on)) el.removeEventListener(k, f) }
  }, { scope: root })

  // A press on a side screen brings it to the middle; a press on the middle one opens it.
  const press = (e) => {
    const stop = () => { e.preventDefault(); e.stopPropagation() }
    if ('dragged' in root.current.dataset) { stop(); return }
    const i = [...root.current.children].findIndex((t) => t.contains(e.target))
    if (i >= 0 && i !== active && e.detail > 0) { stop(); api.current.go(i) }
  }

  return (
    <ul ref={root} className="reel" data-cursor="drag" aria-label={c.title} onClickCapture={press}>
      {list.map((p, i) => (
        <li key={p.id} data-on={i === active || undefined}>
          <TransitionLink href={`/work/${p.slug}`} draggable={false} onFocus={(e) => { if (e.currentTarget.matches(':focus-visible')) api.current.go(i) }}>
            <Img src={p.thumbnail} alt="" fill sizes="(max-width: 1023px) 84vw, 50vw" draggable={false} className="object-cover object-top" />
            <span className="sr-only">{p.title}</span>
          </TransitionLink>
        </li>
      ))}
    </ul>
  )
}

// Every project, one stack at a time, in the colour of whichever is in the middle.
export function Archive({ c, projects, stacks = [] }) {
  const root = useRef(null)
  const api = useRef({})
  const filters = useMemo(() => stacks.map((s) => ({ ...s, list: projects.filter((p) => p.filters.includes(s.key)) })).filter((f) => f.list.length), [projects, stacks])
  const all = useMemo(() => projects.filter((p) => filters.some((f) => f.list.includes(p))), [projects, filters])
  const [picked, setPicked] = useState(0) // the button that is lit
  const [open, setOpen] = useState(0) // the stack on show, once the last one has gone
  const [active, setActive] = useState(0)
  const list = filters[open]?.list ?? []
  const now = list[active] ?? list[0]

  useEffect(() => { ScrollTrigger.refresh() }, [open])
  useEffect(() => {
    if (!now) return undefined
    let live = true
    paintOf(now.thumbnail).then((p) => { if (live) root.current?.style.setProperty('--paint', p) })
    return () => { live = false }
  }, [now])
  if (!now) return null

  const pick = (i) => {
    if (i === picked) return
    setPicked(i)
    api.current.leave(() => { setActive(filters[i].list.length === 3 ? 1 : 0); setOpen(i) })
  }

  return (
    <section id="archive" ref={root} data-tone="ink" data-shape="dust" data-cover="" className="stock" aria-labelledby="archive-title">
      <Cut id="archive-title" text={c.title} className="t-big" />
      <div role="group" aria-label={c.filter} className="stock-filter">
        {filters.map((f, i) => (
          <button key={f.key} type="button" aria-pressed={i === picked} onClick={() => pick(i)}>{f.label}<span>{f.list.length}</span></button>
        ))}
      </div>
      <Reel key={filters[open].key} list={list} c={c} active={active} setActive={setActive} api={api} />
      <div className="stock-now">
        {/* Every project's words share one place, so the row is always as tall as the longest and never moves. */}
        <div className="stock-pile">
          {all.map((p) => (
            <div key={p.id} className="stock-name" data-on={p === now || undefined}>
              <h3 data-tag="h3">{p.title}</h3>
              <p dir="ltr">{p.technologies.slice(0, 4).join(', ')}</p>
            </div>
          ))}
        </div>
        <div className="stock-pile">
          {all.map((p) => <div key={p.id} data-on={p === now || undefined}>{p.storePassword ? <StorePassword value={p.storePassword} t={c.store} /> : <p className="stock-short">{p.short}</p>}</div>)}
        </div>
        <div className="stock-tools">
          <button type="button" onClick={() => api.current.step(-1)} aria-label={c.prev}><ArrowLeft className="size-6 rtl:-scale-x-100" aria-hidden="true" /></button>
          <button type="button" onClick={() => api.current.step(1)} aria-label={c.next}><ArrowRight className="size-6 rtl:-scale-x-100" aria-hidden="true" /></button>
          <TransitionLink href={`/work/${now.slug}`} className="btn">{c.open}<ArrowUpRight className="size-4 rtl:-scale-x-100" aria-hidden="true" /></TransitionLink>
        </div>
      </div>
    </section>
  )
}
