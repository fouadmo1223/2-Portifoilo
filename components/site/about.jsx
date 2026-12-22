'use client'

import { useEffect, useRef, useState } from 'react'
import { gsap, useGSAP, prefersReducedMotion } from '@/components/motion/gsap'
import { Cut } from '@/components/motion/cut'
import { Img } from './img'

const SCREENS = ['souq', 'souqdash', 'wyngo', 'irondash']

/* Position and size on the desk in hundredths of its width: desktop place, phone place, size, height off the table,
   and where it lies when the desk is a mess (shift x, shift y, turn). */
const THINGS = [
  { key: 'book', at: [2, 6], phone: [4, 82], size: [20, 27], z: 1.4, mess: [21, 17, -24] },
  { key: 'laptop', at: [25.5, 2], phone: [4, 2], size: [45, 55], z: 1.2, mess: [5, 9, 9] },
  { key: 'phone', at: [75, 3], phone: [70, 3], size: [15, 31], z: 0.8, mess: [-27, 16, -31] },
  { key: 'badge', at: [4.5, 39], phone: [36, 82], size: [15, 20], z: 0.4, mess: [35, 7, 38] },
  { key: 'notebook', at: [74, 39.5], phone: [68, 50], size: [22.5, 31], z: 0.7, mess: [-37, -16, 17] },
  { key: 'clock', at: [4, 64], phone: [70, 125], size: [16, 16], z: 1.8, mess: [55, -34, 70] },
  { key: 'box', at: [25.5, 62], phone: [36, 115], size: [21, 17], z: 3, mess: [28, -22, -16] },
  { key: 'note', at: [51.5, 62], phone: [68, 97], size: [17, 17], z: 0.3, mess: [-31, -11, -12] },
]

// Hands show the real time where I am.
function Dial({ timezone }) {
  const [t, setT] = useState(null)
  useEffect(() => {
    const read = () => {
      const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: timezone, hour: '2-digit', minute: '2-digit', second: '2-digit' }).formatToParts(new Date()).map((x) => [x.type, Number(x.value)]))
      setT(p)
    }
    read()
    const id = setInterval(read, 1000)
    return () => clearInterval(id)
  }, [timezone])
  const m = t ? t.minute + t.second / 60 : 10
  const h = t ? (t.hour % 12) + m / 60 : 10
  return (
    <svg viewBox="0 0 100 100" className="block size-full">
      <circle cx="50" cy="50" r="50" fill="#15171f" /><circle cx="50" cy="50" r="44" fill="#fbfbfa" />
      {Array.from({ length: 12 }, (_, i) => <path key={i} d={i % 3 ? 'M50 10V14' : 'M50 10V18'} transform={`rotate(${i * 30} 50 50)`} stroke="#15171f" strokeWidth={i % 3 ? 1.4 : 2.6} />)}
      <path d="M50 54V27" transform={`rotate(${h * 30} 50 50)`} stroke="#15171f" strokeWidth="4.4" />
      <path d="M50 56V16" transform={`rotate(${m * 6} 50 50)`} stroke="#15171f" strokeWidth="2.8" />
      {t && <path d="M50 60V14" transform={`rotate(${t.second * 6} 50 50)`} stroke="#2a41c8" strokeWidth="1.3" />}
      <circle cx="50" cy="50" r="3" fill="#2a41c8" />
    </svg>
  )
}

const Laptop = ({ screen }) => (
  <span className="flex size-full flex-col">
    <span className="relative block h-[53%] rounded-t-[1.1em] rounded-b-[0.3em] bg-[#14161d] p-[0.9em] pb-[1.5em]">
      <span className="relative block size-full overflow-hidden rounded-[0.25em] bg-[#08090c]">
        {SCREENS.map((s, i) => <Img key={s} src={`/work/${s}.webp`} alt="" fill sizes="(min-width:1024px) 28vw, 60vw" className="object-cover object-top transition-[translate] duration-[900ms] ease-snap" style={{ translate: `${(i - screen) * 100}% 0` }} />)}
      </span>
    </span>
    <span className="mx-[2.5em] block h-[1.4%] bg-[#3a3e49]" />
    <span className="flex flex-1 flex-col items-center rounded-b-[1.3em] rounded-t-[0.3em] bg-gradient-to-b from-[#c3c7d0] to-[#d9dce3] p-[1.5em] pb-[1em]">
      <span className="desk-keys block w-full flex-1 rounded-[0.35em]" />
      <span className="mt-[1em] block h-[34%] w-[36%] rounded-[0.5em] bg-[#cfd3db] shadow-[inset_0_0_0_0.08em_#aeb3be]" />
    </span>
  </span>
)

