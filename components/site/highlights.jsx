'use client'

import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { gsap, useGSAP, prefersReducedMotion } from '@/components/motion/gsap'
import { Cut } from '@/components/motion/cut'
import NUMERALS from '@/content/numerals.json'
import { Img } from './img'
import { TransitionLink } from './page-transition'

const PROOF = { 5: ['wyngo', 'ejjadh', 'nourscene', 'alnujoom', 'alnasr'], 2: ['animatedui', 'renderwise'] }

// What each number is made of, cut to the shape of the number itself.
function Fill({ figure, near }) {
  if (figure === '30%') return <span className="num-load" />
  if (figure === '15') return <span className="num-flows">{Array.from({ length: 15 }, (_, i) => <i key={i} style={{ '--i': i }}><svg viewBox="0 0 60 40"><path d="M6 20h14M32 20h8V9h6M40 20v11h6" /><rect x="3" y="15" width="10" height="10" /><rect x="20" y="13" width="14" height="14" /><rect x="46" y="4" width="10" height="10" /><rect x="46" y="26" width="10" height="10" /></svg></i>)}</span>
  return <span className="num-shots" data-n={figure}>{near && PROOF[figure].map((s) => <span key={s}><Img src={`/work/${s}.webp`} alt="" fill sizes="50vw" className="object-cover object-top" /></span>)}</span>
}

// Four numbers share one line. The chosen one stretches wide and shows what it counts; the rest squeeze up beside it.
export function Highlights({ c }) {
  const root = useRef(null)
  const [at, setAt] = useState(0)
  const [near, setNear] = useState(false)
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect() } }, { rootMargin: '100% 0px' })
    io.observe(root.current)
    return () => io.disconnect()
  }, [])
  useGSAP(() => {
    if (prefersReducedMotion()) return
    gsap.from('.num-shape', { clipPath: 'inset(100% 0 0 0)', yPercent: 24, duration: 1.3, stagger: 0.09, clearProps: 'clipPath,transform', scrollTrigger: { trigger: '.num-row', start: 'top 78%', once: true } })
  }, { scope: root })
  const r = c.rows[at]
  return (
    <section id="highlights" ref={root} data-tone="ice" className="num overflow-clip" aria-labelledby="highlights-title">
      <svg width="0" height="0" className="absolute" aria-hidden="true"><defs>{Object.entries(NUMERALS).map(([k, n]) => <clipPath key={k} id={`num-${parseInt(k, 10)}`} clipPathUnits="objectBoundingBox"><path d={n.d} /></clipPath>)}</defs></svg>
      <div className="wrap num-grid">
        <Cut id="highlights-title" text={c.title} className="t-mid" />
        <div className="num-row" dir="ltr">
          {c.rows.map((x, i) => (
            <button key={x.figure} type="button" aria-pressed={i === at} aria-label={`${x.figure} ${x.name}`} className="num-one" data-on={i === at || undefined} style={{ '--w': NUMERALS[x.figure].ratio }} onClick={() => setAt(i)} onPointerEnter={(e) => e.pointerType === 'mouse' && setAt(i)}>
              <span className="num-shape"><span className="num-cut" style={{ clipPath: `url(#num-${parseInt(x.figure, 10)})` }}><Fill figure={x.figure} near={near} /></span></span>
            </button>
          ))}
        </div>
        <div key={at} className="num-say" aria-live="polite">
          <h3 data-tag="h3" className="t-big">{r.name}</h3>
          <div>
            <p className="t-read">{r.text}</p>
            <p className="num-links">
              {r.links.map(([label, href]) => (href.startsWith('/work/')
                ? <TransitionLink key={href} href={href} className="link">{label}</TransitionLink>
                : <a key={href} href={href} target={href.startsWith('http') ? '_blank' : undefined} rel="noreferrer" className="link inline-flex items-center gap-1">{label}{href.startsWith('http') && <ArrowUpRight className="size-4" aria-hidden="true" />}</a>))}
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
