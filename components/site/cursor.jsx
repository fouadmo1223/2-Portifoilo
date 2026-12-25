'use client'

import { useEffect, useRef } from 'react'
import { gsap } from '@/components/motion/gsap'
import { useLocale } from './locale-provider'

const FIELD = 'input:not([type="range"], [type="checkbox"], [type="submit"]), textarea'
const HIT = 'a, button, summary, label, [role="tab"], [role="switch"], input[type="range"], input[type="checkbox"]'

// One drop of ink. It stretches as it moves, melts into the shape of whatever can be pressed,
// and opens into a word where there is something to grab or open.
export function Cursor() {
  const { t } = useLocale()
  const words = useRef(t.cursor)
  words.current = t.cursor
  const root = useRef(null)
  useEffect(() => {
    if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    const el = root.current
    const [dot, drop, label] = el.children
    const s = { x: 0, y: 0, l: 0, t: 0, w: 14, h: 14, r: 7, vx: 0, vy: 0, target: null, mode: '', down: false, on: false }
    const html = document.documentElement

    const read = (node) => {
      if (s.node === node) return
      s.node = node
      const field = node?.closest?.(FIELD)
      const hit = !field && node?.closest?.(HIT)
      const word = !field && node?.closest?.('[data-cursor]')
      s.target = hit && !hit.disabled ? hit : null
      let name = field ? 'text' : ''
      let say = ''
      if (word && (!hit || word === hit || hit.contains(word))) say = words.current[word.dataset.cursor] ?? ''
      if (s.target) {
        const r = s.target.getBoundingClientRect()
        if (r.width < 520 && r.height < 130 && s.target.type !== 'range') name = 'snap'
        else { name = 'big'; if (!say && s.target.tagName === 'A') say = words.current.open }
      }
      if (say) name = 'say'
      if (!name && node?.closest?.('[data-still]')) name = 'still' // nothing trails across the portrait
      s.mode = name
      el.dataset.mode = name
      if (say) label.textContent = say
      // Match the text colour under the pointer, which always reads against its ground.
      if (node instanceof Element) el.style.color = getComputedStyle(s.target?.closest('.btn') ? s.target.parentElement : node).color
    }
    const tick = (_, ms) => {
      let [x, y, w, h, r] = [s.x, s.y, 14, 14, 7] // centre, size, corner
      if (s.mode === 'snap' && s.target?.isConnected) {
        const b = s.target.getBoundingClientRect()
        // The highlight leans a little towards the pointer.
        x = b.left + b.width / 2 + (s.x - b.left - b.width / 2) * 0.06; y = b.top + b.height / 2 + (s.y - b.top - b.height / 2) * 0.1
        w = b.width + 20; h = Math.max(b.height, 30) + 6; r = 12
      } else if (s.mode === 'big') { w = h = 44; r = 22 } else if (s.mode === 'say') { w = h = Math.max(84, label.offsetWidth + 34); r = w / 2 }
      if (s.down) { const k = s.mode === 'snap' ? 0.96 : 0.86; w *= k; h *= k }
      const step = (rate) => (still ? 1 : 1 - Math.exp(-Math.min(ms, 50) * rate))
      const go = step(s.mode === '' ? 0.045 : s.mode === 'say' ? 0.016 : 0.02)
      const grow = step(0.018)
      const [px, py] = [s.l, s.t]
      s.l += (x - s.l) * go; s.t += (y - s.t) * go
      s.w += (w - s.w) * grow; s.h += (h - s.h) * grow; s.r += (r - s.r) * grow
      s.vx += (s.l - px - s.vx) * 0.35; s.vy += (s.t - py - s.vy) * 0.35
      const pull = s.mode === '' && !still ? Math.min(Math.hypot(s.vx, s.vy) / 26, 0.75) : 0
      const turn = pull > 0.02 ? Math.atan2(s.vy, s.vx) : 0
      dot.style.transform = `translate(${s.x}px, ${s.y}px)`
      drop.style.transform = `translate(${s.l - s.w / 2}px, ${s.t - s.h / 2}px) rotate(${turn}rad) scale(${1 + pull}, ${1 - pull * 0.45})`
      drop.style.width = `${s.w}px`
      drop.style.height = `${s.h}px`
      drop.style.borderRadius = `${s.r}px`
      label.style.transform = `translate(${s.l}px, ${s.t}px) translate(-50%, -50%)`
    }
    const show = (on) => {
      if (s.on === on) return
      s.on = on
      el.toggleAttribute('data-on', on)
      html.classList.toggle('has-cursor', on)
      if (on) gsap.ticker.add(tick)
      else gsap.ticker.remove(tick)
    }
    const move = (e) => {
      if (e.pointerType !== 'mouse') return show(false)
      s.x = e.clientX
      s.y = e.clientY
      if (!s.on) { s.l = s.x; s.t = s.y; show(true) }
      read(e.target)
    }
    // The page can move under a still pointer.
    const scroll = () => { if (s.on) read(document.elementFromPoint(s.x, s.y)) }
    const down = () => { s.down = true }
    const up = () => { s.down = false; s.node = null }
    const out = () => show(false)
    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('scroll', scroll, { passive: true })
    window.addEventListener('pointerdown', down)
    window.addEventListener('pointerup', up)
    html.addEventListener('mouseleave', out)
    return () => { show(false); window.removeEventListener('pointermove', move); window.removeEventListener('scroll', scroll); window.removeEventListener('pointerdown', down); window.removeEventListener('pointerup', up); html.removeEventListener('mouseleave', out) }
  }, [])
  return <div ref={root} className="cur" aria-hidden="true"><i /><span /><b dir="auto" /></div>
}
