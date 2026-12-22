'use client'

import { useRef } from 'react'
import { ArrowRight } from 'lucide-react'
import { gsap, useGSAP, prefersReducedMotion } from '@/components/motion/gsap'
import { Img } from './img'
import { TransitionLink } from './page-transition'

// The next project waits behind a slit that opens as you reach the end of the page.
export function NextProject({ href, title, size, cover, paint, label }) {
  const root = useRef(null)
  useGSAP(() => {
    if (prefersReducedMotion()) return
    gsap.fromTo('.onward-pic', { '--open': 0 }, { '--open': 1, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top 75%', end: 'bottom bottom', scrub: 0.4 } })
  }, { scope: root })
  return (
    <aside ref={root} className="onward" style={{ '--p-bg': paint.bg, '--p-fg': paint.fg, '--p-soft': paint.soft, '--p-rule': paint.rule }}>
      <TransitionLink href={href} data-cursor="open">
        <span className="onward-head"><span>{label}</span><ArrowRight className="size-6 rtl:-scale-x-100" aria-hidden="true" /></span>
        <span className="onward-name" style={{ fontSize: size }}>{title}</span>
        <span className="onward-pic"><Img src={cover} alt="" fill sizes="100vw" className="object-cover object-top" /></span>
      </TransitionLink>
    </aside>
  )
}
