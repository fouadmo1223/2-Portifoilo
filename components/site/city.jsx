'use client'

import { useEffect, useRef } from 'react'
import { prefersReducedMotion } from '@/components/motion/gsap'

const N = 10
// Corners the courier turns at, in street coordinates. Home is the block beside the last one.
const ROUTE = [[1, 9], [1, 7], [3, 7], [3, 4], [4, 4], [4, 2]]
const HOME = [4, 1]
const legs = ROUTE.slice(1).map((p, i) => Math.hypot(p[0] - ROUTE[i][0], p[1] - ROUTE[i][1]))
const LENGTH = legs.reduce((a, b) => a + b, 0)
const clamp = (v) => Math.min(1, Math.max(0, v))
const out = (t) => 1 - (1 - clamp(t)) ** 4

function along(share) {
  let left = clamp(share) * LENGTH
  const pts = [ROUTE[0]]
  for (let i = 0; i < legs.length; i++) {
    const t = Math.min(1, left / legs[i])
    pts.push([ROUTE[i][0] + (ROUTE[i + 1][0] - ROUTE[i][0]) * t, ROUTE[i][1] + (ROUTE[i + 1][1] - ROUTE[i][1]) * t])
    left -= legs[i]
    if (left <= 0) break
  }
  return pts
}

