'use client'

import { useEffect, useRef } from 'react'
import { ArrowLeft, ArrowUpRight } from 'lucide-react'
import { gsap, ScrollTrigger, useGSAP, prefersReducedMotion } from '@/components/motion/gsap'
import { TransitionLink } from './page-transition'
import { StorePassword } from './store-password'
import { useLocale } from './locale-provider'

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const mix = (a, b, t) => a + (b - a) * t
const ease = (t) => t * t * (3 - 2 * t)
// A screen set in type, for a project whose picture is missing or still on its way.
function plate(title, stack, paint) {
  const c = document.createElement('canvas')
  c.width = 1200
  c.height = 750
  const x = c.getContext('2d')
  const family = getComputedStyle(document.body).fontFamily
  const arabic = /[\u0600-\u06FF]/.test(title)
  x.fillStyle = paint.fg
  x.fillRect(0, 0, 1200, 750)
  x.fillStyle = paint.bg
  x.direction = arabic ? 'rtl' : 'ltr'
  const at = arabic ? 1130 : 70
  x.font = `520 100px ${family}`
  if (!arabic) { x.fontStretch = 'expanded'; x.letterSpacing = '-5px' }
  const size = Math.min(230, (1060 / x.measureText(title).width) * 100)
  x.font = `520 ${size}px ${family}`
  x.fillText(title, at, 90 + size)
  x.letterSpacing = '0px'
  x.font = `450 34px ${family}`
  stack.slice(0, 6).forEach((k, i) => x.fillText(k, arabic ? 1130 - (i % 3) * 370 : 70 + (i % 3) * 370, 610 + Math.floor(i / 3) * 56))
  return c
}
const STEP = 3 // height of each slice, in pixels

