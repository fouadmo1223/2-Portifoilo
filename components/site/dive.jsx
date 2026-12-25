'use client'

import { useRef, useState } from 'react'
import { ScrollTrigger, useGSAP, prefersReducedMotion } from '@/components/motion/gsap'
import { useSmoothScroll } from '@/components/motion/smooth-scroll'
import { Cut } from '@/components/motion/cut'
import { Img } from './img'

const ZOOM = 8 // each scene is this many times smaller than the one around it
const START = -0.44 // the first screen begins at 8^-0.44, about 40% of its full size
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const ease = (t) => t * t * t * (t * (6 * t - 15) + 10)

// One unbroken zoom: into a button on a real shop, through its request, the rule and the row, to what the visitor sees.
// Every scene fills the stage and sits inside a small spot ([data-hot]) of the scene before it.
export function Dive({ c }) {
  const root = useRef(null)
  const { scrollTo } = useSmoothScroll()
  const [on, setOn] = useState(-1)
  const n = c.dive.length

  useGSAP(() => {
    if (prefersReducedMotion()) return
    const stage = root.current.querySelector('.dive-stage')
    const title = root.current.querySelector('.dive-title')
    const layers = [...root.current.querySelectorAll('.dive-layer')]
    let W; let H; let hot = []
    const measure = () => {
      W = stage.clientWidth; H = stage.clientHeight
      hot = layers.map((l) => {
        let e = l.querySelector('[data-hot]')
        if (!e) return null
        let x = e.offsetWidth / 2; let y = e.offsetHeight / 2
        for (; e && e !== l; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop }
        x -= W / ZOOM / 2; y -= H / ZOOM / 2 // top left corner of the spot
        // The one point that stays still while this scene grows until the spot fills the stage.
        return { x, y, cx: (x * ZOOM) / (ZOOM - 1), cy: (y * ZOOM) / (ZOOM - 1) }
      })
    }
    const put = (l, x, y, s, o) => {
      l.style.visibility = 'visible'
      l.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${s})`
      l.style.opacity = o
      l.style.setProperty('--r', s < 1 ? '34px' : '0px')
    }
    const render = (p, fall = 0) => {
      layers.forEach((l) => { l.style.visibility = 'hidden' })
      const i = clamp(Math.floor(p), 0, n - 1)
      const z = ZOOM ** (p - i)
      if (fall) { const s = 1 - fall * 0.9; put(layers[n - 1], (1 - s) * W * 0.5, (1 - s) * H * 0.5, s, clamp((1 - fall) * 2.4)) } else if (p < 0) { put(layers[0], (1 - z) * W * 0.5, (1 - z) * H * 0.86, z, 1) } else {
        const h = hot[i]
        if (!h) put(layers[i], 0, 0, 1, 1)
        else {
          put(layers[i], h.cx * (1 - z), h.cy * (1 - z), z, 1)
          if (z > 1.02) put(layers[i + 1], (h.x - h.cx) * z + h.cx, (h.y - h.cy) * z + h.cy, z / ZOOM, clamp((z / ZOOM - 0.14) / 0.16))
        }
      }
      const away = clamp((p - START) / 0.3)
      title.style.opacity = 1 - away
      title.style.transform = `translateY(${-away * 9}svh) scale(${1 + away * 0.12})`
      setOn(p < -0.12 || fall > 0.02 ? -1 : clamp(Math.round(p - 0.12), 0, n - 1))
    }
    const update = (s) => {
      const raw = s.progress * (n + 0.6)
      // The screen waits a moment under the headline, then every scene holds before the next plunge.
      const step = Math.floor(raw)
      const f = raw - step
      if (raw > n) { const q = clamp((raw - n) / 0.6); render(n - 1, q * q * (3 - 2 * q)); return }
      render(step === 0 ? START * (1 - ease(clamp((f - 0.12) / 0.5))) : Math.min(n - 1, step - 1 + ease(clamp((f - 0.02) / 0.7))))
    }
    measure()
    ScrollTrigger.create({ trigger: root.current, start: 'top top', end: 'bottom bottom', onUpdate: update, onRefresh: (s) => { measure(); update(s) } })
    render(START)
  }, { scope: root })

  const go = (i) => {
    const el = root.current
    if (prefersReducedMotion()) return
    scrollTo(el.getBoundingClientRect().top + scrollY + (el.offsetHeight - innerHeight) * ((i + 0.86) / (n + 0.6)), { duration: 1.6 })
  }

  return (
    <section id="statement" ref={root} data-shape="wave" data-lead="0.72" className="dive" style={{ '--n': n }} aria-label={c.label}>
      <div className="dive-stage">
        <div className="dive-title wrap"><Cut text={c.short[0]} className="t-huge" /></div>
        <div className="dive-world" dir="ltr" aria-hidden="true">
          <div className="dive-layer dive-shop">
            <div className="dive-page">
              <Img src="/work/souq.webp" alt="" fill sizes="100vw" className="object-cover object-top max-lg:!hidden" />
              <Img src="/work/souq-m.webp" alt="" fill sizes="100vw" className="object-cover object-top lg:!hidden" />
              <i data-hot className="dive-tap" />
            </div>
          </div>
          <div className="dive-layer dive-code">
            <p className="dive-big"><b>GET</b> /api/products</p>
            <ul>
              <li><span>accept-language</span>ar, en</li>
              <li><span>page</span>1</li>
              <li><span>stock</span><em data-hot>available</em></li>
            </ul>
          </div>
          <div className="dive-layer dive-code">
            <pre>{'Product\n  .find({\n    stock: { $gt: 0 },\n    '}<em data-hot>{"'seller.vetted': true"}</em>{',\n  })\n  .limit(24)'}</pre>
          </div>
          <div className="dive-layer dive-code">
            <table>
              <thead><tr><th>name</th><th>stock</th><th>price</th></tr></thead>
              <tbody>
                <tr><td>Desk Lamp</td><td>12</td><td>31.50</td></tr>
                <tr data-row><td><em data-hot>Bluetooth Speaker</em></td><td>8</td><td>54.99</td></tr>
                <tr><td>Film Camera</td><td>3</td><td>120.00</td></tr>
                <tr><td>Storage Box</td><td>40</td><td>9.75</td></tr>
              </tbody>
            </table>
          </div>
          <div className="dive-layer dive-answer">
            <div className="dive-card"><Img src="/work/souq.webp" alt="" fill sizes="160vw" /></div>
          </div>
        </div>
        <div className="dive-say wrap" data-on={on >= 0 || undefined}>
          {c.dive.map(([name, text], i) => <p key={name} data-on={on === i || undefined}><b>{name}</b><span>{text}</span></p>)}
          <ol>{c.dive.map(([name], i) => <li key={name}><button type="button" onClick={() => go(i)} aria-current={on === i || undefined}>{name}</button></li>)}</ol>
        </div>
      </div>
    </section>
  )
}