// Blocks that would stand between the viewer and the route stay low; the rest get a fixed, uneven skyline.
const nearRoute = (x, y) => ROUTE.slice(1).some(([bx, by], i) => {
  const [ax, ay] = ROUTE[i]
  return x + 0.5 > Math.min(ax, bx) - 0.8 && x + 0.5 < Math.max(ax, bx) + 1.7 && y + 0.5 > Math.min(ay, by) - 0.3 && y + 0.5 < Math.max(ay, by) + 1.7
})
const BLOCKS = []
for (let s = 0; s < N * 2 - 1; s++) for (let x = 0; x < N; x++) {
  const y = s - x
  if (y < 0 || y >= N) continue
  const r = Math.abs(Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1
  const home = x === HOME[0] && y === HOME[1]
  BLOCKS.push({ x, y, home, low: !home && nearRoute(x, y), lift: 0, h: home ? 0.85 : nearRoute(x, y) ? 0.1 + r * 0.14 : 0.25 + r * r * 1.5, park: !home && r > 0.45 && r < 0.53 })
}

// The customer's side of the order: a town, one route drawn through it, and the door it ends at.
export function City({ api, title, text }) {
  const canvas = useRef(null)
  const tag = useRef(null)
  useEffect(() => {
    const el = canvas.current
    const ctx = el.getContext('2d')
    const calm = prefersReducedMotion()
    const flip = document.documentElement.dir === 'rtl' ? -1 : 1
    let W, H, a, cx, cy, frame = 0, began = 0, on = calm, seen = false
    const mouse = { x: -1e4, y: -1e4 }
    const at = (x, y, z = 0) => [cx + flip * (x - y) * a, cy + (x + y - N) * a * 0.5 - z * a]
    const shape = (pts, fill) => { ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(...p) : ctx.moveTo(...p))); ctx.closePath(); ctx.fillStyle = fill; ctx.fill() }
    const line = (pts, width, color) => { ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(...at(...p)) : ctx.moveTo(...at(...p)))); ctx.lineWidth = width; ctx.strokeStyle = color; ctx.lineJoin = ctx.lineCap = 'round'; ctx.stroke() }
    const size = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      W = el.clientWidth; H = el.clientHeight
      el.width = W * dpr; el.height = H * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const wide = W >= 1024
      a = (wide ? Math.min(W * 0.5, H * 0.92) : Math.min(W * 0.78, H * 0.46)) / N
      cx = wide ? W * (flip > 0 ? 0.73 : 0.27) : W * 0.5
      cy = H * (wide ? 0.64 : 0.76)
    }
    const draw = (now) => {
      if (!tag.current) return // the page is already leaving
      const t = calm ? 99 : (now - began) / 1000
      ctx.clearRect(0, 0, W, H)
      shape([at(0, 0), at(N, 0), at(N, N), at(0, N)], '#fbfcfd')
      const share = clamp((t - 0.7) / 1.5)
      const path = along(share * share * (3 - 2 * share))
      BLOCKS.forEach((b) => {
        const rise = out((t - 0.05 * (Math.abs(b.x - HOME[0]) + Math.abs(b.y - HOME[1]))) / 0.9)
        const [mx, my] = at(b.x + 0.5, b.y + 0.5)
        const near = clamp(1 - Math.hypot(mouse.x - mx, (mouse.y - my) * 1.7) / (a * 2.6))
        b.lift += (near - b.lift) * 0.12
        const lo = 0.15
        const hi = 0.85
        const z = b.park ? 0 : (b.h + b.lift * (b.low ? 0.08 : 0.75)) * rise
        const [x0, x1, y0, y1] = [b.x + lo, b.x + hi, b.y + lo, b.y + hi]
        if (b.park) { shape([at(x0, y0), at(x1, y0), at(x1, y1), at(x0, y1)], '#d3dbd8'); return }
        const lit = b.home && share === 1
        const [roof, light, dark] = b.home ? (lit ? ['#f3b893', '#dd9a70', '#c27f56'] : ['#f6d9c6', '#e3bfa8', '#d0a98f']) : ['#ffffff', '#d5dae4', '#bcc3d1']
        shape([at(x0, y1), at(x1, y1), at(x1, y1, z), at(x0, y1, z)], light)
        shape([at(x1, y0), at(x1, y1), at(x1, y1, z), at(x1, y0, z)], dark)
        shape([at(x0, y0, z), at(x1, y0, z), at(x1, y1, z), at(x0, y1, z)], roof)
      })
      line(path, a * 0.19, '#2a41c8')
      // Once the road is known the courier rides it, again and again.
      if (t > 2.3) {
        const trip = calm ? 0.55 : ((t - 2.3) / 7) % 1
        const p = along(trip).at(-1)
        const [x, y] = at(...p)
        ctx.globalAlpha = Math.min(1, trip * 20, (1 - trip) * 20)
        ctx.beginPath(); ctx.arc(x, y, a * 0.24, 0, 7); ctx.fillStyle = '#fff'; ctx.fill()
        ctx.beginPath(); ctx.arc(x, y, a * 0.155, 0, 7); ctx.fillStyle = '#0b0d13'; ctx.fill()
        ctx.globalAlpha = 1
      }
      const home = BLOCKS.find((b) => b.home)
      const [hx, hy] = at(HOME[0] + 0.5, HOME[1] + 0.5, home.h + home.lift * 0.75)
      const half = tag.current.firstElementChild.offsetWidth / 2 + 14
      tag.current.style.transform = `translate(${hx}px, ${hy}px)`
      tag.current.style.setProperty('--shift', `${Math.max(half, Math.min(W - half, hx)) - hx}px`)
      tag.current.toggleAttribute('data-in', share === 1)
    }
    const loop = (now) => { draw(now); frame = requestAnimationFrame(loop) }
    const run = () => {
      cancelAnimationFrame(frame)
      if (calm) { draw(0); return }
      if (on && seen) frame = requestAnimationFrame(loop)
    }
    api.current = (next) => { if (calm || next === on) return; on = next; if (on) began = performance.now(); run() }
    const move = (e) => { if (e.pointerType !== 'mouse') return; const r = el.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top }
    const ro = new ResizeObserver(() => { size(); draw(performance.now()) })
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; run() })
    size(); ro.observe(el); io.observe(el)
    window.addEventListener('pointermove', move, { passive: true })
    return () => { cancelAnimationFrame(frame); ro.disconnect(); io.disconnect(); window.removeEventListener('pointermove', move); api.current = null }
  }, [api])
  return (
    <div aria-hidden="true" className="absolute inset-0">
      <canvas ref={canvas} className="absolute inset-0 size-full" />
      <div ref={tag} className="city-tag"><div><p className="font-[560]">{title}</p><p>{text}</p></div></div>
    </div>
  )
}
