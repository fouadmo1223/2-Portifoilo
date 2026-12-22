'use client'

import { useEffect, useRef, useState } from 'react'
import { gsap, prefersReducedMotion } from '@/components/motion/gsap'
import { Cut } from '@/components/motion/cut'
import { Img } from './img'

// The same twelve pieces, arranged six ways. Each entry: x, y, width, height (% of the table), colour, lift, then text or a picture.
const K = '#0b0d13', B = '#2f4bd6', W = '#ffffff', S = '#f3b893', G = '#c6ccd9'
const pic = (src) => ({ src })
const SETS = {
  web: [[20, 12, 72, 74, K, 0, pic('nibrasdash')], [6, 12, 12, 74, K, 20], [6, 3, 86, 7, W, 20, 'nibras / dashboard'], [8, 18, 8, 3, B, 40], [8, 25, 8, 2, G, 40], [8, 31, 8, 2, G, 40], [8, 37, 8, 2, G, 40], [78, 62, 20, 32, B, 90, 'Next.js'], [2, 70, 16, 22, S, 70, 'React'], [81, 4, 3, 5, S, 40], [85, 4, 3, 5, G, 40], [89, 4, 2, 5, B, 40]],
  api: [[12, 3, 76, 11, K, 10, 'POST   /auth/login'], [16, 17, 76, 11, B, 30, 'GET    /courses'], [8, 31, 76, 11, K, 20, 'POST   /orders'], [20, 45, 76, 11, W, 60, 'GET    /orders/:id'], [12, 59, 76, 11, K, 20, 'PATCH  /users/:id/role'], [16, 73, 76, 11, S, 40, 'POST   /payments/webhook'], [8, 87, 76, 10, K, 10, 'GET    /health'], [90, 3, 8, 11, G, 40, '200'], [2, 17, 12, 11, G, 40, '200'], [86, 31, 12, 11, B, 60, '201'], [2, 45, 16, 11, G, 30, '200'], [2, 73, 12, 11, K, 30, '200']],
  auto: [[2, 38, 20, 24, S, 60, 'WhatsApp'], [22, 49.2, 14, 1.6, K, 5], [36, 34, 24, 32, B, 90, 'AI agent'], [60, 49.2, 8, 1.6, K, 5], [67.2, 16, 1.6, 68, K, 5], [68, 16, 8, 1.6, K, 5], [68, 82.4, 8, 1.6, K, 5], [68, 49.2, 8, 1.6, K, 5], [76, 5, 22, 23, K, 60, 'Sheets'], [76, 38.5, 22, 23, W, 50, 'Gmail'], [76, 72, 22, 23, K, 60, 'Telegram'], [44, 72, 10, 16, G, 30, 'RAG']],
  mobile: [[36, 0, 28, 100, K, 90, pic('nibras-m')], [7, 13, 24, 82, K, 40, pic('wyngo-m')], [69, 13, 24, 82, K, 40, pic('smart-m')], [1, 4, 16, 14, B, 110, 'React Native'], [84, 80, 15, 15, S, 110, 'iOS, Android'], [32, 30, 3, 3, B, 20], [32, 36, 3, 3, G, 20], [32, 42, 3, 3, G, 20], [65, 60, 3, 3, S, 20], [65, 66, 3, 3, G, 20], [65, 72, 3, 3, G, 20], [88, 4, 9, 7, G, 20]],
  shops: [[4, 4, 44, 56, K, 40, pic('alnasr')], [51, 4, 21, 42, K, 70, pic('hearth')], [75, 4, 21, 42, K, 30, pic('volt')], [51, 50, 45, 46, K, 50, pic('buyit')], [4, 64, 21, 32, B, 80, 'Shopify'], [28, 64, 20, 14, S, 60, 'Zid'], [28, 81, 20, 15, W, 60, 'Webflow'], [88, 36, 6, 8, B, 100], [64, 36, 6, 8, S, 100], [40, 50, 6, 8, W, 90], [88, 85, 6, 8, S, 100], [6, 7, 9, 6, B, 90]],
  care: [[6, 6, 88, 9, G, 0, 'HTML'], [10, 18, 74, 9, G, 0, 'CSS'], [18, 30, 72, 9, G, 0, 'JavaScript'], [22, 42, 70, 9, G, 0, 'Images'], [34, 54, 60, 9, G, 0, 'Fonts'], [6, 6, 22, 9, K, 50], [10, 18, 14, 9, K, 50], [18, 30, 24, 9, B, 80], [22, 42, 18, 9, B, 80], [34, 54, 9, 9, B, 80], [43, 2, 0.7, 96, S, 110], [6, 74, 34, 20, K, 60, 'Performance, SEO, a11y']],
}
const KEYS = Object.keys(SETS)
const PICS = [...new Set(KEYS.flatMap((k) => SETS[k].flatMap((p, i) => (p[6]?.src ? [`${i}|${p[6].src}`] : []))))].map((x) => x.split('|'))

