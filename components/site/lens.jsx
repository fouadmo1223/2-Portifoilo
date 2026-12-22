'use client'

import { useEffect, useRef } from 'react'
import { gsap, useGSAP, prefersReducedMotion } from '@/components/motion/gsap'

export const GLYPHS = ' .:-=+*/<>{}#&%@'
const CELL = [7, 11.5]

// One tile per brightness step, drawn once and stamped across every picture.
let tiles
function getTiles(scale) {
  if (tiles?.scale === scale) return tiles.list
  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t)
  const css = (v) => `rgb(${v.map((q) => Math.min(255, Math.round(q * 255))).join(' ')})`
  const list = [...GLYPHS].map((g, i) => {
    const l = i / (GLYPHS.length - 1)
    const c = document.createElement('canvas')
    c.width = Math.ceil(CELL[0] * scale)
    c.height = Math.ceil(CELL[1] * scale)
    const x = c.getContext('2d')
    x.fillStyle = css([0.03, 0.045, 0.11].map((v) => v * (0.8 + l)))
    x.fillRect(0, 0, c.width, c.height)
    x.fillStyle = css(mix([0.26, 0.38, 0.95], [0.88, 0.91, 1], l * l))
    x.font = `600 ${CELL[1] * scale * 0.86}px Consolas, "Cascadia Code", Menlo, monospace`
    x.textAlign = 'center'
    x.textBaseline = 'middle'
    x.fillText(g, c.width / 2, c.height / 2 + scale * 0.5)
    return c
  })
  tiles = { scale, list }
  return list
}

// Redraws a loaded picture in characters, with the same crop the browser gives it.
function paint(img, canvas) {
  const w = canvas.clientWidth
  const h = canvas.clientHeight
  if (!w || !h || !img.naturalWidth) return false
  const scale = Math.min(window.devicePixelRatio || 1, 1.5)
  const cols = Math.ceil(w / CELL[0])
  const rows = Math.ceil(h / CELL[1])
  const small = document.createElement('canvas')
  small.width = cols
  small.height = rows
  const s = small.getContext('2d', { willReadFrequently: true })
  const [px, py] = getComputedStyle(img).objectPosition.split(' ').map((v) => parseFloat(v) / 100)
  const k = Math.max(w / img.naturalWidth, h / img.naturalHeight)
  const cw = w / k
  const ch = h / k
  s.imageSmoothingQuality = 'high'
  s.drawImage(img, (img.naturalWidth - cw) * px, (img.naturalHeight - ch) * py, cw, ch, 0, 0, cols, rows)
  let data
  try { data = s.getImageData(0, 0, cols, rows).data } catch { return false }
  canvas.width = Math.round(w * scale)
  canvas.height = Math.round(h * scale)
  const x = canvas.getContext('2d')
  const list = getTiles(scale)
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const i = (r * cols + c) * 4
    const l = Math.pow((data[i] * 0.3 + data[i + 1] * 0.59 + data[i + 2] * 0.11) / 255, 0.75)
    x.drawImage(list[Math.min(15, Math.floor(l * 16))], Math.floor(c * CELL[0] * scale), Math.floor(r * CELL[1] * scale))
  }
  return true
}

// A picture that arrives as code and resolves into the real screen. Point at it to see the code again.
export function Lens({ children, className = '', drift = 0, ...rest }) {
  const box = useRef(null)
  const layer = useRef(null)
  const canvas = useRef(null)
  const drawn = useRef('')

  const draw = () => {
    const img = layer.current?.querySelector('img')
    if (!img) return false
    if (!img.complete || !img.naturalWidth) { img.addEventListener('load', draw, { once: true }); return false }
    const key = `${img.currentSrc}|${canvas.current.clientWidth}x${canvas.current.clientHeight}`
    if (drawn.current === key) return true
    if (!paint(img, canvas.current)) return false
    drawn.current = key
    return true
  }

  useEffect(() => {
    const el = box.current
    const calm = prefersReducedMotion()
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      io.disconnect()
      if (calm) return
      const start = () => {
        if (!draw()) return
        el.classList.add('is-raw')
        setTimeout(() => { el.classList.add('is-loading'); el.classList.remove('is-raw') }, 380)
        setTimeout(() => el.classList.remove('is-loading'), 2000)
      }
      const img = layer.current.querySelector('img')
      if (img?.complete && img.naturalWidth) start()
      else img?.addEventListener('load', start, { once: true })
    }, { threshold: 0.18 })
    io.observe(el)
    return () => io.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const move = (e) => {
    if (e.pointerType === 'touch') return
    const r = layer.current.getBoundingClientRect()
    canvas.current.style.setProperty('--x', `${e.clientX - r.left}px`)
    canvas.current.style.setProperty('--y', `${e.clientY - r.top}px`)
    if (!box.current.classList.contains('is-in') && draw()) box.current.classList.add('is-in')
  }
  return (
    <div ref={box} onPointerMove={move} onPointerLeave={() => box.current.classList.remove('is-in')} className={`lens ${className}`} {...rest}>
      <div ref={layer} data-drift={drift || undefined} className="absolute inset-x-0" style={{ insetBlock: `${-drift / 2}%` }}>
        {children}
        <canvas ref={canvas} aria-hidden="true" />
      </div>
    </div>
  )
}

// Slow parallax for lenses that ask for it.
export function useDrift(root) {
  useGSAP(() => {
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.utils.toArray('[data-drift]').forEach((el) => {
        const d = (+el.dataset.drift / 2) * 0.9
        gsap.fromTo(el, { yPercent: -d }, { yPercent: d, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } })
      })
    })
    return () => mm.revert()
  }, { scope: root })
}