const Notebook = () => (
  <span className="desk-paper relative block size-full rounded-e-[0.6em] rounded-s-[0.15em]">
    <svg viewBox="0 0 225 310" className="absolute inset-0 size-full" fill="none" stroke="#2a41c8" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
      <g className="desk-ink">
        <path pathLength="1" d="M42 40L118 37L120 104L43 106Z" /><path pathLength="1" d="M42 58L119 56M54 74H88M54 89H98" />
        <path pathLength="1" d="M122 72C160 70 172 88 166 122M158 112L166 124L176 114" />
        <path pathLength="1" d="M112 136L200 133L202 178L113 180Z" /><path pathLength="1" d="M126 150H150M126 164H184" />
        <path pathLength="1" d="M110 160C76 162 66 176 68 204M58 194L68 206L78 194" />
        <path pathLength="1" d="M40 216L104 214L105 284L41 286Z" /><path pathLength="1" d="M52 230H92V256H52ZM52 270H78" />
      </g>
    </svg>
    <span className="absolute inset-y-[4%] start-[0.5em] w-[0.9em] bg-[radial-gradient(circle,#c9ced9_0.32em,transparent_0.34em)] bg-[length:0.9em_1.7em]" />
  </span>
)

function Thing({ name, c, profile, screen }) {
  const [degree, course] = profile.education
  if (name === 'laptop') return <Laptop screen={screen} />
  if (name === 'notebook') return <Notebook />
  if (name === 'clock') return <Dial timezone={profile.timezone} />
  if (name === 'phone') return <span className="block size-full rounded-[2em] bg-[#0c0d12] p-[0.65em]"><span className="relative block size-full overflow-hidden rounded-[1.45em]"><Img src="/work/wyngo-m.webp" alt="" fill sizes="(min-width:1024px) 10vw, 20vw" className="object-cover object-top" /></span></span>
  if (name === 'book') return (
    <span className="flex size-full flex-col justify-between rounded-e-[0.4em] bg-[#2a41c8] p-[1.7em] ps-[2.5em] text-start text-white shadow-[inset_1.1em_0_0_#22359f,inset_-0.16em_-0.16em_0_#dfe3f5]">
      <span className="text-[2.05em] font-[500] leading-[1.12] tracking-[-0.03em] rtl:leading-[1.5]">{c.book}</span>
      <span className="text-[1.25em] leading-[1.35]">{degree?.place}<br /><bdi>{degree?.period?.split(/[,،]/)[0]}</bdi></span>
    </span>
  )
  if (name === 'badge') return (
    <span className="flex size-full flex-col items-center rounded-[0.8em] bg-white text-[#0b0d13]">
      <span className="mt-[1em] block h-[0.8em] w-[3.6em] rounded-full bg-[#dfe2e9] shadow-[inset_0_0.15em_0.2em_rgb(11_13_19/0.25)]" />
      <span className="mt-auto text-[4.9em] font-[560] leading-none tracking-[-0.05em] [font-stretch:125%]">ITI</span>
      <span className="mb-auto mt-[0.4em] px-[0.6em] text-center text-[1.2em] leading-[1.3]">{c.badge}</span>
      <span className="block h-[2.1em] w-full rounded-b-[0.8em] bg-[#0b0d13]" />
      <span className="sr-only">{course?.place}</span>
    </span>
  )
  if (name === 'box') return (
    <span className="relative block size-full bg-gradient-to-br from-[#d3aa7f] to-[#bd9064]">
      <span className="absolute inset-x-0 top-[41%] h-[18%] bg-[#e4c6a4]/80" /><span className="absolute inset-x-0 top-1/2 h-px bg-[#7b5635]/60" />
      <span dir="ltr" className="absolute bottom-[9%] end-[7%] bg-white px-[0.8em] py-[0.5em] text-start text-[#0b0d13]"><span className="block font-mono text-[1.35em] leading-tight tracking-[-0.04em]">renderwise</span><span className="block text-[1em] leading-tight text-[#535968]">npm</span></span>
    </span>
  )
  return (
    <span className="flex size-full flex-col justify-between bg-[#f3b893] p-[1.5em] text-start text-[#170d07]">
      <span className="text-[5.6em] font-[460] leading-[0.85] tracking-[-0.06em] [font-stretch:125%]">15</span>
      <span className="text-[1.45em] leading-[1.25]">{c.note}</span>
    </span>
  )
}