export function Capabilities({ c }) {
  const table = useRef(null)
  const root = useRef(null)
  const [at, setAt] = useState(0)
  const [near, setNear] = useState(false)
  const [held, setHeld] = useState(false) // once a visitor picks, stop changing by itself
  const [seen, setSeen] = useState(false)
  const now = c.pieces[at]

  useEffect(() => {
    const load = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); load.disconnect() } }, { rootMargin: '120% 0px' })
    const watch = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.4 })
    load.observe(root.current)
    watch.observe(table.current)
    return () => { load.disconnect(); watch.disconnect() }
  }, [])
  useEffect(() => {
    if (!seen || held || prefersReducedMotion()) return
    const id = setTimeout(() => setAt((i) => (i + 1) % KEYS.length), 3600)
    return () => clearTimeout(id)
  }, [seen, held, at])

  // The table leans towards the pointer and the pieces near it lift.
  useEffect(() => {
    if (prefersReducedMotion() || !matchMedia('(pointer: fine)').matches) return
    const el = table.current
    const rx = gsap.quickTo(el, 'rotationX', { duration: 1, ease: 'power3.out' })
    const ry = gsap.quickTo(el, 'rotationY', { duration: 1, ease: 'power3.out' })
    const box = el.parentElement
    const move = (e) => { const r = box.getBoundingClientRect(); rx(16 - ((e.clientY - r.top) / r.height - 0.5) * 22); ry(-10 + ((e.clientX - r.left) / r.width - 0.5) * 30) }
    const leave = () => { rx(16); ry(-10) }
    gsap.set(el, { rotationX: 16, rotationY: -10 })
    box.addEventListener('pointermove', move)
    box.addEventListener('pointerleave', leave)
    return () => { box.removeEventListener('pointermove', move); box.removeEventListener('pointerleave', leave) }
  }, [])

  const pick = (i) => { setHeld(true); setAt(i) }
  return (
    <section id="services" ref={root} data-tone="ice" className="build" aria-labelledby="services-title">
      <div className="wrap build-grid">
        <Cut id="services-title" text={c.title} className="t-big build-title" />
        <ul className="build-names">
          {c.pieces.map((p, i) => (
            <li key={p.key} data-on={i === at || undefined}>
              <h3><button type="button" aria-pressed={i === at} onClick={() => pick(i)} onPointerEnter={(e) => e.pointerType === 'mouse' && pick(i)}>{p.name}</button></h3>
              <div className="build-more"><p>{p.text}</p></div>
            </li>
          ))}
        </ul>
        <div className="build-stage" dir="ltr" aria-hidden="true">
          <div ref={table} className="build-table">
            {SETS.web.map((_, i) => {
              const [x, y, w, h, color, z, inside] = SETS[now.key][i]
              return (
                <div key={i} className="build-piece" data-dark={color === K || color === B || undefined} style={{ left: `${x}%`, top: `${y}%`, width: `${w}%`, height: `${h}%`, background: color, transform: `translateZ(${z}px)`, transitionDelay: `${i * 22}ms` }}>
                  {near && PICS.filter((p) => +p[0] === i).map(([, src]) => <span key={src} className="build-pic" data-on={inside?.src === src || undefined}><Img src={`/work/${src}.webp`} alt="" fill sizes="(min-width: 1024px) 40vw, 80vw" className="object-cover object-top" /></span>)}
                  {typeof inside === 'string' && <b key={now.key + inside}>{inside}</b>}
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
