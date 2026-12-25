'use client'

import { useRef, useState } from 'react'
import { ScrollTrigger, useGSAP, prefersReducedMotion } from '@/components/motion/gsap'
import { useSmoothScroll } from '@/components/motion/smooth-scroll'
import { Cut } from '@/components/motion/cut'

const KEYS = ['web', 'api', 'auto', 'mobile', 'shops', 'care']

// Six services. The light takes the shape of the one being read.
export function Capabilities({ c, skills }) {
  const root = useRef(null)
  const { scrollTo } = useSmoothScroll()
  const [at, setAt] = useState(0)
  const n = c.pieces.length

  useGSAP(() => {
    if (prefersReducedMotion()) return
    ScrollTrigger.create({ trigger: root.current, start: 'top top', end: 'bottom bottom', onUpdate: (s) => setAt(Math.min(n - 1, Math.floor(s.progress * n))) })
  }, { scope: root })

  const pick = (i) => {
    if (prefersReducedMotion()) { setAt(i); return }
    const el = root.current
    scrollTo(el.getBoundingClientRect().top + scrollY + (el.offsetHeight - innerHeight) * ((i + 0.5) / n), { duration: 0.9 })
  }
  return (
    <section id="services" ref={root} className="offer" style={{ '--n': n }} aria-labelledby="services-title">
      <div className="offer-stage wrap">
        <div className="offer-side">
          <Cut id="services-title" text={c.title} className="t-big" />
          <ul>
            {c.pieces.map((p, i) => (
              <li key={p.key} data-on={i === at || undefined}>
                <h3><button type="button" aria-expanded={i === at} onClick={() => pick(i)}>{p.name}</button></h3>
                <div className="offer-more"><div><p>{p.text}</p><p className="text-soft" dir="ltr">{skills[p.key]}</p></div></div>
              </li>
            ))}
          </ul>
        </div>
        <div className="offer-shape" data-shape={KEYS[at]} aria-hidden="true" />
      </div>
    </section>
  )
}
