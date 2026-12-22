'use client'

import { useEffect, useRef } from 'react'
import { gsap } from '@/components/motion/gsap'
import { useLocale } from './locale-provider'

const FIELD = 'input:not([type="range"], [type="checkbox"], [type="submit"]), textarea'
const HIT = 'a, button, summary, label, [role="tab"], [role="switch"], input[type="range"], input[type="checkbox"]'

// A point that never lags, inside four corners that snap around whatever can be pressed.
export function Cursor() {
  const { t } = useLocale()
  const words = useRef(t.cursor)
  words.current = t.cursor
  const root = useRef(null)
  useEffect(() => {
    if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    const el = root.current
    const [dot, frame, label] = el.children
    const s = { x: 0, y: 0, l: 0, t: 0, w: 28, h: 28, target: null, mode: '', down: false, on: false }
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
      s.mode = name
      el.dataset.mode = name
      if (say) label.textContent = say
      // Match the text colour under the pointer, which always reads against its ground.
      if (node instanceof Element) el.style.color = getComputedStyle(s.target?.closest('.btn') ? s.target.parentElement : node).color
    }
    const tick = () => {
      let [l, t2, w, h] = [s.x - 14, s.y - 14, 28, 28]
      if (s.mode === 'snap' && s.target?.isConnected) { const r = s.target.getBoundingClientRect(); [l, t2, w, h] = [r.left - 7, r.top - 5, r.width + 14, r.height + 10] }
      if (s.mode === 'big') [l, t2, w, h] = [s.x - 24, s.y - 24, 48, 48]
      if (s.mode === 'say') { w = label.offsetWidth + 30; h = 40; l = s.x - w / 2; t2 = s.y - h / 2 }
      if (s.down) { const k = s.mode === 'snap' ? 4 : 6; l += k; t2 += k; w -= k * 2; h -= k * 2 }
      const e = still ? 1 : s.mode === 'snap' ? 0.26 : 0.34
      s.l += (l - s.l) * e; s.t += (t2 - s.t) * e; s.w += (w - s.w) * e; s.h += (h - s.h) * e
      dot.style.transform = `translate(${s.x}px, ${s.y}px)`
      frame.style.transform = `translate(${s.l}px, ${s.t}px)`
      frame.style.width = `${s.w}px`
      frame.style.height = `${s.h}px`
      label.style.transform = `translate(${s.l + s.w / 2}px, ${s.t + s.h / 2}px) translate(-50%, -50%)`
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
      if (!s.on) { s.l = s.x - 14; s.t = s.y - 14; show(true) }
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
