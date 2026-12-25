'use client'

import { createContext, forwardRef, useCallback, useContext, useEffect, useRef } from 'react'
import NextLink from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { gsap, prefersReducedMotion } from '@/components/motion/gsap'
import { useSmoothScroll } from '@/components/motion/smooth-scroll'
import { paintOf } from '@/lib/paint'
import { sizeFor } from '@/lib/title-size'

const TransitionContext = createContext({ navigate: () => {} })

const HOME = { bg: '#2a41c8', fg: '#ffffff' }
const wait = (ms) => new Promise((r) => setTimeout(r, ms))

// Between routes the next page's own colour opens from the point you pressed, with its name set large.
// On a project the name then lands exactly where that page's title sits, so one screen becomes the other.
export function PageTransition({ children, names, paints = {}, sections, home }) {
  const router = useRouter()
  const pathname = usePathname()
  const cover = useRef(null)
  const trip = useRef(null) // the journey under way
  const press = useRef(0.5)
  const first = useRef(true)
  const { lenis, scrollTo } = useSmoothScroll()

  useEffect(() => {
    const on = (e) => { press.current = e.clientY / window.innerHeight }
    window.addEventListener('pointerdown', on, { passive: true, capture: true })
    return () => window.removeEventListener('pointerdown', on, { capture: true })
  }, [])

  const navigate = useCallback((href) => {
    if (trip.current) return
    const [path, hash] = href.split('#')
    if ((path || '/') === pathname) {
      scrollTo(hash ? `#${hash}` : 0)
      return
    }
    if (prefersReducedMotion()) {
      router.push(href)
      return
    }
    const slug = path.startsWith('/work/') ? path.slice(6) : null
    const name = (slug ? names[slug] : sections.find((s) => s.id === hash)?.label) || home
    const paint = slug ? paintOf(slug, paints[slug]) : HOME
    const el = cover.current
    const line = el.querySelector('.pass-name')
    line.replaceChildren(...name.split(' ').flatMap((w) => {
      const mask = document.createElement('span')
      mask.className = 'cut'
      mask.append(Object.assign(document.createElement('span'), { textContent: w }))
      return [mask, ' ']
    }))
    line.style.fontSize = sizeFor(name)
    gsap.set(line, { y: 0 })
    el.style.setProperty('--bg', paint.bg)
    el.style.setProperty('--fg', paint.fg)
    el.style.display = 'grid'
    if (slug) document.documentElement.dataset.landing = ''
    const y = press.current * 100
    const tl = gsap.timeline()
      .fromTo(el, { opacity: 1, clipPath: `inset(${y}% 0% ${100 - y}% 0%)` }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.75, ease: 'expo.inOut' })
      .fromTo(line.querySelectorAll('.cut > span'), { yPercent: 118 }, { yPercent: 0, duration: 0.8, ease: 'expo.out', stagger: 0.05 }, 0.3)
      .fromTo('.pass-line', { scaleX: 0 }, { scaleX: 0.9, duration: 6, ease: 'expo.out' }, 0.7)
    const covered = new Promise((done) => { tl.call(done, null, 0.76) })
    // If the next page cannot be reached this way, let the browser load it.
    const late = setTimeout(() => { window.location.href = href }, 15000)
    trip.current = { slug, hash, tl, late, named: wait(1050) }
    covered.then(() => router.push(href))
  }, [pathname, router, names, paints, sections, home]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    lenis?.scrollTo(0, { immediate: true })
    const t = trip.current
    if (!t) return
    clearTimeout(t.late)
    const el = cover.current
    const line = el.querySelector('.pass-name')
    const finish = () => {
      el.style.display = 'none'
      delete document.documentElement.dataset.landing
      trip.current = null
    }
    const land = async () => {
      await t.named
      const title = t.slug && document.querySelector('.roll .roll-title')
      if (title) {
        const move = title.getBoundingClientRect().top - line.getBoundingClientRect().top
        gsap.timeline({ onComplete: finish })
          .to('.pass-line', { scaleX: 1, duration: 0.3, ease: 'power2.out' })
          .to(line, { y: move, duration: 0.95, ease: 'expo.inOut' }, 0)
          .to(el, { opacity: 0, duration: 0.3, ease: 'none' }, 0.85)
        return
      }
      if (t.hash) {
        await wait(260)
        const target = document.getElementById(t.hash)
        if (target) lenis ? lenis.scrollTo(target, { immediate: true, force: true }) : target.scrollIntoView()
        await wait(120)
      }
      gsap.timeline({ onComplete: finish })
        .to(line.querySelectorAll('.cut > span'), { yPercent: -118, duration: 0.6, ease: 'expo.in', stagger: 0.03 })
        .to(el, { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.8, ease: 'expo.inOut' }, 0.3)
    }
    land()
  }, [pathname]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <TransitionContext.Provider value={{ navigate }}>
      {children}
      <div ref={cover} aria-hidden="true" className="pass"><p className="pass-name roll-title" /><i className="pass-line" /></div>
    </TransitionContext.Provider>
  )
}

export const usePageTransition = () => useContext(TransitionContext)

// Drop-in for next/link that plays the transition for internal routes.
// Loads the next page ahead of time only once someone points at a link. Next's own default preloads
// every link on screen, which on this page means all 57 projects for every visitor.
export const TransitionLink = forwardRef(function TransitionLink({ href, onClick, onPointerEnter, onFocus, children, ...props }, ref) {
  const { navigate } = usePageTransition()
  const router = useRouter()
  const warm = () => { if (typeof href === 'string' && !href.includes('#')) router.prefetch(href) }
  return (
    <NextLink
      ref={ref}
      href={href}
      prefetch={false}
      onPointerEnter={(e) => { onPointerEnter?.(e); warm() }}
      onFocus={(e) => { onFocus?.(e); warm() }}
      onClick={(e) => {
        onClick?.(e)
        if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return
        if (props.target === '_blank') return
        e.preventDefault()
        navigate(href)
      }}
      {...props}
    >
      {children}
    </NextLink>
  )
})
