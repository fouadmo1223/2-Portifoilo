'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowUpRight, Play } from 'lucide-react'
import { gsap, useGSAP, prefersReducedMotion } from '@/components/motion/gsap'
import { Cut } from '@/components/motion/cut'
import { N8N_REPO } from '@/content/sections'
import FLOWS from '@/content/workflows.json'

const BOX = 104
const PAD = { x: 120, top: 70, bottom: 130 }
const LIT = '#f3b893'
const FILL = { trigger: '#f3b893', ai: '#e9ebef', logic: '#a5b5ff', data: '#3f5ce8', service: '#1f2536' }
const INK = { trigger: '#1c120c', ai: '#0b0d13', logic: '#0b0d13', data: '#fff', service: '#fff' }
const ICON = {
  trigger: 'M56 26 36 58h16l-6 22 22-32H52Z',
  ai: 'M52 24l7 21 21 7-21 7-7 21-7-21-21-7 21-7Z',
  logic: 'M28 52h18l14-20h18M46 52l14 20h18',
  data: 'M42 32 26 52l16 20M62 32l16 20-16 20',
  service: 'M30 36h44v32H30ZM30 40l22 16 22-16',
}

// Break a node name into short lines so neighbours do not collide.
function lines(name) {
  const out = ['']
  for (const word of name.replace(/\(.*\)/, '').trim().split(' ')) {
    if ((out.at(-1) + word).length > 10 && out.at(-1)) out.push('')
    out[out.length - 1] += (out.at(-1) ? ' ' : '') + word
  }
  return out.slice(0, 3)
}

// How many steps each node is from the trigger, for the run animation.
function depths(flow) {
  const d = flow.nodes.map(([, kind], i) => (kind === 'trigger' && !flow.edges.some(([, to, t]) => to === i && !t) ? 0 : Infinity))
  for (let n = 0; n < flow.nodes.length; n++) for (const [a, b, t] of flow.edges) if (!t && d[a] + 1 < d[b]) d[b] = d[a] + 1
  for (const [a, b, t] of flow.edges) if (t) d[a] = Math.max(0, d[b] - 0.5)
  return d.map((x) => (x === Infinity ? 0 : x))
}

function Canvas({ flow: source, tick, c }) {
  // Tall graphs are squeezed vertically so every flow fits the same frame.
  const [flow] = useState(() => { const k = source.h > 600 ? 0.6 : 1; return { ...source, h: source.h * k, nodes: source.nodes.map(([n, kind, x, y]) => [n, kind, x, y * k]) } })
  const svg = useRef(null)
  const drag = useRef(null)
  const [pos, setPos] = useState(() => flow.nodes.map(([, , x, y]) => [x, y]))
  const depth = useMemo(() => depths(flow), [flow])
  const H = flow.h + BOX + PAD.top + PAD.bottom
  const W = Math.max(flow.w + BOX + PAD.x * 2, H * 2.1)
  const left = (flow.w + BOX - W) / 2
  const point = (e) => new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.current.getScreenCTM().inverse())
  const down = (i) => (e) => {
    const p = point(e)
    drag.current = { i, dx: pos[i][0] - p.x, dy: pos[i][1] - p.y }
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  const move = (e) => {
    const d = drag.current
    if (!d) return
    const p = point(e)
    setPos((all) => all.map((q, i) => (i === d.i ? [Math.max(left + 10, Math.min(left + W - BOX - 10, p.x + d.dx)), Math.max(-PAD.top + 8, Math.min(flow.h + 60, p.y + d.dy))] : q)))
  }
  const up = () => { drag.current = null }
  const path = ([a, b, sub]) => {
    const [ax, ay] = pos[a]
    const [bx, by] = pos[b]
    if (sub) { const x = ax + BOX / 2; const y = ay; const X = bx + BOX / 2; const Y = by + BOX; return `M${x} ${y}C${x} ${y - 50} ${X} ${Y + 60} ${X} ${Y}` }
    const x = ax + BOX
    const y = ay + BOX / 2
    const Y = by + BOX / 2
    const k = Math.max(50, Math.abs(bx - x) / 2)
    return `M${x} ${y}C${x + k} ${y} ${bx - k} ${Y} ${bx} ${Y}`
  }
  return (
    <svg ref={svg} viewBox={`${left} ${-PAD.top} ${W} ${H}`} className="block w-full min-w-[74rem] select-none lg:min-w-0" role="img" aria-label={c.flowLabel} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
      <defs><pattern id="dots" width="44" height="44" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.6" fill="#2b303d" /></pattern></defs>
      <rect x={left} y={-PAD.top} width={W} height={H} fill="url(#dots)" />
      {flow.edges.map((e, i) => {
        const lit = tick >= depth[e[0]] + 0.5
        return <path key={i} d={path(e)} fill="none" stroke={lit ? LIT : '#4d5468'} strokeWidth={lit ? 5 : 3} strokeDasharray={e[2] ? '10 9' : undefined} style={{ transition: 'stroke .25s' }} />
      })}
      {flow.nodes.map(([name, kind], i) => {
        const [x, y] = pos[i]
        const lit = tick >= depth[i]
        return (
          <g key={i} transform={`translate(${x} ${y})`} onPointerDown={down(i)} style={{ cursor: 'grab', touchAction: 'none' }}>
            <rect width={BOX} height={BOX} rx={kind === 'trigger' ? 40 : 12} fill={FILL[kind]} stroke={lit ? LIT : '#4d5468'} strokeWidth={lit ? 8 : 2} style={{ transition: 'stroke .2s, stroke-width .2s' }} />
            <path d={ICON[kind]} fill="none" stroke={INK[kind]} strokeWidth="5" strokeLinejoin="round" strokeLinecap="round" />
            {lines(name).map((l, j) => <text key={j} x={BOX / 2} y={BOX + 34 + j * 28} textAnchor="middle" fontSize="25" fontWeight="480" fill="#d5d9e4">{l}</text>)}
          </g>
        )
      })}
    </svg>
  )
}

