'use client'

import { memo, useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Check, Copy } from 'lucide-react'
import { Cut } from '@/components/motion/cut'
import FLOWS from '@/content/workflows.json'
import { Img } from './img'

// A real child component. The effect has no dependency list on purpose: it runs after every
// render, so each flash is one actual render of this cell.
function Child({ value, onRender }) {
  const cell = useRef(null)
  const first = useRef(true)
  useEffect(() => {
    if (first.current) { first.current = false; return }
    onRender()
    cell.current.animate([{ backgroundColor: '#5f7dff' }, { backgroundColor: 'transparent' }], { duration: 750, easing: 'ease-out' })
  })
  return <span ref={cell} className="grid aspect-square place-items-center border border-rule text-xl font-[440] [font-stretch:125%] tabular-nums">{value}</span>
}
const MemoChild = memo(Child, (a, b) => a.value === b.value)

function RenderDemo({ d }) {
  const [values, setValues] = useState(() => Array(12).fill(1))
  const [memoized, setMemoized] = useState(false)
  const total = useRef(0)
  const counter = useRef(null)
  const count = () => { total.current += 1; counter.current.textContent = String(total.current) }
  const update = () => setValues((v) => { const i = Math.floor(Math.random() * v.length); return v.map((x, j) => (j === i ? x + 1 : x)) })
  const Cell = memoized ? MemoChild : Child
  return (
    <div className="slab-demo">
      <p className="slab-ask"><b>{d.title}</b> {d.text}</p>
      <div className="mt-5 grid grid-cols-6 border border-rule" aria-hidden="true">
        {values.map((v, i) => <Cell key={i} value={v} onRender={count} />)}
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-4">
        <button type="button" onClick={update} className="btn">{d.update}</button>
        <label className="flex cursor-pointer items-center gap-3">
          <input type="checkbox" role="switch" checked={memoized} onChange={(e) => { total.current = 0; counter.current.textContent = '0'; setMemoized(e.target.checked) }} className="peer sr-only" />
          <span aria-hidden="true" className="relative h-[26px] w-12 rounded-full border border-fg/50 transition-colors after:absolute after:start-1 after:top-1 after:size-4 after:rounded-full after:bg-fg after:transition-[inset-inline-start] after:duration-500 after:ease-glide peer-checked:border-code peer-checked:bg-code peer-checked:after:start-[26px] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4" />
          <code className="font-mono">{d.memo}</code>
        </label>
        <p className="ms-auto text-end"><span ref={counter} className="t-mid tabular-nums">0</span> <span className="text-soft">{d.renders}</span></p>
      </div>
    </div>
  )
}

function Install({ text, c }) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 1600) } catch {}
  }
  return (
    <button type="button" onClick={copy} className="slab-install" dir="ltr">
      <code className="truncate font-mono">{text}</code>
      {copied ? <Check className="size-4 shrink-0" aria-hidden="true" /> : <Copy className="size-4 shrink-0" aria-hidden="true" />}
      <span className="sr-only" aria-live="polite">{copied ? c.copied : c.copy}</span>
    </button>
  )
}

// One of the published workflows, drawn from its own file.
function Flow() {
  const { nodes, edges } = FLOWS.whatsapp
  const at = (i) => [nodes[i][2] + 75, nodes[i][3] * 1.9 + 75]
  return (
    <svg className="slab-flow" viewBox="-10 -10 2530 900" dir="ltr">
      {edges.map(([a, b], i) => { const [x, y] = at(a); const [u, v] = at(b); const m = (x + u) / 2; return <path key={i} d={`M${x} ${y} C${m} ${y} ${m} ${v} ${u} ${v}`} pathLength="1" style={{ '--i': i }} /> })}
      {nodes.map(([name, type, x, y]) => <g key={name} data-type={type}><rect x={x} y={y * 1.9} width="150" height="150" rx="38" /><circle cx={x + 75} cy={y * 1.9 + 75} r="21" /></g>)}
    </svg>
  )
}

const LOOK = [
  { bg: '#e9ebef', fg: '#0b0d13', soft: '#4a5060', rule: 'rgb(11 13 19 / 0.22)', on: '#fff' },
  { bg: '#c9f73d', fg: '#10150a', soft: '#3a4622', rule: 'rgb(16 21 10 / 0.28)', on: '#c9f73d' },
  { bg: '#f0567a', fg: '#19050b', soft: '#3f0c1a', rule: 'rgb(25 5 11 / 0.3)', on: '#fff' },
  { bg: '#6e1c2c', fg: '#f7efe2', soft: '#e5c9c2', rule: 'rgb(247 239 226 / 0.3)', on: '#6e1c2c' },
]

// Everything here can be taken home. Each package is a full screen of its own, and shows itself at work.
export function OpenSource({ c }) {
  const show = [
    <RenderDemo key="r" d={c.demo} />,
    <div key="a" className="slab-shot"><Img src="/work/animatedui.webp" alt="" fill sizes="(min-width: 1024px) 56vw, 92vw" className="object-cover object-top" /></div>,
    <Flow key="n" />,
    <div key="t" className="slab-pair">{['hearth', 'forecast', 'volt'].map((p) => <span key={p}><Img src={`/work/${p}.webp`} alt="" fill sizes="(min-width: 1024px) 34vw, 80vw" className="object-cover" /></span>)}</div>,
  ]
  return (
    <section id="open-source" data-shape="dust" data-tone="ink" className="slabs" aria-labelledby="oss-title">
      <div className="wrap slabs-title"><Cut id="oss-title" text={c.title} className="t-huge" /></div>
      <ul>
        {c.packages.map((p, i) => {
          const k = LOOK[i % LOOK.length]
          return (
            <li key={p.name} className="slab" style={{ '--bg': k.bg, '--fg': k.fg, '--soft': k.soft, '--rule': k.rule, '--on': k.on }}>
              <div className="slab-text">
                <h3 dir="ltr">{p.name}</h3>
                <p>{p.text}</p>
                {p.install && <Install text={p.install} c={c} />}
                <p className="slab-links">
                  {p.links.map(([label, url]) => <a key={url} href={url} target="_blank" rel="noreferrer" aria-label={`${p.name}: ${label}`}>{label}<ArrowUpRight className="size-4 rtl:-scale-x-100" aria-hidden="true" /></a>)}
                </p>
              </div>
              <div className="slab-show" aria-hidden={i > 0 || undefined}>{show[i]}</div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