// The whole site wound onto a drum. Scrolling turns it, dragging spins it, and the story changes beside it.
export function Roll({ title, size, short, paragraphs, features, stack, year, live, code, password, screens, paint, t }) {
  const root = useRef(null)
  const canvas = useRef(null)
  const { locale } = useLocale()
  const rtl = locale === 'ar'
  const list = features.length ? features : null
  const panels = 1 + (paragraphs.length ? 1 : 0) + 1

  useEffect(() => {
    const cv = canvas.current
    const x = cv.getContext('2d')
    const calm = prefersReducedMotion()
    const s = { p: 0, aim: 0, spin: 0, extra: 0, speed: 0, in: calm ? 1 : 0, dirty: true, seen: true, grab: null }
    const pics = screens.map(() => null)
    let W, H, scale, wide

    const load = (i) => new Promise((done) => {
      const im = new Image()
      im.decoding = 'async'
      im.onload = () => { pics[i] = im; s.dirty = true; done(true) }
      im.onerror = () => done(false)
      if (screens[i]) im.src = screens[i]; else done(false)
    })
    let alive = true
    const slow = new Promise((done) => setTimeout(() => done(false), 1200))
    Promise.race([load(0), slow]).then(async (ok) => {
      if (!alive) return
      if (!ok && !pics[0]) { pics[0] = plate(title, stack, paint); s.dirty = true }
      if (!calm) gsap.to(s, { in: 1, duration: 2, ease: 'expo.out', onUpdate: () => { s.dirty = true } })
      for (let i = 1; i < screens.length && alive; i++) await load(i)
    })

    const measure = () => {
      W = cv.clientWidth
      H = cv.clientHeight
      wide = W >= 1024
      scale = Math.min(devicePixelRatio || 1, wide ? 1.5 : 2)
      cv.width = Math.round(W * scale)
      cv.height = Math.round(H * scale)
      // On phones the drum sits in the space between the name and the text.
      const a = root.current.querySelector('.roll-title').offsetTop + root.current.querySelector('.roll-title').offsetHeight
      const b = root.current.querySelector('.roll-foot').offsetTop
      s.mid = clamp((a + b) / 2 / H, 0.3, 0.6)
      s.half = clamp((b - a) / 2 / H, 0.13, 0.2)
      s.dirty = true
    }
    const draw = () => {
      x.setTransform(scale, 0, 0, scale, 0, 0)
      x.clearRect(0, 0, W, H)
      const ready = pics.filter(Boolean)
      if (!ready.length) return
      const rise = calm ? 1 : ease(clamp(s.p * (panels - 1) / 0.75))
      const w = wide ? mix(0.56, 0.6, rise) * W : mix(0.84, 0.88, rise) * W
      const R = wide ? mix(0.62, 0.68, rise) * H : mix(s.half, 0.25, rise) * H
      const cx = wide ? (rtl ? 0.31 : 0.69) * W : W / 2
      const cy = (wide ? mix(1.0, 0.54, rise) : mix(s.mid, 0.33, rise)) * H + (1 - s.in) * H * 0.5
      const one = w * 0.625 // each screen is 16 by 10
      const gap = w * 0.018
      const cell = one + gap
      const total = cell * ready.length
      // Start with the first screen facing up, then travel through every one of them.
      const start = one * (wide ? 0.62 : 0.5)
      const at = start - (wide ? (1 - rise) * R * 0.42 : 0) + s.p * cell * Math.max(1, screens.length - 0.4) + s.extra - (1 - s.in) * cell * 1.6
      const far = W * 1.5
      x.save()
      x.translate(cx, cy)
      x.rotate(((rtl ? 1 : -1) * (wide ? 5 : 3) * Math.PI) / 180)
      x.imageSmoothingQuality = 'medium'
      for (let y = -R; y < R; y += STEP) {
        const a = Math.asin(clamp(y / R, -1, 1))
        const b = Math.asin(clamp((y + STEP) / R, -1, 1))
        const pos = (((at + a * R) % total) + total) % total
        const i = Math.floor(pos / cell)
        const inside = pos - i * cell
        const k = far / (far + R * 1.5 * (1 - Math.cos((a + b) / 2)))
        const ww = w * k
        if (inside > one) { x.fillStyle = paint.fg; x.globalAlpha = 0.2; x.fillRect(-ww / 2, y, ww, STEP + 0.6); x.globalAlpha = 1; continue }
        const im = ready[i]
        const iw = im.naturalWidth || im.width
        const src = iw / w
        const vis = Math.min(im.naturalHeight || im.height, iw * 0.625)
        const sy = Math.min(vis - 1, inside * src)
        x.drawImage(im, 0, sy, iw, Math.max(1, Math.min(vis - sy, (b - a) * R * src)), -ww / 2, y, ww, STEP + 0.6)
      }
      // The roll turns away from the light at both ends.
      x.globalCompositeOperation = 'source-atop'
      const g = x.createLinearGradient(0, -R, 0, R)
      g.addColorStop(0, paint.bg); g.addColorStop(0.16, `${paint.bg}99`); g.addColorStop(0.36, `${paint.bg}00`); g.addColorStop(0.66, `${paint.bg}00`); g.addColorStop(0.87, `${paint.bg}aa`); g.addColorStop(1, paint.bg)
      x.fillStyle = g
      x.fillRect(-w, -R - 4, w * 2, R * 2 + 8)
      x.restore()
      x.globalCompositeOperation = 'source-over'
    }
    const tick = () => {
      if (!s.seen) return
      const d = s.aim - s.p
      if (Math.abs(d) > 0.00005) { s.p += d * (calm ? 1 : 0.13); s.dirty = true }
      if (!s.grab && Math.abs(s.speed) > 0.05) { s.extra += s.speed; s.speed *= 0.95; s.dirty = true }
      if (s.dirty) { s.dirty = false; draw() }
    }
    const watch = new IntersectionObserver(([e]) => { s.seen = e.isIntersecting })
    watch.observe(root.current)
    const st = calm ? null : ScrollTrigger.create({
      trigger: root.current, start: 'top top', end: 'bottom bottom',
      onUpdate: (q) => {
        s.aim = q.progress
        const n = Math.min(panels - 1, Math.floor(q.progress * (panels - 1) + 0.6))
        if (root.current.dataset.at !== String(n)) { root.current.dataset.at = n; root.current.querySelectorAll('.roll-panel').forEach((el, i) => { el.toggleAttribute('data-on', i === n); el.inert = i !== n }) }
      },
    })
    const down = (e) => { if (e.pointerType === 'touch' || e.button) return; s.grab = e.clientY; s.speed = 0; cv.setPointerCapture(e.pointerId) }
    const move = (e) => { if (s.grab === null) return; const d = s.grab - e.clientY; s.grab = e.clientY; s.extra += d; s.speed = d; s.dirty = true }
    const up = () => { s.grab = null }
    cv.addEventListener('pointerdown', down); cv.addEventListener('pointermove', move); cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up)
    const ro = new ResizeObserver(measure)
    ro.observe(cv)
    measure()
    gsap.ticker.add(tick)
    return () => { alive = false; gsap.ticker.remove(tick); ro.disconnect(); watch.disconnect(); st?.kill(); cv.removeEventListener('pointerdown', down); cv.removeEventListener('pointermove', move); cv.removeEventListener('pointerup', up); cv.removeEventListener('pointercancel', up) }
  }, [screens, paint, panels, rtl, title, stack])

  useGSAP(() => {
    if (prefersReducedMotion()) return
    // Coming from another page, the name is already flying to this spot.
    if (!document.documentElement.dataset.landing) gsap.from('.roll-title .cut > span', { yPercent: 118, rotation: 4, duration: 1.4, ease: 'expo.out', stagger: 0.08, delay: 0.15 })
    gsap.from('.roll-late', { opacity: 0, y: 24, duration: 1, ease: 'expo.out', stagger: 0.09, delay: 0.55 })
  }, { scope: root })

  const arrow = <ArrowUpRight className="size-4 rtl:-scale-x-100" aria-hidden="true" />
  return (
    <section ref={root} data-at="0" data-long={paragraphs.join('').length > 320 ? '' : undefined} className="roll" style={{ '--panels': panels, '--p-bg': paint.bg, '--p-fg': paint.fg, '--p-soft': paint.soft, '--p-rule': paint.rule }}>
      <div className="roll-stage">
        <canvas ref={canvas} data-cursor="drag" aria-hidden="true" />
        <TransitionLink href="/#archive" className="roll-back roll-late"><ArrowLeft className="size-4 rtl:-scale-x-100" aria-hidden="true" />{t.back}</TransitionLink>

        <div className="roll-panel" data-on="">
          <h1 data-tag="h1" className="roll-title" style={{ fontSize: size }}>
            <span className="sr-only">{title}</span>
            <span aria-hidden="true">{title.split(' ').map((w, i) => <span key={i}><span className="cut"><span>{w}</span></span>{' '}</span>)}</span>
          </h1>
          <div className="roll-foot">
            {short && <p className="t-mid roll-late">{short}</p>}
            <div className="roll-links roll-late">
              {live && <a href={live} target="_blank" rel="noreferrer" className="btn">{t.live}{arrow}</a>}
              {code && <a href={code} target="_blank" rel="noreferrer" className="btn btn-line">{t.code}{arrow}</a>}
              {password && <StorePassword value={password} t={t} />}
            </div>
          </div>
        </div>

        {paragraphs.length > 0 && (
          <div className="roll-panel roll-side">
            <h2 data-tag="h2" className="text-soft">{t.overview}{year ? `, ${year}` : ''}</h2>
            {paragraphs.map((p, i) => <p key={i} className="roll-text">{p}</p>)}
          </div>
        )}

        <div className="roll-panel roll-side">
          {list && <><h2 data-tag="h2" className="text-soft">{t.features}</h2><ul className="roll-list">{list.map((f) => <li key={f}>{f}</li>)}</ul></>}
          <h2 data-tag="h2" className={`text-soft ${list ? 'mt-6' : ''}`}>{t.tech}{!paragraphs.length && year ? `, ${year}` : ''}</h2>
          <ul className={list ? 'roll-tags' : 'roll-stack'} dir="ltr">{stack.map((k) => <li key={k}>{k}</li>)}</ul>
        </div>
      </div>
    </section>
  )
}