export function Automation({ c }) {
  const root = useRef(null)
  const [key, setKey] = useState(c.flows[0].key)
  const [tick, setTick] = useState(-1)
  const [run, setRun] = useState(0)
  const flow = FLOWS[key]
  const info = c.flows.find((f) => f.key === key)
  const last = useMemo(() => Math.max(...depths(flow)) + 1.5, [flow])

  // A run walks the graph half a step at a time, then clears.
  useEffect(() => {
    if (!run) return
    if (prefersReducedMotion()) { setTick(last); const id = setTimeout(() => { setTick(-1); setRun(0) }, 2500); return () => clearTimeout(id) }
    let t = 0
    const id = setInterval(() => {
      setTick(t)
      t += 0.5
      if (t > last + 4) { clearInterval(id); setTick(-1); setRun(0) }
    }, 230)
    return () => clearInterval(id)
  }, [run, last])

  useGSAP(() => {
    if (prefersReducedMotion()) return
    gsap.from('.flow-stage', { clipPath: 'inset(0 100% 0 0)', duration: 1.2, ease: 'power4.inOut', scrollTrigger: { trigger: '.flow-stage', start: 'top 78%', once: true, onEnter: () => setTimeout(() => setRun((r) => r || 1), 1400) } })
  }, { scope: root })

  return (
    <section id="automation" data-shape="dust" ref={root} data-tone="ink" className="sec overflow-clip" aria-labelledby="automation-title">
      <div className="wrap grid gap-x-[4vw] gap-y-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)]">
        <Cut id="automation-title" text={c.title} className="t-big max-w-[10em]" />
        <p className="self-end text-soft">{c.text}</p>
      </div>
      <div className="flow-stage mt-12 border-y border-rule bg-[#0b0c11]">
        <div className="wrap flex flex-wrap items-center justify-between gap-x-8 gap-y-4 border-b border-rule py-3">
          <div role="group" aria-label={c.label} className="flex flex-wrap gap-x-7">
            {c.flows.map((f) => <button key={f.key} type="button" aria-pressed={f.key === key} onClick={() => { setKey(f.key); setTick(-1); setRun(0) }} className={`min-h-11 transition-opacity ${f.key === key ? 'underline decoration-1 underline-offset-8' : 'opacity-60 hover:opacity-100'}`}>{f.name}</button>)}
          </div>
          <button type="button" onClick={() => setRun((r) => r + 1)} disabled={run > 0} className="btn">{run > 0 ? c.running : c.run}<Play className="size-4 fill-current rtl:-scale-x-100" aria-hidden="true" /></button>
        </div>
        <div className="overflow-x-auto [scrollbar-width:thin]" dir="ltr"><Canvas key={key} flow={flow} tick={tick} c={{ flowLabel: `${info.name}. ${info.text}` }} /></div>
      </div>
      <div className="wrap mt-7 grid gap-x-[4vw] gap-y-7 lg:grid-cols-[minmax(0,1fr)_auto]">
        <div>
          <p className="t-read max-w-[36em]">{info.text}</p>
          <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2">{Object.entries(c.kinds).map(([k, label]) => <li key={k} className="t-slim flex items-center gap-2 text-soft"><span className="size-3 rounded-[3px] border border-white/25" style={{ background: FILL[k] }} />{label}</li>)}</ul>
        </div>
        <div className="lg:text-end"><a href={N8N_REPO} target="_blank" rel="noreferrer" className="link inline-flex items-center gap-2">{c.repo}<ArrowUpRight className="size-4 rtl:-scale-x-100" aria-hidden="true" /></a><p className="t-slim mt-3 text-soft">{c.total}</p></div>
      </div>
    </section>
  )
}
