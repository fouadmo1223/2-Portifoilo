'use client'

import { useCallback } from 'react'
import { CodePortrait } from './code-portrait'

const SOLID = [0.914, 0.922, 0.949, 1]
// Characters across and down: finer on narrow screens so the letters stay readable.
const cells = (w, h) => { const c = Math.max(2.6, Math.min(6.5, w / 200)); return [Math.round(w / c), Math.round(h / (c * 1.7))] }
const fill = (w, h) => ({ left: 0, top: 0, w, h })
const sweep = (t) => [0.5 + 0.44 * Math.sin(t / 2100), 0.5 + 0.12 * Math.sin(t / 900)]

// Any word set in code characters. It turns solid under the pointer.
export function CodeWord({ text, className }) {
  const arabic = /[\u0600-\u06FF]/.test(text)
  // The word as a picture for the shader: letters fitted to the box, shaded so the characters vary.
  const draw = useCallback((w, h) => {
    const c = document.createElement('canvas')
    c.width = Math.min(2048, Math.round(w * 1.25))
    c.height = Math.max(1, Math.round((c.width / w) * h))
    const x = c.getContext('2d')
    const family = getComputedStyle(document.body).fontFamily
    const set = (s) => { x.font = `620 ${s}px ${family}`; if (!arabic) { x.fontStretch = 'expanded'; x.letterSpacing = `${-s * 0.05}px` } }
    set(100)
    const m0 = x.measureText(text)
    const ink = m0.actualBoundingBoxAscent + m0.actualBoundingBoxDescent
    set(Math.min((98 * c.width) / m0.width, (94 * c.height) / ink))
    x.direction = arabic ? 'rtl' : 'ltr'
    x.textAlign = 'center'
    const m = x.measureText(text)
    x.fillText(text, c.width / 2, c.height / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2)
    x.globalCompositeOperation = 'source-in'
    const g = x.createLinearGradient(0, 0, 0, c.height)
    g.addColorStop(0.1, '#f4f6ff')
    g.addColorStop(0.95, '#3a4470')
    x.fillStyle = g
    x.fillRect(0, 0, c.width, c.height)
    return c
  }, [text, arabic])
  return <div className={className}><CodePortrait key={text} place={fill} draw={draw} solid={SOLID} cell={cells} reach={0.3} wander={sweep} alt={text} className="relative size-full touch-pan-y" /></div>
}
