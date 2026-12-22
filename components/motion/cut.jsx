'use client'

import { Fragment, useRef } from 'react'
import { gsap, useGSAP, prefersReducedMotion } from './gsap'

// Heading whose words rise out of a mask when it scrolls into view. Screen readers get the plain sentence once.
export function Cut({ as: Tag = 'h2', text, className = '', start = 'top 86%', id, style }) {
  const ref = useRef(null)
  const words = String(text).split(' ')
  useGSAP(() => {
    if (prefersReducedMotion()) return
    gsap.from(ref.current.querySelectorAll('.cut > span'), { yPercent: 115, duration: 1.3, ease: 'expo.out', stagger: 0.06, scrollTrigger: { trigger: ref.current, start, once: true } })
  }, { scope: ref, dependencies: [text], revertOnUpdate: true })
  return (
    <Tag ref={ref} id={id} data-tag={Tag} style={style} className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((w, i) => <Fragment key={i}><span className="cut"><span>{w}</span></span>{i < words.length - 1 ? ' ' : ''}</Fragment>)}
      </span>
    </Tag>
  )
}
