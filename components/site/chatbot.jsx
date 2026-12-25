'use client'

import { Fragment, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowUp, GripVertical, X } from 'lucide-react'
import { prefersReducedMotion } from '@/components/motion/gsap'
import { isSafeUrl } from '@/lib/url'
import { useLocale } from './locale-provider'

// Minimal, safe Markdown: **bold**, [links](url) and "- " lists. No HTML injection.
function renderInline(text, keyBase) {
  const parts = []
  const re = /\*\*(.+?)\*\*|\[([^\]]+)\]\(([^)\s]+)\)/g
  let last = 0
  let m
  while ((m = re.exec(text))) {
    if (m.index > last) parts.push(text.slice(last, m.index))
    if (m[1]) parts.push(<strong key={`${keyBase}-${m.index}`} className="font-semibold text-bone">{m[1]}</strong>)
    else if (isSafeUrl(m[3])) parts.push(<a key={`${keyBase}-${m.index}`} href={m[3]} target={m[3].startsWith('/') ? undefined : '_blank'} rel="noreferrer" className="text-accent underline underline-offset-2">{m[2]}</a>)
    else parts.push(m[2])
    last = re.lastIndex
  }
  if (last < text.length) parts.push(text.slice(last))
  return parts
}

function Markdown({ text }) {
  const blocks = text.split(/\n{2,}/)
  return blocks.map((block, bi) => {
    const lines = block.split('\n')
    if (lines.every((l) => /^\s*[-*]\s+/.test(l))) {
      return <ul key={bi} className="my-2 space-y-1">{lines.map((l, li) => <li key={li} className="flex gap-2"><span className="text-accent">—</span><span>{renderInline(l.replace(/^\s*[-*]\s+/, ''), `${bi}-${li}`)}</span></li>)}</ul>
    }
    return <p key={bi} className="my-2 first:mt-0 last:mb-0">{lines.map((l, li) => <Fragment key={li}>{li > 0 && <br />}{renderInline(l, `${bi}-${li}`)}</Fragment>)}</p>
  })
}

// Half-written Markdown would flash its raw symbols, so unfinished marks are closed or hidden.
function whole(text) {
  let out = text.replace(/\[([^\]]*)(\]\([^)]*|\])?$/, '$1').replace(/(^|[^*])\*$/, '$1')
  if ((out.match(/\*\*/g) || []).length % 2) out = out.endsWith('**') ? out.slice(0, -2) : `${out}**`
  return out
}

// Writes an answer out as if it were being typed. Pressing it finishes the sentence at once.
function Writer({ id, text, written, onGrow }) {
  const [count, setCount] = useState(() => (written.has(id) || prefersReducedMotion() ? text.length : 0))
  const done = count >= text.length
  const grow = useRef(onGrow)
  useEffect(() => { grow.current = onGrow })
  useEffect(() => {
    if (done) { written.add(id); return }
    const speed = Math.max(70, text.length / 5) // characters a second, never longer than five seconds
    const from = performance.now()
    let frame = requestAnimationFrame(function tick(now) {
      setCount(Math.min(text.length, Math.round(((now - from) / 1000) * speed)))
      grow.current?.()
      frame = requestAnimationFrame(tick)
    })
    return () => cancelAnimationFrame(frame)
  }, [done, id, text, written])
  return <div className={done ? undefined : 'writing'} onClick={done ? undefined : () => setCount(text.length)}><Markdown text={done ? text : whole(text.slice(0, count)) || '\u200b'} /></div>
}

// The empty field suggests questions by typing and erasing them.
function Hint({ lines }) {
  const [shown, setShown] = useState(lines[0])
  useEffect(() => {
    if (prefersReducedMotion()) return
    let line = 0
    let at = lines[0].length
    let step = -1
    let timer
    const tick = () => {
      at += step
      setShown(lines[line].slice(0, at))
      let pause = step > 0 ? 45 : 18
      if (at <= 0) { line = (line + 1) % lines.length; step = 1; pause = 260 } else if (step > 0 && at >= lines[line].length) { step = -1; pause = 2200 }
      timer = setTimeout(tick, pause)
    }
    timer = setTimeout(tick, 2600)
    return () => clearTimeout(timer)
  }, [lines])
  return <span aria-hidden="true" className="chat-hint">{shown}</span>
}

const STORE = 'p3d_chat_spot' // a new name, so spots saved over the captions are forgotten
const MARGIN = 12

