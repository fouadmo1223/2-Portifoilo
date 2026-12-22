'use client'

import { useRef } from 'react'
import { gsap, useGSAP } from '@/components/motion/gsap'
import { Cut } from '@/components/motion/cut'

// One unbroken line: each drawing begins where the last one ended.
const ART = {
  ask: 'M0 150H50V50H230V150H110L78 182V150H50M50 150H280',
  model: 'M0 150H40V60H120V100H160V60H240V130H160V100M200 130V150H280M40 90H120',
  build: 'M0 150H30V40H250V150H280M30 72H250M105 92L78 112L105 132M175 92L202 112L175 132M152 86L128 138',
  test: 'M0 150H60M60 150A62 62 0 1 1 198 150M96 104L124 132L172 78M198 150H280',
  ship: 'M0 150H40V118H90V150M90 118V84H150V150M150 84V44H210V150H40M210 150H280',
}

// The page moves sideways while you scroll and the line draws itself through every step. Phones swipe instead.
export function Process({ c }) {
  const root = useRef(null)
  const track = useRef(null)
  useGSAP(() => {
    const mm = gsap.matchMedia()
    mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
      const rtl = document.documentElement.dir === 'rtl'
      const distance = () => track.current.scrollWidth - window.innerWidth
      const paths = gsap.utils.toArray('.draw')
      paths.forEach((p) => { const l = p.getTotalLength(); gsap.set(p, { strokeDasharray: l, strokeDashoffset: l }) })
      const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: root.current, start: 'top top', end: () => `+=${distance() * 1.05}`, pin: true, scrub: 0.6, invalidateOnRefresh: true, anticipatePin: 1 } })
      tl.to(track.current, { x: () => (rtl ? distance() : -distance()), duration: 1 }, 0)
      paths.forEach((p, i) => tl.to(p, { strokeDashoffset: 0, duration: 0.19 }, 0.02 + i * 0.18))
    })
    return () => mm.revert()
  }, { scope: root })
  return (
    <section id="process" ref={root} data-tone="code" className="relative overflow-clip lg:h-[100svh] motion-reduce:overflow-x-auto motion-reduce:overflow-y-hidden" aria-labelledby="process-title">
      <div ref={track} className="relative flex h-full max-lg:flex-col max-lg:py-[var(--gap)] lg:w-max lg:items-center">
        <div className="shrink-0 px-[var(--gutter)] lg:w-[50vw]"><Cut id="process-title" text={c.title} className="t-huge max-w-[6em]" /></div>
        <ol className="relative flex max-lg:mt-12 max-lg:snap-x max-lg:snap-mandatory max-lg:gap-6 max-lg:overflow-x-auto max-lg:px-[var(--gutter)] max-lg:pb-4 lg:pe-[8vw]" data-lenis-prevent-touch>
          {c.steps.map((s) => (
            <li key={s.key} className="w-[78vw] shrink-0 snap-center sm:w-[44vw] lg:w-[33vw]">
              <svg viewBox="0 0 280 200" aria-hidden="true" className="block w-full overflow-visible rtl:-scale-x-100" fill="none" stroke="currentColor" strokeWidth="1.6" vectorEffect="non-scaling-stroke"><path className="draw" d={ART[s.key]} /></svg>
              <div className="lg:ps-[3vw] lg:pe-[4vw]">
                <h3 data-tag="h3" className="t-big !text-[clamp(1.9rem,3vw,3.4rem)]">{s.name}</h3>
                <p className="t-read mt-3 max-w-[26em]">{s.text}</p>
                <p className="mt-4 text-soft">{s.out}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
