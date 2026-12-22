'use client'

import { Fragment, useRef, useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { gsap, ScrollTrigger, useGSAP, prefersReducedMotion } from '@/components/motion/gsap'
import { useSmoothScroll } from '@/components/motion/smooth-scroll'
import { Cut } from '@/components/motion/cut'
import { Img } from './img'

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const smooth = (t) => t * t * (3 - 2 * t)
const mix = (a, b, t) => a + (b - a) * t
const REST = 0.42 // share of each step spent standing in front of a door
const STEPS = 4 // the wall, the student door, the staff door, the room behind the last one

const Rising = ({ text, from = 0, step = 24 }) => text.split(' ').map((w, i) => (
  <Fragment key={i}><span className="cut"><span className="doors-word" style={{ '--d': `${from + i * step}ms` }}>{w}</span></span>{' '}</Fragment>
))

const CLIENTS = [100, 330, 560]
const STORES = [[100, 'PostgreSQL'], [330, 'Stripe'], [560, 'S3 storage']]

// Three clients, one service, three stores. Choosing a client sends its request through.
function Room({ c, live }) {
  const [from, setFrom] = useState(0)
  const top = (x) => `M${x} 104C${x} 190 330 170 330 240`
  const bottom = (x) => `M330 380C330 450 ${x} 430 ${x} 516`
  return (
    <div dir="ltr" className="doors-map">
      <svg viewBox="0 0 660 620" aria-hidden="true">
        {CLIENTS.map((x, i) => <path key={x} d={top(x)} pathLength="1" className="doors-wire" data-on={i === from || undefined} />)}
        {STORES.map(([x]) => <path key={x} d={bottom(x)} pathLength="1" className="doors-wire" />)}
        <g className="doors-core"><rect x="110" y="240" width="440" height="140" /><text x="330" y="304" textAnchor="middle" className="text-[34px] [font-stretch:125%]">Nest.js API</text><text x="330" y="342" textAnchor="middle" className="doors-guard">{c.guard}</text></g>
        {STORES.map(([x, name]) => <g key={name} className="doors-store"><rect x={x - 88} y="516" width="176" height="64" /><text x={x} y="555" textAnchor="middle" className="text-[18px]">{name}</text></g>)}
        {live && (
          <g key={from}>
            <circle r="7" fill="#fff"><animateMotion dur="1.1s" begin="0s" fill="freeze" path={top(CLIENTS[from])} calcMode="spline" keyTimes="0;1" keySplines=".4 0 .3 1" /><animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.1;.92;1" dur="1.1s" fill="freeze" /></circle>
            {STORES.map(([x]) => <circle key={x} r="6" fill="#fff" className="doors-late"><animateMotion dur="1.1s" path={bottom(x)} /></circle>)}
          </g>
        )}
      </svg>
      {c.clients.map((name, i) => <button key={name} type="button" aria-pressed={i === from} onClick={() => setFrom(i)} className="doors-client" style={{ left: `${(CLIENTS[i] / 660) * 100}%` }}>{name}</button>)}
    </div>
  )
}

const Leaf = ({ side = 'left', name, children }) => <span className="leaf" data-side={side}>{name && <b>{name}</b>}{children}<i /></span>

function Copy({ step, on, side, children }) {
  return (
    <div className="doors-copy" data-on={on || undefined} data-side={side} inert={on === false}>
      <h3 data-tag="h3" className="t-big"><Rising text={step.title} step={60} /></h3>
      <p className="doors-item t-read mt-5 text-soft" style={{ '--d': '160ms' }}>{step.text}</p>
      {step.points.length > 0 && <ul className="mt-6">{step.points.map((x, i) => <li key={x} className="doors-item border-t border-rule py-3" style={{ '--d': `${240 + i * 70}ms` }}>{x}</li>)}</ul>}
      {children}
    </div>
  )
}
const Out = ({ link, delay = '380ms' }) => <p className="doors-item mt-3" style={{ '--d': delay }}><a href={link.url} target="_blank" rel="noreferrer" className="link inline-flex items-center gap-1.5">{link.label}<ArrowUpRight className="size-4 rtl:-scale-x-100" aria-hidden="true" /></a></p>

// The platform as a wall with three doors. Scrolling walks up to each one, opens it, and goes through the last into the API.
export function Spotlight({ c }) {
  const root = useRef(null)
  const wall = useRef(null)
  const { scrollTo } = useSmoothScroll()
  const [shown, setShown] = useState(null) // the stop we stand at, or -1 while walking
  const [problem, student, staff, backend] = c.steps
  const [toStudent, toStaff, toSource] = c.links
  const state = (i) => (shown === null ? null : shown === i)

  useGSAP(() => {
    if (prefersReducedMotion()) return
    const el = root.current
    const stage = el.querySelector('.doors-stage')
    const floor = el.querySelector('.doors-floor')
    const room = el.querySelector('.doors-room')
    const doors = [...wall.current.querySelectorAll('.doorway')]
    const ajar = doors.map(() => ({ v: 0 }))
    const open = [0, 0, 0]
    const swing = (i) => doors[i].style.setProperty('--open', Math.max(open[i], ajar[i].v).toFixed(4))

    const update = (self) => {
      const W = stage.clientWidth
      const H = stage.clientHeight
      const wide = W >= 1024
      const rtl = document.documentElement.dir === 'rtl'
      const wallH = wall.current.offsetHeight
      const wallW = wall.current.offsetWidth
      const mid = doors.map((d) => d.offsetLeft + d.offsetWidth / 2)
      const s0 = Math.min(wide ? 0.6 : 0.5, (W * 0.92) / wallW)
      const reach = (i) => Math.min(wide ? 1 : 0.6, (W * (wide ? 0.55 : 0.84)) / doors[i].offsetWidth)
      const at = (x) => W * (wide ? (rtl ? 1 - x : x) : 0.5)
      const base = H * (wide ? 0.93 : 0.55)
      // Each pose: which point of the wall, where it lands on screen, where the floor is, and how close we stand.
      const big = Math.max(W / doors[2].offsetWidth, H / wallH) * 1.5
      const poses = [
        { c: wallW / 2, x: W / 2, y: H * (wide ? 0.955 : 0.86), s: s0 },
        { c: mid[0], x: at(0.68), y: base, s: reach(0) },
        { c: mid[1], x: at(0.27), y: base, s: reach(1) },
        { c: mid[2], x: W / 2, y: base, s: reach(2) },
        { c: mid[2], x: W / 2, y: H / 2 + (wallH * big) / 2, s: big },
      ]
      const raw = self.progress * STEPS
      const i = Math.min(STEPS - 1, Math.floor(raw))
      const t = i === STEPS - 1 ? 0 : clamp((raw - i - REST) / (1 - REST))
      // The last walk has two halves: up to the blue door, then through it.
      const [from, to, k] = i === 2 && t > 0 ? (t < 0.5 ? [2, 3, smooth(t * 2)] : [3, 4, ((t - 0.5) * 2) ** 2]) : i === 3 ? [4, 4, 0] : [i, i + 1, smooth(t)]
      const a = poses[from]
      const b = poses[to]
      const s = a.s * (b.s / a.s) ** k
      const x = mix(a.x, b.x, k)
      const y = to === 4 && from === 3 ? mix(a.y - (wallH * a.s) / 2, H / 2, k) + (wallH * s) / 2 : mix(a.y, b.y, k)
      wall.current.style.transform = `translate3d(${x - mix(a.c, b.c, k) * s}px, ${y - wallH * s}px, 0) scale(${s})`
      // The API door waits further down the wall while the staff text is up.
      const wait = wide ? (from === 1 ? k : from === 2 ? 1 - k : 0) : 0
      doors[2].style.transform = wait ? `translate3d(${(rtl ? -1 : 1) * wait * Math.max(0, (W * 0.8) / a.s - Math.abs(mid[2] - mid[1]) + doors[2].offsetWidth / 2)}px, 0, 0)` : ''
      floor.style.transform = `translate3d(0, ${Math.min(H, y)}px, 0)`
      open[0] = i > 0 ? 1 : smooth(clamp((t - 0.5) / 0.5))
      open[1] = i > 1 ? 1 : i === 1 ? smooth(clamp((t - 0.5) / 0.5)) : 0
      open[2] = i > 2 ? 1 : i === 2 ? smooth(clamp((t - 0.36) / 0.4)) : 0
      open.forEach((_, d) => swing(d))
      const inside = i === 3 ? 1 : i === 2 ? clamp((t - 0.9) / 0.1) : 0
      room.style.opacity = inside
      room.style.visibility = inside ? 'visible' : 'hidden'
      setShown(t < 0.06 ? i : t > 0.8 && !(i === 2 && t < 0.97) ? i + 1 : -1)
    }
    ScrollTrigger.create({ trigger: el, start: 'top top', end: 'bottom bottom', onUpdate: update, onRefresh: update })

    // A door leans open a little when the pointer is on it.
    const offs = doors.map((d, i) => {
      const lean = (v) => () => gsap.to(ajar[i], { v, duration: v ? 0.7 : 0.9, ease: v ? 'back.out(2)' : 'power3.out', overwrite: true, onUpdate: () => swing(i) })
      const enter = lean(0.24)
      const leave = lean(0)
      d.addEventListener('pointerenter', enter); d.addEventListener('pointerleave', leave)
      return () => { d.removeEventListener('pointerenter', enter); d.removeEventListener('pointerleave', leave) }
    })
    return () => offs.forEach((f) => f())
  }, { scope: root })

  const go = (i) => {
    const el = root.current
    scrollTo(el.getBoundingClientRect().top + window.scrollY + (el.offsetHeight - window.innerHeight) * ((i + 0.2) / STEPS), { duration: 1.8 })
  }

  return (
    <section id="nibras" ref={root} data-tone="ice" className="doors relative" style={{ '--steps': STEPS }} aria-labelledby="nibras-title">
      <div className="doors-stage">
        <div className="doors-floor" aria-hidden="true" />
        <div ref={wall} className="doors-wall" aria-hidden="true">
          <button type="button" tabIndex={-1} onClick={() => go(1)} className="doorway doorway-wide" style={{ '--paint': '#14161d' }}>
            <span className="doors-inside">
              <Img src="/work/nibras.webp" alt="" fill sizes="(max-width: 1023px) 1px, 60vw" className="object-cover object-top max-lg:!hidden" />
              <Img src="/work/nibras-m.webp" alt="" fill sizes="(min-width: 1024px) 1px, 90vw" className="object-cover object-top lg:!hidden" />
            </span>
            <Leaf name={toStudent.label} /><Leaf side="right" />
          </button>
          <button type="button" tabIndex={-1} onClick={() => go(2)} className="doorway" style={{ '--paint': '#efae2f', '--on': '#17130a' }}>
            <span className="doors-inside"><Img src="/work/nibrasdash.webp" alt="" fill sizes="100vw" className="object-cover object-[77%_0]" /></span>
            <Leaf name={toStaff.label} />
          </button>
          <button type="button" tabIndex={-1} onClick={() => go(3)} className="doorway" style={{ '--paint': '#2a41c8' }}>
            <span className="doors-inside doors-blue" /><Leaf name="API" />
          </button>
        </div>

        <div className="doors-intro wrap" data-on={shown === null || shown === 0 || undefined} inert={state(0) === false}>
          <Cut id="nibras-title" text={c.title} className="t-big" />
          <div className="doors-lead">
            <p className="doors-item t-read">{c.intro}</p>
            <p className="doors-item mt-4 text-soft" style={{ '--d': '90ms' }}>{problem.text}</p>
          </div>
        </div>

        <Copy step={student} on={state(1)} side="start"><div className="doors-still"><Img src="/work/nibras.webp" alt="" fill sizes="100vw" className="object-cover object-top" /></div><Out link={toStudent} /></Copy>
        <Copy step={staff} on={state(2)} side="end"><div className="doors-still"><Img src="/work/nibrasdash.webp" alt="" fill sizes="100vw" className="object-cover object-top" /></div><Out link={toStaff} /></Copy>
        <div className="doors-room" data-tone="code">
          <Copy step={backend} on={state(3)} side="start"><Out link={toSource} delay="460ms" /></Copy>
          <Room c={c} live={shown === 3} />
        </div>
      </div>
    </section>
  )
}
