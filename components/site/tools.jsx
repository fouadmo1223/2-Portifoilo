'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { gsap, useGSAP, prefersReducedMotion } from '@/components/motion/gsap'
import { TOOLS } from '@/content/sections'
import LOGOS from '@/content/logos.json'
import { TransitionLink } from './page-transition'

const plain = (s) => s.toLowerCase().replace(/\.js$|[^a-z0-9]/g, '')
const ALSO = { 'Redux Toolkit': ['redux', 'reduxsaga'], Express: ['expressjs'], Motion: ['framermotion'], 'Tailwind CSS': ['tailwind'], 'Nest.js': ['nest'], 'shadcn/ui': ['shadcn'], 'Material UI': ['mui'] }
// Is this brand colour light enough to need dark ink on it?
const light = (hex) => { const n = parseInt(hex.slice(1), 16); return ((n >> 16) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11) > 150 }
const paint = (tool) => {
  const c = LOGOS[tool]?.c ?? '#5f7dff'
  const n = parseInt(c.slice(1), 16)
  const black = n < 0x111111
  return { '--brand': black ? '#e9ebf2' : c, '--on': black || light(c) ? '#0b0d13' : '#fff' }
}

function Logo({ tool }) {
  const l = LOGOS[tool]
  if (!l) return <span className="kbd-letter">{tool[0].toUpperCase()}</span>
  return <svg viewBox="0 0 24 24" className="kbd-logo"><path d={l.d} /></svg>
}

// The stack as a real keyboard. Typing works too: a letter lights every tool that starts with it.
export function Tools({ c, projects }) {
  const root = useRef(null)
  const board = useRef(null)
  const [letter, setLetter] = useState('')
  const [pressed, setPressed] = useState('')
  const [last, setLast] = useState('')
  const used = useMemo(() => Object.fromEntries(TOOLS.map((t) => {
    const names = [plain(t), ...(ALSO[t] ?? [])]
    return [t, projects.filter((p) => p.technologies.some((x) => names.includes(plain(x))))]
  })), [projects])
  const isOn = (t) => pressed === t || Boolean(letter && t.toLowerCase().startsWith(letter))
  const press = (t) => { setPressed(t); setLast(t) }

  // A ripple that starts at one key and runs out to the edges.
  const ripple = (from = 0) => {
    if (prefersReducedMotion()) return
    const keys = [...board.current.querySelectorAll('.kbd-key')]
    const at = (k) => { const r = k.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2] }
    const [x, y] = at(keys[from])
    keys.forEach((k) => { const [a, b] = at(k); const d = Math.hypot(a - x, b - y); setTimeout(() => { k.dataset.wave = ''; setTimeout(() => delete k.dataset.wave, 240) }, d * 0.85) })
  }

  useEffect(() => {
    let seen = false
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting }, { threshold: 0.2 })
    io.observe(root.current)
    const down = (e) => {
      if (!seen || e.metaKey || e.ctrlKey || e.altKey || e.target.closest?.('input, textarea, select')) return
      if (!/^[a-z]$/i.test(e.key)) return
      const k = e.key.toLowerCase()
      setLetter(k)
      const hits = TOOLS.filter((t) => t.toLowerCase().startsWith(k))
      if (hits.length && !e.repeat) setLast((was) => hits[(hits.indexOf(was) + 1) % hits.length])
    }
    const up = () => setLetter('')
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    window.addEventListener('blur', up)
    return () => { io.disconnect(); window.removeEventListener('keydown', down); window.removeEventListener('keyup', up); window.removeEventListener('blur', up) }
  }, [])

  useGSAP(() => {
    if (prefersReducedMotion()) return
    // The board tips up from the desk as it comes in, then the keys answer once.
    gsap.fromTo(board.current, { rotationX: 52, y: 90, scale: 0.9 }, { rotationX: 14, y: 0, scale: 1, ease: 'none', scrollTrigger: { trigger: '.kbd-desk', start: 'top bottom', end: 'top 22%', scrub: 0.5 } })
    gsap.timeline({ scrollTrigger: { trigger: '.kbd-desk', start: 'top 45%', once: true } }).call(() => ripple(0))
  }, { scope: root })

  const list = last ? used[last] : []
  return (
    <section id="tools" data-shape="dust" ref={root} data-tone="ink" className="sec kbd overflow-clip" aria-labelledby="tools-title">
      <div className="wrap">
        <div className="kbd-read" style={last ? paint(last) : undefined}>
          <h2 id="tools-title" data-tag="h2" className={last ? 'sr-only' : 't-huge'}>{c.title}</h2>
          {last && <p key={last} className="t-huge kbd-name" dir="ltr"><span>{last}</span></p>}
          <div className="kbd-say" aria-live="polite">
            {!last ? <p>{c.text}</p> : list.length ? (
              <p key={last}>{(list.length === 1 ? c.usedOne : c.used).replace('{n}', list.length)}<br />{list.slice(0, 3).map((p, i) => <span key={p.slug}>{i > 0 && ', '}<TransitionLink href={`/work/${p.slug}`} className="link">{p.title}</TransitionLink></span>)}</p>
            ) : <p key={last}>{c.daily}</p>}
          </div>
        </div>
        <div className="kbd-desk">
          <div ref={board} className="kbd-board" dir="ltr">
            <ul>
              {TOOLS.map((t, i) => (
                <li key={t}>
                  <button type="button" className="kbd-key" data-on={isOn(t) || undefined} data-last={last === t || undefined} style={paint(t)} onPointerDown={() => { press(t); ripple(i) }} onPointerUp={() => setPressed('')} onPointerLeave={() => setPressed('')} onPointerEnter={(e) => e.pointerType === 'mouse' && press(t)} onFocus={(e) => e.currentTarget.matches(':focus-visible') && setLast(t)}>
                    <Logo tool={t} /><span>{t}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}
