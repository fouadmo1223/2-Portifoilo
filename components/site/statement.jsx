'use client'

import { Fragment, useRef } from 'react'
import { ScrollTrigger, useGSAP, prefersReducedMotion } from '@/components/motion/gsap'

// One sentence, lit word by word as it is scrolled through.
export function Statement({ c }) {
  const root = useRef(null)
  useGSAP(() => {
    if (prefersReducedMotion()) return
    const words = [...root.current.querySelectorAll('.say-word')]
    let last = -1
    ScrollTrigger.create({
      trigger: root.current, start: 'top 35%', end: 'bottom bottom',
      onUpdate: (s) => {
        const n = Math.min(words.length, Math.round(s.progress * 1.12 * words.length))
        if (n === last) return
        words.forEach((w, i) => w.toggleAttribute('data-on', i < n))
        last = n
      },
    })
  }, { scope: root })
  return (
    <section id="statement" ref={root} data-shape="wave" data-lead="0.72" className="say" aria-label={c.label}>
      <div className="say-stage wrap">
        <p className="say-text">
          {c.short.map((line, l) => <span key={l} className={l ? 'say-rest' : 'say-first'}>{line.split(' ').map((w, i) => <Fragment key={i}><span className="say-word">{w}</span>{' '}</Fragment>)}</span>)}
        </p>
      </div>
    </section>
  )
}
