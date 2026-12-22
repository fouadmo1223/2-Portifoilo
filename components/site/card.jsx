'use client'

import { useEffect, useRef, useState } from 'react'
import { gsap, prefersReducedMotion } from '@/components/motion/gsap'

const LAYERS = 6

// A business card you can throw around. Drag to spin it, press to flip it; it always settles on a side.
export function Card({ front, back, onSide, api }) {
  const box = useRef(null)
  const card = useRef(null)
  const [side, setSide] = useState(0)

  useEffect(() => {
    const el = card.current
    const calm = prefersReducedMotion()
    const s = { ry: calm ? 0 : -500, rx: calm ? 0 : 24, y: calm ? 0 : 1, vy: 0, vx: 0, vv: 0, to: 0, tx: 0, ty: 0, grab: null, on: calm, seen: false, side: 0 }
    const face = () => {
      const n = ((Math.round(s.ry / 180) % 2) + 2) % 2
      if (n !== s.side) { s.side = n; setSide(n); onSide?.(n) }
    }
    const paint = () => {
      el.style.transform = `translate3d(0,${s.y * 110}%,0) rotateX(${s.rx + s.tx}deg) rotateY(${s.ry + s.ty}deg)`
      // Light slides across the face as it turns.
      el.style.setProperty('--shine', `${50 + Math.sin(((s.ry + s.ty) * Math.PI) / 90) * 120}%`)
      face()
    }
    const tick = (_, ms) => {
      if (!s.seen || !s.on) return
      const k = Math.min(2, ms / 16.7)
      if (!s.grab) {
        s.vy = (s.vy + (s.to - s.ry) * 0.012 * k) * Math.pow(0.9, k)
        s.ry += s.vy * k
        s.vx = (s.vx - s.rx * 0.05 * k) * Math.pow(0.84, k)
        s.rx += s.vx * k
      }
      s.vv = (s.vv - s.y * 0.012 * k) * Math.pow(0.86, k)
      s.y += s.vv * k
      paint()
    }
    const flip = () => {
      s.to = Math.round(s.to / 180) * 180 + 180
      if (calm) { s.ry = s.to; paint() } else s.vx += 1.6
    }
    api.current = { flip }
    const down = (e) => {
      if (e.button) return
      s.grab = { x: e.clientX, y: e.clientY, moved: false, link: e.target.closest('a, button') }
    }
    const move = (e) => {
      if (!s.grab) {
        if (e.pointerType === 'touch' || calm) return
        const r = box.current.getBoundingClientRect()
        s.ty = ((e.clientX - r.left) / r.width - 0.5) * 16
        s.tx = -((e.clientY - r.top) / r.height - 0.5) * 12
        return
      }
      const dx = e.clientX - s.grab.x
      const dy = e.clientY - s.grab.y
      if (!s.grab.moved && Math.abs(dx) + Math.abs(dy) < 6) return
      if (!s.grab.moved) { s.grab.moved = true; box.current.setPointerCapture(e.pointerId) }
      s.vy = (dx / box.current.clientWidth) * 270 // half a card's width is half a turn
      s.ry += s.vy
      s.rx = Math.max(-40, Math.min(40, s.rx - dy * 0.3))
      s.grab.x = e.clientX
      s.grab.y = e.clientY
      if (calm) paint()
    }
    const up = () => {
      const g = s.grab
      s.grab = null
      if (!g) return
      if (!g.moved) { if (!g.link) flip(); return }
      s.to = Math.round((s.ry + s.vy * 4) / 180) * 180
      if (calm) { s.ry = s.to; s.rx = 0; paint() }
    }
    const leave = () => { s.tx = 0; s.ty = 0 }
    // A drag that started on a link must not open it.
    const stop = (e) => { if (box.current.dataset.dragged) e.preventDefault() }
    const mark = () => { if (s.grab?.moved) box.current.dataset.dragged = ''; setTimeout(() => { if (box.current) delete box.current.dataset.dragged }, 0) }
    const b = box.current
    b.addEventListener('pointerup', mark)
    const list = [['pointerdown', down], ['pointermove', move], ['pointerup', up], ['pointercancel', up], ['pointerleave', leave], ['dragstart', (e) => e.preventDefault()]]
    list.forEach(([n, f]) => b.addEventListener(n, f))
    b.addEventListener('click', stop, true)
    const io = new IntersectionObserver(([e]) => { s.seen = e.isIntersecting; if (e.intersectionRatio > 0.3) s.on = true }, { threshold: [0, 0.35] })
    io.observe(b)
    paint()
    gsap.ticker.add(tick)
    return () => { gsap.ticker.remove(tick); io.disconnect(); b.removeEventListener('pointerup', mark); b.removeEventListener('click', stop, true); list.forEach(([n, f]) => b.removeEventListener(n, f)) }
  }, [api, onSide])

  return (
    <div ref={box} className="card-box" data-cursor="drag">
      <div ref={card} className="card">
        {Array.from({ length: LAYERS }, (_, i) => <i key={i} aria-hidden="true" style={{ transform: `translateZ(${i * 2 - LAYERS + 1}px)` }} />)}
        <div className="card-face card-front" inert={side !== 0}>{front}</div>
        <div className="card-face card-back" inert={side !== 1}>{back}</div>
      </div>
    </div>
  )
}
