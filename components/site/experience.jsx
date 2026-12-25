'use client'

import { Fragment, useMemo, useRef, useState } from 'react'
import { gsap, ScrollTrigger, useGSAP, prefersReducedMotion } from '@/components/motion/gsap'
import { useSmoothScroll } from '@/components/motion/smooth-scroll'
import { Cut } from '@/components/motion/cut'

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const smooth = (t) => t * t * (3 - 2 * t)
const HOLD = 0.64 // share of each step spent inside a job; the rest travels to the next one

// Months since year 0, with the day as a fraction, so every date is one number on the dial.
const monthOf = (d, day = false) => d.getUTCFullYear() * 12 + d.getUTCMonth() + (day ? (d.getUTCDate() - 1) / 31 : 0)

const Rising = ({ text }) => text.split(' ').map((w, i) => <Fragment key={i}><span className="cut"><span className="dial-word" style={{ '--d': `${i * 60}ms` }}>{w}</span></span>{' '}</Fragment>)

// A dial of months. Scrolling (or dragging) turns time back from today; each job is an arc on it.
export function Experience({ c, items, locale, now }) {
  const root = useRef(null)
  const canvas = useRef(null)
  const readout = useRef(null)
  const { scrollTo } = useSmoothScroll()
  const [shown, setShown] = useState(null) // 0 is the title, then the jobs; -1 while travelling
  const jobs = useMemo(() => {
    const tag = locale === 'ar' ? 'ar-EG' : 'en-GB'
    const fmt = new Intl.DateTimeFormat(tag, { month: 'short', year: 'numeric', timeZone: 'UTC' })
    return items.map((j) => {
      const a = new Date(j.start)
      const live = j.current || !j.end
      const b = live ? new Date(now) : new Date(j.end)
      return { ...j, a: monthOf(a), b: live ? monthOf(b, true) : monthOf(b), months: monthOf(b) - monthOf(a) + 1, from: fmt.format(a), to: live ? c.present : fmt.format(b) }
    }).sort((x, y) => y.a - x.a)
  }, [items, now, locale, c.present])
  const steps = jobs.length + 1

  const go = (i) => {
    const el = root.current
    scrollTo(el.getBoundingClientRect().top + window.scrollY + ((el.offsetHeight - window.innerHeight) * (i + 0.18)) / steps, { duration: 1.6 })
  }

  useGSAP(() => {
    if (prefersReducedMotion() || !jobs.length) return
    const el = root.current
    const cv = canvas.current
    const x = cv.getContext('2d')
    const rtl = document.documentElement.dir === 'rtl' ? -1 : 1
    const tag = locale === 'ar' ? 'ar-EG' : 'en-GB'
    const name = (m, opts) => new Intl.DateTimeFormat(tag, { ...opts, timeZone: 'UTC' }).format(new Date(Date.UTC(Math.floor(m / 12), ((m % 12) + 12) % 12, 1)))
    const shorts = new Map()
    const short = (m) => { if (!shorts.has(m)) shorts.set(m, m % 12 ? name(m, { month: 'short' }) : name(m, { year: 'numeric' })); return shorts.get(m) }
    const today = monthOf(new Date(now), true)
    const first = jobs[jobs.length - 1].a
    const face = getComputedStyle(el).fontFamily
    const s = { t: today, to: today, rise: 0, on: -1, hover: -1, dirty: true, month: null }
    let g = {}

    const measure = () => {
      const W = cv.clientWidth
      const H = cv.clientHeight
      const dpr = Math.min(2, devicePixelRatio || 1)
      cv.width = W * dpr
      cv.height = H * dpr
      x.setTransform(dpr, 0, 0, dpr, 0, 0)
      const wide = W >= 1024
      const R = wide ? W * 0.62 : Math.max(W * 1.05, 460)
      g = { W, H, R, band: wide ? 50 : 36, per: (wide ? clamp(W / 15, 84, 130) : 66) / R, top: 40, wide }
      const d = readout.current
      g.date = d.offsetTop - cv.offsetTop - 14
      g.dateHalf = Math.min(W / 2, d.offsetHeight * 4.6)
      s.dirty = true
    }
    const spot = (r, a) => [g.W / 2 + Math.sin(a) * r, g.top + g.R - Math.cos(a) * r]

    const draw = () => {
      const { W, H, R, band, per, wide } = g
      x.clearRect(0, 0, W, H)
      x.save()
      x.translate(0, (1 - s.rise) * H * 0.75)
      const reach = Math.min(1.45, Math.asin(clamp((W / 2 + 70) / R)) + 0.02)
      const angle = (m) => (m - s.t) * per * rtl
      const cy = g.top + R

      // The jobs.
      jobs.forEach((j, i) => {
        const gap = 3 / R
        let a = angle(j.a)
        let b = angle(j.b)
        if (a > b) [a, b] = [b, a]
        a = Math.max(a + gap, -reach); b = Math.min(b - gap, reach)
        if (b <= a) return
        const on = s.on === i
        x.beginPath()
        x.arc(W / 2, cy, R, a - Math.PI / 2, b - Math.PI / 2)
        x.arc(W / 2, cy, R - band, b - Math.PI / 2, a - Math.PI / 2, true)
        x.closePath()
        x.fillStyle = on ? '#4461ee' : s.hover === i ? '#34406f' : '#1d2334'
        x.fill()
        x.font = `540 ${wide ? 17 : 13}px ${face}`
        const half = x.measureText(j.company).width / 2 / R + 0.012
        if (b - a < half * 2) return
        const mid = clamp((angle(j.a) + angle(j.b)) / 2, a + half, b - half)
        const [px, py] = spot(R - band / 2, mid)
        x.save(); x.translate(px, py); x.rotate(mid)
        x.textAlign = 'center'; x.textBaseline = 'middle'
        x.fillStyle = on ? '#fff' : 'rgba(233,235,239,.62)'
        x.fillText(j.company, 0, 1)
        x.restore()
      })

      // Months and quarters of a month. They stretch towards the needle.
      const from = Math.floor((s.t - reach / per) * 4)
      const to = Math.ceil((s.t + reach / per) * 4)
      x.lineCap = 'butt'
      for (let q = from; q <= to; q++) {
        const m = q / 4
        const a = angle(m)
        if (Math.abs(a) > reach) continue
        const whole = q % 4 === 0
        const near = Math.exp(-(((a * R) / (wide ? 110 : 60)) ** 2))
        const lived = m >= first && m <= today
        const r0 = R - band - 12
        const len = (whole ? 24 : 11) + near * (wide ? 34 : 22)
        const [x0, y0] = spot(r0, a)
        const [x1, y1] = spot(r0 - len, a)
        x.strokeStyle = `rgba(233,235,239,${lived ? (whole ? 0.75 : 0.3) + near * 0.25 : 0.13})`
        x.lineWidth = whole ? 2 : 1.2
        x.beginPath(); x.moveTo(x0, y0); x.lineTo(x1, y1); x.stroke()
        if (!whole || !lived) continue
        const year = m % 12 === 0
        const [lx, ly] = spot(r0 - (wide ? 78 : 58), a)
        if (ly > g.date && Math.abs(lx - W / 2) < g.dateHalf) continue
        x.save(); x.translate(lx, ly); x.rotate(a)
        x.textAlign = 'center'; x.textBaseline = 'middle'
        x.font = `${year ? 640 : 460} ${year ? (wide ? 19 : 15) : wide ? 15 : 12}px ${face}`
        x.fillStyle = `rgba(233,235,239,${year ? 0.95 : 0.55})`
        x.globalAlpha = 1 - near * 0.9
        x.fillText(short(m), 0, 0)
        x.restore()
      }

      // The needle.
      x.fillStyle = '#fff'
      x.fillRect(W / 2 - 1.5, g.top - 24, 3, band + (wide ? 86 : 66))
      x.beginPath(); x.moveTo(W / 2 - 9, g.top - 32); x.lineTo(W / 2 + 9, g.top - 32); x.lineTo(W / 2, g.top - 14); x.fill()
      x.restore()
    }

    const tick = () => {
      const d = s.to - s.t
      if (Math.abs(d) > 0.002) { s.t += d * 0.17; s.dirty = true } else if (d) { s.t = s.to; s.dirty = true }
      if (!s.dirty) return
      s.dirty = false
      draw()
      const m = Math.floor(s.t + 0.001)
      if (m !== s.month) {
        s.month = m
        readout.current.children[0].textContent = name(m, { month: 'long' })
        readout.current.children[1].textContent = name(m, { year: 'numeric' })
      }
      readout.current.style.opacity = s.rise
    }

    const update = (self) => {
      const raw = self.progress * steps
      const i = Math.min(steps - 1, Math.floor(raw))
      const f = raw - i
      const next = jobs[i] // the job after step i, since step 0 is the title
      if (i === 0) s.to = today
      else {
        const j = jobs[i - 1]
        const edge = Math.min(0.4, (j.b - j.a) * 0.12)
        const start = j.b - (j.current ? 0 : edge)
        const last = i === steps - 1
        const inside = clamp(f / (last ? 0.9 : HOLD))
        s.to = start + (j.a + edge - start) * inside
        if (!last && f > HOLD) s.to += (next.b - Math.min(0.4, (next.b - next.a) * 0.12) - s.to) * smooth((f - HOLD) / (1 - HOLD))
      }
      const at = i === steps - 1 || f < HOLD + 0.06 ? i : f > 0.86 ? i + 1 : -1
      if (s.on !== at - 1) { s.on = at - 1; s.dirty = true }
      setShown(at)
    }
    measure()
    ScrollTrigger.create({ trigger: el, start: 'top top', end: 'bottom bottom', onUpdate: update, onRefresh: update })
    ScrollTrigger.create({ trigger: el, start: 'top 75%', end: 'top top', onUpdate: (self) => { s.rise = 1 - (1 - self.progress) ** 3; s.dirty = true }, onRefresh: (self) => { s.rise = 1 - (1 - self.progress) ** 3; s.dirty = true } })
    ScrollTrigger.create({ trigger: el, start: 'top bottom', end: 'bottom top', onToggle: (self) => (self.isActive ? gsap.ticker.add(tick) : gsap.ticker.remove(tick)) })
    const size = new ResizeObserver(measure)
    size.observe(cv)
    document.fonts?.ready.then(() => { s.dirty = true })

    // Drag the dial to turn it; press an arc to go to that job.
    const hit = (e) => {
      const r = cv.getBoundingClientRect()
      const dx = e.clientX - r.left - g.W / 2
      const dy = g.top + g.R - (e.clientY - r.top)
      const far = Math.hypot(dx, dy)
      if (far > g.R + 8 || far < g.R - g.band - 8) return -1
      const m = s.t + (Math.atan2(dx, dy) * rtl) / g.per
      return jobs.findIndex((j) => m >= j.a && m <= j.b)
    }
    let grab = null
    const down = (e) => { if (e.button === 0) grab = { x: e.clientX, at: window.scrollY, moved: false } }
    const drag = (e) => {
      if (!grab) {
        const h = e.pointerType === 'mouse' ? hit(e) : -1
        if (h !== s.hover) { s.hover = h; s.dirty = true; cv.style.cursor = h > -1 ? 'pointer' : '' }
        return
      }
      const dx = (e.clientX - grab.x) * rtl
      if (!grab.moved && Math.abs(dx) < 7) return
      if (!grab.moved) { grab.moved = true; cv.setPointerCapture(e.pointerId); cv.dataset.drag = '' }
      const top = el.getBoundingClientRect().top + window.scrollY
      scrollTo(clamp(grab.at + dx * 2.2, top, top + el.offsetHeight - innerHeight), { duration: 0.35 })
    }
    const up = (e) => {
      if (grab && !grab.moved && e.type === 'pointerup') { const h = hit(e); if (h > -1) go(h + 1) }
      grab = null
      delete cv.dataset.drag
    }
    const leave = () => { if (s.hover > -1) { s.hover = -1; s.dirty = true } }
    const on = { pointerdown: down, pointermove: drag, pointerup: up, pointercancel: up, pointerleave: leave }
    for (const [k, f] of Object.entries(on)) cv.addEventListener(k, f)
    return () => { gsap.ticker.remove(tick); size.disconnect(); for (const [k, f] of Object.entries(on)) cv.removeEventListener(k, f) }
  }, { scope: root, dependencies: [jobs], revertOnUpdate: true })

  if (!jobs.length) return null
  const state = (i) => ({ 'data-on': shown === i || undefined, inert: shown !== null && shown !== i })
  return (
    <section id="experience" data-shape="dust" ref={root} data-tone="ink" className="dial" style={{ '--steps': steps }} aria-labelledby="experience-title">
      <div className="dial-stage">
        <div className="dial-text dial-intro" data-on={shown === null || shown === 0 || undefined} inert={shown !== null && shown !== 0}>
          <Cut id="experience-title" text={c.title} className="t-huge" />
          <p className="dial-item t-read text-soft">{c.hint}</p>
        </div>
        {jobs.map((j, i) => (
          <article key={j.id} className="dial-text dial-job" {...state(i + 1)}>
            <h3 data-tag="h3" className="t-big"><Rising text={j.company} /></h3>
            <p className="dial-item dial-role" style={{ '--d': '120ms' }}>{j.position}<span className="text-soft">{j.from} – {j.to}</span><span className="text-soft">{j.months} {c.months}</span></p>
            <ul>{(j.achievements.length ? j.achievements : [j.description]).map((a, k) => <li key={a} className="dial-item" style={{ '--d': `${190 + k * 80}ms` }}>{a}</li>)}</ul>
            <p className="dial-item dial-tech text-pop" dir="ltr" style={{ '--d': '430ms' }}>{j.technologies.join(', ')}</p>
          </article>
        ))}
        <canvas ref={canvas} className="dial-face" data-cursor="drag" aria-hidden="true" />
        <p ref={readout} className="dial-date" aria-hidden="true"><b /><span /></p>
        <div className="dial-jobs" role="group" aria-label={c.label}>
          {jobs.map((j, i) => <button key={j.id} type="button" aria-pressed={shown === i + 1} onClick={() => go(i + 1)}>{j.company.split(' ')[0]}</button>)}
        </div>
      </div>
    </section>
  )
}
