'use client'

import { useState } from 'react'
import { Check, Copy } from 'lucide-react'

// Development stores ask for a password at the door, so visitors get it next to the link.
export function StorePassword({ value, t }) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try { await navigator.clipboard.writeText(value) } catch { return }
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }
  return (
    <span className="mt-1 block">
      <span className="block text-soft">{t.password}</span>
      <button type="button" onClick={copy} className="mt-1 inline-flex min-h-11 items-center gap-3 border border-rule px-3 font-mono text-[1.05rem] transition-colors hover:border-fg">
        <bdi dir="ltr" className="select-all">{value}</bdi>
        {copied ? <Check className="size-4 text-pop" aria-hidden="true" /> : <Copy className="size-4 opacity-60" aria-hidden="true" />}
        <span className="sr-only" aria-live="polite">{copied ? t.copied : t.copy}</span>
      </button>
    </span>
  )
}
