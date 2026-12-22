'use client'

import { memo, useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Check, Copy } from 'lucide-react'
import { Cut } from '@/components/motion/cut'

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
    <div>
      <h3 data-tag="h3" className="t-mid">{d.title}</h3>
      <p className="mt-3 max-w-[46ch] text-soft">{d.text}</p>
      <div className="mt-8 grid grid-cols-4 border border-rule sm:grid-cols-6" aria-hidden="true">
        {values.map((v, i) => <Cell key={i} value={v} onRender={count} />)}
      </div>
      <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-4">
        <button type="button" onClick={update} className="btn">{d.update}</button>
        <label className="flex cursor-pointer items-center gap-3">
          <input type="checkbox" role="switch" checked={memoized} onChange={(e) => { total.current = 0; counter.current.textContent = '0'; setMemoized(e.target.checked) }} className="peer sr-only" />
          <span aria-hidden="true" className="relative h-[26px] w-12 rounded-full border border-fg/50 transition-colors after:absolute after:start-1 after:top-1 after:size-4 after:rounded-full after:bg-fg after:transition-[inset-inline-start] after:duration-500 after:ease-glide peer-checked:border-code peer-checked:bg-code peer-checked:after:start-[26px] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4" />
          <code className="font-mono">{d.memo}</code>
        </label>
        <p className="ms-auto text-end"><span ref={counter} className="t-big tabular-nums">0</span> <span className="t-slim block text-soft">{d.renders}</span></p>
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
    <button type="button" onClick={copy} className="mt-4 inline-flex max-w-full items-center gap-3 border border-rule px-3.5 py-2.5 text-start transition-colors hover:border-fg" dir="ltr">
      <code className="truncate font-mono text-[0.92rem]">{text}</code>
      {copied ? <Check className="size-4 shrink-0" aria-hidden="true" /> : <Copy className="size-4 shrink-0" aria-hidden="true" />}
      <span className="sr-only" aria-live="polite">{copied ? c.copied : c.copy}</span>
    </button>
  )
}

export function OpenSource({ c }) {
  return (
    <section id="open-source" data-tone="ink" className="sec" aria-labelledby="oss-title">
      <div className="wrap">
        <div className="grid grid-cols-[minmax(0,1fr)] gap-x-[7vw] gap-y-16 lg:grid-cols-[repeat(2,minmax(0,1fr))]">
          <div><Cut id="oss-title" text={c.title} className="t-huge max-w-[5em]" /><div className="mt-[6vw]"><RenderDemo d={c.demo} /></div></div>
          <ul className="border-b border-rule">
            {c.packages.map((p) => (
              <li key={p.name} className="border-t border-rule py-8">
                <h3 data-tag="h3" className="t-mid" dir="ltr"><span className="rtl:block rtl:text-right">{p.name}</span></h3>
                <p className="mt-2.5 max-w-[34em] text-soft">{p.text}</p>
                {p.install && <Install text={p.install} c={c} />}
                <p className="mt-4 flex gap-6">
                  {p.links.map(([label, url]) => <a key={url} href={url} target="_blank" rel="noreferrer" className="link inline-flex items-center gap-1.5" aria-label={`${p.name}: ${label}`}>{label}<ArrowUpRight className="size-4 rtl:-scale-x-100" aria-hidden="true" /></a>)}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
