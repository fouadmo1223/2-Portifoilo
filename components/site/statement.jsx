'use client'

import { useRef } from 'react'
import { ScrollTrigger, useGSAP, prefersReducedMotion } from '@/components/motion/gsap'
import { useSmoothScroll } from '@/components/motion/smooth-scroll'
import { City } from './city'

const HOLD = 0.4 // share of each stage spent reading before the dive begins
const LAST = 4
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t) }

// Where an element sits inside its scene, ignoring any transform currently applied.
function boxIn(el, scene) {
  let x = 0
  let y = 0
  for (let n = el; n && n !== scene; n = n.offsetParent) { x += n.offsetLeft; y += n.offsetTop }
  return { x, y, w: el.offsetWidth, h: el.offsetHeight }
}

// The coloured block in a scene is the next scene, seen from far away.
const Door = ({ tone, className = '', children }) => <span data-door data-tone={tone} className={`inline-block ${className}`}><span className="tap-door-label block">{children}</span></span>

function Scene({ tone, back, children, className = '' }) {
  return <div data-scene data-tone={tone} className="tap-scene">{back}<div className={`tap-body wrap ${className}`}>{children}</div></div>
}

// What happens after a tap, told by falling through it: button, request, rule, row, person.
export function Statement({ c }) {
  const root = useRef(null)
  const stage = useRef(null)
  const clock = useRef(null)
  const city = useRef(null)
  const { scrollTo } = useSmoothScroll()

  useGSAP(() => {
    if (prefersReducedMotion()) return
    const scenes = [...stage.current.querySelectorAll('[data-scene]')]
    let doors = []
    let W = 1
    let H = 1
    const measure = () => {
      W = stage.current.clientWidth
      H = stage.current.clientHeight
      doors = scenes.map((s) => {
        const el = s.querySelector('[data-door]')
        if (!el) return null
        const d = boxIn(el, s)
        const zoom = Math.max(W / d.w, H / d.h)
        // The one point that stays still while the door grows from its own place to cover the window.
        return { ...d, zoom, ox: (zoom * (d.x + d.w / 2) - W / 2) / (zoom - 1), oy: (zoom * (d.y + d.h / 2) - H / 2) / (zoom - 1) }
      })
    }
    const render = (raw) => {
      const p = clamp(raw, 0, LAST)
      const i = Math.min(LAST, Math.floor(p))
      const f = p - i
      const z = clamp((f - HOLD) / (1 - HOLD))
      const e = z * z * (3 - 2 * z)
      const d = doors[i]
      const s = d ? d.zoom ** e : 1
      scenes.forEach((el, k) => {
        const here = k === i
        const next = k === i + 1 && z > 0
        el.style.visibility = here || next ? 'visible' : 'hidden'
        if (here) {
          el.style.clipPath = 'none'
          el.style.transformOrigin = d ? `${d.ox}px ${d.oy}px` : ''
          el.style.transform = s > 1 ? `scale(${s})` : 'none'
          el.style.setProperty('--label', 1 - smooth(0.05, 0.32, e))
        }
        if (next) {
          const x = d.ox + s * (d.x - d.ox)
          const y = d.oy + s * (d.y - d.oy)
          el.style.transform = 'none'
          el.style.clipPath = `inset(${Math.max(0, y)}px ${Math.max(0, W - x - d.w * s)}px ${Math.max(0, H - y - d.h * s)}px ${Math.max(0, x)}px)`
        }
        el.lastElementChild.style.transform = next ? `scale(${0.8 + 0.2 * e})` : 'none'
        el.toggleAttribute('data-on', here || (next && e > 0.6))
      })
      city.current?.(i === LAST || (i === LAST - 1 && e > 0.6))
      stage.current.style.setProperty('--press', i === 0 ? smooth(0.08, HOLD, f) : 1)
      stage.current.style.setProperty('--clock', [2, 4].includes(z > 0.9 ? i + 1 : i) ? '#0b0d13' : '#e9ebf2')
      clock.current.textContent = ((p / LAST) * 0.5).toFixed(2)
    }
    const st = ScrollTrigger.create({
      trigger: root.current, start: 'top top', end: 'bottom bottom', invalidateOnRefresh: true,
      onRefresh: (t) => { measure(); render(t.progress * (LAST + 0.5)) },
      onUpdate: (t) => render(t.progress * (LAST + 0.5)),
    })
    measure()
    render(st.progress * (LAST + 0.5))
    document.fonts.ready.then(() => { if (stage.current) { measure(); render(st.progress * (LAST + 0.5)) } })
  }, { scope: root, dependencies: [c], revertOnUpdate: true })

  // Pressing the button rides the same scroll to the moment the request has opened.
  const press = () => {
    const el = root.current
    if (prefersReducedMotion()) { el.querySelectorAll('[data-scene]')[1].scrollIntoView(); return }
    scrollTo(el.getBoundingClientRect().top + window.scrollY + (el.offsetHeight - window.innerHeight) * (1.12 / (LAST + 0.5)), { duration: 2.2 })
  }

  return (
    <section id="statement" ref={root} data-tone="ink" className="tap relative" aria-labelledby="statement-title">
      <div ref={stage} className="tap-stage">
        <Scene tone="ink" className="flex flex-col justify-between gap-10">
          <h2 id="statement-title" data-tag="h2" className="t-huge max-w-[6.6em]">{c.lines[0]}</h2>
          <div className="flex flex-wrap items-end justify-end gap-x-10 gap-y-5">
            <p className="t-slim max-w-[16em] text-soft">{c.press}</p>
            <button type="button" onClick={press} className="tap-button relative">
              <Door tone="code" className="t-big px-[0.9em] py-[0.72em] text-start">{c.button}</Door>
              <span aria-hidden="true" className="tap-finger" />
            </button>
          </div>
        </Scene>

        <Scene tone="code" className="flex flex-col justify-between gap-8">
          <p className="tap-line t-big max-w-[13em]">{c.lines[1]}</p>
          <div aria-hidden="true" dir="ltr" className="tap-code text-[min(8.4vw,8.2svh)] lg:text-[min(6vw,8.8svh)]">
            <p className="tap-row text-[0.4em] text-soft" style={{ '--n': 0 }}>POST /api/orders</p>
            <p className="tap-row" style={{ '--n': 1 }}>{'{'}</p>
            <p className="tap-row ps-[1.1em]" style={{ '--n': 2 }}>item: &quot;burger&quot;,</p>
            <p className="tap-row ps-[1.1em]" style={{ '--n': 3 }}><Door tone="ice" className="-mx-[0.25em] px-[0.25em]">qty: 2</Door></p>
            <p className="tap-row" style={{ '--n': 4 }}>{'}'}</p>
          </div>
        </Scene>

        <Scene tone="ice" className="flex flex-col justify-between gap-8">
          <p className="tap-line t-huge max-w-[7em]">{c.lines[2]}</p>
          <ul aria-hidden="true" dir="ltr" className="tap-code text-[min(5.4vw,6svh)] lg:text-[min(3.7vw,6.4svh)]">
            {['user.signedIn', 'address.inRange', 'stock >= qty'].map((r, n) => (
              <li key={r} style={{ '--n': n * 2 }} className="tap-row flex items-center justify-between gap-6 border-t border-rule py-[0.32em]">
                <span>{r}</span>{n < 2 ? <span className="px-[0.5em] text-soft">true</span> : <Door tone="ink" className="px-[0.5em] py-[0.08em]">true</Door>}
              </li>
            ))}
          </ul>
        </Scene>

        <Scene tone="ink" className="flex flex-col-reverse justify-between gap-8">
          <p className="tap-line t-huge self-end text-end">{c.lines[3]}</p>
          <div aria-hidden="true" dir="ltr" className="tap-code w-full text-[min(4.3vw,4.6svh)] lg:text-[min(2.5vw,4.8svh)]">
            <div className="tap-cells border-b border-rule pb-[0.5em] text-[0.62em] text-soft"><span>id</span><span>item</span><span>qty</span><span>status</span></div>
            {[['1038', 'pizza', '1'], ['1039', 'salad', '3'], ['1040', 'coffee', '2']].map((r, n) => (
              <div key={r[0]} style={{ '--n': n }} className="tap-row tap-cells items-center border-b border-rule py-[0.42em] opacity-40">{r.map((x, i) => <span key={i}>{x}</span>)}<span>saved</span></div>
            ))}
            <div style={{ '--n': 5 }} className="tap-row tap-new tap-cells items-center py-[0.42em]"><span>1041</span><span>burger</span><span>2</span><span><Door tone="ice" className="-ms-[0.4em] px-[0.4em] py-[0.12em]">saved</Door></span></div>
          </div>
        </Scene>

        <Scene tone="ice" back={<City api={city} title={c.answer} text={c.answerText} />} className="relative flex flex-col justify-between gap-6 max-lg:justify-start">
          <p className="tap-line t-huge max-w-[7.4em] !text-[clamp(2.2rem,min(5.4vw,9.4svh),7rem)]">{c.lines[4]}</p>
          <p className="tap-line t-mid max-w-[15em] lg:mb-[4svh]" style={{ '--n': 3 }}>{c.closing}</p>
        </Scene>

        <p aria-hidden="true" className="tap-clock"><bdi dir="ltr"><span ref={clock}>0.00</span> s</bdi></p>
      </div>
    </section>
  )
}
