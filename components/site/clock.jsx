'use client'

import { useEffect, useState } from 'react'

// A live clock that renders dashes on the server, so the two never disagree.
export function Clock({ timezone, locale, seconds = false }) {
  const [now, setNow] = useState(null)
  useEffect(() => {
    const tick = () => setNow(new Date())
    tick()
    const id = setInterval(tick, seconds ? 1000 : 5000)
    return () => clearInterval(id)
  }, [seconds])
  const text = now ? new Intl.DateTimeFormat(locale === 'ar' ? 'ar-EG' : 'en-GB', { hour: '2-digit', minute: '2-digit', ...(seconds ? { second: '2-digit' } : {}), hourCycle: 'h23', timeZone: timezone }).format(now) : seconds ? '--:--:--' : '--:--'
  return <time className="tabular-nums">{text}</time>
}
