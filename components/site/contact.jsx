'use client'

import { useRef, useState } from 'react'
import { ArrowDownToLine } from 'lucide-react'
import { gsap, prefersReducedMotion } from '@/components/motion/gsap'
import { Cut } from '@/components/motion/cut'
import { CV_FILES } from '@/content/sections'
import { useLocale } from './locale-provider'
import { Clock } from './clock'

const EMPTY = { name: '', subject: '', email: '', message: '', company: '' }

function Line({ label, name, error, ...props }) {
  return (
    <label className="talk-line" data-bad={Boolean(error) || undefined}>
      <span>{label}</span>
      <input name={name} required aria-invalid={Boolean(error)} aria-describedby={error ? `err-${name}` : undefined} {...props} />
      {error && <em id={`err-${name}`} role="alert">{error}</em>}
    </label>
  )
}

// The light comes back together as me, beside the form. Sending turns it into a paper plane.
export function Contact({ c, profile, open }) {
  const { t, locale } = useLocale()
  const l = t.contact.letter
  const paper = useRef(null)
  const [form, setForm] = useState(EMPTY)
  const [status, setStatus] = useState('idle') // idle | sending | sent | error
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const put = (key, value) => {
    setForm((f) => ({ ...f, [key]: value }))
    setErrors((x) => (x[key] ? { ...x, [key]: undefined } : x))
  }
  const set = (key) => (e) => put(key, e.target.value)

  const submit = async (e) => {
    e.preventDefault()
    if (status === 'sending') return
    setStatus('sending')
    setServerError('')
    try {
      const res = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setErrors(data.fields ?? {})
        setServerError(data.fields ? '' : data.error || t.contact.failed)
        setStatus('error')
        if (!prefersReducedMotion()) gsap.fromTo(paper.current, { x: 0 }, { x: 10, duration: 0.07, repeat: 5, yoyo: true, ease: 'none', clearProps: 'x' })
        return
      }
      setStatus('sent')
      setForm(EMPTY)
    } catch {
      setServerError(t.contact.failed)
      setStatus('error')
    }
  }

  return (
    <section id="contact" className="talk" aria-labelledby="contact-title">
      <div className="wrap talk-grid">
        <div className="talk-me" data-still="" data-shape={status === 'sent' ? 'plane' : 'portrait'} role="img" aria-label={open.me} />
        <div ref={paper} className="talk-side">
          <Cut id="contact-title" text={c.title} className="t-huge" />
          <p className="talk-now"><span className="flex items-center gap-2.5"><span aria-hidden="true" className={`size-2 rounded-full ${profile.available ? 'animate-pulse-dot bg-skin' : 'bg-soft'}`} />{profile.available ? open.open : open.closed}</span><span className="text-soft">{open.roles[0].text} <Clock timezone={profile.timezone} locale={locale} /></span></p>
          {status === 'sent' ? (
            <div role="status" className="talk-done">
              <p className="t-mid">{l.sent}</p>
              <button type="button" onClick={() => setStatus('idle')} className="btn">{l.another}</button>
            </div>
          ) : (
            <form onSubmit={submit} noValidate>
              <div className="talk-chips" role="group" aria-label={l.about}>{c.topics.map((x) => <button key={x} type="button" aria-pressed={form.subject === x} onClick={() => put('subject', x)}>{x}</button>)}</div>
              <div className="talk-two">
                <Line label={c.fields.name} name="name" value={form.name} onChange={set('name')} error={errors.name} autoComplete="name" />
                <Line label={c.fields.email} name="email" type="email" value={form.email} onChange={set('email')} error={errors.email} autoComplete="email" dir="ltr" />
              </div>
              <Line label={c.fields.subject} name="subject" value={form.subject} onChange={set('subject')} error={errors.subject} />
              <label className="talk-line" data-bad={Boolean(errors.message) || undefined}>
                <span>{c.fields.message}</span>
                <textarea name="message" value={form.message} onChange={set('message')} rows={3} required placeholder={l.detailsPh} aria-invalid={Boolean(errors.message)} aria-describedby={errors.message ? 'err-message' : undefined} />
                {errors.message && <em id="err-message" role="alert">{errors.message}</em>}
              </label>
              {/* Honeypot: hidden from people, tempting to bots */}
              <input type="text" name="company" value={form.company} onChange={set('company')} tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 opacity-0" />
              {serverError && <p role="alert" className="mb-4 text-danger">{serverError}</p>}
              <div className="talk-end">
                <button type="submit" disabled={status === 'sending'} className="btn">{status === 'sending' ? l.sending : l.send}</button>
                <a href={CV_FILES.fullstack} target="_blank" rel="noreferrer" className="link-quiet inline-flex items-center gap-2">{open.cvFull}<ArrowDownToLine className="size-4" aria-hidden="true" /></a>
                <a href={CV_FILES.frontend} target="_blank" rel="noreferrer" className="link-quiet inline-flex items-center gap-2">{open.cvFront}<ArrowDownToLine className="size-4" aria-hidden="true" /></a>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  )
}
