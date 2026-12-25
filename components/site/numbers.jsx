'use client'

import { useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { Cut } from '@/components/motion/cut'
import { Img } from './img'
import { TransitionLink } from './page-transition'

const Go = ({ to, className, children }) => (to.startsWith('http') ? <a href={to} target="_blank" rel="noreferrer" className={className}>{children}</a> : <TransitionLink href={to.startsWith('#') ? `/${to}` : to} className={className}>{children}</TransitionLink>)
const SITES = ['wyngo', 'ejjadh', 'nourscene', 'alnujoom', 'alnasr']
const PACKS = ['animatedui', 'renderwise']
const BENDS = [[14, 34, 14], [30, 14, 30], [14, 14, 36], [36, 20, 12], [22, 36, 22]]

// The same page opening twice, one of them about a third lighter.
const Race = ({ c }) => (
  <div className="door-race">
    {[c.before, c.after].map((name, i) => (
      <div key={name} data-fast={i || undefined}>
        <div className="door-load"><Img src="/work/ejjadh.webp" alt="" fill sizes="26vw" className="object-cover object-top" /></div>
        <p>{name}</p><i />
      </div>
    ))}
  </div>
)
const Flows = () => (
  <div className="door-flows">
    {Array.from({ length: 15 }, (_, i) => {
      const [a, b, d] = BENDS[i % 5]
      return <svg key={i} viewBox="0 0 100 50" style={{ '--i': i }}><path d={`M12 ${a} C30 ${a} 32 ${b} 50 ${b} S70 ${d} 88 ${d}`} pathLength="1" /><rect x="5" y={a - 7} width="14" height="14" rx="4" /><rect x="43" y={b - 7} width="14" height="14" rx="4" /><rect x="81" y={d - 7} width="14" height="14" rx="4" /></svg>
    })}
  </div>
)
const Fan = ({ pics, links }) => (
  <div className="door-fan" data-n={pics.length}>
    {pics.map((p, i) => <Go key={p} to={links[i][1]}><Img src={`/work/${p}.webp`} alt="" fill sizes="30vw" className="object-cover object-top" /><span className="sr-only">{links[i][0]}</span></Go>)}
  </div>
)

// Four numbers as four doors. The open one shows what the number stands for.
export function Numbers({ c }) {
  const [on, setOn] = useState(0)
  const proof = [<Race key="r" c={c} />, <Flows key="f" />, <Fan key="s" pics={SITES} links={c.rows[2].links} />, <Fan key="p" pics={PACKS} links={c.rows[3].links} />]
  return (
    <div className="doors wrap">
      <Cut text={c.title} className="t-big" />
      <ul className="door-row">
        {c.rows.map((r, i) => (
          <li key={r.figure} data-on={on === i || undefined} onPointerEnter={(e) => { if (e.pointerType === 'mouse') setOn(i) }}>
            <div className="door-head">
              <p className="door-figure" dir="ltr">{r.figure}</p>
              <h3><button type="button" aria-expanded={on === i} onClick={() => setOn(i)} onFocus={() => setOn(i)}>{r.name}</button></h3>
            </div>
            <div className="door-open">
              <div className="door-proof" key={on === i ? 'on' : 'off'} aria-hidden={i < 2 || undefined}>{proof[i]}</div>
              <div className="door-say">
                <p>{r.text}</p>
                <p className="door-links">{r.links.map(([label, to]) => <Go key={to} to={to}>{label}<ArrowUpRight className="size-4 rtl:-scale-x-100" aria-hidden="true" /></Go>)}</p>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
