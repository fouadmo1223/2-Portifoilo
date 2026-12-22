'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { gsap, useGSAP, prefersReducedMotion } from '@/components/motion/gsap'
import { Cut } from '@/components/motion/cut'
import { useLocale } from './locale-provider'

const EMPTY = { name: '', subject: '', email: '', message: '', company: '' }

function Line({ label, name, error, ...props }) {
  return (
    <label className="mail-line" data-bad={Boolean(error) || undefined}>
      <span>{label}</span>
      <input name={name} required aria-invalid={Boolean(error)} aria-describedby={error ? `err-${name}` : undefined} {...props} />
      {error && <em id={`err-${name}`} role="alert">{error}</em>}
    </label>
  )
}

// A letter and its envelope. What you write is addressed as you type; sending folds it, posts it and stamps it.
export function Contact({ c, place }) {
  const { t, locale } = useLocale()
  const l = t.contact.letter
  const root = useRef(null)
  const paper = useRef(null)
  const cover = useRef(null)
  const [form, setForm] = useState(EMPTY)
  const [status, setStatus] = useState('idle') // idle | sending | posting | sent | error
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [from, setFrom] = useState(null) // who the posted letter was from, kept after the form empties
  const put = (key, value) => {
    setForm((f) => ({ ...f, [key]: value }))
    setErrors((x) => (x[key] ? { ...x, [key]: undefined } : x))
  }
  const set = (key) => (e) => put(key, e.target.value)

  // "Ask for this time" in the section above writes the first line of the letter.
  useEffect(() => {
    const on = (e) => {
      setStatus((s) => (s === 'sent' ? 'idle' : s))
      setForm((f) => ({ ...f, subject: e.detail }))
    }
    window.addEventListener('ask', on)
    return () => window.removeEventListener('ask', on)
  }, [])

  useGSAP(() => {
    if (prefersReducedMotion()) return
    const st = { trigger: root.current, start: 'top 62%', once: true }
    gsap.from(paper.current, { yPercent: 28, rotation: 7, opacity: 0, duration: 1.5, scrollTrigger: st })
    gsap.from(cover.current, { yPercent: 60, rotation: -16, opacity: 0, duration: 1.6, delay: 0.12, scrollTrigger: st })
  }, { scope: root })

  const post = () => {
    setFrom({ name: form.name, email: form.email })
    if (prefersReducedMotion()) { setStatus('sent'); setForm(EMPTY); return }
    setStatus('posting')
    const a = paper.current.getBoundingClientRect()
    const b = cover.current.getBoundingClientRect()
    const stamp = cover.current.querySelector('.mail-mark')
    gsap.timeline({ defaults: { ease: 'power3.inOut' }, onComplete: () => { gsap.set(paper.current, { clearProps: 'all' }); setForm(EMPTY); setStatus('sent') } })
      .to(paper.current.querySelector('form'), { opacity: 0, duration: 0.3 })
      .to(paper.current, { scaleY: 0.34, duration: 0.55 }, 0.15)
      .to(paper.current, { x: b.left + b.width / 2 - a.left - a.width / 2, y: b.top + b.height / 2 - a.top - a.height / 2, scaleX: (b.width / a.width) * 0.9, scaleY: (b.height / a.height) * 0.8, rotation: -5, duration: 0.8 }, 0.6)
      .to(cover.current, { scale: 1.06, duration: 0.4 }, 0.9)
      .fromTo(stamp, { scale: 2.6, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.24, ease: 'power4.in' }, 1.5)
      .to(cover.current, { scale: 1, rotation: '-=2.5', duration: 0.5, ease: 'elastic.out(1.1, 0.4)' }, 1.74)
  }

  const submit = async (e) => {
    e.preventDefault()
    if (status === 'sending' || status === 'posting') return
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
      post()
    } catch {
      setServerError(t.contact.failed)
      setStatus('error')
    }
  }

  const who = status === 'sent' || status === 'posting' ? from : form
  const day = new Intl.DateTimeFormat(locale === 'ar' ? 'ar-EG' : 'en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
  return (
    <section id="contact" ref={root} data-tone="code" className="mail" aria-labelledby="contact-title">
      <div className="wrap mail-grid">
        <Cut id="contact-title" text={c.title} className="t-huge mail-title" />

        <div ref={cover} className="mail-cover" data-sent={status === 'sent' || undefined} aria-hidden="true">
          <p className="mail-from"><small>{c.from}</small>{who?.name || c.you}<br /><span dir="ltr">{who?.email || '…'}</span></p>
          <p className="mail-to"><small>{c.to}</small>{c.me}<br />{place}</p>
          <span className="mail-stamp"><span><Image src="/portrait/fouad-cut.webp" alt="" width={220} height={220} sizes="200px" /></span></span>
          <span className="mail-mark" suppressHydrationWarning><svg viewBox="0 0 200 84"><circle cx="42" cy="42" r="38" /><circle cx="42" cy="42" r="27" /><path d="M84 16c14-9 22 9 36 0s22 9 36 0 22 9 36 0M84 33c14-9 22 9 36 0s22 9 36 0 22 9 36 0M84 50c14-9 22 9 36 0s22 9 36 0 22 9 36 0M84 67c14-9 22 9 36 0s22 9 36 0 22 9 36 0" /></svg><b suppressHydrationWarning>{day.format(new Date())}</b></span>
        </div>

        <div ref={paper} className="mail-paper" data-tone="ice">
          {status === 'sent' ? (
            <div role="status" className="mail-done">
              <p className="t-big">{l.sent}</p>
              <button type="button" onClick={() => setStatus('idle')} className="btn">{l.another}</button>
            </div>
          ) : (
            <form onSubmit={submit} noValidate>
              <p className="mail-dear">{l.dear}</p>
              <Line label={l.name} name="name" value={form.name} onChange={set('name')} placeholder={l.namePh} error={errors.name} autoComplete="name" />
              <Line label={l.about} name="subject" value={form.subject} onChange={set('subject')} placeholder={l.aboutPh} error={errors.subject} />
              <div className="mail-chips">{c.topics.map((x) => <button key={x} type="button" aria-pressed={form.subject === x} onClick={() => put('subject', x)}>{x}</button>)}</div>
              <Line label={l.reach} name="email" type="email" value={form.email} onChange={set('email')} placeholder={l.emailPh} error={errors.email} autoComplete="email" />
              <label className="mail-body" data-bad={Boolean(errors.message) || undefined}>
                <span className="sr-only">{l.detailsPh}</span>
                <textarea name="message" value={form.message} onChange={set('message')} rows={4} required placeholder={l.detailsPh} aria-invalid={Boolean(errors.message)} aria-describedby={errors.message ? 'err-message' : undefined} />
                {errors.message && <em id="err-message" role="alert">{errors.message}</em>}
              </label>
              {/* Honeypot: hidden from people, tempting to bots */}
              <input type="text" name="company" value={form.company} onChange={set('company')} tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 opacity-0" />
              <div className="mail-end">
                <p><b>{form.name}</b></p>
                <button type="submit" disabled={status === 'sending' || status === 'posting'} className="btn">{status === 'sending' ? l.sending : l.send}</button>
              </div>
              {serverError && <p role="alert" className="mt-4 text-danger">{serverError}</p>}
            </form>
          )}
        </div>
      </div>
    </section>
  )
}