// The desk from above. It arrives as a mess and squares itself up; everything on it can be picked up, moved and asked about.
export function About({ c, profile, job }) {
  const root = useRef(null)
  const desk = useRef(null)
  const top = useRef(10)
  const drag = useRef(null)
  const [picked, setPicked] = useState(null)
  const [tidy, setTidy] = useState(true)
  const [screen, setScreen] = useState(0)

  const arrange = (neat, quick) => {
    setTidy(neat)
    const unit = desk.current.clientWidth / 100
    desk.current.querySelectorAll('[data-thing]').forEach((el, i) => {
      const [x, y, r] = THINGS[i].mess
      gsap.to(el, { x: neat ? 0 : x * unit, y: neat ? 0 : y * unit, rotation: neat ? 0 : r, duration: quick || prefersReducedMotion() ? 0 : 1.5, delay: quick ? 0 : i * 0.05, ease: 'expo.inOut', overwrite: true })
    })
  }

  useGSAP(() => {
    if (prefersReducedMotion()) return
    arrange(false, true)
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); arrange(true) } }, { threshold: 0.45 })
    io.observe(desk.current)
    return () => io.disconnect()
  }, { scope: root })

  const pick = (key) => {
    if (key === 'laptop' && picked === 'laptop') { setScreen((s) => (s + 1) % SCREENS.length); return }
    setPicked((p) => (p === key ? null : key))
  }
  const down = (e) => {
    if (e.button) return
    const el = e.currentTarget
    drag.current = { el, id: e.pointerId, sx: e.clientX, sy: e.clientY, x: Number(gsap.getProperty(el, 'x')), y: Number(gsap.getProperty(el, 'y')), px: e.clientX, moved: false }
    el.style.zIndex = ++top.current
  }
  const move = (e) => {
    const d = drag.current
    if (!d || d.id !== e.pointerId) return
    const dx = e.clientX - d.sx
    const dy = e.clientY - d.sy
    if (!d.moved && Math.hypot(dx, dy) < 6) return
    if (!d.moved) { d.moved = true; d.el.setPointerCapture(e.pointerId); d.el.dataset.held = ''; setTidy(false); gsap.killTweensOf(d.el) }
    // The hand swings the object a little, as a real one would.
    gsap.to(d.el, { x: d.x + dx, y: d.y + dy, rotation: gsap.utils.clamp(-9, 9, (e.clientX - d.px) * 0.7), duration: 0.35, ease: 'power3.out', overwrite: true })
    d.px = e.clientX
  }
  const up = () => {
    const d = drag.current
    if (!d) return
    if (d.moved) { delete d.el.dataset.held; gsap.to(d.el, { rotation: 0, duration: 0.6, ease: 'power3.out' }) }
    // Kept until the click that follows a drag has been ignored.
    setTimeout(() => { if (drag.current === d) drag.current = null }, 0)
  }
  // The pointer is a lamp: shadows fall away from it.
  const light = (e) => {
    if (e.pointerType !== 'mouse') return
    const r = desk.current.getBoundingClientRect()
    desk.current.style.setProperty('--lx', (0.5 - (e.clientX - r.left) / r.width).toFixed(3))
    desk.current.style.setProperty('--ly', (0.5 - (e.clientY - r.top) / r.height).toFixed(3))
  }

  const [degree, course] = profile.education
  const say = (e) => (e ? `${e.place}. ${e.title}, ${e.period}.` : '')
  const facts = { book: say(degree), badge: say(course), laptop: job ? `${c.rows.now}: ${job.company}.` : '', clock: `${profile.location}.` }
  const story = picked ? c.things[picked] : null

  return (
    <section id="about" ref={root} data-tone="ice" onPointerMove={light} className="relative overflow-clip py-[clamp(5.5rem,8vw,8rem)]">
      <div className="wrap grid items-center gap-x-[3vw] gap-y-12 lg:min-h-[calc(100svh-9rem)] lg:grid-cols-[minmax(0,1fr)_min(61vw,104svh)] lg:grid-rows-[auto_1fr]">
        <Cut text={c.title} className="t-big max-w-[8em]" />
        <div className="max-lg:order-last lg:self-end">
          <div>
            <div aria-live="polite" className="min-h-[13rem]">
              <div key={picked ?? 'me'} className="desk-story">
                {story && <h3 data-tag="h3" className="t-mid mb-3">{story.name}</h3>}
                <p className="t-read max-w-[30em]">{story ? story.text : c.text[0]}</p>
                {(!story || facts[picked]) && <p className="t-read mt-4 max-w-[30em] text-soft">{story ? facts[picked] : c.text[1]}</p>}
              </div>
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
              <button type="button" className="btn btn-line" onClick={() => arrange(!tidy)}>{tidy ? c.mess : c.tidy}</button>
              <p className="t-slim max-w-[15em] text-soft">{c.hint}</p>
            </div>
          </div>
        </div>
        <div ref={desk} role="group" aria-label={c.desk} dir="ltr" data-picked={picked ?? undefined} className="desk lg:col-start-2 lg:row-span-2 lg:row-start-1">
          {THINGS.map((t, i) => (
            <button
              key={t.key} type="button" data-thing={t.key} aria-label={c.things[t.key].name} aria-pressed={picked === t.key}
              style={{ '--x': t.at[0], '--y': t.at[1], '--px': t.phone[0], '--py': t.phone[1], '--w': t.size[0], '--h': t.size[1], '--z': t.z, zIndex: i + 1 }}
              className="desk-thing" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
              onClick={() => { if (!drag.current?.moved) pick(t.key) }}
            >
              <span aria-hidden="true" dir={c.dir} className={`desk-body ${t.key === 'clock' ? 'rounded-full' : t.key === 'phone' ? 'rounded-[2em]' : t.key === 'laptop' ? 'rounded-[1.2em]' : t.key === 'badge' ? 'rounded-[0.8em]' : ''}`}><Thing name={t.key} c={c} profile={profile} screen={screen} /></span>
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