// Lets the launcher be dragged anywhere on screen. The position is an offset from its
// home corner, kept inside the viewport and remembered between visits. A press that
// barely moves still counts as a click.
function useDraggable(box, ready, open) {
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const [corner, setCorner] = useState({ up: true, shift: 0, width: 380, room: 560 }) // where the panel has room to open, and how big it may be
  const drag = useRef(null)
  const moved = useRef(false)

  const settle = (next) => {
    const el = box.current
    if (!el) return next
    // Measure where the launcher would land, then pull it back inside the viewport.
    const r = el.getBoundingClientRect()
    const dx = next.x - offsetRef.current.x
    const dy = next.y - offsetRef.current.y
    const left = r.left + dx
    const top = r.top + dy
    const cx = Math.min(Math.max(left, MARGIN), window.innerWidth - r.width - MARGIN)
    const cy = Math.min(Math.max(top, MARGIN), window.innerHeight - r.height - MARGIN)
    const up = cy + r.height / 2 > window.innerHeight / 2
    // Line the panel up with the button's nearer edge, then pull it fully inside the window.
    const width = Math.min(380, window.innerWidth - MARGIN * 2)
    const wanted = cx + r.width / 2 > window.innerWidth / 2 ? cx + r.width - width : cx
    setCorner({
      up,
      width,
      shift: Math.min(Math.max(wanted, MARGIN), window.innerWidth - width - MARGIN) - cx,
      room: Math.max(220, (up ? cy : window.innerHeight - cy - r.height) - 28),
    })
    return { x: next.x + (cx - left), y: next.y + (cy - top) }
  }
  const offsetRef = useRef(offset)
  const apply = (next) => { offsetRef.current = next; setOffset(next) }

  // The button only exists once the assistant is known to be configured, so wait for it.
  useEffect(() => {
    if (!ready) return
    try {
      const saved = JSON.parse(localStorage.getItem(STORE) || 'null')
      if (saved && Number.isFinite(saved.x) && Number.isFinite(saved.y)) requestAnimationFrame(() => apply(settle(saved)))
    } catch {}
    const onResize = () => apply(settle(offsetRef.current))
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready])

  // Opening changes the button's label and width, so measure again.
  useLayoutEffect(() => {
    if (ready && open) apply(settle(offsetRef.current))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, open])

  const handlers = {
    onPointerDown: (e) => {
      if (e.button !== 0) return
      drag.current = { x: e.clientX, y: e.clientY, from: offsetRef.current }
      moved.current = false
      // Capture straight away so a fast drag that outruns the button still tracks.
      e.currentTarget.setPointerCapture(e.pointerId)
    },
    onPointerMove: (e) => {
      const d = drag.current
      if (!d) return
      const dx = e.clientX - d.x
      const dy = e.clientY - d.y
      if (!moved.current && Math.hypot(dx, dy) < 6) return
      moved.current = true
      apply(settle({ x: d.from.x + dx, y: d.from.y + dy }))
    },
    onPointerUp: () => {
      if (drag.current && moved.current) {
        try { localStorage.setItem(STORE, JSON.stringify(offsetRef.current)) } catch {}
      }
      drag.current = null
    },
    onPointerCancel: () => { drag.current = null },
    // Arrow keys move it too, for keyboard users.
    onKeyDown: (e) => {
      const step = { ArrowLeft: [-24, 0], ArrowRight: [24, 0], ArrowUp: [0, -24], ArrowDown: [0, 24] }[e.key]
      if (!step || !e.shiftKey) return
      e.preventDefault()
      const next = settle({ x: offsetRef.current.x + step[0], y: offsetRef.current.y + step[1] })
      apply(next)
      try { localStorage.setItem(STORE, JSON.stringify(next)) } catch {}
    },
  }
  // Swallow the click that ends a drag so it does not toggle the panel.
  const wasDragged = () => { const m = moved.current; moved.current = false; return m }
  return { offset, corner, handlers, wasDragged }
}

