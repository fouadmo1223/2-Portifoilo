'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { MoveHorizontal } from 'lucide-react'
import { gsap, prefersReducedMotion } from '@/components/motion/gsap'
import { Img } from './img'

const clamp = (v, a, b) => Math.min(b, Math.max(a, v))

// One window, two real screens. Pull its edge in and the desktop page gives way to the phone one.
export function Resize({ wide, tall, title, t }) {
  const box = useRef(null)
  const frame = useRef(null)
  const s = useRef({ v: 1, touched: false }) // 1 is desktop, 0 is phone
  const [phone, setPhone] = useState(false)

  const paint = useCallback(() => {
    const full = box.current.clientWidth
    const small = Math.min(full * 0.86, frame.current.clientHeight * 0.462)
    frame.current.style.width = `${small + (full - small) * s.current.v}px`
    setPhone(s.current.v < 0.42)
  }, [])
  const to = useCallback((v, duration = 1.1) => {
    gsap.killTweensOf(s.current)
    if (prefersReducedMotion()) { s.current.v = v; return paint() }
    gsap.to(s.current, { v, duration, ease: 'expo.inOut', onUpdate: paint })
  }, [paint])

  useEffect(() => {
    const ro = new ResizeObserver(paint)
    ro.observe(box.current)
    // Shows the move once by itself, so the handle explains what it does.
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); if (!s.current.touched) to(0, 1.7) } }, { threshold: 0.6 })
    if (!prefersReducedMotion()) io.observe(box.current)
    return () => { ro.disconnect(); io.disconnect(); gsap.killTweensOf(s.current) }
  }, [paint, to])

  const down = (e) => {
    e.preventDefault()
    const el = e.currentTarget
    el.setPointerCapture(e.pointerId)
    s.current.touched = true
    gsap.killTweensOf(s.current)
    const r = box.current.getBoundingClientRect()
    const small = Math.min(r.width * 0.86, frame.current.clientHeight * 0.462)
    const move = (m) => { s.current.v = clamp((Math.abs(m.clientX - (r.left + r.width / 2)) * 2 - small) / (r.width - small), 0, 1); paint() }
    const up = () => { el.removeEventListener('pointermove', move); to(s.current.v < 0.42 ? 0 : 1, 0.8) }
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerup', up, { once: true })
    el.addEventListener('pointercancel', up, { once: true })
  }
  const pick = (v) => { s.current.touched = true; to(v) }
  return (
    <section data-tone="ice" className="fit" aria-labelledby="fit-title">
      <div className="wrap fit-head">
        <h2 id="fit-title" data-tag="h2" className="t-big">{t.resize}</h2>
        <div className="fit-pick">
          <button type="button" aria-pressed={!phone} onClick={() => pick(1)}>{t.desktop}</button>
          <button type="button" aria-pressed={phone} onClick={() => pick(0)}>{t.phone}</button>
        </div>
      </div>
      <div ref={box} className="fit-box" dir="ltr">
        <div ref={frame} className="fit-frame" data-phone={phone || undefined}>
          <Img src={wide} alt={`${title}, ${t.desktop}`} fill sizes="92vw" className="object-cover object-top" />
          <span className="fit-tall"><Img src={tall} alt={`${title}, ${t.phone}`} fill sizes="400px" className="object-cover object-top" /></span>
          <button type="button" className="fit-grip" data-cursor="drag" onPointerDown={down} onKeyDown={(e) => { if (e.key === 'ArrowLeft') pick(0); if (e.key === 'ArrowRight') pick(1) }} aria-label={t.resize}><MoveHorizontal className="size-5" aria-hidden="true" /></button>
        </div>
      </div>
    </section>
  )
}
