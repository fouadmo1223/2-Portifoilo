'use client'

import { Fragment, useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import { prefersReducedMotion } from '@/components/motion/gsap'
import { Img } from './img'

const wait = (ms) => new Promise((r) => setTimeout(r, ms))

// Runs before the first paint. Links to a section, and going back, land where they should, without a splash.
const EARLY = `try{var n=performance.getEntriesByType('navigation')[0],d=document.documentElement.dataset;if(location.hash||(n&&n.type==='back_forward'))d.splash='off';else if(location.pathname==='/'){d.splash='on';history.scrollRestoration='manual'}}catch(e){}`

// A light comes on behind the figure, then finds the face. Photo and name use the opening shot's own layout,
// so when this lifts, nothing moves: the rest of the page simply joins them.
export function Splash({ name, rtl }) {
  const pathname = usePathname()
  const [on, setOn] = useState(pathname === '/') // the layout outlives navigation, so this plays once per page load
  const root = useRef(null)

  useEffect(() => {
    if (!on) return
    const page = document.documentElement
    const el = root.current
    let over = false
    const end = () => { over = true; page.dataset.splash = 'open'; history.scrollRestoration = 'auto'; setOn(false) }
    if (page.dataset.splash === 'off' || prefersReducedMotion()) { end(); return }

    // After a reload the browser may still put the page back where it was; the splash lifts on the top of it.
    const top = () => scrollTo({ top: 0, behavior: 'instant' })
    top()
    let opening = false
    const open = async () => {
      if (opening || over) return
      opening = true
      top()
      page.dataset.splash = 'open'
      el.dataset.open = ''
      await wait(700)
      if (!over) end()
    }
    const skip = () => {
      if (opening) return
      el.dataset.lit = ''
      el.getAnimations({ subtree: true }).forEach((a) => { if (a.animationName !== 'splash-gone') a.finish() })
      open()
    }
    // The page's own light takes the machine a moment to prepare. That happens in the dark, so nothing stutters after.
    const world = async () => {
      while (!page.dataset.world && !over) await wait(40)
      for (let i = 0; i < 3; i++) await new Promise(requestAnimationFrame)
    }
    const photo = Promise.resolve(el.querySelector('img').decode?.()).catch(() => {})
    Promise.race([Promise.all([photo, world()]), wait(4000)]).then(() => { if (!over) el.dataset.lit = ''; return wait(3300) }).then(open)

    const hold = (e) => { e.preventDefault(); skip() }
    el.addEventListener('wheel', hold, { passive: false })
    el.addEventListener('touchmove', hold, { passive: false })
    el.addEventListener('pointerdown', skip)
    addEventListener('keydown', skip)
    return () => { over = true; removeEventListener('keydown', skip) }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  if (!on) return null
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: EARLY }} />
      <div ref={root} className="splash" aria-hidden="true" data-lenis-prevent="">
        <div className="hero-stage">
          <i className="splash-light" />
          <div className="hero-slot"><Img src="/portrait/cut.webp" alt="" fill unoptimized loading="eager" fetchPriority="high" className="splash-face" /></div>
          <div className="hero-in-wrap">
            <p className="hero-title">{name.split(' ').map((word, w) => <Fragment key={word}>{w > 0 && ' '}<span className="hero-word">{(rtl ? [word] : [...word]).map((ch, i) => <span key={i} className="inline-block">{ch}</span>)}</span></Fragment>)}</p>
          </div>
        </div>
      </div>
    </>
  )
}
