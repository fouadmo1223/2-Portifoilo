'use client'

import { useEffect, useRef, useState } from 'react'
import { ArrowDownToLine, ArrowUp } from 'lucide-react'
import { gsap, ScrollTrigger, prefersReducedMotion } from '@/components/motion/gsap'
import { useSmoothScroll } from '@/components/motion/smooth-scroll'
import { CV_FILES } from '@/content/sections'
import { Img } from './img'

const N = 12 // slats
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const minutesIn = (date, timeZone) => {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone, hourCycle: 'h23', hour: 'numeric', minute: 'numeric' }).formatToParts(date).map((x) => [x.type, +x.value]))
  return p.hour * 60 + p.minute
}

// One quiet line: what time it is for me, and how far that is from the visitor.
function Clock({ c, profile, locale }) {
  const [line, setLine] = useState('')
  useEffect(() => {
    const lang = locale === 'ar' ? 'ar-EG' : 'en-GB'
    const tick = () => {
      const d = new Date()
      const mine = minutesIn(d, profile.timezone)
      const apart = Math.round(((((mine - d.getHours() * 60 - d.getMinutes() + 720) % 1440) + 1440) % 1440 - 720) / 15) * 15
      const time = new Intl.DateTimeFormat(lang, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: profile.timezone }).format(d)
      const note = apart === 0 ? c.same : (apart > 0 ? c.ahead : c.behind).replace('{n}', new Intl.NumberFormat(lang).format(Math.abs(apart) / 60) + c.hour)
      setLine(`${c.clock.replace('{time}', time)} ${note}`)
    }
    tick()
    const id = setInterval(tick, 5000)
    return () => clearInterval(id)
  }, [c, profile.timezone, locale])
  return <p className="shut-clock">{line || '\u00a0'}</p>
}