export function Chatbot() {
  const { t } = useLocale()
  const [configured, setConfigured] = useState(false)
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const list = useRef(null)
  const field = useRef(null)
  const launcher = useRef(null)
  const [written] = useState(() => new Set())
  const [hints] = useState(() => [t.chat.placeholder, ...t.chat.suggestions])
  const { offset, corner, handlers, wasDragged } = useDraggable(launcher, configured, open)

  useEffect(() => {
    fetch('/api/chat/status').then((r) => r.json()).then((d) => setConfigured(Boolean(d.configured))).catch(() => {})
  }, [])

  useEffect(() => {
    list.current?.scrollTo({ top: list.current.scrollHeight, behavior: 'smooth' })
  }, [messages, busy])
  // Follow the answer while it is written, unless the reader has scrolled up.
  const follow = () => {
    const el = list.current
    if (el && el.scrollHeight - el.scrollTop - el.clientHeight < 90) el.scrollTop = el.scrollHeight
  }

  useEffect(() => {
    if (!open) return
    field.current?.focus()
    const esc = (e) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [open])

  const send = async (text) => {
    const content = text.trim()
    if (!content || busy) return
    const history = messages.filter((m) => !m.error).slice(-10).map(({ role, content }) => ({ role, content }))
    setMessages((m) => [...m, { role: 'user', content }])
    setInput('')
    setBusy(true)
    try {
      const res = await fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ chatInput: content, history }) })
      const data = await res.json().catch(() => ({}))
      if (!res.ok || !data.output) throw new Error()
      setMessages((m) => [...m, { role: 'assistant', content: data.output }])
    } catch {
      setMessages((m) => [...m, { role: 'assistant', content: t.chat.error, error: true }])
    } finally {
      setBusy(false)
    }
  }

  if (!configured) return null
  const calm = prefersReducedMotion()

  return (
    <div className="chat-spot fixed bottom-5 end-5 z-[65] text-bone" style={{ translate: `${offset.x}px ${offset.y}px` }}>
      <p className="sr-only" aria-live="polite">{messages.at(-1)?.role === 'assistant' ? messages.at(-1).content : ''}</p>
      <AnimatePresence>
        {open && (
          <motion.div
            key="panel" role="dialog" aria-label={t.chat.title}
            initial={calm ? false : { opacity: 0, scale: 0.72, y: corner.up ? 28 : -28 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={calm ? { opacity: 0 } : { opacity: 0, scale: 0.86, y: corner.up ? 18 : -18, transition: { duration: 0.2, ease: [0.4, 0, 1, 1] } }}
            transition={{ type: 'spring', stiffness: 330, damping: 27, mass: 0.8, opacity: { duration: 0.16 } }}
            className={`absolute ${corner.up ? 'bottom-full mb-3' : 'top-full mt-3'} flex h-[min(560px,72svh)] flex-col overflow-hidden border border-line-strong bg-coal shadow-2xl shadow-black/60`}
            style={{ maxHeight: corner.room, left: corner.shift, width: corner.width, transformOrigin: `${40 - corner.shift}px ${corner.up ? '100%' : '0%'}` }}
          >
            <div className="chat-head relative flex items-center justify-between px-4 py-3">
              <p className="overflow-hidden font-[540]"><span className="chat-rise inline-block" style={{ '--d': '120ms' }}>{t.chat.title}</span></p>
              <button type="button" onClick={() => setOpen(false)} aria-label={t.a11y.close} className="group -m-2 p-2 text-mute hover:text-bone"><X className="size-4 transition-transform duration-500 ease-glide group-hover:rotate-90" /></button>
            </div>
            <div ref={list} className="flex-1 space-y-4 overflow-y-auto overflow-x-hidden px-4 py-4 text-sm leading-relaxed" data-lenis-prevent>
              <div className="min-h-[3.2em] text-mute"><Writer id="intro" text={t.chat.intro} written={written} /></div>
              {messages.length === 0 && (
                <div className="flex flex-col items-start gap-2">
                  {t.chat.suggestions.map((s, i) => <button key={s} type="button" onClick={() => send(s)} className="chat-ask" style={{ '--d': `${420 + i * 110}ms` }}><span>{s}</span></button>)}
                </div>
              )}
              {messages.map((m, i) => (m.role === 'user' ? (
                <motion.div key={i} initial={calm || written.has(i) ? false : { opacity: 0, y: 70, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} onAnimationComplete={() => written.add(i)} transition={{ type: 'spring', stiffness: 320, damping: 28 }} dir="auto" className="ms-8 w-fit max-w-full bg-ash px-3 py-2 text-bone [margin-inline-start:auto] [overflow-wrap:anywhere]">{m.content}</motion.div>
              ) : (
                <div key={i} className={`me-4 [overflow-wrap:anywhere] ${m.error ? 'text-danger' : 'text-bone/85'}`}><Writer id={i} text={m.content} written={written} onGrow={follow} /></div>
              )))}
              {busy && <p role="status" className="chat-wait"><span className="sr-only">…</span><i /><i /><i /></p>}
            </div>
            <form onSubmit={(e) => { e.preventDefault(); send(input) }} className="chat-form relative flex border-t border-line" style={{ '--fill': Math.min(1, input.length / 60) }}>
              <div className="relative min-w-0 flex-1">
                {!input && <Hint lines={hints} />}
                <input
                  ref={field}
                  value={input}
                  onChange={(e) => setInput(e.target.value.slice(0, 1000))}
                  aria-label={t.chat.placeholder}
                  className="w-full bg-transparent px-4 py-3 text-sm caret-[var(--accent)] focus:outline-none"
                />
              </div>
              <button type="submit" disabled={busy || !input.trim()} aria-label={t.chat.send} className="chat-send"><ArrowUp key={messages.length} className={`size-4 ${messages.length ? 'chat-fly' : ''}`} /></button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
      <button
        ref={launcher}
        type="button"
        onClick={() => { if (!wasDragged()) setOpen((v) => !v) }}
        {...handlers}
        aria-expanded={open}
        title={t.chat.drag}
        className="chat-launch flex h-12 touch-none select-none items-center gap-1.5 bg-bone pe-5 ps-2.5 text-[0.95rem] font-[540] text-ink shadow-[0_0_0_1px_rgb(8_9_12/0.35)] transition-colors hover:bg-white active:cursor-grabbing"
      >
        <GripVertical aria-hidden="true" className="size-4 opacity-45" />
        <span key={open} className="overflow-hidden"><span className="chat-rise inline-block">{open ? t.a11y.close : t.chat.open}</span></span>
      </button>
    </div>
  )
}