// A workshop shutter. Scroll or pull it up: the slats roll away, the light comes on, and I am in.
export function Availability({ c, topics, profile, locale }) {
  const root = useRef(null)
  const grip = useRef(null)
  const { scrollTo, lenis } = useSmoothScroll()
  const [pick, setPick] = useState(0)
  const [open, setOpen] = useState(false)
  const title = profile.available ? c.open : c.closed

  useEffect(() => {
    if (prefersReducedMotion()) return
    const el = root.current
    const door = el.querySelector('.shut-door')
    const slats = [...el.querySelectorAll('.shut-slat')]
    const s = { aim: 0, v: 0, seen: false, last: -1, kick: slats.map(() => [0, 0]) }
    let H = 1
    let top = 72
    const measure = () => { H = door.clientHeight; top = parseFloat(getComputedStyle(document.documentElement).fontSize) * 4.5; s.last = -1 }
    const st = ScrollTrigger.create({ trigger: el, start: 'top top', end: 'bottom bottom', onUpdate: (q) => { s.aim = clamp((q.progress - 0.06) / 0.72) } })
    const tick = () => {
      if (!s.seen) return
      const d = s.aim - s.v
      s.v = Math.abs(d) < 0.0004 ? s.aim : s.v + d * 0.14
      let moving = s.v !== s.last
      // Every slat hangs on a loose spring, so the door rattles when it moves or gets touched.
      s.kick.forEach((k, i) => {
        k[1] += -k[0] * 0.12 + d * (i % 2 ? 3 : -3)
        k[1] *= 0.86
        k[0] += k[1]
        if (Math.abs(k[0]) + Math.abs(k[1]) > 0.02) moving = true
      })
      if (!moving) return
      s.last = s.v
      const h = H / N
      const up = s.v * (H - top - grip.current.offsetHeight)
      slats.forEach((slat, i) => {
        const y = i * h - up
        const curl = clamp((top + h * 1.5 - y - h) / (h * 1.8)) * clamp(s.v * 8)
        slat.style.visibility = y + h < top - 2 ? 'hidden' : ''
        slat.style.transform = `translate3d(0,${-up}px,0) perspective(900px) rotateX(${curl * 74 + s.kick[i][0]}deg)`
        slat.style.setProperty('--dim', curl * 0.75)
      })
      door.firstChild.style.transform = `translate3d(0,${-up}px,0)`
      grip.current.style.transform = `translate3d(0,${-up}px,0)`
      el.style.setProperty('--open', s.v)
      setOpen(s.v > 0.8)
    }
    const io = new IntersectionObserver(([e]) => { s.seen = e.isIntersecting; s.last = -1 })
    io.observe(el)
    const ro = new ResizeObserver(measure)
    ro.observe(door)
    measure()
    let row = -1
    const brush = (e) => {
      if (e.pointerType === 'touch') return
      const r = door.getBoundingClientRect()
      const i = Math.floor(((e.clientY - r.top + s.v * (H - top)) / H) * N)
      if (i !== row && slats[i]) { s.kick[i][1] += 5; if (s.kick[i - 1]) s.kick[i - 1][1] -= 2.5; if (s.kick[i + 1]) s.kick[i + 1][1] -= 2.5 }
      row = i
    }
    el.addEventListener('pointermove', brush)
    gsap.ticker.add(tick)
    return () => { gsap.ticker.remove(tick); st.kill(); io.disconnect(); ro.disconnect(); el.removeEventListener('pointermove', brush) }
  }, [])

  // The handle moves the page itself, so pulling and scrolling are one and the same.
  const range = () => { const y = root.current.getBoundingClientRect().top + window.scrollY; return [y, y + (root.current.offsetHeight - window.innerHeight) * 0.86] }
  const down = (e) => {
    const [a, b] = range()
    const el = e.currentTarget
    const from = { y: e.clientY, at: window.scrollY, moved: false }
    el.setPointerCapture(e.pointerId)
    const move = (m) => {
      const d = from.y - m.clientY
      if (Math.abs(d) > 4) from.moved = true
      if (!from.moved) return
      const to = clamp(from.at + (d / (window.innerHeight - 90)) * (b - a), a, b)
      if (lenis) lenis.scrollTo(to, { immediate: true })
      else window.scrollTo(0, to)
    }
    const up = () => {
      el.removeEventListener('pointermove', move)
      if (from.moved) scrollTo(window.scrollY > a + (b - a) * 0.35 ? b : a, { duration: 0.9 })
      else toggle()
    }
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerup', up, { once: true })
    el.addEventListener('pointercancel', () => el.removeEventListener('pointermove', move), { once: true })
  }
  const toggle = () => { const [a, b] = range(); scrollTo(open ? a : b, { duration: 1.6 }) }

  const ask = () => {
    window.dispatchEvent(new CustomEvent('ask', { detail: topics[c.roles[pick].topic] }))
    scrollTo('#contact', { duration: 1.6 })
  }
  return (
    <section id="availability" ref={root} className="shut" data-tone="ice" data-pick={pick} aria-labelledby="availability-title">
      <div className="shut-stage">
        <h2 id="availability-title" data-tag="h2" className="shut-h2">{title}</h2>
        <div className="shut-room">
          <span className="shut-block" aria-hidden="true" />
          <div className="shut-me"><Img src="/portrait/fouad-cut.webp" alt={c.me} width={1244} height={1244} sizes="(min-width: 1024px) 50vw, 100vw" /></div>
          <div className="shut-text">
            <p className="shut-lead">{c.lead}</p>
            <ul className="shut-roles">
              {c.roles.map((r, i) => <li key={r.name}><button type="button" aria-pressed={pick === i} onClick={() => setPick(i)} onPointerEnter={(e) => e.pointerType === 'mouse' && setPick(i)} onFocus={() => setPick(i)}>{r.name}</button></li>)}
            </ul>
            <p key={pick} className="shut-more t-read">{c.roles[pick].text}</p>
            <div className="shut-links">
              <button type="button" className="btn" onClick={ask}>{c.ask}</button>
              <a href={CV_FILES.fullstack} target="_blank" rel="noreferrer" className="btn btn-line">{c.cvFull}<ArrowDownToLine className="size-4" aria-hidden="true" /></a>
              <a href={CV_FILES.frontend} target="_blank" rel="noreferrer" className="btn btn-line">{c.cvFront}<ArrowDownToLine className="size-4" aria-hidden="true" /></a>
            </div>
            <Clock c={c} profile={profile} locale={locale} />
          </div>
          <span className="shut-dark" aria-hidden="true" />
        </div>
        <div className="shut-door" aria-hidden="true">
          <i className="shut-behind" />
          {Array.from({ length: N }, (_, i) => <div key={i} className="shut-slat" style={{ '--i': i, '--n': N }}><b>{title}</b></div>)}
        </div>
        <button ref={grip} type="button" className="shut-grip" data-cursor="drag" onPointerDown={down} onClick={(e) => e.detail === 0 && toggle()} aria-expanded={open}>
          <span>{open ? c.down : c.pull}<ArrowUp className="size-5" aria-hidden="true" /></span>
        </button>
      </div>
    </section>
  )
}
