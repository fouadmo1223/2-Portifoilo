# 150 premium scroll animations

A library of 150 different scroll-driven scenes for GSAP ScrollTrigger. Each one has its own idea, a short description and complete code to copy. Every scene was run in Chrome at computer and phone size and with reduced motion on.

This is a **library**, separate from the site. Nothing here is used by the site today. The animations that *are* on the site are described in [ANIMATIONS.md](ANIMATIONS.md).

## How to use this file

1. Add the [setup](#setup) once: two small files, `kit.js` and `kit.css`.
2. Pick a scene from the [index](#index).
3. Copy its blocks into one object: `html`, `css`, and the `js` block as the body of `run`. That is the whole scene.
4. Change the words, pictures and colours. Keep the numbers first; they were tuned by eye.

**If you are a coding agent:** copy the code as written, do not rebuild it from the description. Use the helpers, do not write new ones. Build one scene, scroll through it slowly in both directions, then build the next.

**Choosing well:** use three to six scenes on a page, not twenty. Put a quiet, normal section between two big ones. Never use two WebGL scenes in a row. Use one scene for one message.

## Rules

- **One ScrollTrigger per scene.** It belongs to the timeline (`scene` and `follow` create it). Never put a ScrollTrigger on a tween inside a timeline.
- **The section is tall, the stage inside is sticky.** There is no pinning, so nothing jumps and no spacer is added. No parent may have `overflow: hidden` or `auto`, because that stops `position: sticky`. Use `overflow: clip`.
- **Scrubbed timelines use `ease: 'none'` as the default.** Put the ease on the single moves.
- **Values that depend on the screen are functions** (`x: () => innerWidth * 0.5`), so they are measured again after a resize.
- **Everything works backwards.** A scene is only a function of progress from 0 to 1.
- **Give words time.** Text must be still and readable for at least a third of the scene.
- **Move only `transform`, `opacity`, `clip-path` and `filter` where you can.** Canvas and WebGL draw only while they are on screen, and only when something changed.
- **Arabic:** letters join, so split into words, not letters: `split('h2', 'words')`. Set `letter-spacing: 0`, and mirror sideways moves.
- **Reduced motion:** the helpers show each scene as one still screen in its finished state. Do not remove this.
- **Accessibility:** pictures made by `pic()` are decorative. If a picture carries meaning, write its `alt`. Canvas text needs a real, visually hidden heading beside it.

## Setup

You need GSAP 3.13 or newer. ScrollTrigger, SplitText, DrawSVG, MorphSVG and MotionPath are all free and inside the `gsap` package.

```bash
npm i gsap
```

The type scenes need a variable font with weight and width axes. They are made for **Archivo** (`wdth` 62–125, `wght` 100–900).

**kit.css**

```css
.fx { position: relative; background: #0e0d0b; color: #efe8da; font-family: Archivo, "Arial Black", system-ui, sans-serif; --hot: #ff5a1f; --bone: #efe8da; --ink: #0e0d0b; }
.fx .stage { position: sticky; top: 0; height: 100svh; overflow: clip; display: grid; place-items: center; perspective: 1200px; }
.fx .stage * { box-sizing: border-box; }
.fx canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
.fx img { display: block; width: 100%; height: 100%; object-fit: cover; }
.fx .fill { position: absolute; inset: 0; }
.fx .over { grid-area: 1 / 1; }
.fx .d3 { transform-style: preserve-3d; }
.fx h2 { margin: 0; font-weight: 850; font-size: clamp(2.6rem, 11vw, 11rem); line-height: .92; letter-spacing: -.04em; text-align: center; white-space: nowrap; }
.fx p { margin: 0; font-size: clamp(1rem, 1.5vw, 1.4rem); line-height: 1.5; }
.fx svg { overflow: visible; }
```

**kit.js**

```js
export function createKit({ gsap, ScrollTrigger, SplitText, images }) {
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
  const lerp = (a, b, t) => a + (b - a) * t
  const part = (p, a, b) => clamp((p - a) / (b - a)) // 0 to 1 inside one slice of the progress
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
  const out = (t) => 1 - Math.pow(1 - t, 4)
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
  const ink = '#0e0d0b', bone = '#efe8da', hot = '#ff5a1f'

  return function mount(host, { id, html = '', css = '', run }) {
    const root = document.createElement('section')
    root.className = `fx fx-${id}`
    root.innerHTML = `<style>.fx-${id}{${css}}</style><div class="stage">${html}</div>`
    host.append(root)
    const stage = root.lastElementChild
    const bin = []
    let alive = true, seed = id * 7919
    const rand = (a = 0, b = 1) => { seed = (seed * 16807) % 2147483647; return a + (seed / 2147483647) * (b - a) }
    const q = (s) => root.querySelector(s)
    const qa = (s) => [...root.querySelectorAll(s)]
    const pic = (i) => `<img src="${images[i % images.length]}" alt="" decoding="async">`
    const load = (i) => new Promise((ok) => { const m = new Image(); m.onload = () => alive && ok(m); m.src = images[i % images.length] })
    const split = (el, type = 'chars') => new SplitText(typeof el === 'string' ? q(el) : el, { type })[type.split(',')[0]]

    // n elements with class `cls` and a --i variable; html can be a function of i
    const make = (n, html = '', cls = 'i', parent = stage) => Array.from({ length: n }, (_, i) => {
      const e = document.createElement('div')
      e.className = cls
      e.style.setProperty('--i', i)
      e.innerHTML = typeof html === 'function' ? html(i) : html
      parent.append(e)
      return e
    })

    // the one ScrollTrigger of a scene: `len` screens tall, the stage sticks, the timeline is scrubbed
    const scene = (len = 3, rest = 1) => {
      if (calm) {
        const still = gsap.timeline({ paused: true, defaults: { ease: 'none' } })
        gsap.delayedCall(0, () => still.progress(rest))
        return still
      }
      root.style.height = `${len * 100}svh`
      return gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: { trigger: root, start: 'top top', end: 'bottom bottom', scrub: true, invalidateOnRefresh: true },
      })
    }

    // fn(progress) on every scroll step
    const follow = (len, fn, rest = 1) => {
      const o = { p: 0 }
      const tl = scene(len, rest).to(o, { p: 1, duration: 1, onUpdate: () => fn(o.p) })
      fn(calm ? rest : 0)
      return tl
    }

    const live = (fn) => { // runs every frame, only while the scene is on screen
      let on = false
      const tick = (t) => on && fn(t)
      const io = new IntersectionObserver(([e]) => { on = e.isIntersecting })
      io.observe(stage)
      gsap.ticker.add(tick)
      bin.push(() => { io.disconnect(); gsap.ticker.remove(tick) })
    }

    // smoothed scroll speed, -1 to 1
    const velocity = (fn) => {
      let y = scrollY, v = 0
      live(() => {
        const d = clamp((scrollY - y) / (innerHeight * 0.06), -1, 1)
        y = scrollY
        v += (d - v) * 0.12
        fn(calm || Math.abs(v) < 0.001 ? 0 : v)
      })
    }

    // 2D canvas: fn(ctx, progress, width, height, time). Draws only when something changed.
    const draw = (len, fn, { always = false, rest = 1 } = {}) => {
      const cv = document.createElement('canvas'), c = cv.getContext('2d')
      stage.prepend(cv)
      let w = 0, h = 0, p = calm ? rest : 0, dirty = true
      const size = () => {
        const d = Math.min(devicePixelRatio || 1, 1.5)
        w = stage.clientWidth; h = stage.clientHeight
        cv.width = w * d; cv.height = h * d
        c.setTransform(d, 0, 0, d, 0, 0)
        dirty = true
      }
      const ro = new ResizeObserver(size)
      ro.observe(stage); size()
      bin.push(() => ro.disconnect())
      live((t) => {
        if (!dirty && !(always && !calm)) return
        dirty = false
        c.clearRect(0, 0, w, h)
        c.save(); fn(c, p, w, h, t); c.restore()
      })
      follow(len, (v) => { p = v; dirty = true }, rest)
      return () => { dirty = true } // call it when an image has loaded
    }

    // WebGL: write `vec4 fx(vec2 uv)`. A(uv) and B(uv) read two pictures, cropped like object-fit: cover.
    const shader = (len, glsl, { img = [0, 1], always = false, rest = 1 } = {}) => {
      const cv = document.createElement('canvas')
      stage.prepend(cv)
      const g = cv.getContext('webgl', { antialias: false, powerPreference: 'low-power' })
      if (!g) { stage.insertAdjacentHTML('afterbegin', pic(img[1])); return }
      const src = `precision highp float;
        uniform float p,t,v; uniform vec2 r,ra,rb; uniform sampler2D a,b;
        float hash(vec2 q){ return fract(sin(dot(q, vec2(127.1,311.7))) * 43758.5453); }
        float noise(vec2 q){ vec2 i=floor(q), f=fract(q); f=f*f*(3.-2.*f);
          return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
        float fbm(vec2 q){ float s=0., k=.5; for(int i=0;i<5;i++){ s+=k*noise(q); q=q*2.03+7.1; k*=.5; } return s; }
        float luma(vec3 c){ return dot(c, vec3(.299,.587,.114)); }
        mat2 rot(float x){ float s=sin(x), c=cos(x); return mat2(c,-s,s,c); }
        vec2 cover(vec2 u, vec2 m){ float s=r.x/r.y, i=m.x/m.y; return (u-.5)*(s>i ? vec2(1., i/s) : vec2(s/i, 1.))+.5; }
        vec4 A(vec2 u){ return texture2D(a, cover(u, ra)); }
        vec4 B(vec2 u){ return texture2D(b, cover(u, rb)); }
        ${glsl}
        void main(){ gl_FragColor = vec4(fx(gl_FragCoord.xy / r).rgb, 1.); }`
      const pr = g.createProgram()
      for (const [type, code] of [[g.VERTEX_SHADER, 'attribute vec2 q; void main(){ gl_Position = vec4(q,0.,1.); }'], [g.FRAGMENT_SHADER, src]]) {
        const s = g.createShader(type)
        g.shaderSource(s, code); g.compileShader(s)
        if (!g.getShaderParameter(s, g.COMPILE_STATUS)) throw new Error(`shader ${id}: ${g.getShaderInfoLog(s)}`)
        g.attachShader(pr, s)
      }
      g.linkProgram(pr); g.useProgram(pr)
      g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer())
      g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW)
      g.enableVertexAttribArray(0); g.bindAttribLocation(pr, 0, 'q')
      const at = g.getAttribLocation(pr, 'q')
      g.enableVertexAttribArray(at); g.vertexAttribPointer(at, 2, g.FLOAT, false, 0, 0)
      const u = (n) => g.getUniformLocation(pr, n)
      let p = calm ? rest : 0, sp = 0, dirty = true, ready = 0
      img.forEach((n, k) => load(n).then((m) => {
        g.activeTexture(g.TEXTURE0 + k); g.bindTexture(g.TEXTURE_2D, g.createTexture())
        g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, true)
        g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, m)
        for (const [k2, v2] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, k2, v2)
        g.uniform1i(u('ab'[k]), k); g.uniform2f(u('r' + 'ab'[k]), m.width, m.height)
        ready++; dirty = true
      }))
      const size = () => {
        const d = Math.min(devicePixelRatio || 1, 1.25)
        cv.width = stage.clientWidth * d; cv.height = stage.clientHeight * d
        g.viewport(0, 0, cv.width, cv.height); g.uniform2f(u('r'), cv.width, cv.height)
        dirty = true
      }
      const ro = new ResizeObserver(size)
      ro.observe(stage); size()
      velocity((x) => { if (x !== sp) { sp = x; dirty = true } })
      live((t) => {
        if (ready < img.length || (!dirty && !(always && !calm))) return
        dirty = false
        g.uniform1f(u('p'), p); g.uniform1f(u('t'), t); g.uniform1f(u('v'), sp)
        g.drawArrays(g.TRIANGLES, 0, 3)
      })
      follow(len, (x) => { p = x; dirty = true }, rest)
      bin.push(() => { ro.disconnect(); g.getExtension('WEBGL_lose_context')?.loseContext() })
    }

    // pixels of a picture (cover crop) and points inside a painted word
    const pixels = (m, w, h) => {
      const cv = document.createElement('canvas'); cv.width = w; cv.height = h
      const c = cv.getContext('2d', { willReadFrequently: true })
      const s = Math.max(w / m.width, h / m.height)
      c.drawImage(m, (w - m.width * s) / 2, (h - m.height * s) / 2, m.width * s, m.height * s)
      return c.getImageData(0, 0, w, h).data
    }
    const dots = (word, w, h, gap) => {
      const cv = document.createElement('canvas'); cv.width = w; cv.height = h
      const c = cv.getContext('2d', { willReadFrequently: true })
      const f = Math.min((w * 1.35) / word.length, h * 0.6)
      c.font = `900 ${f}px Archivo, Arial Black, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'
      c.fillText(word, w / 2, h / 2, w * 0.9)
      const d = c.getImageData(0, 0, w, h).data, list = []
      for (let y = 0; y < h; y += gap) for (let x = 0; x < w; x += gap) if (d[(y * w + x) * 4 + 3] > 128) list.push([x, y])
      return list
    }

    const tools = { root, stage, q, qa, make, pic, load, split, scene, follow, live, velocity, draw, shader, pixels, dots, gsap, clamp, lerp, part, ease, out, rand, calm, ink, bone, hot }
    const ctx = gsap.context(() => { run(tools) }, root)
    return () => { alive = false; ctx.revert(); bin.forEach((f) => f()); root.remove() }
  }
}
```

### Helpers inside `run`

| Helper | What it does |
|---|---|
| `scene(len, rest)` | A scrubbed timeline. The section is `len` screens tall. `rest` (0 to 1) is the moment shown with reduced motion |
| `follow(len, fn, rest)` | Calls `fn(progress)` on scroll. Use it when you calculate positions yourself |
| `make(n, html, cls, parent)` | Creates `n` elements. `html` can be a function of the index |
| `pic(i)` / `load(i)` | A picture as an HTML string / as a loaded image for canvas |
| `split(el, 'chars')` | Splits text into `chars` or `words` and returns the pieces |
| `q(s)` / `qa(s)` | First element / all elements inside this scene |
| `live(fn)` | Runs every frame, only while the scene is on screen |
| `velocity(fn)` | Smooth scroll speed from -1 to 1 |
| `draw(len, fn, options)` | Canvas scene: `fn(ctx, progress, width, height, time)` |
| `shader(len, glsl, options)` | WebGL scene. Write `vec4 fx(vec2 u)`. Read pictures with `A(u)` and `B(u)`. Uniforms: `p` progress, `t` time, `v` speed, `r` size |
| `part(p, a, b)` | Progress from 0 to 1 inside one slice of the scene |
| `ease(t)`, `out(t)`, `lerp`, `clamp` | Small maths |
| `rand(a, b)` | Random, but the same on every visit |

### Use it in Next.js or React

```jsx
'use client'
import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin'
import { MorphSVGPlugin } from 'gsap/MorphSVGPlugin'
import { MotionPathPlugin } from 'gsap/MotionPathPlugin'
import { createKit } from './kit'
import './kit.css'

gsap.registerPlugin(ScrollTrigger, SplitText, DrawSVGPlugin, MorphSVGPlugin, MotionPathPlugin)

export default function Scene({ effect, images }) {
  const host = useRef(null)
  useEffect(() => {
    let off, gone = false
    document.fonts.ready.then(() => { // letters are measured, so the font must be there
      if (gone) return
      off = createKit({ gsap, ScrollTrigger, SplitText, images })(host.current, effect)
      ScrollTrigger.refresh()
    })
    return () => { gone = true; off?.() }
  }, [effect, images])
  return <div ref={host} />
}
```

Keep `effect` and `images` outside the component, so they do not change on every render.

An effect is one object. Give each one its own `id`, because the styles are scoped by it (`.fx-14`):

```js
export const throughTheO = {
  id: 14,
  html: `…the html block…`,
  css: `…the css block…`,
  run({ root, stage, q, qa, make, pic, load, split, scene, follow, live, velocity, draw, shader, pixels, dots, gsap, clamp, lerp, part, ease, out, rand, calm, ink, bone, hot }) {
    // …the js block…
  },
}
```

Take only the helpers that the scene uses. Some scenes have no `html` block, because `run` creates everything. `images` is a list of picture addresses. Twelve landscape pictures about 1400 px wide are enough. They must come from your own domain (or allow CORS), or canvas and WebGL cannot read them.

### With Lenis smooth scrolling

```js
lenis.on('scroll', ScrollTrigger.update)
gsap.ticker.add((time) => lenis.raf(time * 1000))
gsap.ticker.lagSmoothing(0)
```

Lenis already smooths the scroll, so keep `scrub: true`. Without Lenis, use `scrub: 0.6` in `scene` for the same soft feeling.

## Index

**Type**

1. [Weight wave](#1-weight-wave)
2. [Letter reels](#2-letter-reels)
3. [Word tunnel](#3-word-tunnel)
4. [Split horizon](#4-split-horizon)
5. [Line cylinder](#5-line-cylinder)
6. [Filling word](#6-filling-word)
7. [Zero-gravity assembly](#7-zero-gravity-assembly)
8. [Declassified](#8-declassified)
9. [Letter lifts](#9-letter-lifts)
10. [Sentence on rails](#10-sentence-on-rails)
11. [Focus pull](#11-focus-pull)
12. [Hot glass](#12-hot-glass)
13. [Echo stack](#13-echo-stack)
14. [Through the O](#14-through-the-o)
15. [Carriage return](#15-carriage-return)
16. [Hard landing](#16-hard-landing)
17. [Crossing words](#17-crossing-words)
18. [Sliced signal](#18-sliced-signal)
19. [Odometer](#19-odometer)
20. [Reading lamp](#20-reading-lamp)

**Pictures and masks**

21. [Aperture](#21-aperture)
22. [Venetian swap](#22-venetian-swap)
23. [Torn edge](#23-torn-edge)
24. [Keyhole](#24-keyhole)
25. [Checker fall](#25-checker-fall)
26. [Four doors](#26-four-doors)
27. [Paint drip](#27-paint-drip)
28. [Word window](#28-word-window)
29. [Dot screen](#29-dot-screen)
30. [Diagonal shards](#30-diagonal-shards)
31. [Safe dial](#31-safe-dial)
32. [Heavy curtain](#32-heavy-curtain)
33. [Scan line](#33-scan-line)
34. [Clock hand](#34-clock-hand)
35. [Mosaic assembly](#35-mosaic-assembly)
36. [Frames in frames](#36-frames-in-frames)
37. [Corner peel](#37-corner-peel)
38. [Barcode](#38-barcode)
39. [Living window](#39-living-window)
40. [Kaleidoscope](#40-kaleidoscope)

**WebGL pictures**

41. [Liquid change](#41-liquid-change)
42. [Stone in water](#42-stone-in-water)
43. [Pixel melt](#43-pixel-melt)
44. [Resolution swap](#44-resolution-swap)
45. [Reeded glass](#45-reeded-glass)
46. [Prism](#46-prism)
47. [Burning photo](#47-burning-photo)
48. [Vortex](#48-vortex)
49. [Newsprint](#49-newsprint)
50. [Glass ball](#50-glass-ball)
51. [Smoke](#51-smoke)
52. [Pencil to photo](#52-pencil-to-photo)
53. [Silk banner](#53-silk-banner)
54. [Heat camera](#54-heat-camera)
55. [LED wall](#55-led-wall)
56. [Honeycomb](#56-honeycomb)
57. [Warp jump](#57-warp-jump)
58. [Paper folds](#58-paper-folds)
59. [Marbled ink](#59-marbled-ink)
60. [Planet to page](#60-planet-to-page)
61. [Picture tunnel](#61-picture-tunnel)
62. [Flood line](#62-flood-line)
63. [Signal repair](#63-signal-repair)
64. [Contour map](#64-contour-map)
65. [Silk light](#65-silk-light)

**Depth and 3D**

66. [Rooms in a cube](#66-rooms-in-a-cube)
67. [Winning hand](#67-winning-hand)
68. [Stadium flip](#68-stadium-flip)
69. [Road map](#69-road-map)
70. [Hall of pictures](#70-hall-of-pictures)
71. [Double helix](#71-double-helix)
72. [Turning pages](#72-turning-pages)
73. [Exploded view](#73-exploded-view)
74. [Endless floor](#74-endless-floor)
75. [Picture drum](#75-picture-drum)
76. [Domino run](#76-domino-run)
77. [Gift box](#77-gift-box)
78. [Coin toss](#78-coin-toss)
79. [Rising steps](#79-rising-steps)
80. [Dive into the wall](#80-dive-into-the-wall)
81. [Swinging signs](#81-swinging-signs)
82. [Orbit rings](#82-orbit-rings)
83. [Sealed letter](#83-sealed-letter)
84. [Breaking glass](#84-breaking-glass)
85. [Pop-up book](#85-pop-up-book)

**Canvas: particles, data, nature**

86. [Dust to word](#86-dust-to-word)
87. [Globe to poster](#87-globe-to-poster)
88. [Wind map](#88-wind-map)
89. [Constellation](#89-constellation)
90. [Compass field](#90-compass-field)
91. [Seed head](#91-seed-head)
92. [Night flight](#92-night-flight)
93. [Sound ring](#93-sound-ring)
94. [Bubble portrait](#94-bubble-portrait)
95. [Painted live](#95-painted-live)
96. [First light](#96-first-light)
97. [String sculpture](#97-string-sculpture)
98. [Interference](#98-interference)
99. [Pendulum wave](#99-pendulum-wave)
100. [Falling sand](#100-falling-sand)
101. [Growing tree](#101-growing-tree)
102. [Rising city](#102-rising-city)
103. [River of data](#103-river-of-data)
104. [Pulsar](#104-pulsar)
105. [Lightspeed](#105-lightspeed)

**Lines and shapes (SVG)**

106. [One line story](#106-one-line-story)
107. [Shape shifter](#107-shape-shifter)
108. [Expedition route](#108-expedition-route)
109. [Mercury](#109-mercury)
110. [Live chart](#110-live-chart)
111. [Editor's pen](#111-editors-pen)
112. [Blueprint](#112-blueprint)
113. [Plucked strings](#113-plucked-strings)
114. [Clockwork](#114-clockwork)
115. [Boiling type](#115-boiling-type)
116. [Precision dial](#116-precision-dial)
117. [Circuit](#117-circuit)
118. [Tidal divider](#118-tidal-divider)
119. [Rope bridge](#119-rope-bridge)
120. [Maze run](#120-maze-run)

**Galleries and lists**

121. [Sliding windows](#121-sliding-windows)
122. [Card pile](#122-card-pile)
123. [Elastic columns](#123-elastic-columns)
124. [Chosen one](#124-chosen-one)
125. [Diagonal drift](#125-diagonal-drift)
126. [Big wheel](#126-big-wheel)
127. [Snapshot pile](#127-snapshot-pile)
128. [Record shelf](#128-record-shelf)
129. [Inflate](#129-inflate)
130. [Snake of cards](#130-snake-of-cards)
131. [Breathing panels](#131-breathing-panels)
132. [Fly-through](#132-fly-through)
133. [Index with a view](#133-index-with-a-view)
134. [Two halves](#134-two-halves)
135. [Leaning ribbons](#135-leaning-ribbons)
136. [Contact sheet](#136-contact-sheet)
137. [Name wheel](#137-name-wheel)
138. [Shuffle](#138-shuffle)

**Section changes and interface**

139. [Inverted flood](#139-inverted-flood)
140. [Rising columns](#140-rising-columns)
141. [Falling backdrop](#141-falling-backdrop)
142. [Rubber sheet](#142-rubber-sheet)
143. [Widescreen](#143-widescreen)
144. [Negative slide](#144-negative-slide)
145. [G-force](#145-g-force)
146. [Fisheye list](#146-fisheye-list)
147. [Shape-shifting pill](#147-shape-shifting-pill)
148. [Chapter in a zero](#148-chapter-in-a-zero)
149. [Bento split](#149-bento-split)
150. [Grand finale](#150-grand-finale)

## Type

### 1. Weight wave
A swell of boldness and width rolls through the headline, letter by letter, and leaves it heavy.

**How:** one variable font. Each letter's weight and width come from its distance to a moving crest.
```html
<h2>Undercurrent</h2>
```
```css
h2 { font-weight: 100; }
```
```js
const c = split('h2')
follow(3, (p) => c.forEach((e, i) => {
  const x = i / c.length, d = Math.exp(-Math.pow((x - (p * 1.5 - 0.25)) * 5, 2)), set = part(p * 1.5 - 0.25, x, x + 0.15)
  e.style.fontVariationSettings = `"wght" ${100 + 800 * Math.max(d, set * 0.75)}, "wdth" ${75 + 50 * d}`
  e.style.transform = `translateY(${-d * 18}%)`
}))
```

### 2. Letter reels
Every letter is a slot-machine reel. They spin for different lengths and stop from left to right.

**How:** a column of letters behind a one-line window. The last item of each column is the right letter.
```html
<h2 aria-label="Jackpot"></h2>
```
```css
h2 { display: flex; } .r { height: 1em; line-height: 1; overflow: clip; overflow-clip-margin: .02em; } .r span { display: block; height: 1em; }
```
```js
const word = 'JACKPOT', tl = scene(3)
make(word.length, (i) => Array.from({ length: 9 + i * 3 }, () => `<span>${String.fromCharCode(65 + Math.floor(rand(0, 26)))}</span>`).join('') + `<span style="color:${hot}">${word[i]}</span>`, 'r', q('h2'))
  .forEach((e, i) => tl.to(e.children, { yPercent: -100 * (e.children.length - 1), duration: 0.5 + i * 0.08, ease: 'power3.inOut' }, i * 0.03))
```

### 3. Word tunnel
Words arrive from far away one at a time, hold in focus, then fly past your shoulders.

**How:** `translateZ` with the SlowMo idea: fast in, slow in the middle, fast out.
```html
<h2 class="over">Look</h2><h2 class="over">closer</h2><h2 class="over">and</h2><h2 class="over">closer</h2>
```
```js
const w = qa('h2'), n = w.length
follow(5, (p) => w.forEach((e, i) => {
  const last = i === n - 1, x = clamp(p * n - i, -0.4, last ? 0.5 : 1.4) - 0.5 // 0 = in focus
  const z = Math.pow(Math.abs(x) * 2, 3) * Math.sign(x) * 1100 + x * 120
  e.style.transform = `translateZ(${Math.min(z, 1150)}px)`
  e.style.opacity = clamp(1.25 - Math.abs(x) * 2)
}))
```

### 4. Split horizon
The headline is sliced along its waist. The halves slide apart and a sentence is waiting in the gap.

**How:** two copies with opposite `inset` clips. Only transforms move.
```html
<h2 class="over a">Horizon</h2><h2 class="over b" aria-hidden="true">Horizon</h2><p class="over">Everything good is hiding between two lines.</p>
```
```css
h2 { font-size: 19vw; } .a { clip-path: inset(-20% -20% 50% -20%); } .b { clip-path: inset(50% -20% -20% -20%); } p { color: var(--hot); max-width: 80vw; text-align: center; }
```
```js
scene(3)
  .to('.a', { yPercent: -28, xPercent: -6, duration: 1, ease: 'power2.inOut' }, 0)
  .to('.b', { yPercent: 28, xPercent: 6, duration: 1, ease: 'power2.inOut' }, 0)
  .fromTo('p', { letterSpacing: '.5em', opacity: 0 }, { letterSpacing: '0em', opacity: 1, duration: 0.7, ease: 'power2.out' }, 0.35)
```

### 5. Line cylinder
Lines of type are wrapped around a drum that turns as you scroll. The one facing you is lit.

**How:** each line is rotated by its angle and pushed out by the drum's radius. The drum rotates once.
```html
<div class="drum d3"></div>
```
```css
.drum { position: relative; width: 100%; height: 0; } .i { position: absolute; inset: -.5em 0 auto; font-weight: 850; font-size: 9vmin; line-height: 1; text-align: center; backface-visibility: hidden; text-transform: uppercase; }
```
```js
const words = ['Strategy', 'Direction', 'Interface', 'Motion', 'Engineering', 'Launch', 'Growth', 'Research', 'Systems', 'Prototype', 'Content', 'Delivery']
const n = words.length, R = Math.min(innerHeight, innerWidth) * 0.36
const el = make(n, (i) => words[i], 'i', q('.drum'))
follow(4, (p) => el.forEach((e, i) => {
  const a = ((i / n) * 360 - p * 330 + 540) % 360 - 180
  e.style.transform = `rotateX(${a}deg) translateZ(${R}px)`
  e.style.opacity = clamp(1.1 - Math.abs(a) / 85, 0.04)
  e.style.color = Math.abs(a) < 15 ? hot : bone
}))
```

### 6. Filling word
An outlined word fills with colour like a glass, with a real wave on the surface that calms at the top.

**How:** canvas. Paint the wave, then keep it only where the word is (`destination-in`), then stroke the outline.
```js
draw(3, (c, p, w, h, t) => {
  const f = Math.min(w * 0.19, h * 0.5), top = h / 2 + f * 0.42 - part(p, 0.05, 0.9) * f * 0.9, a = f * 0.05 * Math.sin(p * Math.PI)
  c.font = `900 ${f}px Archivo, Arial Black, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'
  c.fillStyle = hot; c.beginPath(); c.moveTo(0, h)
  for (let x = 0; x <= w; x += 8) c.lineTo(x, top + Math.sin(x / 90 + t * 2 + p * 14) * a + Math.sin(x / 41 - t * 3) * a * 0.4)
  c.lineTo(w, h); c.fill()
  c.globalCompositeOperation = 'destination-in'; c.fillText('POURED', w / 2, h / 2)
  c.globalCompositeOperation = 'source-over'; c.strokeStyle = bone; c.lineWidth = 1.5; c.strokeText('POURED', w / 2, h / 2)
}, { always: true })
```

### 7. Zero-gravity assembly
Letters drift in deep space at every angle, then lock into the headline from the centre outwards.

**How:** random 3D start per letter, a delay that grows from the middle, and an ease that brakes hard at the end.
```html
<h2 class="d3">Assembled</h2>
```
```js
const c = split('h2'), tl = scene(3), mid = (c.length - 1) / 2
c.forEach((e, i) => tl.fromTo(e, {
  x: rand(-0.6, 0.6) * innerWidth, y: rand(-0.6, 0.6) * innerHeight, z: rand(-900, 700),
  rotationX: rand(-220, 220), rotationY: rand(-220, 220), rotationZ: rand(-90, 90),
}, { x: 0, y: 0, z: 0, rotationX: 0, rotationY: 0, rotationZ: 0, duration: 1, ease: 'expo.out' }, Math.abs(i - mid) * 0.09))
```

### 8. Declassified
A page of blacked-out lines. Each bar slides off the words it was hiding, and the key phrase stays marked.

**How:** one bar per line. It grows from the left, the text switches on under it, then it leaves to the right.
```html
<div class="doc"><p>The first version was never shown.</p><p>It was slow, loud and proud of itself.</p><p>So we removed everything</p><p>that could not explain itself.</p><p class="k">What was left, moved.</p></div>
```
```css
.doc { display: grid; gap: .5em; font-size: clamp(1.1rem, 3.6vw, 3.4rem); font-weight: 650; } p { position: relative; font-size: inherit; line-height: 1.15; width: max-content; max-width: 90vw; } p::after { content: ''; position: absolute; inset: -.02em -.12em; background: var(--bone); transform: scaleX(var(--s, 1)); transform-origin: var(--o, left); } .k::after { background: var(--hot); }
```
```js
const tl = scene(3)
qa('p').forEach((e, i) => tl.set(e, { '--o': 'right' }, 0).fromTo(e, { '--s': 1 }, { '--s': 0, duration: 0.35, ease: 'power3.inOut' }, 0.1 + i * 0.22))
tl.to('.k', { color: hot, duration: 0.2 }, 1.1)
```

### 9. Letter lifts
One word changes into another. Odd letters leave through the roof, even letters through the floor.

**How:** two words on the same grid of masked cells, with the direction taken from the index.
```html
<h2 aria-label="Before, after"></h2>
```
```css
h2 { display: flex; font-size: 17vw; } .c { position: relative; overflow: clip; width: .72em; height: 1em; line-height: 1; } .c b { position: absolute; inset: 0; } .c b + b { color: var(--hot); }
```
```js
const a = 'BEFORE', b = 'AFTER!', tl = scene(3)
make(6, (i) => `<b>${a[i]}</b><b>${b[i]}</b>`, 'c', q('h2')).forEach((e, i) => {
  const d = i % 2 ? 1 : -1
  tl.to(e.children[0], { yPercent: 105 * d, duration: 0.6, ease: 'power3.inOut' }, 0.1 + i * 0.09)
    .fromTo(e.children[1], { yPercent: -105 * d }, { yPercent: 0, duration: 0.6, ease: 'power3.inOut' }, 0.1 + i * 0.09)
})
```

### 10. Sentence on rails
A long sentence rides a winding track through the screen, like a train through a mountain pass.

**How:** SVG `textPath` and one number, `startOffset`.
```html
<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" class="fill"><path id="rail" d="M-300 790 C 260 830 420 690 340 500 S 330 170 620 210 S 780 700 1060 670 S 1220 130 1950 190" fill="none" stroke="#2f2b26" stroke-width="86"/><text font-size="66" font-weight="800" fill="#efe8da" dy="22"><textPath href="#rail" startOffset="2300">Keep going, the good part is always just around the next bend in the road</textPath></text></svg>
```
```css
svg { width: 100%; height: 100%; }
```
```js
scene(4).fromTo('textPath', { attr: { startOffset: 2300 } }, { attr: { startOffset: -650 }, duration: 1 })
```

### 11. Focus pull
A camera changes focus from word to word. Whatever is out of focus is blurred, dim and slightly larger.

**How:** every word has a distance from the lens. Blur, scale and opacity all read that one distance.
```html
<h2>Eyes<br>on what<br>matters</h2>
```
```js
const w = split('h2', 'words')
follow(4, (p) => w.forEach((e, i) => {
  const end = part(p, 0.82, 1), d = lerp(Math.min(1, Math.abs(p * 1.22 * w.length - 0.5 - i) / 1.6), 0, end)
  e.style.filter = `blur(${d * 14}px)`
  e.style.opacity = 1 - d * 0.65
  e.style.transform = `scale(${1 + d * 0.12})`
}))
```

### 12. Hot glass
Letters stretch down from the top of the screen like melted glass, then snap back to normal size.

**How:** `scaleY` from the top edge, one wave through the letters, with an elastic return.
```html
<h2>Elastic</h2>
```
```css
.stage { place-items: start center; } h2 { font-size: 21vw; line-height: .8; margin-top: 4vh; }
```
```js
const c = split('h2')
gsap.set(c, { transformOrigin: '50% 0%', scaleY: 0 })
scene(3)
  .to(c, { scaleY: () => (innerHeight * 0.9) / c[0].offsetHeight, duration: 0.6, ease: 'power2.in', stagger: 0.06 }, 0)
  .to(c, { scaleY: 1, duration: 1.1, ease: 'elastic.out(1, .45)', stagger: 0.06 }, 0.75)
  .to('h2', { y: () => innerHeight * 0.36, duration: 0.8, ease: 'power3.inOut' }, 1.3)
```

### 13. Echo stack
Nine outlined copies fan out behind the headline like a long exposure, then fold back into one.

**How:** the same transform for all copies, multiplied by the copy's number.
```html
<h2 class="over top">Echo</h2>
```
```css
h2 { font-size: 24vw; } .i { grid-area: 1/1; font-weight: 850; font-size: 24vw; line-height: .92; letter-spacing: -.04em; color: transparent; -webkit-text-stroke: 1.5px var(--hot); } .top { z-index: 2; }
```
```js
const e = make(9, 'Echo')
follow(3, (p) => e.forEach((x, i) => {
  const k = Math.sin(p * Math.PI) * (i + 1)
  x.style.transform = `translate(${k * 1.4}vw, ${-k * 3.4}vh) rotate(${-k * 1.6}deg) scale(${1 - k * 0.02})`
  x.style.opacity = 1 - i / 10
}))
```

### 14. Through the O
You fly through the hole of the O in NOW and land in the next chapter.

**How:** a full-screen SVG mask with the word cut out. It scales around the exact centre of the O.
```html
<div class="fill next"><h2>You are in.</h2></div><svg class="fill" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice"><defs><mask id="hole"><rect x="-800" y="-800" width="3200" height="2500" fill="#fff"/><g class="z"><circle cx="800" cy="450" r="118" fill="#000"/></g></mask></defs><g mask="url(#hole)"><rect x="-800" y="-800" width="3200" height="2500" fill="#0e0d0b"/><g class="z" fill="#efe8da" font-weight="900" font-size="420"><circle cx="800" cy="450" r="150" fill="none" stroke="#efe8da" stroke-width="66"/><text x="580" y="600" text-anchor="end">N</text><text x="1020" y="600">W</text></g></g></svg>
```
```css
.next { display: grid; place-items: center; background: var(--hot); color: var(--ink); } svg { width: 100%; height: 100%; }
```
```js
scene(3)
  .to('.z', { scale: 16, svgOrigin: '800 450', duration: 1, ease: 'power3.in' }, 0)
  .from('h2', { scale: 0.4, duration: 0.7, ease: 'power2.out' }, 0.55)
```

### 15. Carriage return
Typed line by line, but the paper moves instead of the caret, exactly like a typewriter.

**How:** the caret never leaves the centre. The sheet's x is minus the typed width, its y steps per line.
```html
<div class="sheet"></div><i></i>
```
```css
.sheet { position: absolute; left: 50%; top: 50%; font: 600 clamp(1rem, 3.7vw, 4rem)/1.25 ui-monospace, Consolas, monospace; white-space: pre; } i { position: absolute; left: 50%; top: 50%; width: .16rem; height: clamp(1.25rem, 4.6vw, 5rem); background: var(--hot); } .l span { visibility: hidden; }
```
```js
const lines = ['We build one thing.', 'We build it slowly.', 'We build it to last.']
make(3, (i) => [...lines[i]].map((c) => `<span>${c}</span>`).join(''), 'l', q('.sheet'))
const ch = qa('.l span'), sheet = q('.sheet')
let shown = 0
follow(4, (p) => {
  const n = Math.round(part(p, 0, 0.95) * ch.length)
  for (; shown < n; shown++) ch[shown].style.visibility = 'visible'
  for (; shown > n; shown--) ch[shown - 1].style.visibility = 'hidden'
  const e = ch[Math.max(0, n - 1)], x = n ? e.offsetLeft + e.offsetWidth : 0
  sheet.style.transform = `translate(${-x}px, ${-e.parentNode.offsetTop}px)`
})
```

### 16. Hard landing
Letters fall from above, hit the floor, bounce with their own weight, and lean on each other.

**How:** `bounce.out` for height and a slower rotation, so they still rock after they land.
```html
<h2>Gravity</h2><u></u>
```
```css
.stage { place-items: end center; } h2 { font-size: 20vw; line-height: .76; margin-bottom: 14vh; } u { position: absolute; left: 0; right: 0; bottom: 13vh; height: 2px; background: var(--hot); }
```
```js
const c = split('h2'), tl = scene(3)
gsap.set(c, { transformOrigin: '50% 90%' })
c.forEach((e, i) => {
  const at = [0, 0.3, 0.12, 0.42, 0.2, 0.5, 0.34][i % 7]
  tl.fromTo(e, { y: () => -innerHeight * 1.1 }, { y: 0, duration: 1, ease: 'bounce.out' }, at)
    .fromTo(e, { rotation: rand(-60, 60) }, { rotation: [-4, 3, -2, 5, -5, 2, 7][i % 7], duration: 1.25, ease: 'power2.out' }, at)
})
```

### 17. Crossing words
Two words share one letter like a crossword. The vertical one swings around it and they become a phrase.

**How:** rotate the second word around the centre of the shared letter, not around its own centre.
```html
<div class="g"><b class="h">MOTION</b><b class="v">OPENS</b></div>
```
```css
.g { position: relative; font: 800 15vmin/1 ui-monospace, Consolas, monospace; } .g b { display: block; letter-spacing: .12em; } .v { position: absolute; left: 0; top: 0; color: var(--hot); }
```
```js
// letter 2 of MOTION is the O that OPENS starts with
const cell = q('.h').offsetWidth / 6, H = q('.h').offsetHeight
gsap.set('.v', { x: cell, transformOrigin: `${cell * 0.44}px 50%`, rotation: 90 })
scene(3)
  .from('.h', { xPercent: -160, duration: 0.6, ease: 'power3.out' }, 0)
  .from('.v', { yPercent: 700, duration: 0.6, ease: 'power3.out' }, 0.1)
  .to('.v', { rotation: 360, duration: 0.8, ease: 'power3.inOut' }, 0.8)
  .to('.v', { x: 0, y: H * 1.05, duration: 0.5, ease: 'power3.inOut' }, 1.5)
  .to('.g', { y: -H / 2, duration: 0.5, ease: 'power3.inOut' }, 1.5)
```

### 18. Sliced signal
The headline is cut into nine ribbons that slide out of phase, then agree with each other.

**How:** nine clipped copies. A sine wave with a shrinking amplitude drives the offsets.
```css
.i { grid-area: 1/1; font-weight: 850; font-size: 17vw; line-height: 1; letter-spacing: -.05em; clip-path: inset(calc(var(--i) * 11.111%) -100vw calc(100% - (var(--i) + 1) * 11.111% - .3px) -100vw); }
```
```js
const s = make(9, 'SIGNAL')
follow(3, (p) => s.forEach((e, i) => {
  const k = Math.pow(1 - part(p, 0, 0.9), 1.5)
  e.style.transform = `translateX(${Math.sin(i * 0.9 + p * 11) * k * 46}vw)`
  e.style.color = Math.abs(Math.sin(i * 0.9 + p * 11)) * k > 0.35 ? hot : bone
}))
```

### 19. Odometer
A huge number rolls up. The units race, the thousands crawl, and each wheel drags the next one over.

**How:** every wheel's position is computed from the value, with the carry only in the last tenth of a turn.
```html
<h2 aria-label="7280"></h2><p class="cap">hours of finished work</p>
```
```css
h2 { display: flex; font-size: 30vw; font-variant-numeric: tabular-nums; } .w { height: 1em; line-height: 1; overflow: clip; } .w div { will-change: transform; } .w span { display: block; height: 1em; } .cap { position: absolute; bottom: 12vh; color: var(--hot); }
```
```js
const wheels = make(4, `<div>${[...'01234567890'].map((d) => `<span>${d}</span>`).join('')}</div>`, 'w', q('h2')).map((e) => e.firstChild)
follow(4, (p) => {
  const v = 7280 * out(p)
  wheels.forEach((e, i) => {
    const u = Math.pow(10, 3 - i), n = v / u, low = i === 3 ? n % 1 : part((v % u) / u, 0.9, 1)
    e.style.transform = `translateY(${-((Math.floor(n) % 10) + low)}em)`
  })
})
```

### 20. Reading lamp
A dark paragraph. A warm circle of light follows the reading order, then the room lights come up.

**How:** a bright copy on top of the dim one, shown through a radial mask that travels along the lines.
```html
<div class="b"><p class="over dim">Good motion is like good light. You never look at the lamp. You look at the page, and suddenly it is easy to read, easy to follow and hard to leave.</p><p class="over lit" aria-hidden="true">Good motion is like good light. You never look at the lamp. You look at the page, and suddenly it is easy to read, easy to follow and hard to leave.</p></div>
```
```css
.b { display: grid; width: min(86vw, 62rem); } p { font-size: clamp(1.5rem, 4.4vw, 4rem); line-height: 1.18; font-weight: 700; letter-spacing: -.02em; } .dim { color: #35302a; } .lit { color: #ffe9cf; -webkit-mask: radial-gradient(circle var(--r) at var(--x) var(--y), #000 35%, transparent); mask: radial-gradient(circle var(--r) at var(--x) var(--y), #000 35%, transparent); }
```
```js
const lit = q('.lit')
follow(4, (p) => {
  const rows = Math.max(1, Math.round(lit.offsetHeight / parseFloat(getComputedStyle(lit).lineHeight))), x = part(p, 0, 0.82) * rows, row = Math.min(rows - 1, Math.floor(x)), f = x - row
  const turn = part(f, 0.85, 1) // the light swings back to the next line
  lit.style.setProperty('--x', `${lerp(clamp(f / 0.85), row < rows - 1 ? 0 : 1, turn) * 100}%`)
  lit.style.setProperty('--y', `${((row + 0.5 + (row < rows - 1 ? turn : 0)) / rows) * 100}%`)
  lit.style.setProperty('--r', `${lerp(170, 2600, Math.pow(part(p, 0.82, 1), 2))}px`)
})
```

## Pictures and masks

### 21. Aperture
Nine camera blades turn open around the picture while it settles from a close-up.

**How:** a nine-sided `clip-path` that grows and rotates, against a counter-rotating picture.
```html
<div class="fill m"></div>
```
```js
q('.m').innerHTML = pic(0)
const m = q('.m'), im = q('img')
follow(3, (p) => {
  const e = ease(part(p, 0, 0.95)), r = 6 + e * 200, a = (1 - e) * 2.4
  const asp = stage.clientWidth / stage.clientHeight
  m.style.clipPath = `polygon(${Array.from({ length: 9 }, (_, i) => { const t = a + (i / 9) * Math.PI * 2; return `${50 + (Math.cos(t) * r * 0.5) / Math.min(asp, 1.8) * 1.1}% ${50 + Math.sin(t) * r * 0.5 * Math.max(1, asp / 1.6)}%` })})`
  im.style.transform = `scale(${1.5 - e * 0.5}) rotate(${(1 - e) * -14}deg)`
})
```

### 22. Venetian swap
A picture is cut into slats. They turn in a wave and the other side of every slat is a new picture.

**How:** two-sided slats with offset backgrounds, `rotateY(180deg)` with a stagger.
```css
.i { position: absolute; top: 0; bottom: 0; left: calc(var(--i) * 8.3333%); width: calc(8.3333% + .5px); transform-style: preserve-3d; } .i b { position: absolute; inset: 0; backface-visibility: hidden; background-size: 100vw 100svh; background-position: calc(var(--i) * -8.3333vw) 0; } .i b + b { transform: rotateY(180deg); }
```
```js
const s = make(12, '<b></b><b></b>', 'i')
const m = [1, 2].map((n) => pic(n).match(/src="([^"]+)"/)[1])
s.forEach((e) => [...e.children].forEach((b, k) => { b.style.backgroundImage = `linear-gradient(#0000,#0000), url("${m[k]}")`; b.style.backgroundSize = '100vw 100svh' }))
scene(3).to(s, { rotationY: 180, duration: 0.6, ease: 'power2.inOut', stagger: 0.07 })
```

### 23. Torn edge
The top picture is torn away. The rip has a rough white paper edge and a shadow.

**How:** one jagged line, used three times: picture clip, a paper strip slightly wider, and a blurred shadow.
```html
<div class="fill u"></div><div class="fill s"><div class="fill paper"></div></div><div class="fill o"></div>
```
```css
.paper { background: #f6f1e7; } .s { filter: drop-shadow(14px 0 16px #000a); }
```
```js
q('.u').innerHTML = pic(3); q('.o').innerHTML = pic(4)
const n = 60, j1 = Array.from({ length: n + 1 }, (_, i) => Math.sin(i * 0.35) * 2 + rand(-0.8, 0.8)), j2 = j1.map((v) => v + rand(0.5, 2.2))
const cut = (j, x) => `polygon(0 0, ${j.map((v, i) => `${x + v + (i / n) * 9}% ${(i / n) * 100}%`)}, 0 100%)`
follow(3, (p) => {
  const x = lerp(106, -16, ease(p))
  q('.o').style.clipPath = cut(j1, x); q('.paper').style.clipPath = cut(j2, x)
  q('.u img').style.transform = `scale(${1.2 - p * 0.2})`
})
```

### 24. Keyhole
You look through a keyhole, lean in, and the door is gone.

**How:** an SVG mask with a keyhole shape, scaled from the centre of its round part.
```html
<div class="fill m"></div><svg class="fill" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice"><defs><mask id="kh"><rect x="-900" y="-900" width="3400" height="2700" fill="#fff"/><path class="k" d="M800 300a92 92 0 0 1 48 170l34 160h-164l34-160a92 92 0 0 1 48-170z" fill="#000"/></mask></defs><rect x="-900" y="-900" width="3400" height="2700" fill="#171411" mask="url(#kh)"/><path class="k" d="M800 300a92 92 0 0 1 48 170l34 160h-164l34-160a92 92 0 0 1 48-170z" fill="none" stroke="#ff5a1f" stroke-width="3" vector-effect="non-scaling-stroke"/></svg>
```
```css
svg { width: 100%; height: 100%; }
```
```js
q('.m').innerHTML = pic(5)
scene(3)
  .to('.k', { scale: 1.25, rotation: -4, svgOrigin: '800 392', duration: 0.4, ease: 'power1.inOut' }, 0)
  .to('.k', { scale: 19, rotation: 0, svgOrigin: '800 392', duration: 0.6, ease: 'power3.in' }, 0.4)
  .fromTo('.m img', { scale: 1.45, xPercent: 6 }, { scale: 1, xPercent: 0, duration: 1 }, 0)
```

### 25. Checker fall
The cover breaks into tiles that shrink and turn away on a diagonal, showing the next picture.

**How:** a tile grid with the cover as one shared background. The delay is `column + row`.
```html
<div class="fill u"></div><div class="fill g"></div>
```
```css
.g { display: grid; grid-template: repeat(6, 1fr) / repeat(10, 1fr); } .i { background-size: 100vw 100svh; margin: -.4px; }
```
```js
q('.u').innerHTML = pic(6)
const src = pic(7).match(/src="([^"]+)"/)[1], tl = scene(3)
make(60, '', 'i', q('.g')).forEach((e, i) => {
  const x = i % 10, y = Math.floor(i / 10)
  e.style.background = `url("${src}") ${-x * 10}vw ${-y * 16.667}svh / 100vw 100svh`
  tl.to(e, { scale: 0, rotation: 90, borderRadius: '50%', duration: 0.4, ease: 'power2.in' }, (x + y) * 0.055)
})
```

### 26. Four doors
The picture splits into quarters that slide to the four corners. A second scene grows out of the middle.

**How:** four windows onto the same picture, moved apart, with the new picture scaling behind them.
```html
<div class="fill n"></div>
```
```css
.i { position: absolute; width: 50%; height: 50%; overflow: clip; left: calc(mod(var(--i), 2) * 50%); top: calc(round(down, var(--i) / 2, 1) * 50%); } .i img { position: absolute; width: 200%; height: 200%; max-width: none; left: calc(mod(var(--i), 2) * -100%); top: calc(round(down, var(--i) / 2, 1) * -100%); }
```
```js
q('.n').innerHTML = pic(2)
const d = make(4, () => pic(8)), tl = scene(3)
tl.fromTo('.n', { scale: 0.3, clipPath: 'inset(30% round 3vw)' }, { scale: 1, clipPath: 'inset(0% round 0vw)', duration: 1, ease: 'power2.inOut' }, 0)
d.forEach((e, i) => tl.to(e, { xPercent: i % 2 ? 101 : -101, yPercent: i > 1 ? 101 : -101, duration: 1, ease: 'power3.inOut' }, 0))
```

### 27. Paint drip
Wet colour runs down the screen in drips of different speeds and leaves a picture behind.

**How:** one SVG path with a smooth bottom edge. Each column has its own speed. It is used as a clip.
```html
<div class="fill hotc"></div><div class="fill m"></div>
```
```css
.hotc { background: var(--hot); }
```
```js
q('.m').innerHTML = pic(9)
const n = 14, sp = Array.from({ length: n + 1 }, () => rand(0.75, 1.75))
const shape = (p) => {
  const W = stage.clientWidth, H = stage.clientHeight
  const y = sp.map((s) => Math.min(1.12, Math.pow(p, 1.35) * s * 1.55) * H)
  let d = `M0 0 L0 ${y[0]}`
  for (let i = 1; i <= n; i++) { const a = ((i - 1) / n) * W, b = (i / n) * W, m = (a + b) / 2; d += ` C${m} ${y[i - 1]} ${m} ${y[i]} ${b} ${y[i]}` }
  return `path("${d} L${W} 0 Z")`
}
follow(3, (p) => {
  q('.hotc').style.clipPath = shape(part(p, 0, 0.8)); q('.m').style.clipPath = shape(part(p, 0.16, 1))
})
```

### 28. Word window
A picture is visible only inside giant letters. The letters grow until the picture owns the screen.

**How:** the cover multiplies with the picture (`mix-blend-mode`), black letters on white become a window.
```html
<div class="fill m"></div><div class="fill c"><h2>INSIDE</h2></div>
```
```css
.stage { isolation: isolate; } .c { background: #000; display: grid; place-items: center; mix-blend-mode: multiply; } h2 { color: #fff; font-size: 24vw; will-change: transform; }
```
```js
q('.m').innerHTML = pic(1)
scene(3)
  .to('h2', { scale: 34, xPercent: 385, duration: 1, ease: 'power4.in' }, 0)
  .fromTo('.m img', { scale: 1.3 }, { scale: 1, duration: 1 }, 0)
  .to('.c', { backgroundColor: '#fff', duration: 0.12 }, 0.88)
```

### 29. Dot screen
The picture arrives as a grid of tiny holes that swell until they touch and vanish.

**How:** a repeating radial-gradient mask. One CSS variable, the dot radius, follows the scroll.
```html
<div class="fill m"></div>
```
```css
.m { --d: 5vmin; -webkit-mask: radial-gradient(circle, #000 calc(var(--r) * 1%), #0000 calc(var(--r) * 1% + 1px)) 50% 50% / var(--d) var(--d); mask: radial-gradient(circle, #000 calc(var(--r) * 1%), #0000 calc(var(--r) * 1% + 1px)) 50% 50% / var(--d) var(--d); }
```
```js
q('.m').innerHTML = pic(10)
scene(3).fromTo('.m', { '--r': 3 }, { '--r': 101, duration: 1, ease: 'power1.in' }, 0).fromTo('.m img', { scale: 1.6 }, { scale: 1, duration: 1, ease: 'power2.out' }, 0)
```

### 30. Diagonal shards
Six slanted slices shoot in from opposite ends and lock together with a flash of colour in the seams.

**How:** parallelogram clips that share exact edges. Odd and even slices travel in opposite directions.
```css
.i { position: absolute; inset: 0; --a: calc(var(--i) * 20% - 20%); clip-path: polygon(calc(var(--a) + 20%) 0, calc(var(--a) + 40.05%) 0, calc(var(--a) + 20.05%) 100%, var(--a) 100%); } .stage { background: var(--hot); }
```
```js
const s = make(6, () => pic(11)), tl = scene(3)
gsap.set(stage, { backgroundColor: ink })
s.forEach((e, i) => tl.fromTo(e, { yPercent: i % 2 ? 110 : -110, xPercent: i % 2 ? -22 : 22 }, { yPercent: 0, xPercent: 0, duration: 0.8, ease: 'expo.out' }, i * 0.1))
tl.fromTo(stage, { backgroundColor: hot }, { backgroundColor: ink, duration: 0.6, immediateRender: false }, 0.5)
  .fromTo(qa('img'), { scale: 1.12 }, { scale: 1, duration: 0.6, ease: 'power2.out' }, 0.7)
```

### 31. Safe dial
A round picture is cut into rings, each turned to a wrong angle. They click into place one after another.

**How:** nested circles, each rotated on its own, each containing the picture at the same place.
```css
.i { grid-area: 1/1; width: 84vmin; height: 84vmin; border-radius: 50%; overflow: clip; clip-path: circle(calc((7 - var(--i)) * 7.1429%)); }
```
```js
const r = make(7, () => pic(0)), tl = scene(3)
r.forEach((e, i) => tl.fromTo(e, { rotation: (i % 2 ? -1 : 1) * (200 - i * 14) }, { rotation: 0, duration: 0.7, ease: 'back.out(1.3)' }, i * 0.11))
tl.fromTo(r, { scale: 0.72 }, { scale: 1, duration: 1.3, ease: 'power2.inOut' }, 0)
```

### 32. Heavy curtain
A velvet panel lifts. Its hem bends up in the middle, as if somebody pulled it from the centre.

**How:** a clip path whose bottom edge is one quadratic curve. The bend is largest halfway.
```html
<div class="fill m"></div><div class="fill c"><h2>Act two</h2></div>
```
```css
.c { background: var(--hot); color: var(--ink); display: grid; place-items: center; }
```
```js
q('.m').innerHTML = pic(3)
follow(3, (p) => {
  const e = ease(p), W = stage.clientWidth, H = stage.clientHeight, y = H * (1 - e) * 1.0, bend = Math.sin(e * Math.PI) * H * 0.45
  q('.c').style.clipPath = `path("M0 0 H${W} V${y + bend * 0.25} Q${W / 2} ${y - bend} 0 ${y + bend * 0.25} Z")`
  q('h2').style.transform = `translateY(${-e * 60}vh)`
  q('.m img').style.transform = `scale(${1.35 - e * 0.35}) translateY(${(1 - e) * 10}%)`
})
```

### 33. Scan line
A bright line passes over a grey technical drawing, and everything behind it becomes real.

**How:** two layers of the same picture split at one x. The line is drawn at the split.
```html
<div class="fill w"></div><div class="fill r"></div><b></b>
```
```css
.w img { filter: grayscale(1) invert(1) contrast(1.6) brightness(.42); } .w::after { content: ''; position: absolute; inset: 0; background: repeating-linear-gradient(#ff5a1f33 0 1px, #0000 1px 5vmin), repeating-linear-gradient(90deg, #ff5a1f33 0 1px, #0000 1px 5vmin); } b { position: absolute; top: 0; bottom: 0; left: 0; width: 3px; background: var(--hot); box-shadow: 0 0 30px 6px var(--hot); }
```
```js
q('.w').innerHTML = pic(2); q('.r').innerHTML = pic(2)
follow(3, (p) => {
  const x = lerp(-1, 101, p)
  q('.r').style.clipPath = `inset(0 ${100 - x}% 0 0)`
  q('b').style.transform = `translateX(${x}vw)`
  q('.r img').style.transform = q('.w img').style.transform = `scale(${1.15 - p * 0.15})`
})
```

### 34. Clock hand
A hand sweeps one full turn and wipes the old picture into the new one behind it.

**How:** a conic-gradient mask with the angle in a variable. The hand is rotated by the same angle.
```html
<div class="fill u"></div><div class="fill o"></div><b></b>
```
```css
.o { -webkit-mask: conic-gradient(#000 var(--a), #0000 calc(var(--a) + .3deg)); mask: conic-gradient(#000 var(--a), #0000 calc(var(--a) + .3deg)); } b { position: absolute; left: 50%; bottom: 50%; width: 3px; margin-left: -1.5px; height: 80vmax; background: var(--hot); transform-origin: 50% 100%; }
```
```js
q('.u').innerHTML = pic(6); q('.o').innerHTML = pic(5)
scene(3)
  .fromTo('.o', { '--a': '0deg' }, { '--a': '360deg', duration: 1, ease: 'power1.inOut' }, 0)
  .fromTo('b', { rotation: 0 }, { rotation: 360, duration: 1, ease: 'power1.inOut' }, 0)
  .to('b', { scaleY: 0, duration: 0.08 }, 1)
```

### 35. Mosaic assembly
Scattered tiles of a photograph fly in and settle, the centre first, like a puzzle solving itself.

**How:** every tile knows its home. Delay grows with the distance from the centre.
```html
<div class="g"></div>
```
```css
.g { display: grid; grid-template: repeat(6, 1fr) / repeat(8, 1fr); width: min(84vw, 128vh); aspect-ratio: 1.6; } .i { margin: -.3px; }
```
```js
const src = pic(0).match(/src="([^"]+)"/)[1], tl = scene(3)
make(48, '', 'i', q('.g')).forEach((e, i) => {
  const x = i % 8, y = Math.floor(i / 8), d = Math.hypot(x - 3.5, y - 2.5)
  e.style.background = `url("${src}") ${(x / 7) * 100}% ${(y / 5) * 100}% / 800% 600%`
  tl.from(e, { x: rand(-60, 60) + 'vw', y: rand(-70, 70) + 'vh', rotation: rand(-180, 180), scale: rand(0.3, 1.6), opacity: 0, duration: 0.8, ease: 'power3.out' }, d * 0.12)
})
```

### 36. Frames in frames
The same picture sits inside itself eight times. The frames slide into register and become one.

**How:** nested insets. Each frame's picture counter-scales, so all frames show a different crop until the end.
```css
.i { position: absolute; inset: calc(var(--i) * 6%); overflow: clip; outline: 1px solid #0e0d0b; } .i img { position: absolute; width: 100vw; height: 100svh; max-width: none; left: calc(var(--i) * -6vw); top: calc(var(--i) * -6svh); }
```
```js
const f = make(8, () => pic(9)), tl = scene(3)
f.forEach((e, i) => {
  tl.fromTo(e, { rotation: i * 7, scale: 1 - i * 0.02 }, { rotation: 0, scale: 1, duration: 1, ease: 'power3.inOut' }, i * 0.02)
    .fromTo(e.firstChild, { scale: 1 + i * 0.22 }, { scale: 1, duration: 1, ease: 'power3.inOut' }, i * 0.02)
})
```

### 37. Corner peel
The bottom corner lifts and the page peels away diagonally, with a shaded back side.

**How:** fold along the line `x + y = s`. The sheet is clipped at the line and the corner is mirrored over it.
```html
<div class="fill u"></div><div class="fill o"></div><svg class="fill"><defs><linearGradient id="pl" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#8d857a"/><stop offset=".35" stop-color="#fffaf0"/><stop offset="1" stop-color="#d8cfc0"/></linearGradient></defs><polygon fill="url(#pl)"/></svg>
```
```css
svg { width: 100%; height: 100%; filter: drop-shadow(-10px -10px 18px #0009); }
```
```js
q('.u').innerHTML = pic(7); q('.o').innerHTML = pic(8)
const poly = q('polygon'), g = q('linearGradient')
follow(3, (p) => {
  const W = stage.clientWidth, H = stage.clientHeight, s = lerp(W + H, -60, p)
  // where the fold line meets the sheet
  const a = s > W ? [W, s - W] : [s, 0], b = s > H ? [s - H, H] : [0, s]
  const keep = [[0, 0], ...(s > W ? [[W, 0]] : []), a, b, ...(s > H ? [[0, H]] : [])]
  const gone = [a, ...(s > W ? [] : [[W, 0]]), [W, H], ...(s > H ? [] : [[0, H]]), b]
  q('.o').style.clipPath = s > 0 ? `polygon(${keep.map(([x, y]) => `${x}px ${y}px`)})` : 'inset(100%)'
  poly.setAttribute('points', gone.map(([x, y]) => `${s - y},${s - x}`).join(' ')) // mirror over x + y = s
  const k = Math.min(260, (W + H - s) / 2.2)
  for (const [n, v] of Object.entries({ x1: s / 2, y1: s / 2, x2: s / 2 - k, y2: s / 2 - k })) g.setAttribute(n, v)
})
```

### 38. Barcode
Thin bars of random width rise from a line, widen, and add up to a complete picture.

**How:** random widths that sum to 100%. Each bar is a window, so growing the bars completes the picture.
```css
.i { position: absolute; top: 0; bottom: 0; overflow: clip; } .i img { position: absolute; top: 0; width: 100vw; height: 100svh; max-width: none; }
```
```js
const n = 26, w = Array.from({ length: n }, () => rand(0.3, 2)), sum = w.reduce((a, b) => a + b)
const bars = make(n, () => pic(1)), tl = scene(3)
let x = 0
bars.forEach((e, i) => {
  const k = (w[i] / sum) * 100
  Object.assign(e.style, { left: `${x}%`, width: `calc(${k}% + .6px)` })
  e.firstChild.style.left = `${-x}vw`
  x += k
  tl.fromTo(e, { clipPath: 'inset(49.8% 42% 49.8% 42%)' }, { clipPath: `inset(${rand(8, 34)}% 38% ${rand(8, 34)}% 38%)`, duration: 0.45, ease: 'power2.out' }, rand(0, 0.25))
    .to(e, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.5, ease: 'power3.inOut' }, 0.7 + (i / n) * 0.3)
})
```

### 39. Living window
A soft blob, never the same shape twice, swims across the screen and swallows it.

**How:** a smooth closed path through ten points whose radii are three added sine waves.
```html
<div class="fill m"></div><h2 class="over">Alive</h2>
```
```css
h2 { mix-blend-mode: difference; color: #fff; }
```
```js
q('.m').innerHTML = pic(0)
follow(3, (p) => {
  const W = stage.clientWidth, H = stage.clientHeight, e = Math.pow(p, 2.2), R = lerp(0.2, 1.05, e) * Math.hypot(W, H) * 0.62
  const cx = W * lerp(0.24, 0.5, ease(p)), cy = H * (0.5 + Math.sin(p * 6) * 0.16 * (1 - p)), n = 10
  const pt = Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2, r = R * (1 + (Math.sin(a * 2 + p * 9) * 0.16 + Math.sin(a * 3 - p * 13) * 0.1) * (1 - p * 0.7)); return [cx + Math.cos(a) * r, cy + Math.sin(a) * r] })
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], s = mid(pt[n - 1], pt[0])
  q('.m').style.clipPath = `path("M${s} ${pt.map((a, i) => `Q${a} ${mid(a, pt[(i + 1) % n])}`).join(' ')}Z")`
  q('.m img').style.transform = `scale(${1.3 - p * 0.3})`
  q('h2').style.opacity = 1 - part(p, 0.5, 0.75)
})
```

### 40. Kaleidoscope
Twelve mirrored wedges spin into patterns, then every mirror turns to the same side and it is a photo.

**How:** wedge clips around the centre. Each wedge rotates its picture. The last third turns all angles to zero.
```css
.i { position: absolute; inset: -25vmax; } .i img { position: absolute; inset: 25vmax; width: calc(100% - 50vmax); height: calc(100% - 50vmax); }
```
```js
const n = 12, s = make(n, () => pic(2))
s.forEach((e, i) => {
  const a = (i / n) * Math.PI * 2, b = ((i + 1.03) / n) * Math.PI * 2, r = 90
  e.style.clipPath = `polygon(50% 50%, ${50 + Math.cos(a) * r}% ${50 + Math.sin(a) * r}%, ${50 + Math.cos(b) * r}% ${50 + Math.sin(b) * r}%)`
})
follow(4, (p) => s.forEach((e, i) => {
  const k = 1 - ease(part(p, 0.55, 1)), flip = i % 2 ? -1 : 1
  e.firstChild.style.transform = `rotate(${(i * 30 + p * 200 * flip) * k}deg) scale(${1 + k * 0.9}, ${lerp(1, flip, k) * (1 + k * 0.9)}) translate(${k * 12}%, ${k * 9}%)`
}))
```

## WebGL pictures

Every one of these is a single `fx(uv)` function run by the `shader` helper. `p` is the scroll progress, `v` the scroll speed, `t` the time, `A` and `B` the two pictures.

### 41. Liquid change
One picture turns liquid, slides through itself and hardens as the next.
```js
shader(3, `vec4 fx(vec2 u){
  float n = fbm(u*3.+p*.6), m = smoothstep(0., 1., clamp(p*2.2 - n*1.2, 0., 1.));
  vec2 d = (vec2(fbm(u*4.), fbm(u*4.+9.)) - .5) * .9;
  return mix(A(u + d*m), B(u - d*(1.-m)), m);
}`, { img: [0, 1] })
```

### 42. Stone in water
A drop lands. Its ring bends the old picture as it passes, and the new one is behind it.
```js
shader(3, `vec4 fx(vec2 u){
  vec2 c = (u-vec2(.5,.45))*vec2(r.x/r.y,1.); float d = length(c), R = p*1.2-.12;
  float w = d-R, ring = sin(w*46.)*exp(-w*w*70.)*(1.-p*.5);
  vec2 k = normalize(c+1e-5)*ring*.055;
  vec4 col = mix(B(u+k), A(u+k), smoothstep(-.012,.012,w));
  return col + ring*.22;
}`, { img: [2, 3] })
```

### 43. Pixel melt
Columns of pixels lose their grip and run down, each at its own speed, over the next picture.
```js
shader(3, `vec4 fx(vec2 u){
  float x = floor(u.x*r.x/7.)/r.x*7., s = noise(vec2(x*9.,2.))*.6 + hash(vec2(floor(u.x*r.x/7.),3.))*.4;
  float drop = pow(max(0., p*2.1 - s), 1.6)*1.3;
  float y = u.y + drop, melt = smoothstep(0., .35, drop);
  vec4 a = A(vec2(u.x, mix(y, min(y, 1.)*.4 + .6*u.y + drop*.4, melt)));
  return mix(a + melt*vec4(.35,.1,0.,0.), B(u), step(1., y));
}`, { img: [4, 5] })
```

### 44. Resolution swap
The picture falls to a handful of giant pixels and comes back up in full detail as another one.
```js
shader(3, `vec4 fx(vec2 u){
  float k = 1.-abs(p*2.-1.), s = mix(r.x, 9., pow(k, .22)); vec2 g = vec2(s, s*r.y/r.x);
  vec2 q = k<.002 ? u : (floor(u*g)+.5)/g;
  float cell = hash(floor(u*g)); // cells do not all change at once
  vec4 c = mix(A(q), B(q), step(.5 + (cell-.5)*.24*k, p));
  vec2 f = fract(u*g); float edge = step(.04, f.x)*step(.04, f.y);
  return c * mix(1., mix(.72, 1., edge), smoothstep(.6, .95, k));
}`, { img: [6, 7] })
```

### 45. Reeded glass
The photo stands behind fluted glass. The ribs widen, bend less and less, and the glass is gone.
```js
shader(3, `vec4 fx(vec2 u){
  float k = 1.-smoothstep(.0,.95,p), n = mix(5., 34., k), f = fract(u.x*n)-.5;
  vec2 q = u + vec2(-f*.16*k, 0.);
  vec3 c; for(int i=0;i<3;i++){ float o = float(i-1)*.012*k*f*2.; c[i] = A(q+vec2(o,0.))[i]; }
  float shine = smoothstep(.32,.5,f)*.32 - smoothstep(-.34,-.5,f)*.3;
  return vec4(c + shine*k, 1.);
}`, { img: [8] })
```

### 46. Prism
White light is taken apart: the colours start as separate pictures and meet in the middle.
```js
shader(3, `vec4 fx(vec2 u){
  float k = pow(1.-p, 1.6); vec3 c = vec3(0.), w = vec3(0.);
  for(int i=0;i<18;i++){ float s = float(i)/17.-.5;
    vec3 h = clamp(vec3(1.-abs(s+.5)*2.4, 1.-abs(s)*2.4, 1.-abs(s-.5)*2.4), 0., 1.);
    vec2 d = rot(k*2.)*vec2(s*k*.55, s*k*.12); c += A((u-.5)*(1.-k*.2)+.5+d).rgb*h; w += h; }
  return vec4(c/w, 1.);
}`, { img: [1] })
```

### 47. Burning photo
The print catches fire at one corner. A glowing edge eats through it and leaves the next print.
```js
shader(3, `vec4 fx(vec2 u){
  float n = fbm(u*vec2(r.x/r.y,1.)*5.)*.55 + length(u-vec2(.05,.02))*.55, e = n - p*1.3 + .06;
  float glow = exp(-abs(e)*42.), char_ = smoothstep(.0,.16,e);
  vec4 a = A(u); a.rgb *= mix(.12, 1., char_);
  vec3 fire = mix(vec3(1.,.25,.02), vec3(1.,.9,.45), exp(-abs(e)*110.));
  return vec4(mix(B(u).rgb, a.rgb, smoothstep(-.004,.004,e)) + fire*glow*1.5*step(.001,p)*step(p,.999), 1.);
}`, { img: [10, 11] })
```

### 48. Vortex
Both pictures are pulled into the same drain. One goes down, the other comes up.
```js
shader(3, `vec4 fx(vec2 u){
  vec2 c = (u-.5)*vec2(r.x/r.y,1.); float d = length(c), k = sin(p*3.14159);
  c = rot(k*7.*exp(-d*2.2)*(p<.5?1.:-1.))*c * (1. + k*.35*(1.-d));
  vec2 q = c/vec2(r.x/r.y,1.)+.5;
  return mix(A(q), B(q), smoothstep(.42,.58,p + (d-.4)*.12)) * (1.-k*.75*exp(-d*7.));
}`, { img: [1, 4] })
```

### 49. Newsprint
Big ink dots at an angle. The dots get finer and finer, and finally the photograph takes over.
```js
shader(3, `vec4 fx(vec2 u){
  float s = mix(38., 5., pow(p,.6)); vec2 g = rot(.5)*(u*r)/s, i = floor(g)+.5, q = (rot(-.5)*i*s)/r;
  float l = luma(A(q).rgb), d = length(fract(g)-.5), ink = smoothstep(.06,-.06, d - sqrt(1.-l)*.72);
  vec3 dots = mix(vec3(.95,.92,.86), mix(vec3(1.,.35,.12), vec3(.06), smoothstep(.0,.5,p)), ink);
  return mix(vec4(dots,1.), A(u), smoothstep(.68,.98,p));
}`, { img: [3] })
```

### 50. Glass ball
A solid glass ball rolls over the page. Inside it the world is upside down, bent and in colour.
```js
shader(4, `vec4 fx(vec2 u){
  float as = r.x/r.y; vec2 c = vec2(mix(-.35, as+.35, p), .5 + sin(p*9.)*.12), q = u*vec2(as,1.) - c;
  float R = min(.34, as*.3), d = length(q)/R; vec4 bg = A(u);
  bg = mix(vec4(vec3(luma(bg.rgb))*.38,1.), bg, smoothstep(0.,.04, c.x - u.x*as));
  if(d > 1.) return bg * (1. - .45*exp(-(d-1.)*7.));
  float z = sqrt(1.-d*d); vec2 b = rot(-p*8.)*q*0. + q*(.35+z*.55)*-1.;
  vec3 col; for(int i=0;i<3;i++) col[i] = A((c + b*(1.+float(i)*.035))/vec2(as,1.))[i];
  float hi = pow(max(0., dot(normalize(vec3(q/R,z)), normalize(vec3(-.5,.6,.7)))), 40.);
  return vec4(col*(1.12-.55*pow(d,5.)) + hi*.9 + pow(d,9.)*.25, 1.);
}`, { img: [2] })
```

### 51. Smoke
Smoke climbs from the floor, hides everything, thins out, and the room has changed.
```js
shader(3, `vec4 fx(vec2 u){
  vec2 q = u*vec2(r.x/r.y,1.)*2.2; float n = fbm(q + vec2(t*.05, -t*.12) + fbm(q*1.7 - t*.07)*1.4);
  float rise = smoothstep(0., .5, p*2.3 - u.y*1.05 - .1 + (n-.5)*.9), clear = smoothstep(.0, .6, p*2.3 - 1.3 - (n-.5)*1.1);
  vec3 smoke = mix(vec3(.10,.09,.085), vec3(.93,.88,.8), smoothstep(.25,.8,n));
  vec4 pic = mix(A(u), B(u), step(.55,p));
  return vec4(mix(pic.rgb, smoke, rise*(1.-clear)), 1.);
}`, { img: [5, 6], always: true })
```

### 52. Pencil to photo
A quick pencil sketch gets cross-hatched, shaded, and finally coloured in.
```js
shader(4, `float L(vec2 u){ return luma(A(u).rgb); }
vec4 fx(vec2 u){
  vec2 e = 1.6/r; float gx = L(u+vec2(e.x,0.))-L(u-vec2(e.x,0.)), gy = L(u+vec2(0.,e.y))-L(u-vec2(0.,e.y));
  float line = smoothstep(.04,.22, length(vec2(gx,gy))), l = L(u), h = 0.; vec2 q = u*r;
  q += (vec2(noise(q*.03),noise(q*.03+5.))-.5)*7.;
  float a = part_(p,.0,.35), b = part_(p,.2,.5), c = part_(p,.35,.65);
  h += (1.-smoothstep(.8,1.9,abs(mod(q.x+q.y,9.)-4.5)))*step(l,.72*a);
  h += (1.-smoothstep(.8,1.9,abs(mod(q.x-q.y,9.)-4.5)))*step(l,.48*b);
  h += (1.-smoothstep(.8,1.9,abs(mod(q.x,8.)-4.)))*step(l,.26*c);
  float grain = noise(u*r*.9)*.35+.65;
  vec3 paper = vec3(.95,.92,.86) - clamp(line*1.1+h*.62,0.,1.)*grain*.82;
  float w = smoothstep(0.,.25, p*1.5-.62 - fbm(u*4.)*.6);
  return vec4(mix(paper, A(u).rgb, w), 1.);
}`.replace(/part_\(p,(.*?),(.*?)\)/g, 'clamp((p-$1)/($2-$1),0.,1.)'), { img: [7] })
```

### 53. Silk banner
The picture is printed on cloth. It ripples with folds and light, then is pulled tight.
```js
shader(3, `vec4 fx(vec2 u){
  float k = pow(1.-p, 1.3), x = u.x*7.+u.y*2.2, w = p*16.+t*.8;
  float h = sin(x-w)*.6 + sin(x*2.1-w*1.4+u.y*3.)*.3, s = cos(x-w)*.6 + cos(x*2.1-w*1.4+u.y*3.)*.55;
  vec2 q = (u-.5)*(1.+k*.16)+.5 + vec2(s*.022, h*.045)*k;
  float in_ = step(0.,q.x)*step(q.x,1.)*step(0.,q.y)*step(q.y,1.);
  return mix(vec4(.055,.05,.043,1.), A(q)*(1.+s*.62*k), in_);
}`, { img: [8], always: true })
```

### 54. Heat camera
A thermal camera view. A hot band sweeps up and leaves the normal picture under it.
```js
shader(3, `vec3 heat(float l){ return clamp(vec3(l*2.4-.35, l*2.6-1.25, sin(l*5.)*.75+max(0.,l*5.-4.)), 0., 1.); }
vec4 fx(vec2 u){
  float e = u.y - p*1.25 + .12 + sin(u.x*9.+p*7.)*.02, l = luma(A(u + vec2(sin(u.y*60.+p*40.)*.002,0.)).rgb);
  vec3 h = heat(l*.75 + exp(-abs(e)*9.)*.45) * (.86+.14*sin(u.y*r.y*1.4));
  return vec4(mix(A(u).rgb, h, smoothstep(-.03,.03,e)) + vec3(1.,.5,.15)*exp(-abs(e)*60.)*step(p,.99), 1.);
}`, { img: [9] })
```

### 55. LED wall
You stand with your nose against a giant screen and see only lamps. Step back: it is a picture.
```js
shader(4, `vec4 fx(vec2 u){
  float z = pow(1.-p, 2.), s = mix(3., 74., z); vec2 c = vec2(.42,.56), q = (u-c)*mix(1., .16, z)+c;
  vec2 g = u*r/s, f = fract(g)-.5, id = (floor(g)+.5)*s/r; vec3 col = A((id-c)*mix(1.,.16,z)+c).rgb;
  float sub = f.x*3.; vec3 lamp = vec3(smoothstep(.42,.2,length(vec2(sub+1.,f.y*1.2))), smoothstep(.42,.2,length(vec2(sub,f.y*1.2))), smoothstep(.42,.2,length(vec2(sub-1.,f.y*1.2))));
  vec3 led = col*lamp*2.1 + col*.09;
  return vec4(mix(led, A(q).rgb, smoothstep(.6,.96,p)), 1.);
}`, { img: [1] })
```

### 56. Honeycomb
Hexagons flip over one by one in a loose wave, with a bright rim while they turn.
```js
shader(3, `vec4 fx(vec2 u){
  vec2 q = u*vec2(r.x/r.y,1.)*9., s = vec2(1.,1.7320508), a = mod(q,s)-s*.5, b = mod(q-s*.5,s)-s*.5;
  vec2 g = dot(a,a)<dot(b,b) ? a : b, id = (q-g)/9./vec2(r.x/r.y,1.);
  float w = clamp((p*1.32 - (id.x*.6+id.y*.3) - hash(floor(id*97.))*.12)*4., 0., 1.), c = abs(cos(w*3.14159));
  vec2 m = id + g*vec2(1./max(c,.02),1.)/9./vec2(r.x/r.y,1.);
  vec2 ag = abs(g*vec2(1./max(c,.02),1.)); float hex = max(ag.x, dot(ag, vec2(.5,.8660254)));
  vec4 col = w<.5 ? A(m) : B(m); float turn = sin(w*3.14159);
  col.rgb = col.rgb*(1.-turn*.5) + vec3(1.,.35,.12)*smoothstep(.40,.5,hex)*turn;
  return mix(vec4(.03,.028,.025,1.), col, w<=0.||w>=1. ? 1. : smoothstep(.505,.49,hex));
}`, { img: [2, 11] })
```

### 57. Warp jump
A zoom so fast that the picture becomes streaks of light. You arrive somewhere else.
```js
shader(3, `vec4 fx(vec2 u){
  float k = sin(p*3.14159), z = p<.5 ? 1.-ease_(p*2.)*.75 : 1.9-ease_(p*2.-1.)*.9; vec2 c = u-.5; vec3 s = vec3(0.); float w = 0.;
  float j = hash(u*r+p);
  for(int i=0;i<20;i++){ float f = (float(i)+j)/20.; vec2 q = c*z*(1.-f*k*.62)+.5; s += mix(A(q).rgb, B(q).rgb, smoothstep(.44,.56,p)); w += 1.; }
  float a = atan(c.y,c.x), ray = pow(noise(vec2(a*26., p*9.)), 5.)*k*k*length(c)*1.1;
  return vec4(s/w + ray*vec3(1.,.72,.5), 1.);
}`.replace(/ease_\((.*?)\)/g, 'smoothstep(0.,1.,$1)'), { img: [2, 9] })
```

### 58. Paper folds
The picture is folded like a leaflet. The creases open and the shadows in them disappear.
```js
shader(3, `vec4 fx(vec2 u){
  float k = 1.-smoothstep(0.,1.,p), n = 6., w = mix(1., .34, k);
  float x = (u.x-.5)/w+.5; if(x<0.||x>1.) return vec4(.055,.05,.043,1.);
  float i = floor(x*n), f = fract(x*n), side = mod(i,2.), d = side<.5 ? f : 1.-f;
  float y = (u.y-.5)*(1.+ (d-.5)*.26*k)*(1.+k*.18)+.5; if(y<0.||y>1.) return vec4(.055,.05,.043,1.);
  float lit = side<.5 ? 1.08 : .5; vec3 c = A(vec2(x,y)).rgb*mix(1., lit, k) * (1.-k*.35*(1.-d));
  return vec4(c, 1.);
}`, { img: [8] })
```

### 59. Marbled ink
No picture at all: ink folding into itself on water. Scrolling stirs it.
```html
<h2 class="over">Stir</h2>
```
```css
h2 { z-index: 1; font-size: 22vw; mix-blend-mode: overlay; color: #fff; }
```
```js
shader(4, `vec4 fx(vec2 u){
  vec2 q = u*vec2(r.x/r.y,1.)*1.9; float T = t*.05 + p*2.6;
  vec2 a = vec2(fbm(q+T), fbm(q+vec2(5.2,1.3)-T)), b = vec2(fbm(q+3.6*a+vec2(1.7,9.2)), fbm(q+3.6*a+vec2(8.3,2.8)+T*.6));
  float f = fbm(q+3.8*b), l = smoothstep(.46,.5,fract(f*7.))*smoothstep(.98,.9,fract(f*7.));
  vec3 c = mix(vec3(.06,.05,.045), vec3(1.,.35,.12), smoothstep(.3,.75,f)); c = mix(c, vec3(.94,.9,.84), smoothstep(.45,.9,b.y)*.85);
  return vec4(mix(c*.72, c, l) + v*v*.15, 1.);
}`, { img: [], always: true })
```

### 60. Planet to page
The picture is a planet turning in the dark. It unrolls into a flat, full page.
```js
shader(4, `vec4 fx(vec2 u){
  float as = r.x/r.y, k = smoothstep(.45,1.,p); vec2 c = (u-.5)*vec2(as,1.); float R = mix(.38, 2.6, pow(k,1.5)), d = length(c)/R;
  vec4 space = vec4(vec3(.035,.032,.03) + step(.9975,hash(floor(u*r/2.)))*.6*(1.-k), 1.);
  if(d>1.) return space + vec4(1.,.4,.15,0.)*exp(-(d-1.)*9.)*.35*(1.-k);
  float z = sqrt(1.-d*d); vec2 ll = vec2(atan(c.x/R, z), asin(clamp(c.y/R,-1.,1.)));
  vec2 s = vec2(abs(fract(ll.x/6.2832+.25+p*.8)*2.-1.), ll.y/3.14159+.5);
  vec2 q = mix(s, u, k); float lit = clamp(dot(normalize(vec3(c/R,z)), normalize(vec3(-.6,.5,.65))),0.,1.);
  return vec4(A(q).rgb*mix(.08+lit*1.25, 1., k), 1.);
}`, { img: [5] })
```

### 61. Picture tunnel
You travel down a round tunnel whose walls are the photograph, towards the light at the end.
```js
shader(4, `vec4 fx(vec2 u){
  float as = r.x/r.y; vec2 c = (u-.5)*vec2(as,1.) + vec2(sin(p*7.),cos(p*5.))*.07*(1.-p); float d = length(c), a = atan(c.y,c.x)/6.2832;
  float z = .22/max(d,.001); vec2 q = vec2(abs(fract(a*2.+z*.08)*2.-1.), abs(fract(z*.5+p*3.)*2.-1.));
  vec3 w = A(q).rgb * clamp(d*2.6,0.,1.), light = vec3(1.,.86,.7);
  float hole = pow(p,3.)*1.35; w += light*exp(-max(0.,d-hole)*mix(26.,7.,p))*smoothstep(.05,.3,p);
  return vec4(mix(w, B(u).rgb, smoothstep(.0,.25, hole-d-.05)), 1.);
}`, { img: [6, 2] })
```

### 62. Flood line
Water rises over the picture. Below the surface everything sways, turns green and catches light.
```js
shader(3, `vec4 fx(vec2 u){
  float y = p*1.12-.06 + sin(u.x*8.+t*1.3+p*9.)*.012 + sin(u.x*19.-t*2.)*.005, d = y-u.y;
  if(d<0.) return A(u) * (1.-.25*exp(d*30.));
  vec2 q = u + vec2(sin(u.y*32.+t*1.6)*.008, sin(u.x*24.+t*1.1)*.006)*min(1.,d*6.);
  float n = noise(q*vec2(16.,10.)+t*.5), m = noise(q*vec2(16.,10.)-t*.42+4.), ca = pow(1.-abs(n-m),14.);
  vec3 c = A(q).rgb; c = mix(c, vec3(.02,.26,.27), min(.72, .24+d*.6)) + ca*vec3(.35,.6,.5)*exp(-d*2.2);
  return vec4(c + exp(-d*150.)*.55, 1.);
}`, { img: [7], always: true })
```

### 63. Signal repair
A broken broadcast: torn blocks, wrong colours, rolling lines. It heals block by block.
```js
shader(3, `vec4 fx(vec2 u){
  float k = 1.-smoothstep(.05,.95,p), s = floor(p*46.); vec2 b = floor(u*vec2(14.,22.)); float h = hash(b+s), row = hash(vec2(floor(u.y*38.),s));
  float bad = step(1.-k*.55, h), tear = step(1.-k*.4,row)*(row-.5)*.6; vec2 q = u + vec2(tear + bad*(hash(b+s+3.)-.5)*.35, bad*(hash(b-s)-.5)*.2);
  float c = (.004+bad*.05)*k; vec3 o = vec3(A(fract(q+vec2(c*3.,0.))).r, A(fract(q)).g, A(fract(q-vec2(c*3.,0.))).b);
  o = mix(o, o.brg*1.25, bad*step(.5,hash(b*3.+s))); o *= 1.-.22*k*step(.5,fract(u.y*r.y*.25)); o += (hash(u*r+s)-.5)*.32*k;
  return vec4(o,1.);
}`, { img: [8] })
```

### 64. Contour map
The photograph is drawn as height lines on a map. Colour floods the valleys, then the peaks.
```js
shader(4, `float H(vec2 u){ float s=0.; for(int i=0;i<9;i++){ vec2 o = vec2(mod(float(i),3.)-1., floor(float(i)/3.)-1.)*5./r; s += luma(A(u+o).rgb); } return s/9.*.8 + fbm(u*4.)*.35; }
vec4 fx(vec2 u){
  float h = H(u), n = 13., f = h*n, e = 1.2/r.x*0.; vec2 d = 1.2/r; float g = length(vec2(H(u+vec2(d.x,0.))-h, H(u+vec2(0.,d.y))-h))*n;
  float l = 1.-smoothstep(0., 1.6, abs(fract(f-.5)-.5)/max(g,.004)), draw = smoothstep(-.02,.02, p*2.2 - (1.-u.y)*.7 - h*.35);
  vec3 map = mix(vec3(.055,.05,.043), mix(vec3(.94,.91,.85), vec3(1.,.35,.12), step(.5,fract(floor(f)*.2))), l*draw*step(.002,p));
  float fill = smoothstep(-.03,.03, (p-.42)*2.4 - h*1.15);
  return vec4(mix(map, A(u).rgb, fill), 1.);
}`, { img: [7] })
```

### 65. Silk light
Soft folds of coloured light, like a silk sheet with a lamp behind it, turning from ember to pearl.
```html
<h2 class="over">Slow light</h2>
```
```css
h2 { z-index: 1; }
```
```js
shader(4, `vec4 fx(vec2 u){
  vec2 q = u*vec2(r.x/r.y,1.); float T = t*.12+p*4., s = 0.;
  for(int i=0;i<6;i++){ float k = float(i)+1.; q += vec2(sin(q.y*1.7*k+T+k), cos(q.x*1.4*k-T*.8+k*2.))/k*.32; s += sin(q.x*2.+q.y*3.)/k; }
  float f = .5+.5*sin(s*1.6+q.x*2.), g = pow(f, 3.);
  vec3 a = mix(vec3(.05,.02,.02), vec3(1.,.32,.08), f), b = mix(vec3(.16,.13,.2), vec3(.97,.86,.76), f);
  return vec4(mix(a,b,smoothstep(.2,.95,p+u.x*.25-.12))*(.55+g*.6) + (hash(u*r)-.5)*.025, 1.);
}`, { img: [], always: true })
```

## Depth and 3D

All of these are plain CSS 3D. The stage has `perspective: 1200px`; the class `d3` keeps children in 3D space.

### 66. Rooms in a cube
Four pictures are the walls of a cube. It turns a quarter at a time and leans back between rooms.
```html
<div class="cube d3"></div>
```
```css
.cube { --s: min(62vw, 62vh); position: relative; width: var(--s); height: var(--s); } .i { position: absolute; inset: 0; transform: rotateY(calc(var(--i) * 90deg)) translateZ(calc(var(--s) / 2)); backface-visibility: hidden; } .i::after { content: ''; position: absolute; inset: 0; background: #000; opacity: var(--d, 0); }
```
```js
const f = make(4, (i) => pic(i), 'i', q('.cube')), tl = scene(5)
gsap.set('.cube', { z: () => -q('.cube').offsetWidth / 2 })
for (let i = 1; i < 4; i++) tl.to('.cube', { rotationY: -90 * i, duration: 1, ease: 'power3.inOut' }, i * 1.15 - 0.9)
  .to('.cube', { keyframes: { rotationX: [0, -14, 0], scale: [1, 0.82, 1] }, duration: 1 }, i * 1.15 - 0.9)
  .to(f[i - 1], { '--d': 0.75, duration: 0.8 }, i * 1.15 - 0.9).fromTo(f[i], { '--d': 0.75 }, { '--d': 0, duration: 0.8 }, i * 1.15 - 0.7)
```

### 67. Winning hand
A closed deck fans open like a hand of cards, one is drawn, and it turns to face you.
```css
.i { grid-area: 1/1; width: min(30vw, 38vh); aspect-ratio: .7; border-radius: 1vw; overflow: clip; border: 6px solid #f6f1e7; transform-origin: 50% 130%; }
```
```js
const c = make(9, (i) => pic(i)), tl = scene(4)
c.forEach((e, i) => tl.fromTo(e, { rotation: 0, y: i * -1.5 }, { rotation: (i - 4) * 11, y: 0, duration: 0.8, ease: 'back.out(1.4)' }, 0.05 + i * 0.02))
tl.to(c[6], { yPercent: -28, duration: 0.4, ease: 'power2.out' }, 1)
  .set(c[6], { zIndex: 9 }, 1.38)
  .to(c[6], { rotation: 0, yPercent: 44, scale: 1.55, rotationY: 360, duration: 0.8, ease: 'power2.inOut' }, 1.4)
  .to(c.filter((_, i) => i !== 6), { yPercent: 150, rotation: (i) => (i - 4) * 20, duration: 0.7, ease: 'power2.in', stagger: 0.02 }, 1.35)
```

### 68. Stadium flip
A wall of tiles flips over in a wave from one corner, like a crowd holding up cards.
```html
<div class="g d3"></div>
```
```css
.g { display: grid; grid-template-columns: repeat(12, 1fr); gap: 3px; width: min(92vw, 150vh); } .i { aspect-ratio: 1; position: relative; transform-style: preserve-3d; } .i b { position: absolute; inset: 0; backface-visibility: hidden; background: #26221d; } .i b + b { transform: rotateX(180deg); }
```
```js
const src = pic(1).match(/src="([^"]+)"/)[1], tl = scene(3)
make(84, '<b></b><b></b>', 'i', q('.g')).forEach((e, i) => {
  const x = i % 12, y = Math.floor(i / 12)
  e.children[1].style.background = `url("${src}") ${(x / 11) * 100}% ${(y / 6) * 100}% / 1200% 700%`
  tl.to(e, { rotationX: 180, duration: 0.5, ease: 'back.out(1.6)' }, Math.hypot(x, y * 1.4) * 0.07)
    .to(e, { keyframes: { z: [0, 90, 0] }, duration: 0.5 }, Math.hypot(x, y * 1.4) * 0.07)
})
tl.fromTo('.g', { rotationY: -24, rotationX: 14, scale: 0.85 }, { rotationY: 0, rotationX: 0, scale: 1, duration: tl.duration(), ease: 'power1.inOut' }, 0)
```

### 69. Road map
A folded map opens panel by panel. Each panel hangs from the edge of the one before it.

**How:** the panels are nested, so one angle, alternating plus and minus, folds the whole sheet.
```html
<div class="map d3"></div>
```
```css
.map { --w: min(14.5vw, 26vh); width: calc(var(--w) * 6); height: calc(var(--w) * 4); position: relative; } .i { position: absolute; left: 0; top: 0; width: var(--w); height: calc(var(--w) * 4); transform-style: preserve-3d; transform-origin: 0 50%; background-size: calc(var(--w) * 6) 100%; background-position: calc(var(--i) * var(--w) * -1) 0; } .i .i { left: calc(var(--w) - .5px); } .i::before { content: ''; position: absolute; inset: 0; background: #000; opacity: var(--d, 0); }
```
```js
const src = pic(8).match(/src="([^"]+)"/)[1], p6 = []
for (let i = 0, host = q('.map'); i < 6; i++) { const [e] = make(1, '', 'i', host); e.style.setProperty('--i', i); e.style.backgroundImage = `url("${src}")`; p6.push(e); host = e }
follow(3, (p) => {
  const k = 1 - part(p, 0.03, 0.95), a = 84 * k
  p6.forEach((e, i) => { e.style.transform = `rotateY(${i === 0 ? a : i % 2 ? -2 * a : 2 * a}deg)`; e.style.setProperty('--d', (i % 2 ? 0.6 : 0.15) * k) })
  q('.map').style.transform = `translateX(${k * 42}%) rotateX(${k * 24}deg) rotateZ(${k * -7}deg)`
})
```

### 70. Hall of pictures
You walk down a corridor with frames on both walls and stop in front of the last one.
```html
<div class="hall d3"></div>
```
```css
.hall { position: absolute; left: 50%; top: 50%; } .i { position: absolute; width: 60vh; height: 40vh; margin: -20vh -30vh; } .i::after { content: ''; position: absolute; inset: 0; background: #0e0d0b; opacity: var(--d); }
```
```js
const n = 9, f = make(n, (i) => pic(i), 'i', q('.hall')), gap = 640
follow(5, (p) => {
  const cam = p * ((n - 1) * gap + 260), vw = Math.max(innerWidth * 0.34, 230)
  f.forEach((e, i) => {
    const last = i === n - 1, z = -i * gap + cam - (last ? 260 : 0), side = i % 2 ? 1 : -1
    e.style.transform = last ? `translateZ(${z}px) scale(1.4)` : `translate3d(${side * vw}px, 0, ${z}px) rotateY(${-side * 72}deg)`
    e.style.setProperty('--d', clamp(-z / 2600, 0, 0.94)); e.style.visibility = z > 1100 ? 'hidden' : 'visible'
  })
  q('.hall').style.transform = `rotateZ(${Math.sin(p * 9) * 0.9 * (1 - p)}deg) translateY(${Math.abs(Math.sin(p * 26)) * -7 * (1 - p)}px)`
})
```

### 71. Double helix
Cards climb two spirals around an invisible column while the whole column turns.
```html
<div class="h d3"></div>
```
```css
.h { position: absolute; left: 50%; top: 50%; } .i { position: absolute; width: 26vmin; height: 17vmin; margin: -8.5vmin -13vmin; }
```
```js
const n = 22, c = make(n, (i) => pic(i), 'i', q('.h'))
follow(5, (p) => {
  const R = Math.min(innerWidth, innerHeight) * 0.44
  c.forEach((e, i) => {
    const s = i % 2 * 180, a = i * 24 + s + p * 540, y = (i - n / 2) * innerHeight * 0.115 - lerp(-0.45, 0.45, p) * innerHeight * 1.2
    e.style.transform = `translateY(${y}px) rotateY(${a}deg) translateZ(${R}px)`
    e.style.filter = `brightness(${0.35 + 0.65 * (Math.cos((a * Math.PI) / 180) * 0.5 + 0.5)})`
  })
  q('.h').style.transform = `translateZ(${-R}px) rotateX(-8deg) rotateZ(6deg)`
})
```

### 72. Turning pages
A book opens in the middle of the screen and its pages turn with a little lift and shadow.
```html
<div class="book d3"></div>
```
```css
.book { position: relative; width: min(38vw, 52vh); aspect-ratio: .76; transform: translateX(50%) rotateX(18deg); } .i { position: absolute; inset: 0; transform-origin: 0 50%; transform-style: preserve-3d; } .i b { position: absolute; inset: 0; backface-visibility: hidden; background: #f3ecdf; padding: 5%; } .i b + b { transform: rotateY(180deg); } .i b::after { content: ''; position: absolute; inset: 0; background: linear-gradient(90deg, #0007, #0000 16%); } .i b + b::after { transform: scaleX(-1); }
```
```js
const n = 6, g = make(n, (i) => `<b>${pic(i * 2)}</b><b>${pic(i * 2 + 1)}</b>`, 'i', q('.book')), turn = 1 / (n - 1)
follow(5, (p) => g.forEach((e, i) => {
  const k = ease(part(p, i * turn * 0.86, i * turn * 0.86 + turn * 1.25)) * (i < n - 1 ? 1 : 0)
  e.style.transform = `translateZ(${lerp(n - i, i, k) * 2}px) rotateY(${-180 * k}deg) skewY(${Math.sin(k * Math.PI) * -7}deg)`
}))
```

### 73. Exploded view
A finished screen lifts off the table in layers, so you see what it is made of. Then it closes again.
```html
<div class="x d3"><div class="i"><i style="inset:0;background:#26221d"></i></div><div class="i"><i class="pic" style="inset:7% 38% 40% 5%"></i></div><div class="i"><i style="inset:10% 5% 78% 66%;background:#efe8da"></i><i style="inset:26% 5% 68% 66%;background:#6d655a"></i><i style="inset:36% 14% 58% 66%;background:#6d655a"></i></div><div class="i"><i style="inset:68% 68% 7% 5%;background:#3a342d"></i><i style="inset:68% 36.5% 7% 36.5%;background:#3a342d"></i><i style="inset:68% 5% 7% 68%;background:#3a342d"></i></div><div class="i"><i style="inset:48% 14% 40% 66%;background:#ff5a1f;border-radius:99px"></i></div></div>
```
```css
.x { position: relative; width: min(74vw, 96vh); aspect-ratio: 1.6; } .i { position: absolute; inset: 0; } .i i { position: absolute; border-radius: .8vw; overflow: clip; box-shadow: 0 0 0 1px #0003; }
```
```js
q('.pic').innerHTML = pic(7)
const L = qa('.i')
follow(4, (p) => {
  const k = ease(part(p, 0.05, 0.42)) * (1 - ease(part(p, 0.68, 0.98)))
  q('.x').style.transform = `rotateX(${k * 58}deg) rotateZ(${k * -38 + k * part(p, 0.42, 0.68) * 22}deg) scale(${1 - k * 0.22})`
  L.forEach((e, i) => { e.style.transform = `translateZ(${(i - 1.6) * k * Math.min(innerHeight, innerWidth) * 0.17}px)`; e.style.filter = k > 0.02 ? `drop-shadow(0 ${k * 18}px ${k * 12}px #0008)` : '' })
})
```

### 74. Endless floor
Text lies on a floor. New lines appear at your feet and travel away to the horizon.
```html
<div class="f"><h2>We start<br>with the<br>question<br>nobody<br>asked<br>and stay<br>until it<br>is easy</h2></div>
```
```css
.stage { perspective: 60vh; perspective-origin: 50% 0%; -webkit-mask: linear-gradient(#0000 8%, #000 55%); mask: linear-gradient(#0000 8%, #000 55%); } .f { position: absolute; left: 0; right: 0; bottom: 0; transform-origin: 50% 100%; } h2 { font-size: 21vw; line-height: .86; }
```
```js
const f = q('.f'), w = split('h2', 'words')
follow(5, (p) => {
  f.style.transform = `rotateX(62deg) translateY(${lerp(90, -4, p)}%)`
  w.forEach((e, i) => { e.style.color = Math.abs(i / (w.length - 1) - p) < 0.05 ? hot : bone })
})
```

### 75. Picture drum
Pictures stand in a ring around you. The ring turns, slows down and lets one step forward.
```html
<div class="r d3"></div>
```
```css
.r { position: absolute; left: 50%; top: 50%; } .i { position: absolute; width: 34vmin; height: 46vmin; margin: -23vmin -17vmin; } .stage { perspective: 90vmin; }
```
```js
const n = 12, c = make(n, (i) => pic(i), 'i', q('.r'))
follow(4, (p) => {
  const R = Math.min(innerWidth, innerHeight) * 0.72, a = out(p) * 480, step = ease(part(p, 0.7, 1))
  c.forEach((e, i) => {
    const t = i * 30 + a, front = ((t % 360) + 360) % 360, pick = i === 8
    e.style.transform = `rotateY(${t}deg) translateZ(${R + (pick ? step * R * 0.22 : 0)}px)`
    e.style.filter = `brightness(${front > 95 && front < 265 ? 0.28 : 1 - step * (pick ? 0 : 0.7)})`
  })
  q('.r').style.transform = `translateZ(${-R * 0.72}px) rotateX(${(1 - p) * -14}deg)`
})
```

### 76. Domino run
Tall slabs stand in a row. The first one tips, and the rest follow, each hitting the next.
```html
<div class="row d3"></div>
```
```css
.stage { perspective: 1600px; } .row { display: flex; gap: 3.1vw; transform: translateX(-7vw) rotateX(-14deg) rotateY(-32deg); } .i { position: relative; width: 3.4vw; height: 44vh; transform-style: preserve-3d; transform-origin: 100% 100%; } .i b { position: absolute; } .i .a { inset: 0; background: #d8cfbf; } .i .s { top: 0; bottom: 0; left: 50%; width: 22vh; margin-left: -11vh; background: var(--bone); transform: rotateY(-90deg) translateZ(1.7vw); } .i .t { left: 0; right: 0; height: 22vh; top: -11vh; background: #fff; transform: rotateX(90deg); } .i:last-child .a, .i:last-child .t { background: var(--hot); } .i:last-child .s { background: #ff7a47; } .i .a { transform: translateZ(11vh); }
```
```js
const s = make(11, '<b class="a"></b><b class="s"></b><b class="t"></b>', 'i', q('.row')), n = s.length
follow(3, (p) => s.forEach((e, i) => {
  const hit = i * 0.075, k = part(p, hit, hit + 0.2), free = part(p, hit + 0.12, hit + 0.32)
  e.style.transform = `rotateZ(${i === n - 1 ? 90 * Math.pow(k, 1.8) : 24 * k * k + 34 * free * free}deg)`
}))
```

### 77. Gift box
A closed box drops in, its four walls fall open like petals, and the thing inside rises.
```html
<div class="b d3"><i class="base"></i><i class="w" style="--r:0deg"></i><i class="w" style="--r:90deg"></i><i class="w" style="--r:180deg"></i><i class="w" style="--r:270deg"></i><div class="it"><h2>New</h2></div></div>
```
```css
.b { --s: min(38vw, 38vh); position: relative; width: var(--s); height: var(--s); } .b > i { position: absolute; inset: 0; } .base { background: #a53205; } .w { background: var(--hot); box-shadow: inset 0 0 0 2px #0003; transform: rotateZ(var(--r)) translateY(50%) rotateX(calc(var(--k) * 1deg)) translateY(50%); transform-style: preserve-3d; } .it { position: absolute; inset: 0; display: grid; place-items: center; transform-style: preserve-3d; } h2 { font-size: 20vmin; color: var(--bone); }
```
```js
gsap.set('.b', { '--k': 90 })
scene(4)
  .fromTo('.b', { rotationX: 62, rotationZ: 20, y: '-90vh' }, { y: '6vh', duration: 0.7, ease: 'bounce.out' }, 0)
  .to('.b', { rotationZ: 45, duration: 1.8 }, 0)
  .to('.b', { '--k': 0, duration: 0.7, ease: 'bounce.out' }, 0.85)
  .fromTo('h2', { z: 0, scale: 0.2, rotationX: 0, rotationZ: 0 }, { z: () => Math.min(innerWidth, innerHeight) * 0.3, scale: () => (innerWidth < innerHeight ? 0.8 : 1.2), rotationZ: -45, rotationX: 0, duration: 0.8, ease: 'back.out(1.6)' }, 1.05)
```

### 78. Coin toss
A thick coin spins in the air. Heads and tails carry two answers, and it lands on yours.
```html
<div class="coin d3"></div>
```
```css
.coin { position: relative; width: 52vmin; height: 52vmin; } .i { position: absolute; inset: 0; border-radius: 50%; background: #b8420f; } .face { position: absolute; inset: 0; border-radius: 50%; display: grid; place-items: center; background: var(--hot); color: var(--ink); font-weight: 900; font-size: 15vmin; box-shadow: inset 0 0 0 1.4vmin #0e0d0b22, inset 0 0 0 1.8vmin #ffffff55; backface-visibility: hidden; }
```
```js
const n = 16, c = q('.coin')
make(n, '', 'i', c).forEach((e, i) => { e.style.transform = `translateZ(${(i - n / 2) * 1.6}px)` })
const [a, b] = make(2, (i) => (i ? 'NO' : 'YES'), 'face', c)
a.style.transform = `translateZ(${n * 0.8 + 1}px)`; b.style.transform = `rotateX(180deg) translateZ(${n * 0.8 + 1}px)`
follow(4, (p) => {
  const k = part(p, 0, 0.82), h = Math.sin(k * Math.PI), land = part(p, 0.82, 1), w = Math.sin(land * 18) * (1 - land) * 14
  c.style.transform = `translateY(${-h * 34}vh) scale(${1 - h * 0.35}) rotateX(${k * 1800 + w}deg) rotateY(${Math.sin(k * 5) * 24 * (1 - k) + w}deg)`
})
```

### 79. Rising steps
The picture is a staircase seen from the front. The steps slide up into one flat wall.
```html
<div class="s d3"></div>
```
```css
.s { position: relative; width: min(80vw, 120vh); aspect-ratio: 1.6; } .i { position: absolute; left: 0; right: 0; height: calc(10% + .6px); top: calc(var(--i) * 10%); transform-style: preserve-3d; } .i b, .i u { position: absolute; inset: 0; } .i u { height: 9vmin; background: linear-gradient(#0003, #000c), var(--c); transform-origin: 50% 0; transform: rotateX(-90deg); }
```
```js
const src = pic(3).match(/src="([^"]+)"/)[1], tl = scene(3)
const st = make(10, '<u></u><b></b>', 'i', q('.s'))
st.forEach((e, i) => {
  e.children[1].style.background = `url("${src}") 0 ${(i / 9) * 100}% / 100% 1000%`; e.style.setProperty('--c', hot)
  tl.fromTo(e, { z: () => (i - 9) * -innerHeight * 0.085 * -1, y: () => innerHeight * 0.02 * i }, { z: 0, y: 0, duration: 0.8, ease: 'power3.inOut' }, i * 0.04)
})
tl.fromTo('.s', { rotationX: -34, rotationY: 28, scale: 0.7 }, { rotationX: 0, rotationY: 0, scale: 1, duration: 1.2, ease: 'power2.inOut' }, 0)
```

### 80. Dive into the wall
Floating pictures at different depths. The camera dives between them into the furthest one.
```html
<div class="w d3"></div>
```
```css
.w { position: absolute; left: 50%; top: 50%; } .i { position: absolute; width: 100vw; height: 100svh; margin: -50svh -50vw; }
```
```js
const spot = [[0, 0, 0], [-34, -24, 420], [36, 20, 300], [30, -30, 620], [-38, 26, 740], [4, 36, 880], [-10, -36, 980], [44, -2, 1060]]
const c = make(8, (i) => pic(i ? i : 8), 'i', q('.w'))
follow(4, (p) => {
  const cam = ease(p) * 2400
  c.forEach((e, i) => {
    const [x, y, z] = spot[i], d = z * 1.9 - 2400 + cam, s = i ? 0.26 : 1
    e.style.transform = `translate3d(${x * 1.1}vw, ${y * 1.1}vh, ${d}px) scale(${s})`
    e.style.opacity = i ? clamp((900 - d) / 400) : 1; e.style.zIndex = i
  })
})
```

### 81. Swinging signs
Boards hang on strings. The scroll pushes them, and each one settles in its own time.
```css
.stage { display: flex; justify-content: center; align-items: start; gap: 2vw; perspective: 900px; } .i { width: 21vw; transform-origin: 50% -10vh; margin-top: 24vh; position: relative; } .i::before, .i::after { content: ''; position: absolute; bottom: 100%; width: 1px; height: 40vh; background: #6d655a; left: 12%; } .i::after { left: 88%; } .i div { height: 46vh; } .i b { display: block; font-size: 1.6vw; padding: .8em 0; }
```
```js
const s = make(4, (i) => `<div>${pic(i + 5)}</div><b>${['Look', 'Build', 'Test', 'Ship'][i]}</b>`)
follow(3, (p) => s.forEach((e, i) => {
  const k = part(p, i * 0.07, 0.72 + i * 0.09), damp = Math.pow(1 - k, 1.7)
  e.style.transform = `translateY(${(1 - out(part(p, i * 0.05, 0.4 + i * 0.05))) * -90}vh) rotateX(${Math.cos(k * 22) * damp * 62}deg) rotateZ(${Math.sin(k * 15) * damp * 9}deg)`
}))
```

### 82. Orbit rings
Three rings of type spin around a word on tilted orbits, in front of it and behind it.
```html
<h2 class="over">Core</h2><div class="o d3"></div>
```
```css
h2 { font-size: 15vmin; } .o { position: absolute; left: 50%; top: 50%; } .ring { position: absolute; transform-style: preserve-3d; } .ring b { position: absolute; font: 800 5vmin/1 ui-monospace, Consolas, monospace; margin: -.5em -.3em; }
```
```js
const words = ['design systems · motion · ', 'react · next · node · data · ', 'fast · clear · useful · yours · ']
const rings = make(3, (i) => [...words[i].repeat(i ? 3 : 2)].map((c) => `<b>${c}</b>`).join(''), 'ring', q('.o'))
follow(4, (p) => rings.forEach((g, k) => {
  const ch = g.children, n = ch.length, R = Math.min(innerWidth, innerHeight) * (0.27 + k * 0.1), dir = k % 2 ? -1 : 1
  g.style.transform = `rotateZ(${[-24, 18, -6][k] + p * 50 * dir}deg) rotateX(${[68, 74, 80][k] - p * 30}deg)`
  for (let i = 0; i < n; i++) {
    const a = (-i / n) * 360 + p * 300 * dir
    ch[i].style.transform = `rotateZ(${a}deg) translateY(${R}px) rotateX(-90deg)`
    ch[i].style.color = Math.cos((a * Math.PI) / 180) > 0 ? hot : '#6d655a'
  }
}))
```

### 83. Sealed letter
An envelope turns over, the flap opens, and the letter slides out and grows into the page.
```html
<div class="e d3"><i class="back"></i><div class="let"><h2>You're in</h2></div><i class="front"></i><i class="flap"></i></div>
```
```css
.e { position: relative; width: min(56vw, 80vh); aspect-ratio: 1.55; } .e > * { position: absolute; inset: 0; } .back { background: #b8420f; } .front { background: var(--hot); clip-path: polygon(0 0, 50% 54%, 100% 0, 100% 100%, 0 100%); } .flap { background: #ff7a47; clip-path: polygon(0 0, 100% 0, 50% 60%); transform-origin: 50% 0; } .let { inset: 4% 5% !important; background: #f6f1e7; color: var(--ink); display: grid; place-items: center; } h2 { font-size: 8vmin; }
```
```js
scene(4)
  .fromTo('.e', { rotationY: -200, scale: 0.5 }, { rotationY: 0, scale: 1, duration: 0.7, ease: 'power2.out' }, 0)
  .to('.flap', { rotationX: 180, duration: 0.4, ease: 'power2.inOut' }, 0.75)
  .set('.flap', { zIndex: -1 }, 0.96)
  .to('.let', { yPercent: -86, duration: 0.5, ease: 'power2.inOut' }, 1.15)
  .set('.let', { zIndex: 5 }, 1.65)
  .to('.let', { yPercent: 0, scale: () => Math.max(innerWidth / q('.let').offsetWidth, innerHeight / q('.let').offsetHeight) * 1.02, duration: 0.7, ease: 'power3.inOut' }, 1.67)
  .to('h2', { scale: () => Math.min(1, (innerWidth * 0.8 * q('.let').offsetHeight) / (innerHeight * q('h2').offsetWidth)), duration: 0.7, ease: 'power3.inOut' }, 1.67) // keeps the words on a tall phone
  .to(['.front', '.back', '.flap'], { y: '80vh', duration: 0.6, ease: 'power2.in' }, 1.67)
```

### 84. Breaking glass
The pane cracks from one point. Triangles fall towards you, spinning, and the next scene is behind.
```html
<div class="fill n"></div>
```
```css
.i { position: absolute; inset: 0; will-change: transform; }
```
```js
q('.n').innerHTML = pic(2)
const hx = 42, hy = 44, rings = [0, 14, 34, 66, 130], n = 11, tl = scene(3), P = (r, a) => [hx + Math.cos(a) * r, hy + Math.sin(a) * r * 1.3]
const j = rings.map(() => Array.from({ length: n }, () => rand(-0.16, 0.16)))
for (let r = 0; r < 4; r++) for (let i = 0; i < n; i++) {
  const a = (k, s) => ((k % n) / n) * Math.PI * 2 + j[s][k % n] * (s ? 1 : 0), pts = r === 0 ? [P(0, 0), P(rings[1], a(i, 1)), P(rings[1], a(i + 1, 1))] : [P(rings[r], a(i, r)), P(rings[r + 1], a(i, r + 1)), P(rings[r + 1], a(i + 1, r + 1)), P(rings[r], a(i + 1, r))]
  const [e] = make(1, pic(1)), cx = pts.reduce((s, q2) => s + q2[0], 0) / pts.length, cy = pts.reduce((s, q2) => s + q2[1], 0) / pts.length
  e.style.clipPath = `polygon(${pts.map(([x, y]) => `${x}% ${y}%`)})`; e.style.transformOrigin = `${cx}% ${cy}%`
  tl.to(e, { x: (cx - hx) * 0.35, y: (cy - hy) * 0.35, duration: 0.12, ease: 'power4.out' }, 0.12)
    .to(e, { y: () => innerHeight * rand(1, 1.5), x: `+=${(cx - hx) * 9}`, z: rand(100, 700), rotationX: rand(-260, 260), rotationY: rand(-200, 200), duration: rand(0.6, 0.9), ease: 'power2.in' }, 0.3 + r * 0.09 + rand(0, 0.08))
}
tl.fromTo('.n img', { scale: 1.3 }, { scale: 1, duration: 1.2 }, 0.3)
```

### 85. Pop-up book
A flat page opens and the paper scenery stands up in layers, with the title at the back.
```html
<div class="pg d3"><div class="i" style="bottom:88%"><h2>Once</h2></div><div class="i m" style="bottom:62%"></div><div class="i m two" style="bottom:38%"></div><div class="i m three" style="bottom:12%"></div></div>
```
```css
.stage { perspective: 1100px; } .pg { position: relative; width: min(84vw, 110vh); height: 74vh; background: #f3ecdf; margin-top: 24vh; } .i { position: absolute; left: 5%; right: 5%; height: 34vh; transform-origin: 50% 100%; } h2 { color: var(--hot); font-size: 17vw; line-height: 34vh; } .m { background: #26221d; clip-path: polygon(0 100%, 0 60%, 14% 22%, 27% 58%, 41% 8%, 58% 62%, 72% 26%, 88% 64%, 100% 40%, 100% 100%); } .two { background: #a53205; height: 25vh; clip-path: polygon(0 100%, 0 30%, 18% 66%, 34% 26%, 52% 70%, 70% 18%, 84% 60%, 100% 22%, 100% 100%); } .three { background: var(--hot); height: 15vh; clip-path: polygon(0 100%, 0 50%, 22% 20%, 46% 62%, 66% 30%, 100% 70%, 100% 100%); }
```
```js
const L = qa('.i'), tl = scene(3)
tl.fromTo('.pg', { rotationX: 0, scale: 0.7 }, { rotationX: 66, scale: 1, duration: 0.8, ease: 'power2.inOut' }, 0)
L.forEach((e, i) => tl.fromTo(e, { rotationX: 0 }, { rotationX: -72, duration: 0.7, ease: 'back.out(1.8)' }, 0.35 + i * 0.13))
tl.to('.pg', { rotationZ: 7, duration: 0.5, ease: 'sine.inOut' }, 1.2)
```

## Canvas: particles, data, nature

One canvas each, drawn only when the progress changes. Everything is computed from `p`, so scrolling back runs it in reverse.

### 86. Dust to word
Thousands of grains blow in from the side, swirl, and settle as a word.
```js
let pts = [], key = ''
draw(3, (c, p, w, h) => {
  if (key !== w + 'x' + h) { key = w + 'x' + h; pts = dots('DUST', w, h, Math.max(4, Math.round(w / 230))).map(([x, y]) => [x, y, rand(), rand()]) }
  const s = Math.max(2.4, w / 300)
  for (const [x, y, a, b] of pts) {
    const k = ease(part(p, (x / w) * 0.4 + a * 0.12, (x / w) * 0.4 + 0.42 + a * 0.12)), u = 1 - k, t = a * 6.3 + u * 7
    c.fillStyle = b > 0.86 ? hot : bone; c.globalAlpha = 0.15 + k * 0.85
    c.fillRect(x + u * (w * (0.35 + b * 0.8)) + Math.cos(t) * u * 120, y + Math.sin(t) * u * h * 0.32 - u * b * h * 0.3, s * (1 + u * b), s * (1 + u * b))
  }
})
```

### 87. Globe to poster
A slowly turning globe made of picture pixels opens up into the flat picture.
```js
let px
const X = 96, Y = 60
load(3).then((i) => { px = pixels(i, X, Y); redraw() })
const redraw = draw(4, (c, p, w, h) => {
  if (!px) return
  const R = Math.min(w, h) * 0.38, k = ease(part(p, 0.4, 0.95)), sw = Math.min(w * 0.92, h * 1.45), cell = sw / X, turn = p * 5
  for (let y = 0; y < Y; y++) for (let x = 0; x < X; x++) {
    const lon = (x / X) * Math.PI * 2 + turn, lat = (y / Y - 0.5) * Math.PI, z = Math.cos(lat) * Math.cos(lon)
    const sx = Math.cos(lat) * Math.sin(lon) * R, sy = Math.sin(lat) * R, fx = (x / X - 0.5) * sw, fy = (y / Y - 0.5) * sw * 0.625, i = (y * X + x) * 4
    const a = lerp(z > 0 ? 0.25 + z * 0.75 : 0.06, 1, k), s = lerp(1.1 + Math.max(0, z) * 2.2, cell + 0.5, k)
    c.globalAlpha = a; c.fillStyle = `rgb(${px[i] + 24},${px[i + 1] + 24},${px[i + 2] + 24})`
    c.fillRect(w / 2 + lerp(sx, fx, k), h / 2 + lerp(sy, fy, k), s, s)
  }
})
```

### 88. Wind map
Hundreds of threads follow an invisible wind and grow into a drawing of it.
```js
draw(4, (c, p, w, h) => {
  const n = Math.round(clamp(w * h / 1500, 260, 750))
  let seed = 7; const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  c.lineWidth = 1.1; c.lineCap = 'round'
  for (let i = 0; i < n; i++) {
    let x = r() * w, y = r() * h; const L = 34 * ease(part(p, r() * 0.4, 0.95)), col = r()
    c.strokeStyle = col > 0.88 ? hot : bone; c.globalAlpha = 0.18 + col * 0.6; c.beginPath(); c.moveTo(x, y)
    for (let k = 0; k < L; k++) { const a = Math.sin(x * 0.0042 + p * 1.6) * 2.1 + Math.cos(y * 0.0061 - p) * 1.9; x += Math.cos(a) * 6; y += Math.sin(a) * 6; c.lineTo(x, y) }
    c.stroke()
  }
})
```

### 89. Constellation
Loose stars drift together, find their neighbours, and the lines between them draw a compass star.
```js
const n = 64, st = Array.from({ length: n }, () => [rand(), rand(), rand()])
draw(3, (c, p, w, h) => {
  const R = Math.min(w, h) * 0.4, k = ease(part(p, 0.1, 0.75)), pts = st.map(([a, b, s], i) => {
    const t = (i / n) * Math.PI * 2, m = i % 8, tip = Math.abs(m - 4) / 4, r = R * (i % 16 < 8 ? 0.35 + 0.65 * tip * tip : 0.28 + 0.4 * tip * tip)
    return [lerp(a * w, w / 2 + Math.cos(t) * r, k), lerp(b * h, h / 2 + Math.sin(t) * r, k), s]
  })
  c.lineWidth = 1
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
    const d = Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1]), max = lerp(110, R * 0.36, k)
    if (d < max) { c.strokeStyle = (i + j) % 7 ? bone : hot; c.globalAlpha = (1 - d / max) * lerp(0.35, 0.8, k); c.beginPath(); c.moveTo(pts[i][0], pts[i][1]); c.lineTo(pts[j][0], pts[j][1]); c.stroke() }
  }
  c.globalAlpha = 1; c.fillStyle = bone
  for (const [x, y, s] of pts) { c.beginPath(); c.arc(x, y, 1.2 + s * 2.4, 0, 7); c.fill() }
})
```

### 90. Compass field
A field of needles turns towards a moving magnet, and finally all of them point the same way.
```js
draw(4, (c, p, w, h) => {
  const g = Math.max(26, Math.min(w, h) / 15), mx = w * (0.5 + Math.cos(p * 9) * 0.36), my = h * (0.5 + Math.sin(p * 9) * 0.34), all = ease(part(p, 0.78, 1))
  c.lineCap = 'round'
  for (let y = g / 2; y < h; y += g) for (let x = g / 2; x < w; x += g) {
    const d = Math.hypot(mx - x, my - y), near = Math.exp(-d / (Math.min(w, h) * 0.3)) * (1 - all)
    const a = lerp(Math.atan2(my - y, mx - x) + (d / 260) * (1 - near), -Math.PI / 4, all), L = g * lerp(0.2 + near * 0.34, 0.4, all)
    c.strokeStyle = near > 0.4 || all > 0.99 && Math.abs(x / w + y / h - 1) < 0.05 ? hot : bone; c.globalAlpha = lerp(0.3 + near * 0.7, 0.9, all); c.lineWidth = 1.5 + near * 3
    c.beginPath(); c.moveTo(x - Math.cos(a) * L, y - Math.sin(a) * L); c.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L); c.stroke()
  }
})
```

### 91. Seed head
A sunflower spiral grows from the middle. A tiny change of angle makes its arms wind and unwind.
```js
draw(4, (c, p, w, h) => {
  const n = 900 * out(part(p, 0, 0.6)), S = (Math.min(w, h) * 0.46) / 30, ang = 2.39996 + (1 - ease(p)) * 0.045
  c.translate(w / 2, h / 2); c.rotate(p * 1.4)
  for (let i = 0; i < n; i++) {
    const r = Math.sqrt(i) * S, a = i * ang, k = clamp((n - i) / 60), wave = Math.sin(r / 26 - p * 16) * 0.5 + 0.5
    c.fillStyle = i % 21 === 0 || i % 34 === 0 ? hot : bone; c.globalAlpha = 0.35 + wave * 0.65
    c.beginPath(); c.arc(Math.cos(a) * r, Math.sin(a) * r, S * (0.18 + 0.32 * wave) * k * (0.6 + r / (S * 46)), 0, 7); c.fill()
  }
})
```

### 92. Night flight
You fly low over wireframe mountains. They rise out of a flat grid as you gain speed.
```js
const H = (x, z) => (Math.sin(x * 0.55 + z * 0.3) + Math.sin(x * 1.3 - z * 0.52) * 0.55 + Math.sin(x * 0.21 + z * 0.9) * 0.8) * clamp(Math.abs(x) / 5 - 0.15)
draw(5, (c, p, w, h) => {
  const cam = p * 34, up = ease(part(p, 0.08, 0.5)), hz = h * 0.42, F = Math.max(w, h) * 0.62, N = 26
  const at = (x, zi) => { const z = zi - cam, y = 1.5 - H(x, zi) * up * 1.35; return [w / 2 + (x / z) * F, hz + (y / z) * F] }
  c.lineWidth = 1; c.lineJoin = 'round'
  for (let r = Math.floor(cam) + 26; r > cam + 0.9; r--) {
    const f = clamp(1 - (r - cam) / 26)
    c.beginPath(); for (let i = -N; i <= N; i++) { const [x, y] = at(i * 0.8, r); i === -N ? c.moveTo(x, y) : c.lineTo(x, y) }
    c.lineTo(w * 2, h * 2); c.lineTo(-w, h * 2); c.closePath(); c.fillStyle = ink; c.globalAlpha = 1; c.fill()
    c.beginPath(); for (let i = -N; i <= N; i++) { const [x, y] = at(i * 0.8, r); i === -N ? c.moveTo(x, y) : c.lineTo(x, y) }
    c.strokeStyle = r % 6 ? bone : hot; c.globalAlpha = f * 0.9; c.stroke()
    c.beginPath(); for (let i = -N; i <= N; i++) { const z = Math.max(r - 1, cam + 0.5); c.moveTo(...at(i * 0.8, r)); c.lineTo(...at(i * 0.8, z)) }
    c.strokeStyle = bone; c.globalAlpha = f * 0.35; c.stroke()
  }
})
```

### 93. Sound ring
A circle of bars reacts as if to music. Scrolling plays the track and the loud part explodes.
```js
draw(4, (c, p, w, h) => {
  const n = 180, R = Math.min(w, h) * 0.2, loud = 0.25 + Math.exp(-Math.pow((p - 0.68) * 6, 2)) * 1.1
  c.translate(w / 2, h / 2); c.rotate(p * 1.8); c.lineCap = 'round'; c.lineWidth = Math.max(1.5, (R * 6.28) / n * 0.55)
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2, m = Math.abs(((i / n) * 2 + 1) % 2 - 1)
    const v = Math.pow(Math.abs(Math.sin(m * 9 + p * 31) * 0.5 + Math.sin(m * 23 - p * 47) * 0.3 + Math.sin(m * 51 + p * 71) * 0.2), 1.2) * loud + 0.02
    c.strokeStyle = v > 0.55 ? hot : bone; c.globalAlpha = 0.4 + clamp(v) * 0.6
    c.beginPath(); c.moveTo(Math.cos(a) * (R - v * R * 0.3), Math.sin(a) * (R - v * R * 0.3)); c.lineTo(Math.cos(a) * (R + v * R * 1.6), Math.sin(a) * (R + v * R * 1.6)); c.stroke()
  }
  c.globalAlpha = 1; c.fillStyle = hot; c.beginPath(); c.arc(0, 0, R * (0.32 + loud * 0.18), 0, 7); c.fill()
})
```

### 94. Bubble portrait
Circles of every size pop up and pack together. Their colours are taken from the photograph.
```js
let circles, img
load(1).then((m) => { img = m; redraw() })
const pack = (w, h) => {
  const px = pixels(img, 160, 100), list = [], max = Math.min(w, h) * 0.07
  for (let t = 0; t < 5200 && list.length < 900; t++) {
    const x = rand() * w, y = rand() * h; let r = max
    for (const o of list) { r = Math.min(r, Math.hypot(o[0] - x, o[1] - y) - o[2]); if (r < 3) break }
    if (r < 3) continue
    const i = (Math.floor((y / h) * 100) * 160 + Math.floor((x / w) * 160)) * 4
    list.push([x, y, r, `rgb(${px[i]},${px[i + 1]},${px[i + 2]})`, rand()])
  }
  return { w, list }
}
const redraw = draw(3, (c, p, w, h) => {
  if (!img) return
  if (circles?.w !== w) circles = pack(w, h)
  for (const [x, y, r, col, d] of circles.list) {
    const k = part(p, d * 0.62, d * 0.62 + 0.3); if (!k) continue
    const s = 1 + 2.2 * Math.pow(k - 1, 3) + 1.2 * Math.pow(k - 1, 2)
    c.fillStyle = col; c.beginPath(); c.arc(x, y, Math.max(0, r * s * lerp(0.96, 1.3, part(p, 0.9, 1))), 0, 7); c.fill()
  }
})
```

### 95. Painted live
A brush paints the picture: big blind strokes first, small careful ones at the end.
```js
let px
const W = 200, H = 125, S = Array.from({ length: 5200 }, (_, i) => [rand(), rand(), rand(-0.5, 0.5), rand(0.7, 1.3), i])
load(1).then((m) => { px = pixels(m, W, H); redraw() })
const redraw = draw(4, (c, p, w, h) => {
  if (!px) return
  c.fillStyle = '#efe8da'; c.fillRect(0, 0, w, h); c.lineCap = 'round'
  const n = Math.floor(S.length * Math.pow(part(p, 0, 0.9), 1.7))
  for (let j = 0; j < n; j++) {
    const [x, y, j1, j2, i] = S[j], q2 = i / S.length, size = lerp(Math.min(w, h) * 0.13, Math.min(w, h) * 0.014, Math.pow(q2, 0.45)) * j2
    const k = (Math.floor(y * (H - 1)) * W + Math.floor(x * (W - 1))) * 4, a = Math.sin(x * 5) + Math.cos(y * 4) + j1
    c.strokeStyle = `rgb(${px[k] + j1 * 26},${px[k + 1] + j1 * 26},${px[k + 2] + j1 * 26})`; c.lineWidth = size
    c.beginPath(); c.moveTo(x * w - Math.cos(a) * size * 1.3, y * h - Math.sin(a) * size * 1.3); c.lineTo(x * w + Math.cos(a) * size * 1.3, y * h + Math.sin(a) * size * 1.3); c.stroke()
  }
})
```

### 96. First light
A single point bursts. Sparks fly out, slow down, and fall into three clean orbits.
```js
const s = Array.from({ length: 620 }, () => [rand(0, 6.283), rand(), rand(), Math.floor(rand(0, 3))])
draw(4, (c, p, w, h) => {
  const M = Math.min(w, h), b = out(part(p, 0.06, 0.45)), k = ease(part(p, 0.42, 0.95))
  c.translate(w / 2, h / 2); c.lineCap = 'round'
  if (p < 0.3) { const g = c.createRadialGradient(0, 0, 0, 0, 0, M * (0.02 + b)); g.addColorStop(0, '#fff'); g.addColorStop(0.3, hot); g.addColorStop(1, '#ff5a1f00'); c.globalAlpha = 1 - part(p, 0.08, 0.3); c.fillStyle = g; c.fillRect(-w, -h, w * 2, h * 2) }
  for (const [a, r, z, o] of s) {
    const R = M * [0.18, 0.3, 0.43][o], far = b * M * (0.1 + r * 1.1), t = a + k * (3.2 - o * 0.7) + p, d = lerp(far, R, k), l = (1 - k) * b * (1 - b) * M * 0.5 + 1
    const x = Math.cos(t) * d, y = Math.sin(t) * d * lerp(1, 0.94, k)
    c.strokeStyle = z > 0.8 ? hot : bone; c.globalAlpha = (0.25 + z * 0.75) * clamp(p * 14); c.lineWidth = 1 + z * 2.2
    c.beginPath(); c.moveTo(x, y); c.lineTo(x - Math.cos(t) * l, y - Math.sin(t) * l); c.stroke()
  }
})
```

### 97. String sculpture
Straight threads between two moving rails. No line is curved, yet a twisting ribbon appears.
```js
draw(4, (c, p, w, h) => {
  const n = 130, M = Math.min(w, h) * 0.46; c.translate(w / 2, h / 2); c.lineWidth = 0.9
  const f = (t, o) => [Math.cos(t * 2 + o + p * 3) * M * (1.35 - 0.3 * Math.sin(p * 4)) * (w > h ? 0.98 : 0.6), Math.sin(t * 3 + o * 1.7 - p * 4) * M * 0.9]
  const show = out(part(p, 0, 0.35)) * n
  for (let i = 0; i < show; i++) {
    const t = (i / n) * Math.PI * 2, a = f(t, 0), b = f(t + 0.9 + p * 1.6, 1.1)
    c.strokeStyle = i % 13 ? bone : hot; c.globalAlpha = i % 13 ? 0.42 : 0.95
    c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke()
  }
})
```

### 98. Interference
Two sets of fine rings slide over each other and huge soft patterns appear that nobody drew.
```js
draw(4, (c, p, w, h) => {
  const g = Math.max(7, Math.min(w, h) / 85), R = Math.hypot(w, h) * 0.75, d = (1 - ease(p)) * w * 0.3
  c.lineWidth = g * 0.42
  for (const [x, y, col] of [[w / 2 - d, h / 2 + d * 0.2, bone], [w / 2 + d, h / 2 - d * 0.2, hot]]) {
    c.globalCompositeOperation = col === hot ? 'difference' : 'source-over'; c.strokeStyle = col
    for (let r = g; r < R; r += g * (col === hot ? lerp(1.07, 1.02, p) : 1)) { c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke() }
  }
})
```

### 99. Pendulum wave
Twenty-four balls on strings start together, fall out of step, make snakes and chaos, and meet again.
```js
draw(5, (c, p, w, h) => {
  const n = 24, top = h * 0.08; c.lineWidth = 1
  for (let i = 0; i < n; i++) {
    const L = h * lerp(0.82, 0.3, i / (n - 1)), a = Math.cos(p * Math.PI * 2 * (10 + i) ) * 0.42, x0 = w / 2, x = x0 + Math.sin(a) * L * (w > h ? 1.25 : 0.6), y = top + Math.cos(a) * L
    c.strokeStyle = bone; c.globalAlpha = 0.16; c.beginPath(); c.moveTo(x0, top); c.lineTo(x, y); c.stroke()
    c.globalAlpha = 1; c.fillStyle = i % 6 ? bone : hot; c.beginPath(); c.arc(x, y, Math.min(w, h) * lerp(0.021, 0.011, i / n), 0, 7); c.fill()
  }
}, { rest: 0.52 })
```

### 100. Falling sand
The picture is poured. Grains fall column by column and pile up from the ground.
```js
let px, X = 120, Y = 75
load(7).then((m) => { px = pixels(m, X, Y); redraw() })
const off = Array.from({ length: 120 * 75 }, () => rand())
const redraw = draw(4, (c, p, w, h) => {
  if (!px) return
  const cw = w / X, ch = h / Y
  for (let y = 0; y < Y; y++) for (let x = 0; x < X; x++) {
    const i = y * X + x, hill = Math.sin(x * 0.09) * 0.05 + Math.sin(x * 0.23 + 2) * 0.03, at = (1 - y / Y) * 0.68 + hill + off[i] * 0.07 + 0.06, k = part(p, at - 0.16, at)
    if (!k) continue
    c.fillStyle = `rgb(${px[i * 4] + 14},${px[i * 4 + 1] + 14},${px[i * 4 + 2] + 14})`
    const s = k < 1 ? 0.55 : 1; c.fillRect(x * cw + (k < 1 ? (off[i] - 0.5) * cw * 3 * (1 - k) : 0), lerp(-ch * 6, y * ch, k * k), cw * s + 0.6, ch * s + 0.6)
  }
})
```

### 101. Growing tree
A trunk divides, and divides again. When the last twigs are out, the leaves open.
```js
draw(4, (c, p, w, h) => {
  const g = part(p, 0, 0.8) * 10, leaf = ease(part(p, 0.62, 1)); let k = 0
  c.lineCap = 'round'
  const grow = (x, y, a, L, d) => {
    const s = clamp(g - d); if (!s) return
    k++; const sway = Math.sin(p * 7 + d) * 0.02 * d, x2 = x + Math.cos(a + sway) * L * s, y2 = y + Math.sin(a + sway) * L * s
    c.strokeStyle = bone; c.globalAlpha = 1; c.lineWidth = Math.max(0.8, (9 - d) * L * 0.024); c.beginPath(); c.moveTo(x, y); c.lineTo(x2, y2); c.stroke()
    if (d < 9) { const j = Math.sin(k * 12.9) * 0.16; grow(x2, y2, a - 0.36 + j, L * 0.79, d + 1); grow(x2, y2, a + 0.4 + j, L * (0.74 + j * 0.3), d + 1) }
    else if (leaf) { c.fillStyle = k % 5 ? hot : '#ffb48c'; c.globalAlpha = 0.8; c.beginPath(); c.arc(x2, y2, leaf * (2.4 + (k % 4)), 0, 7); c.fill() }
  }
  grow(w / 2, h * 0.98, -Math.PI / 2, Math.min(h * 0.2, w * 0.24), 0)
})
```

### 102. Rising city
An empty plan grid. Towers grow from it in a ripple, and a lit district shows where the centre is.
```js
const N = 15, T = Array.from({ length: N * N }, () => rand())
draw(4, (c, p, w, h) => {
  const s = Math.min(w / (N * 1.5), h / (N * 0.95)), turn = 1; c.translate(w / 2, h * 0.3)
  const iso = (x, y, z) => [(x - y) * s * 0.75, (x + y) * s * 0.38 - z]
  const quad = (pts, col) => { c.fillStyle = col; c.beginPath(); pts.forEach((q2, i) => (i ? c.lineTo(...q2) : c.moveTo(...q2))); c.fill() }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const d = Math.hypot(x - 7, y - 7), r = T[y * N + x], k = ease(part(p, d * 0.05, d * 0.05 + 0.45)), z = k * s * (0.3 + Math.pow(r, 2.4) * 6 * Math.exp(-d * 0.16) + (d < 1.5 ? 3 : 0)), a = 0.42, core = d < 1.5, X = x - 7.5 + 7.5, Y = y
    const P = (dx, dy, dz) => iso(X + dx * a * 2 * 0.95, Y + dy * a * 2 * 0.95, dz)
    quad([P(0, 1, 0), P(1, 1, 0), P(1, 1, z), P(0, 1, z)], core ? '#c43f0e' : '#6d655a')
    quad([P(1, 0, 0), P(1, 1, 0), P(1, 1, z), P(1, 0, z)], core ? '#8f2c07' : '#3a342d')
    quad([P(0, 0, z), P(1, 0, z), P(1, 1, z), P(0, 1, z)], core ? hot : k > 0.02 ? bone : '#1c1916')
  }
})
```

### 103. River of data
Bands of colour flow like a river. The categories swell and shrink as the years go by.
```js
const cols = ['#ff5a1f', '#efe8da', '#b8420f', '#8d857a', '#ffb48c', '#3a342d', '#d8cfbf']
draw(4, (c, p, w, h) => {
  const n = 7, S = 90, v = (k, x) => Math.max(0.04, Math.sin(x * (2 + k * 0.6) + k * 2.1 + p * 6) * 0.5 + 0.55) * (0.5 + 0.5 * Math.sin(k * 3 + x * 3)) + 0.12
  const show = ease(part(p, 0, 0.5)) * w, rows = Array.from({ length: S + 1 }, (_, i) => { const x = (i / S) * 2, a = Array.from({ length: n }, (_, k) => v(k, x)), sum = a.reduce((q2, r) => q2 + r); return { x: (i / S) * w, a, sum } })
  c.beginPath(); c.rect(0, 0, show, h); c.clip()
  const H = h * lerp(0.03, 0.15, ease(part(p, 0, 0.7))), y = rows.map((r) => h / 2 - (r.sum * H) / 2)
  for (let k = 0; k < n; k++) {
    c.beginPath(); rows.forEach((r, i) => (i ? c.lineTo(r.x, y[i]) : c.moveTo(r.x, y[i])))
    rows.forEach((r, i) => { y[i] += r.a[k] * H }); for (let i = S; i >= 0; i--) c.lineTo(rows[i].x, y[i])
    c.fillStyle = cols[k]; c.fill()
  }
})
```

### 104. Pulsar
Flat lines stacked like a printed signal. Mountains rise out of them and travel through the stack.
```js
draw(4, (c, p, w, h) => {
  const n = 46, W = Math.min(w * 0.8, h * 1.1), A = h * 0.12 * ease(part(p, 0, 0.4)); c.lineWidth = 1.5; c.lineJoin = 'round'
  for (let r = 0; r < n; r++) {
    const y0 = h * 0.2 + (r / n) * h * 0.66
    c.beginPath()
    for (let i = 0; i <= 120; i++) {
      const u = i / 120, e = Math.exp(-Math.pow((u - 0.5 - Math.sin(p * 5 + r * 0.05) * 0.06) * 5.2, 2)), q2 = Math.abs(Math.sin(u * 21 + r * 1.7 + p * 5) * 0.5 + Math.sin(u * 47 - r * 2.3 + p * 9) * 0.32 + Math.sin(u * 9 + r) * 0.5)
      const x = w / 2 + (u - 0.5) * W, y = y0 - e * q2 * A - Math.sin(u * 90 + r * 9) * 0.7
      i ? c.lineTo(x, y) : c.moveTo(x, y)
    }
    c.fillStyle = ink; c.fill(); c.strokeStyle = Math.abs(r / n - part(p, 0.4, 1)) < 0.03 && p > 0.4 ? hot : bone; c.stroke()
  }
})
```

### 105. Lightspeed
Stars stretch into lines as you accelerate, then brake, and you are looking at one bright sun.
```js
const s = Array.from({ length: 700 }, () => [rand(-1, 1), rand(-1, 1), rand(), rand()])
draw(5, (c, p, w, h) => {
  const v = Math.pow(Math.sin(part(p, 0, 0.92) * Math.PI), 2), go = ease(part(p, 0, 0.92)) * 5, M = Math.max(w, h); c.translate(w / 2, h / 2); c.lineCap = 'round'
  for (const [x, y, z0, b] of s) {
    const z = 1 - ((z0 + go) % 1), z2 = z + v * 0.28 + 0.002, k = 0.12
    const x1 = (x / z) * M * k, y1 = (y / z) * M * k; if (Math.abs(x1) > w || Math.abs(y1) > h) continue
    c.strokeStyle = b > 0.82 ? hot : bone; c.globalAlpha = clamp((1 - z) * 1.3); c.lineWidth = clamp(0.35 / z, 0.6, 3.4)
    c.beginPath(); c.moveTo(x1, y1); c.lineTo((x / z2) * M * k, (y / z2) * M * k); c.stroke()
  }
  const e = ease(part(p, 0.62, 1)); c.globalAlpha = 1
  const g = c.createRadialGradient(0, 0, 0, 0, 0, Math.min(w, h) * 0.5 * e + 1); g.addColorStop(0, '#fff'); g.addColorStop(0.32, '#ffd9b8'); g.addColorStop(0.36, hot); g.addColorStop(1, '#ff5a1f00')
  c.fillStyle = g; c.beginPath(); c.arc(0, 0, Math.min(w, h) * 0.5 * e, 0, 7); c.fill()
})
```

## Lines and shapes (SVG)

These use GSAP's DrawSVG, MorphSVG and MotionPath plugins, which are free and already part of the `gsap` package.

### 106. One line story
A single line never leaves the paper. It draws a mountain, a house, a boat and the sea.
```html
<svg viewBox="0 0 1600 700"><path d="M-20 520 H160 L330 230 L420 370 L500 280 L640 520 H720 V360 L700 372 L810 270 L920 372 L900 360 V520 H850 V430 H790 V520 H1010 C1040 520 1040 545 1070 545 L1100 600 H1360 L1400 545 H1240 V250 L1380 500 H1240 V545 H1070 C1030 545 1030 640 1080 640 C1130 640 1130 610 1180 610 C1230 610 1230 640 1280 640 C1330 640 1330 610 1380 610 C1430 610 1430 640 1480 640 C1530 640 1530 610 1640 610" fill="none" stroke="#efe8da" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/><circle r="11" fill="#ff5a1f"/></svg>
```
```css
svg { width: 96vw; max-height: 80vh; }
```
```js
scene(5)
  .fromTo('path', { drawSVG: '0%' }, { drawSVG: '100%', duration: 1 }, 0)
  .to('circle', { motionPath: { path: q('path'), align: q('path'), alignOrigin: [0.5, 0.5] }, duration: 1 }, 0)
```

### 107. Shape shifter
One solid shape becomes a drop, a star, a heart and a bolt, turning a little between them.
```html
<svg viewBox="0 0 400 400"><path class="s" d="M200 40 A160 160 0 1 1 199 40 Z" fill="#ff5a1f"/></svg>
```
```css
svg { width: 74vmin; height: 74vmin; }
```
```js
const to = ['M200 20 C260 130 330 190 330 260 A130 130 0 0 1 70 260 C70 190 140 130 200 20 Z', 'M200 20 L247 143 L378 149 L275 230 L311 356 L200 283 L89 356 L125 230 L22 149 L153 143 Z', 'M200 350 C60 250 20 180 40 115 C62 45 160 40 200 118 C240 40 338 45 360 115 C380 180 340 250 200 350 Z', 'M235 15 L75 225 L185 225 L150 385 L325 160 L212 160 Z']
const tl = scene(5)
to.forEach((d, i) => tl.to('.s', { morphSVG: { shape: d, type: 'rotational' }, duration: 1, ease: 'power3.inOut' }, i * 1.25 + 0.2)
  .to('svg', { rotation: (i + 1) % 4 * 6 * (i % 2 ? -1 : 1) * (i === 3 ? 0 : 1), scale: 1 + (i % 2) * 0.08, duration: 1, ease: 'power3.inOut' }, i * 1.25 + 0.2)
  .to('.s', { fill: [bone, '#ffb48c', hot, bone][i], duration: 1 }, i * 1.25 + 0.2))
```

### 108. Expedition route
A dotted route crosses a map. The camera follows the traveller, and each stop opens a label.
```html
<svg viewBox="0 0 2400 1300"><g class="land" fill="none" stroke="#2f2b26" stroke-width="3"></g><path class="way" d="M150 1050 C 420 1000 380 640 700 660 S 980 1040 1280 900 S 1420 340 1760 420 S 2020 700 2250 240" fill="none" stroke="#6d655a" stroke-width="6" stroke-dasharray="2 18" stroke-linecap="round"/><path class="done" d="M150 1050 C 420 1000 380 640 700 660 S 980 1040 1280 900 S 1420 340 1760 420 S 2020 700 2250 240" fill="none" stroke="#ff5a1f" stroke-width="9" stroke-linecap="round"/><g class="stops"></g><circle class="me" r="20" fill="#efe8da" stroke="#ff5a1f" stroke-width="8"/></svg>
```
```css
svg { position: absolute; left: 0; top: 0; width: max(190vw, 280vh); transform-origin: 0 0; } text { font-weight: 800; font-size: 50px; fill: var(--bone); }
```
```js
const way = q('.way'), len = way.getTotalLength(), svg = q('svg'), stops = [[0, 'Base'], [0.27, 'Pass'], [0.52, 'River'], [0.76, 'Ridge'], [1, 'Summit']]
q('.land').innerHTML = Array.from({ length: 26 }, (_, i) => { const k = i % 13, x = i < 13 ? 700 : 1850, y = i < 13 ? 350 : 900, r = 50 + k * 58; return `<path d="M${x - r} ${y} C${x - r} ${y - r * 0.8} ${x + r * 0.6} ${y - r * 0.9} ${x + r} ${y} S${x - r * 0.8} ${y + r * 1.1} ${x - r} ${y}Z"/>` }).join('')
q('.stops').innerHTML = stops.map(([t, n]) => { const o = way.getPointAtLength(t * len); return `<g transform="translate(${o.x} ${o.y})"><g class="st"><circle r="16" fill="#ff5a1f"/><text x="0" y="-46" text-anchor="middle">${n}</text></g></g>` }).join('')
const st = qa('.st')
follow(5, (p) => {
  const o = way.getPointAtLength(p * len), k = svg.clientWidth / 2400
  q('.done').style.strokeDasharray = `${p * len} ${len}`
  q('.me').setAttribute('transform', `translate(${o.x} ${o.y})`)
  svg.style.transform = `translate(${stage.clientWidth / 2 - o.x * k}px, ${stage.clientHeight * 0.55 - o.y * k}px)`
  st.forEach((e, i) => { const s = out(part(p, stops[i][0] - 0.03, stops[i][0] + 0.05) || (i === 0 ? 1 : 0)); e.setAttribute('transform', `scale(${s})`) })
})
```

### 109. Mercury
Drops of liquid metal find each other, merge with a stretched neck, and become one ball.

**How:** blur plus a hard alpha contrast (an SVG "goo" filter) makes nearby circles melt together.
```html
<svg viewBox="0 0 1000 620"><defs><filter id="goo" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur in="SourceGraphic" stdDeviation="16"/><feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 26 -11"/></filter></defs><g filter="url(#goo)" fill="#ff5a1f"></g></svg>
```
```css
svg { width: 100vw; height: 90vh; }
```
```js
const g = q('g'), n = 14
g.innerHTML = Array.from({ length: n }, () => '<circle/>').join('')
const c = [...g.children], a = c.map((_, i) => [(i / n) * 6.283, rand(180, 420), rand(18, 52), rand(-2, 2)])
follow(4, (p) => c.forEach((e, i) => {
  const [t, r, s, w] = a[i], k = ease(part(p, i * 0.035, i * 0.035 + 0.5)), d = r * (1 - k), th = t + p * w * 2 + k
  e.setAttribute('cx', 500 + Math.cos(th) * d * 1.05); e.setAttribute('cy', 310 + Math.sin(th) * d * 0.62)
  e.setAttribute('r', lerp(s, 118 + Math.sin(i * 2 + p * 9) * 8 * (1 - p), k))
}))
```

### 110. Live chart
The line climbs, the area fills under it, and the number at its tip counts the real height.
```html
<svg viewBox="0 0 1200 620"><defs><linearGradient id="ar" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#ff5a1f" stop-opacity=".55"/><stop offset="1" stop-color="#ff5a1f" stop-opacity="0"/></linearGradient></defs><g class="gr" stroke="#2f2b26"></g><path class="a" fill="url(#ar)"/><path class="l" fill="none" stroke="#ff5a1f" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><g class="tip"><circle r="13" fill="#efe8da"/><text y="-34" text-anchor="middle" fill="#efe8da" font-size="64" font-weight="850"></text></g></svg>
```
```css
svg { width: min(92vw, 150vh); }
```
```js
const v = [60, 130, 95, 210, 180, 330, 270, 420, 390, 560], X = (i) => 40 + (i / 9) * 1090, Y = (n) => 590 - n * 0.88
q('.gr').innerHTML = [0, 1, 2, 3, 4].map((i) => `<path d="M40 ${590 - i * 125}H1160"/>`).join('')
const at = (t) => { const i = Math.min(8, Math.floor(t)), f = t - i, s = f * f * (3 - 2 * f); return lerp(v[i], v[i + 1], s) }
follow(3, (p) => {
  const end = Math.max(0.01, p * 9), pts = Array.from({ length: 121 }, (_, i) => (i / 120) * end).map((t) => [X(t), Y(at(t))]), [x, y] = pts[120], d = 'M' + pts.map((o) => o.map((n) => n.toFixed(1))).join('L')
  q('.l').setAttribute('d', d); q('.a').setAttribute('d', `${d}L${x} 590L40 590Z`)
  q('.tip').setAttribute('transform', `translate(${x} ${y})`); q('text').textContent = Math.round(at(end))
})
```

### 111. Editor's pen
A paragraph is edited by hand: a word is circled, one is crossed out, one gets a wavy line.
```html
<div class="t"><p>We make <span class="c">useful<svg viewBox="0 0 100 40" preserveAspectRatio="none"><path d="M62 3C20 -2 2 10 3 22C5 38 40 39 66 36C96 32 102 18 90 9C78 1 45 1 28 7"/></svg></span> things that look <span class="x">expensive<svg viewBox="0 0 100 40" preserveAspectRatio="none"><path d="M1 24C30 16 60 26 99 14M4 30C36 22 70 30 97 22"/></svg></span> inevitable and feel <span class="u">effortless<svg viewBox="0 0 100 40" preserveAspectRatio="none"><path d="M0 38Q6 32 12 38T25 38T37 38T50 38T62 38T75 38T87 38T100 37"/></svg></span> to use.</p></div>
```
```css
.t { width: min(88vw, 70rem); } p { font-size: clamp(1.9rem, 6vw, 5.6rem); line-height: 1.22; font-weight: 750; letter-spacing: -.03em; } span { position: relative; display: inline-block; } svg { position: absolute; inset: -6% -5%; width: 110%; height: 112%; } path { fill: none; stroke: var(--hot); stroke-width: 5; vector-effect: non-scaling-stroke; stroke-linecap: round; } .x { transition: none; }
```
```js
// vector-effect breaks length maths, so the line is revealed with pathLength
qa('path').forEach((e) => { e.setAttribute('pathLength', 1); e.style.strokeDasharray = '1.01'; e.style.strokeDashoffset = 1.01; e.style.vectorEffect = 'none'; e.style.strokeWidth = 1.6 })
const w = split('p', 'words')
gsap.set(w, { opacity: 0.12 })
scene(3)
  .to(w, { opacity: 1, duration: 0.1, stagger: 0.05 }, 0)
  .to('.c path', { strokeDashoffset: 0, duration: 0.5, ease: 'power1.inOut' }, 0.35)
  .to('.x path', { strokeDashoffset: 0, duration: 0.4, ease: 'power1.inOut' }, 0.75).to('.x', { color: '#6d655a', duration: 0.2 }, 1)
  .to('.u path', { strokeDashoffset: 0, duration: 0.5 }, 1.1)
```

### 112. Blueprint
An object is drafted in thin blue-print lines with dimensions, then it becomes solid.
```html
<svg viewBox="0 0 1000 620"><g class="dim" stroke="#6d655a" fill="none" stroke-width="1.5"><path d="M200 560H800M200 545V575M800 545V575"/><path d="M130 110V480M115 110H145M115 480H145"/></g><g class="tx" fill="#8d857a" font-size="24" font-family="monospace"><text x="500" y="598" text-anchor="middle">1440</text><text x="70" y="302">900</text></g><g class="ln" fill="none" stroke="#efe8da" stroke-width="2.5"><rect x="200" y="110" width="600" height="370" rx="18"/><rect x="224" y="134" width="552" height="322" rx="6"/><path d="M150 480H850L880 516Q880 526 866 526H134Q120 526 120 516Z"/><rect x="262" y="180" width="210" height="34"/><rect x="262" y="232" width="150" height="14"/><rect x="262" y="262" width="180" height="14"/><rect x="262" y="318" width="110" height="38" rx="19"/><circle cx="630" cy="290" r="96"/></g></svg>
```
```css
svg { width: min(90vw, 135vh); }
```
```js
const s = [...q('.ln').children], fill = ['#26221d', '#0e0d0b', '#8d857a', bone, '#6d655a', '#6d655a', hot, '#ffb48c'], tl = scene(4)
s.forEach((e, i) => tl.fromTo(e, { drawSVG: '0%' }, { drawSVG: '100%', duration: 0.7, ease: 'power1.inOut' }, i * 0.1))
tl.fromTo(qa('.dim path'), { drawSVG: '50% 50%' }, { drawSVG: '0% 100%', duration: 0.5 }, 0.5).fromTo('.tx', { opacity: 0 }, { opacity: 1, duration: 0.2 }, 0.9)
s.forEach((e, i) => tl.fromTo(e, { fill: fill[i] + '00' }, { fill: fill[i], strokeOpacity: 0, duration: 0.5 }, 1.5 + i * 0.07))
tl.to(['.dim', '.tx'], { opacity: 0, duration: 0.3 }, 1.6)
```

### 113. Plucked strings
Twelve strings cross the screen. Scrolling plucks them, they ring, and then hold still.

**How:** the scroll speed is added to each string's swing; the swing fades by itself every frame.
```html
<svg class="fill" preserveAspectRatio="none" viewBox="0 0 1000 600"><g fill="none" stroke="#efe8da" stroke-width="2"></g></svg><h2 class="over">Tension</h2>
```
```css
svg { width: 100%; height: 100%; } path { vector-effect: non-scaling-stroke; } h2 { mix-blend-mode: difference; }
```
```js
const g = q('g'), n = 12
g.innerHTML = Array.from({ length: n }, (_, i) => `<path ${i % 4 === 1 ? 'stroke="#ff5a1f"' : ''}/>`).join('')
const s = [...g.children].map((e, i) => ({ e, y: 45 + i * 46, a: 0 })); let v = 0, prog = 0
velocity((x) => { v = x })
follow(3, (p) => { prog = p }, 1)
live((t) => s.forEach((o, i) => {
  o.a = clamp(o.a * 0.955 + v * 14 * (0.5 + 0.5 * Math.sin(i * 1.7)), -120, 120)
  const hold = Math.sin(prog * Math.PI) * 58 * Math.sin(i * 0.8 + prog * 6), k = o.a * Math.sin(t * (17 + i * 1.6)) + hold, m = 200 + ((i * 137) % 600)
  o.e.setAttribute('d', `M0 ${o.y} Q${m} ${o.y + k * 2} 1000 ${o.y}`)
}))
```

### 114. Clockwork
Five gears of different sizes mesh. Turn one with the scroll and all of them obey the ratio.
```html
<svg viewBox="0 0 1000 620"></svg>
```
```css
svg { width: min(100vw, 150vh); }
```
```js
const T = 11, G = [[520, 320, 24, hot], [0, 0, 12, bone, 0, 2.6], [0, 0, 18, '#8d857a', 0, 0.35], [0, 0, 9, bone, 2, 1.35], [0, 0, 14, '#b8420f', 1, 3.7]] // x, y, teeth, colour, parent, direction
const R = (t) => (t * T) / 2, gear = (t) => { const r = R(t), d = []; for (let i = 0; i < t; i++) for (const [f, k] of [[0, -7], [0.12, -7], [0.2, 7], [0.42, 7], [0.5, -7]]) { const a = ((i + f - 0.31) / t) * 6.2832; d.push(`${(Math.cos(a) * (r + k)).toFixed(2)} ${(Math.sin(a) * (r + k)).toFixed(2)}`) } return `M${d.join('L')}Z M${r * 0.3} 0A${r * 0.3} ${r * 0.3} 0 1 0 ${-r * 0.3} 0A${r * 0.3} ${r * 0.3} 0 1 0 ${r * 0.3} 0Z` }
G.forEach((g, i) => { if (!i) { g.ph = 0; return } const P = G[g[4]], a = g[5], d = R(P[2]) + R(g[2]); g[0] = P[0] + Math.cos(a) * d; g[1] = P[1] + Math.sin(a) * d; g.ph = a + Math.PI + Math.PI / g[2] + ((a - P.ph) * P[2]) / g[2]; g.dir = -(P.dir || 1) })
q('svg').innerHTML = G.map((g) => `<g transform="translate(${g[0]} ${g[1]})"><path d="${gear(g[2])}" fill="${g[3]}" fill-rule="evenodd"/></g>`).join('')
const e = qa('path'), spin = (g) => (g.dir || 1) * (G[0][2] / g[2])
follow(4, (p) => G.forEach((g, i) => {
  const grow = out(part(p, i * 0.07, i * 0.07 + 0.2)) || 0.001
  e[i].setAttribute('transform', `rotate(${(g.ph * 180) / Math.PI + ease(p) * 300 * spin(g)}) scale(${i ? grow : 1})`)
}))
```

### 115. Boiling type
Letters boil like water behind glass, then the heat is turned down and the word is crisp.

**How:** `feTurbulence` feeds `feDisplacementMap`. The displacement scale goes from 160 to 0.
```html
<svg width="0" height="0"><filter id="boil" x="-30%" y="-60%" width="160%" height="220%"><feTurbulence type="fractalNoise" baseFrequency=".012 .03" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="160" xChannelSelector="R" yChannelSelector="G"/></filter></svg><h2>Simmer</h2>
```
```css
svg { position: absolute; } h2 { font-size: 21vw; filter: url(#boil); }
```
```js
const f = q('feTurbulence'), d = q('feDisplacementMap')
follow(3, (p) => {
  const k = Math.pow(1 - part(p, 0, 0.92), 1.4)
  f.setAttribute('baseFrequency', `${0.006 + k * 0.012} ${0.012 + k * 0.03}`); d.setAttribute('scale', k * 190)
  q('h2').style.filter = k ? 'url(#boil)' : 'none'; q('h2').style.color = k > 0.45 ? hot : bone
})
```

### 116. Precision dial
A ring of 120 ticks lights up as it turns, the needle leads, and the number is always exact.
```html
<svg viewBox="-300 -300 600 600"><g class="k"></g><path class="n" d="M0 -205L9 0L0 26L-9 0Z" fill="#ff5a1f"/><circle r="15" fill="#efe8da"/><text y="215" text-anchor="middle" fill="#efe8da" font-size="84" font-weight="850"></text></svg>
```
```css
svg { width: 88vmin; height: 88vmin; }
```
```js
q('.k').innerHTML = Array.from({ length: 121 }, (_, i) => `<path d="M0 -282V${i % 10 ? -262 : -240}" stroke-width="${i % 10 ? 3 : 6}" transform="rotate(${-135 + i * 2.25})"/>`).join('')
const t = [...q('.k').children]
follow(3, (p) => {
  const e = ease(p), a = e * 120
  t.forEach((x, i) => { const near = Math.exp(-Math.abs(i - a) * 0.5); x.setAttribute('stroke', i <= a ? hot : '#3a342d'); x.setAttribute('transform', `rotate(${-135 + i * 2.25}) translate(0 ${-near * 16})`) })
  q('.n').setAttribute('transform', `rotate(${-135 + a * 2.25})`); q('text').textContent = Math.round(e * 100)
})
```

### 117. Circuit
Current leaves the chip along every trace, turns corners, and switches on the lamps at the ends.
```html
<svg viewBox="0 0 1200 700"><g class="b" fill="none" stroke="#2f2b26" stroke-width="6"></g><g class="f" fill="none" stroke="#ff5a1f" stroke-width="6" stroke-linecap="round"></g><g class="d"></g><g class="chip"><rect x="490" y="240" width="220" height="220" rx="16" fill="#efe8da"/><text x="600" y="372" text-anchor="middle" font-size="62" font-weight="900" fill="#0e0d0b">RUN</text></g></svg>
```
```css
svg { width: 100vw; max-height: 96svh; }
```
```js
const d = [], end = []
for (let i = 0; i < 7; i++) {
  const o = 260 + i * 30, k = (i - 3) * 62, x = Math.max(34, 370 - Math.abs(i - 3) * 26 - Math.abs(k) - ((i * 37) % 70))
  d.push(`M490 ${o}H${400 - Math.abs(i - 3) * 26}L${400 - Math.abs(i - 3) * 26 - Math.abs(k)} ${o + k}H${x}`); end.push([x, o + k])
  d.push(`M710 ${o}H${800 + Math.abs(i - 3) * 26}L${800 + Math.abs(i - 3) * 26 + Math.abs(k)} ${o + k}H${1200 - x}`); end.push([1200 - x, o + k])
}
const P = (s) => d.map((v) => `<path d="${v}"/>`).join('')
q('.b').innerHTML = P(); q('.f').innerHTML = P(); q('.d').innerHTML = end.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="13" fill="#2f2b26"/>`).join('')
const tl = scene(3), f = [...q('.f').children], c = [...q('.d').children]
tl.fromTo('.chip', { scale: 0.8, svgOrigin: '600 350' }, { scale: 1, duration: 0.2, ease: 'back.out(3)' }, 0)
f.forEach((e, i) => { const t = 0.12 + ((i * 5) % 14) * 0.035
  tl.fromTo(e, { drawSVG: '0% 0%' }, { drawSVG: '0% 100%', duration: 0.5, ease: 'power1.in' }, t)
    .to(c[i], { fill: '#ffd9b8', attr: { r: 20 }, duration: 0.12, ease: 'back.out(4)' }, t + 0.48) })
```

### 118. Tidal divider
The next chapter rises like a tide. Its edge is flat at rest and swells while it moves.
```html
<h2 class="over">Low tide</h2><svg class="fill" viewBox="0 0 1000 600" preserveAspectRatio="none"><path fill="#b8420f"/><path fill="#ff5a1f"/></svg><h2 class="over hi">High tide</h2>
```
```css
svg { width: 100%; height: 100%; } .hi { color: var(--ink); z-index: 1; }
```
```js
const w = qa('path')
follow(3, (p) => {
  const e = ease(p), A = Math.sin(e * Math.PI) * 70
  const line = (lag, ph) => { const y = 640 - Math.min(1, e * (1.18 + lag)) * 680; return Array.from({ length: 41 }, (_, i) => `${i * 25} ${y + Math.sin(i * 0.32 + ph + p * 9) * A + Math.sin(i * 0.71 - p * 13) * A * 0.35}`) }
  w[0].setAttribute('d', `M${line(0.12, 1.4).join('L')}L1000 700L0 700Z`); const l = line(0, 0); w[1].setAttribute('d', `M${l.join('L')}L1000 700L0 700Z`)
  const edge = Number(l[20].split(' ')[1]) / 6
  q('.hi').style.clipPath = `inset(calc(${edge}svh - 50svh + 50%) -50vw -50vh -50vw)`
  q('h2').style.transform = `translateY(${-e * 30}vh)`; q('.hi').style.transform = `translateY(${(1 - e) * 12}vh)`
})
```

### 119. Rope bridge
A slack bridge hangs between two cliffs. It tightens, the planks level out, and you can cross.
```html
<svg viewBox="0 0 1200 600"><path d="M-400 600V260H130V600ZM1070 600V260H1600V600Z" fill="#26221d"/><g class="p"></g><path class="r1" fill="none" stroke="#8d857a" stroke-width="4"/><path class="r2" fill="none" stroke="#8d857a" stroke-width="4"/><circle class="w" r="20" fill="#ff5a1f"/></svg>
```
```css
svg { width: 100vw; }
```
```js
const n = 25, g = q('.p'); g.innerHTML = Array.from({ length: n }, () => '<g><rect x="-15" y="-5" width="30" height="10" rx="2" fill="#efe8da"/><path d="M0 0V-86" stroke="#6d655a" stroke-width="2"/></g>').join('')
follow(4, (p) => {
  const k = ease(part(p, 0, 0.5)), wob = Math.sin(p * 30) * (1 - part(p, 0.2, 0.55)) * 0.16, go = part(p, 0.45, 1), wx = lerp(60, 1140, go)
  const sag = lerp(300, 26, k), Y = (x) => { const u = clamp((x - 130) / 940), load = go > 0 && go < 1 ? Math.exp(-Math.pow((x - wx) / 210, 2)) * 26 * Math.sin(u * Math.PI) : 0; return 262 + Math.sin(u * Math.PI) * sag * (1 + wob * Math.cos(u * 9)) + load }
  ;[...g.children].forEach((e, i) => { const x = 130 + ((i + 0.5) / n) * 940, a = Math.atan2(Y(x + 4) - Y(x - 4), 8) * 57.3; e.setAttribute('transform', `translate(${x} ${Y(x)}) rotate(${a})`) })
  const rope = (o) => 'M' + Array.from({ length: 48 }, (_, i) => { const x = 130 + (i / 47) * 940; return `${x} ${Y(x) + o}` }).join('L')
  q('.r1').setAttribute('d', rope(0)); q('.r2').setAttribute('d', rope(-86))
  const w = q('.w'); w.setAttribute('cx', wx); w.setAttribute('cy', Y(wx) - 26 - Math.abs(Math.sin(go * 44)) * 12)
})
```

### 120. Maze run
A maze builds itself, then a line finds the only way out, without a single wrong turn.
```html
<svg><path class="b" fill="none" stroke="#efe8da" stroke-width="3" stroke-linecap="square"/><path class="m" fill="none" stroke="#efe8da" stroke-width="3" stroke-linecap="square"/><path class="s" fill="none" stroke="#ff5a1f" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></svg>
```
```css
svg { width: min(88vw, 132vh); max-height: 86vh; }
```
```js
const C = 24, R = 15, S = 30, seen = new Set(['0,0']), up = {}, open = new Set(), st = [[0, 0]] // depth-first maze, `up` is the way back
while (st.length) {
  const [x, y] = st[st.length - 1], o = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => [x + a, y + b]).filter(([a, b]) => a >= 0 && b >= 0 && a < C && b < R && !seen.has(`${a},${b}`))
  if (!o.length) { st.pop(); continue }
  const n = o[Math.floor(rand(0, o.length))]; seen.add(`${n}`); up[n] = [x, y]; open.add(`${[x, y]}|${n}`); open.add(`${n}|${[x, y]}`); st.push(n)
}
const edge = `M${S} 0H${C * S}V${(R - 1) * S}M${(C - 1) * S} ${R * S}H0V${S}`
let d = '', w = [C - 1, R - 1], way = [w]
for (let y = 0; y < R; y++) for (let x = 0; x < C; x++) { if (x < C - 1 && !open.has(`${x},${y}|${x + 1},${y}`)) d += `M${(x + 1) * S} ${y * S}v${S}`; if (y < R - 1 && !open.has(`${x},${y}|${x},${y + 1}`)) d += `M${x * S} ${(y + 1) * S}h${S}` }
while (up[w]) { w = up[w]; way.unshift(w) }
q('svg').setAttribute('viewBox', `-20 -20 ${C * S + 40} ${R * S + 40}`); q('.m').setAttribute('d', d); q('.b').setAttribute('d', edge)
q('.s').setAttribute('d', `M${S / 2} -14L` + way.map(([x, y]) => `${x * S + S / 2} ${y * S + S / 2}`).join('L') + `V${R * S + 14}`)
// a dash starts again on every wall, so one dash length grows them all together
scene(4).fromTo('.b', { strokeDasharray: '0px 3000px' }, { strokeDasharray: '1200px 3000px', duration: 0.3 }, 0).fromTo('.m', { strokeDasharray: '0px 3000px' }, { strokeDasharray: '31px 3000px', duration: 0.3 }, 0.1).fromTo('.s', { drawSVG: '0%' }, { drawSVG: '100%', duration: 0.6, ease: 'power1.inOut' }, 0.42).to(['.m', '.b'], { opacity: 0.25, duration: 0.1 }, 0.95)
```

## Galleries and lists

### 121. Sliding windows
A sideways gallery in which every picture also moves inside its own frame, like views from a train.
```html
<div class="row"></div>
```
```css
.stage { place-items: center start; } .row { display: flex; gap: 4vw; padding: 0 12vw; align-items: center; } .i { flex: none; width: min(62vw, 90vh); height: 62vh; overflow: clip; } .i:nth-child(even) { width: min(38vw, 50vh); height: 48vh; margin-top: 12vh; } .i img { width: 150%; max-width: none; }
```
```js
const c = make(7, (i) => pic(i), 'i', q('.row')), row = q('.row')
follow(5, (p) => {
  const W = innerWidth, x = -p * (row.scrollWidth - W)
  row.style.transform = `translateX(${x}px)`
  c.forEach((e) => { const k = clamp((e.offsetLeft + x + e.offsetWidth) / (W + e.offsetWidth)); e.firstChild.style.transform = `translateX(${-k * 33.3}%)` })
})
```

### 122. Card pile
Cards arrive from below and cover each other. The ones underneath shrink, dim and lean back.
```css
.i { grid-area: 1/1; width: min(74vw, 105vh); aspect-ratio: 1.6; border-radius: 1.4vw; overflow: clip; transform-origin: 50% 0; }
```
```js
const n = 5, c = make(n, (i) => pic([0, 1, 2, 3, 8][i]))
follow(5, (p) => c.forEach((e, i) => {
  const t = p * (n - 1) - i, inn = i ? out(clamp(t + 1)) : 1, back = Math.max(0, t)
  e.style.transform = `translateY(${(1 - inn) * 105 - back * 3.4}vh) scale(${1 - back * 0.055}) rotateX(${-Math.min(back, 1) * 7}deg)`
  e.style.filter = `brightness(${1 - Math.min(0.75, back * 0.27)})`
}))
```

### 123. Elastic columns
Columns of pictures travel in opposite directions, and stretch apart when you scroll fast.
```html
<div class="cols"></div>
```
```css
.cols { display: grid; grid-template-columns: repeat(4, 1fr); gap: 1.4vw; width: 108vw; } .i { display: grid; gap: 1.4vw; } .i div { aspect-ratio: .8; overflow: clip; }
```
```js
const c = make(4, (i) => Array.from({ length: 6 }, (_, k) => `<div>${pic(i * 3 + k)}</div>`).join(''), 'i', q('.cols')); let p = 0, v = 0
const put = () => c.forEach((e, i) => { const d = i % 2 ? 1 : -1; e.style.transform = `translateY(${d * (p - 0.5) * 46 * (1 + i * 0.12)}%)`; e.style.gap = `${1.4 + Math.abs(v) * (2 + i * 1.6)}vw` })
velocity((x) => { if (x !== v) { v = x; put() } }); follow(4, (x) => { p = x; put() }, 0.5)
```

### 124. Chosen one
A grid of nine. The middle picture grows and pushes its neighbours off the screen until it is alone.
```html
<div class="g"></div>
```
```css
.g { position: absolute; inset: 0; } .i { position: absolute; overflow: clip; }
```
```js
const c = make(9, (i) => pic(i === 4 ? 2 : i), 'i', q('.g'))
follow(3, (p) => {
  const e = ease(part(p, 0.05, 0.95)), s = lerp(30, 100, e), g = 2 * (1 - e), side = lerp(30, 40, e)
  c.forEach((x, i) => {
    const cx = i % 3 - 1, cy = Math.floor(i / 3) - 1, w = cx ? side : s, h = cy ? side : s
    Object.assign(x.style, { width: `${w}vw`, height: `${h}svh`, left: `${50 - w / 2 + cx * (s / 2 + g + side / 2)}vw`, top: `${50 - h / 2 + cy * (s / 2 + g + side / 2)}svh` })
  })
  c[4].firstChild.style.transform = `scale(${1.3 - e * 0.3})`
})
```

### 125. Diagonal drift
A tilted wall of work slides past diagonally, and straightens up in front of the project you want.
```html
<div class="w"></div>
```
```css
.w { position: absolute; left: 50%; top: 50%; display: grid; grid-template-columns: repeat(5, 34vw); gap: 2.4vw; } .i { aspect-ratio: 1.6; overflow: clip; }
```
```js
const w = q('.w'), c = make(25, (i) => pic(i === 12 ? 2 : i), 'i', w) // number 12 is the exact middle
follow(4, (p) => {
  const k = 1 - ease(part(p, 0.5, 1)), a = 1 - p * 2.2
  w.style.transform = `translate(-50%, -50%) translate(${a * 30 * k}vw, ${a * 16 * k}vh) rotate(${-17 * k}deg) scale(${lerp(2.1, 1, k)})`
  c.forEach((e, i) => { e.style.opacity = i === 12 ? 1 : lerp(0.18, 1, k) })
}, 1)
```

### 126. Big wheel
Cards sit on the rim of a wheel far below the screen. It rolls and brings them up over the hill.
```html
<div class="wh"></div><h2 class="n over"></h2>
```
```css
.wh { position: absolute; left: 50%; top: calc(50% + 140vmax); } .i { position: absolute; width: min(40vw, 62vh); aspect-ratio: 1.4; margin: -140vmax 0 0 calc(min(40vw, 62vh) / -2); transform-origin: 50% 140vmax; translate: 0 -38%; } .n { place-self: start center; font-size: 9vmin; margin-top: 9vh; color: var(--hot); }
```
```js
const n = 8, step = innerWidth < innerHeight ? 13 : 21, c = make(n, (i) => pic(i), 'i', q('.wh'))
follow(5, (p) => {
  const t = p * (n - 1)
  c.forEach((e, i) => { const d = Math.abs(i - t); e.style.transform = `rotate(${(i - t) * step}deg) scale(${1 - Math.min(0.3, d * 0.2)})`; e.style.filter = `brightness(${1 - Math.min(0.7, d * 0.55)})` })
  q('.n').textContent = `${String(Math.round(t) + 1).padStart(2, '0')} / 0${n}`
})
```

### 127. Snapshot pile
Instant photos fall on a table, one over the other, each landing with its own little turn.
```css
.i { grid-area: 1/1; background: #f6f1e7; padding: 1.2vmin 1.2vmin 6.5vmin; width: 46vmin; box-shadow: 0 1.4vmin 4vmin #0009; } .i img { aspect-ratio: 1; height: auto; }
```
```js
const c = make(9, (i) => pic(i)), tl = scene(5)
c.forEach((e, i) => {
  const x = i === 8 ? 0 : Math.cos(i * 2.4) * 25, y = i === 8 ? 0 : Math.sin(i * 2.4) * 15
  tl.fromTo(e, { scale: 2.6, opacity: 0, rotation: rand(-70, 70), x: `${x * 1.8}vw`, y: `${y * 1.8 - 30}vh` }, { scale: i === 8 ? 1.12 : 1, opacity: 1, rotation: i === 8 ? -3 : rand(-22, 22), x: `${x}vw`, y: `${y}vh`, duration: 1, ease: 'power3.in' }, i * 0.55)
  if (i) tl.to(c.slice(0, i), { rotation: `+=${rand(-2.5, 2.5)}`, duration: 0.25, ease: 'power2.out' }, i * 0.55 + 0.98) // the table shakes
})
```

### 128. Record shelf
Covers stand on a shelf at an angle. The one in front turns to face you, the rest make room.
```html
<div class="sh d3"></div>
```
```css
.stage { perspective: 1000px; } .sh { position: absolute; left: 50%; top: 50%; } .i { position: absolute; width: 50vmin; height: 50vmin; margin: -27vmin -25vmin; -webkit-box-reflect: below 1vmin linear-gradient(#0000 72%, #0005); }
```
```js
const n = 9, c = make(n, (i) => pic(i), 'i', q('.sh'))
follow(5, (p) => { const t = p * (n - 1), u = Math.min(innerWidth, innerHeight) / 100
  c.forEach((e, i) => { const d = i - t, k = clamp(d, -1, 1); e.style.transform = `translateX(${(k * 36 + (d - k) * 12) * u}px) translateZ(${(-Math.abs(k) * 26 - Math.abs(d - k) * 3) * u}px) rotateY(${-k * 68}deg)`; e.style.zIndex = 50 - Math.round(Math.abs(d) * 5); e.style.filter = `brightness(${1 - Math.min(0.6, Math.abs(d) * 0.22)})` })
})
```

### 129. Inflate
A tight cluster of pictures takes a breath and spreads out into a clean wall.
```html
<div class="g"></div>
```
```css
.g { display: grid; grid-template-columns: repeat(5, 1fr); gap: 1.2vw; width: 94vw; } .i { aspect-ratio: 1.35; overflow: clip; }
```
```js
const c = make(20, (i) => pic(i), 'i', q('.g')), tl = scene(3)
c.forEach((e, i) => { const x = i % 5 - 2, y = Math.floor(i / 5) - 1.5, d = Math.hypot(x, y)
  tl.fromTo(e, { xPercent: -x * 98, yPercent: -y * 98, scale: 0.32, rotation: (x * 13 + y * 21) * 2.2, borderRadius: '50%' }, { xPercent: 0, yPercent: 0, scale: 1, rotation: 0, borderRadius: '0%', duration: 0.8, ease: 'back.out(1.25)' }, 0.1 + (3 - d) * 0.05) })
```

### 130. Snake of cards
Cards follow each other along a wave, leaning into every curve like a train of kites.
```html
<div class="fill s"></div>
```
```css
.i { position: absolute; left: 0; top: 0; width: 24vmin; height: 31vmin; margin: -15.5vmin -12vmin; }
```
```js
const n = 18, c = make(n, (i) => pic(i), 'i', q('.s'))
const at = (t) => { const W = stage.clientWidth, H = stage.clientHeight; return [W * (1.15 - t * 1.3), H * (0.5 + Math.sin(t * 7.2 + 0.6) * 0.27)] }
follow(5, (p) => c.forEach((e, i) => {
  const t = p * 1.5 - i * 0.075 + 0.12, [x, y] = at(t), [x2, y2] = at(t + 0.01), a = Math.atan2(y - y2, x - x2) * 57.3
  e.style.transform = `translate(${x}px, ${y}px) rotate(${a}deg) scale(${0.75 + 0.35 * Math.cos(t * 7.2)})`; e.style.zIndex = n - i
}))
```

### 131. Breathing panels
Eight tall panels share the width. A swell of attention passes and each one opens in turn.
```html
<div class="fill f"></div>
```
```css
.f { display: flex; gap: 4px; } .i { flex: 1 1 0; min-width: 0; overflow: clip; position: relative; } .i img { position: absolute; left: 50%; width: 80vw; max-width: none; margin-left: -40vw; }
```
```js
const n = 8, c = make(n, (i) => pic(i), 'i', q('.f'))
follow(5, (p) => c.forEach((e, i) => { const d = i - p * (n - 1), k = Math.exp(-d * d * 1.3); e.style.flexGrow = 1 + k * 13; e.style.filter = `grayscale(${1 - k}) brightness(${0.45 + k * 0.55})` }))
```

### 132. Fly-through
Pictures come out of the dark on alternating sides and pass you, close enough to touch.
```html
<div class="z d3"></div><h2 class="over">Passing by</h2>
```
```css
.z { position: absolute; left: 50%; top: 50%; } .i { position: absolute; width: 44vmin; height: 58vmin; margin: -29vmin -22vmin; } h2 { mix-blend-mode: difference; color: #fff; }
```
```js
const n = 12, c = make(n, (i) => pic(i), 'i', q('.z'))
follow(5, (p) => c.forEach((e, i) => {
  const z = -i * 520 + p * (n * 520 - 300) - 700, s = i % 2 ? 1 : -1
  e.style.transform = `translate3d(${s * (24 + (i % 3) * 7)}vw, ${((i * 37) % 40) - 20}vh, ${Math.min(z, 1190)}px) rotateY(${-s * 14}deg)`
  e.style.opacity = clamp((z + 3000) / 1600) * clamp((1150 - z) / 260)
}), 0.5)
```

### 133. Index with a view
A list of names. The active line slides out, and its picture opens in a window beside it.
```html
<div class="l"></div><div class="v"></div>
```
```css
.stage { grid-template-columns: 1fr 1fr; padding: 0 5vw; gap: 3vw; } .l { justify-self: start; } .n { font-weight: 850; font-size: 6.2vw; line-height: 1.02; letter-spacing: -.04em; } .v { position: relative; width: 100%; aspect-ratio: 1.15; } .i { position: absolute; inset: 0; overflow: clip; }
```
```js
const names = ['Ondine', 'Wyngo', 'Scene', 'Hearth', 'Tools', 'Volt'], n = 6
const l = make(n, (i) => names[i], 'n', q('.l')), v = make(n, (i) => pic(i), 'i', q('.v'))
follow(5, (p) => { const t = p * (n - 1)
  l.forEach((e, i) => { const k = clamp(1 - Math.abs(i - t) * 1.5); e.style.transform = `translateX(${k * 3}vw)`; e.style.color = k > 0.4 ? hot : '#4a433b' })
  v.forEach((e, i) => { const k = i ? ease(clamp((t - i + 0.75) * 2)) : 1; e.style.clipPath = `inset(${(1 - k) * 100}% 0 0 0)`; e.firstChild.style.transform = `scale(${1.35 - k * 0.35}) translateY(${(1 - k) * 14}%)` })
})
```

### 134. Two halves
Left halves climb while right halves sink. For a moment they match, and a full picture appears.
```html
<div class="a"></div><div class="b"></div>
```
```css
.a, .b { position: absolute; top: 0; width: 50.05%; } .a { left: 0; } .b { right: 0; } .i { height: 100svh; overflow: clip; position: relative; } .i img { position: absolute; width: 100vw; max-width: none; } .b .i img { right: 0; }
```
```js
const n = 5; make(n, (i) => pic(i), 'i', q('.a')); make(n, (i) => pic(n - 1 - i), 'i', q('.b'))
const tl = scene(6)
for (let i = 1; i < n; i++) tl.to('.a', { yPercent: (-100 / n) * i, duration: 1, ease: 'power3.inOut' }, (i - 1) * 1.35 + 0.2).fromTo('.b', { yPercent: (-100 / n) * (n - i) }, { yPercent: (-100 / n) * (n - 1 - i), duration: 1, ease: 'power3.inOut', immediateRender: i === 1 }, (i - 1) * 1.35 + 0.2)
```

### 135. Leaning ribbons
Three crossing ribbons of words and pictures. They lean with your speed and never stop at an edge.
```css
.i { grid-area: 1/1; display: flex; gap: 2vw; align-items: center; white-space: nowrap; font-weight: 850; font-size: 10vw; line-height: 1; padding: .8vw 0; width: max-content; justify-self: start; } .i b { flex: none; display: flex; gap: 2vw; align-items: center; } .i img { width: 15vw; height: 7.6vw; } .i:nth-child(1) { rotate: -9deg; background: var(--hot); color: var(--ink); } .i:nth-child(2) { rotate: 7deg; background: var(--bone); color: var(--ink); } .i:nth-child(3) { background: var(--ink); box-shadow: 0 0 0 1px #3a342d; }
```
```js
const w = [['Design', 0], ['Engineering', 3], ['Motion', 6]], c = make(3, (i) => Array.from({ length: 6 }, (_, k) => `<b>${w[i][0]} ${pic(w[i][1] + k % 3)}</b>`).join('')); let p = 0, v = 0
const put = () => c.forEach((e, i) => { const one = (e.scrollWidth / 6) * 3 / 1, d = i % 2 ? 1 : -1, x = (((d * p * 2600 + i * 300) % one) + one) % one; e.style.transform = `translateX(${x - one}px) skewX(${v * -22 * d}deg)` })
velocity((x) => { if (x !== v) { v = x; put() } }); follow(4, (x) => { p = x; put() })
```

### 136. Contact sheet
A photographer's sheet of small frames. The camera pans, zooms into one, pulls out, and finds the next.
```html
<div class="s"></div><i class="mk"></i>
```
```css
.s { position: relative; display: grid; grid-template-columns: repeat(4, 1fr); gap: 1.5vw; width: 92vw; padding: 1.5vw; background: #171411; } .i { aspect-ratio: 1.6; } .mk { position: absolute; width: 74vw; aspect-ratio: 1.6; border: 3px solid var(--hot); border-radius: 48% 52% 50% 50% / 8% 10% 9% 7%; opacity: 0; }
```
```js
const c = make(12, (i) => pic(i), 'i', q('.s')), s = q('.s'), stops = [1, 6, 8], tl = scene(6)
const goTo = (i) => ({ x: () => -(c[i].offsetLeft + c[i].offsetWidth / 2 - s.offsetWidth / 2) * 3.1, y: () => -(c[i].offsetTop + c[i].offsetHeight / 2 - s.offsetHeight / 2) * 3.1, scale: 3.1 })
stops.forEach((n, i) => tl.to(s, { ...goTo(n), rotation: [-2, 1.5, 0][i], duration: 1, ease: 'power3.inOut' }, i * 1.6).to('.mk', { opacity: 1, scale: 1, duration: 0.15 }, i * 1.6 + 1).to('.mk', { opacity: 0, duration: 0.1 }, i * 1.6 + 1.5).to(s, { scale: 2, duration: 0.3, ease: 'power2.in' }, i * 1.6 + 1.35))
tl.to(s, { x: 0, y: 0, scale: 1, rotation: 0, duration: 1, ease: 'power3.inOut' }, 4.75)
```

### 137. Name wheel
Names are the spokes of a slowly turning wheel. The one that points at you shows its picture.
```html
<div class="hub"></div><div class="w"></div>
```
```css
.hub { position: absolute; left: 4vw; width: 34vmin; height: 34vmin; border-radius: 50%; overflow: clip; } .hub .i { position: absolute; inset: 0; } .w { position: absolute; left: calc(4vw + 17vmin); top: 50%; } .n { position: absolute; font-weight: 850; font-size: 7vmin; line-height: 1; letter-spacing: -.03em; white-space: nowrap; top: -.5em; transform-origin: 0 50%; }
```
```js
const names = ['Marketplace', 'Delivery', 'Scene', 'Restaurant', 'Toolkit', 'Energy', 'Essays', 'Travel', 'Catalogue', 'Courses', 'Gym', 'School'], n = 12
const h = make(n, (i) => pic(i), 'i', q('.hub')), w = make(n, (i) => names[i], 'n', q('.w'))
follow(6, (p) => { const t = p * (n - 1), R = Math.min(innerWidth, innerHeight) * 0.22
  w.forEach((e, i) => { const a = (i - t) * 15, k = clamp(1 - Math.abs(i - t)); e.style.transform = `rotate(${a}deg) translateX(${R + k * 22}px) scale(${1 + k * 0.25})`; e.style.color = k > 0.5 ? hot : bone; e.style.opacity = clamp(1.15 - Math.abs(a) / 85) })
  h.forEach((e, i) => { e.style.opacity = i <= Math.round(t) ? 1 : 0; e.style.transform = `scale(${1 + Math.abs(i - t) * 0.12})` })
})
```

### 138. Shuffle
The top card is pulled out to the side and tucked under the deck. The next one steps forward.
```css
.i { grid-area: 1/1; width: min(66vw, 92vh); aspect-ratio: 1.6; border-radius: 1.2vw; overflow: clip; }
```
```js
const n = 5, c = make(n, (i) => pic([8, 1, 2, 3, 0][i]))
follow(6, (p) => { const t = p * (n - 1)
  c.forEach((e, i) => {
    const done = t - i, k = clamp(done), out_ = Math.sin(k * Math.PI), depth = done < 0 ? -done : lerp(0, n - 1 - Math.max(0, done - 1), k > 0.5 ? 1 : 0)
    const s = 1 - depth * 0.055
    e.style.zIndex = Math.round(100 - depth * 10); e.style.transform = `translate(${out_ * (i % 2 ? -78 : 78)}%, ${-depth * 5.4}vh) scale(${lerp(1, s, done < 0 ? 1 : k)}) rotate(${out_ * (i % 2 ? -13 : 13)}deg)`
    e.style.filter = `brightness(${1 - Math.min(0.65, depth * 0.18)})`
  })
})
```

## Section changes and interface

### 139. Inverted flood
A circle of the next colour floods the page. Every letter it touches flips to the opposite colour.

**How:** one circle with `mix-blend-mode: difference`, so text and page invert together at its edge.
```html
<h2 class="over">Day<br>and night</h2><b></b>
```
```css
.stage { isolation: isolate; background: #fff; } h2 { color: #000; font-size: 16vw; } b { position: absolute; width: 20vmax; height: 20vmax; border-radius: 50%; background: #fff; mix-blend-mode: difference; }
```
```js
scene(3)
  .fromTo('b', { x: '-46vw', y: '30vh', scale: 0.1 }, { x: '18vw', y: '-10vh', scale: 1.7, duration: 1, ease: 'sine.inOut' }, 0)
  .to('b', { x: 0, y: 0, scale: 7.4, duration: 0.8, ease: 'power3.in' }, 1)
```

### 140. Rising columns
The next section arrives as seven columns that overtake each other and close without a gap.
```html
<h2 class="over">Before</h2><div class="fill c"></div><h2 class="over nx">After</h2>
```
```css
.c { display: flex; } .i { flex: 1; background: var(--hot); margin-right: -1px; transform-origin: 50% 100%; } .nx { color: var(--ink); z-index: 1; }
```
```js
const c = make(7, '', 'i', q('.c')), l = split('.nx'), tl = scene(3)
c.forEach((e, i) => tl.fromTo(e, { yPercent: 101 }, { yPercent: 0, duration: 0.7, ease: 'power3.inOut' }, [0.2, 0.06, 0.3, 0, 0.24, 0.1, 0.34][i]))
tl.to('h2:first-child', { y: '-30vh', duration: 0.8, ease: 'power2.in' }, 0)
l.forEach((e, i) => tl.fromTo(e, { y: '60vh', rotation: 14 }, { y: 0, rotation: 0, duration: 0.6, ease: 'back.out(1.4)' }, 0.6 + i * 0.05))
```

### 141. Falling backdrop
The section you are leaving tips backwards like a stage set, and the next slides over its foot.
```html
<div class="fill o"></div><div class="fill n"><h2>Next scene</h2></div>
```
```css
.o { transform-origin: 50% 100%; } .n { background: var(--bone); color: var(--ink); display: grid; place-items: center; box-shadow: 0 -4vh 8vh #0008; }
```
```js
q('.o').innerHTML = pic(1)
scene(3)
  .fromTo('.o', { rotationX: 0, scale: 1, filter: 'brightness(1)' }, { rotationX: 58, scale: 0.86, filter: 'brightness(.15)', duration: 1, ease: 'power1.in' }, 0)
  .fromTo('.n', { yPercent: 101 }, { yPercent: 0, duration: 1, ease: 'power2.inOut' }, 0.1)
  .fromTo('h2', { scale: 1.5, y: '22vh' }, { scale: 1, y: 0, duration: 0.8, ease: 'power2.out' }, 0.35)
```

### 142. Rubber sheet
The new section is a rubber sheet pulled up from one point. The edge follows late and overshoots.
```html
<h2 class="over">Pull</h2><svg class="fill" viewBox="0 0 1000 600" preserveAspectRatio="none"><path fill="#ff5a1f"/></svg><h2 class="over k">Release</h2>
```
```css
svg { width: 100%; height: 100%; } .k { color: var(--ink); z-index: 1; }
```
```js
follow(3, (p) => {
  const mid = lerp(620, -40, out(part(p, 0.02, 0.62))), side = lerp(620, -40, ease(part(p, 0.22, 0.86))), b = Math.sin(part(p, 0.6, 1) * 14) * (1 - part(p, 0.6, 1)) * 40
  q('path').setAttribute('d', `M0 ${side}C300 ${side + b} 330 ${mid} 500 ${mid}S700 ${side + b} 1000 ${side}V620H0Z`)
  q('h2').style.transform = `translateY(${-part(p, 0.1, 0.7) * 60}vh) scaleY(${1 + Math.sin(part(p, 0, 0.6) * Math.PI) * 0.5})`
  const t = part(p, 0.55, 0.98), k = q('.k'); k.style.opacity = part(p, 0.55, 0.68); k.style.transform = `scale(${1 + Math.sin(t * 12) * (1 - t) * 0.16}, ${1 - Math.sin(t * 12) * (1 - t) * 0.22})`
})
```

### 143. Widescreen
Black bars close to a cinema format, the title burns in, and the bars open on the next shot.
```html
<div class="fill a"></div><div class="fill b"></div><i class="t"></i><i class="u"></i><h2 class="over">Part two</h2>
```
```css
i { position: absolute; left: 0; right: 0; height: 50.2%; background: #000; } .t { top: 0; } .u { bottom: 0; } h2 { z-index: 2; font-size: 8vw; font-weight: 500; }
```
```js
q('.a').innerHTML = pic(7); q('.b').innerHTML = pic(2)
gsap.set('.b', { visibility: 'hidden' }); gsap.set('.t', { yPercent: -100 }); gsap.set('.u', { yPercent: 100 })
scene(4)
  .fromTo('.a img', { scale: 1 }, { scale: 1.25, duration: 1 }, 0)
  .to('.t', { yPercent: -74, duration: 0.4, ease: 'power2.out' }, 0).to('.u', { yPercent: 74, duration: 0.4, ease: 'power2.out' }, 0)
  .to(['.t', '.u'], { yPercent: 0, duration: 0.3, ease: 'power3.in' }, 0.7)
  .fromTo('h2', { opacity: 0, letterSpacing: '.6em' }, { opacity: 1, letterSpacing: '.08em', duration: 0.8, ease: 'power2.out' }, 0.95)
  .set('.b', { visibility: 'visible' }, 1.1)
  .to('h2', { opacity: 0, scale: 1.1, duration: 0.25 }, 1.8)
  .to('.t', { yPercent: -100, duration: 0.7, ease: 'power3.inOut' }, 1.9).to('.u', { yPercent: 100, duration: 0.7, ease: 'power3.inOut' }, 1.9)
  .fromTo('.b img', { scale: 1.3 }, { scale: 1, duration: 0.9, ease: 'power2.out' }, 1.8)
```

### 144. Negative slide
Two halves of the page, one light and one dark, trade places. The headline is always readable.
```html
<div class="fill d"><h2>Contrast</h2></div><div class="fill l"><h2>Contrast</h2></div>
```
```css
.fill { display: grid; place-items: center; } .l { background: var(--bone); color: var(--ink); } .d { color: var(--hot); } h2 { font-size: 18vw; }
```
```js
const l = q('.l')
follow(4, (p) => {
  const a = part(p, 0, 0.5) * Math.PI, end = ease(part(p, 0.55, 1)), k = lerp(50, 135, end), nx = Math.cos(a), ny = Math.sin(a), W = stage.clientWidth, H = stage.clientHeight, D = Math.hypot(W, H) * 1.5
  const off = (k / 100 - 0.5) * D, cx = W / 2 + nx * off * -1 * -1, cy = H / 2 + ny * off, P = (s, d) => `${cx - ny * s * D - nx * d * D * 2}px ${cy + nx * s * D - ny * d * D * 2}px`
  l.style.clipPath = `polygon(${P(1, 0)}, ${P(-1, 0)}, ${P(-1, 1)}, ${P(1, 1)})` // everything on one side of a turning line
  qa('h2').forEach((e) => { e.style.transform = `scale(${1 + Math.sin(p * Math.PI) * 0.12})` })
})
```

### 145. G-force
The whole layout has mass. It leans, stretches and spreads with your speed, and springs back.
```html
<div class="g"></div>
```
```css
.g { display: grid; grid-template-columns: repeat(3, 1fr); gap: 2vw; width: 84vw; } .i { aspect-ratio: 1.3; overflow: clip; }
```
```js
const c = make(18, (i) => pic(i), 'i', q('.g')), pos = c.map(() => [0, 0]); let v = 0, p = 0
velocity((x) => { v = x }); follow(4, (x) => { p = x }, 0.5)
live(() => c.forEach((e, i) => { // one spring per card, stiffer in the middle column
  const s = pos[i], goal = v * (i % 3 === 1 ? 60 : 150); s[1] = (s[1] + (goal - s[0]) * 0.11) * 0.76; s[0] += s[1]
  e.style.transform = `translateY(calc(${(0.5 - p) * 190}% + ${s[0]}px)) skewY(${s[0] * 0.05 * (i % 3 - 1)}deg) scaleY(${1 + Math.abs(s[0]) * 0.0016})`
}))
```

### 146. Fisheye list
A long list passes through a lens. Lines swell in the middle of the screen and squeeze at the edges.
```html
<div class="l"></div>
```
```css
.i { font-weight: 800; line-height: 1; white-space: nowrap; letter-spacing: -.03em; position: absolute; left: 7vw; top: 50%; transform-origin: 0 50%; font-size: 8vmin; margin-top: -.5em; } .l { position: absolute; inset: 0; }
```
```js
const t = ['Research', 'Wireframes', 'Prototypes', 'Art direction', 'Design systems', 'Interfaces', 'Motion', 'Front end', 'Back end', 'Databases', 'Payments', 'Dashboards', 'Automation', 'Testing', 'Launch', 'Support']
const c = make(t.length, (i) => t[i], 'i', q('.l'))
follow(5, (p) => { const H = innerHeight, at = p * (t.length - 1)
  c.forEach((e, i) => { const d = i - at, k = Math.exp(-d * d * 0.55), y = Math.sign(d) * (1 - Math.exp(-Math.abs(d) * 0.42)) * H * 0.5; e.style.transform = `translateY(${y}px) scale(${0.32 + k * 1.15})`; e.style.opacity = 0.16 + k * 0.84 - Math.max(0, Math.abs(d) - 6) * 0.05; e.style.color = k > 0.7 ? hot : bone })
})
```

### 147. Shape-shifting pill
One element plays every role: a dot, a button, a player, a card, and at last the whole page.
```html
<div class="p"><div class="c0"></div><b class="c1">Start</b><div class="c2"><u></u></div><h2 class="c4">Hello</h2></div>
```
```css
.p { position: relative; background: var(--hot); color: var(--ink); overflow: clip; display: grid; place-items: center; } .p > * { grid-area: 1/1; opacity: 0; } b { font-size: 26px; } .c2 { width: 72%; height: 6px; background: #0003; border-radius: 9px; } u { display: block; height: 100%; width: 0; background: var(--ink); border-radius: 9px; } .c0 { position: absolute; inset: 0; }
```
```js
q('.c0').innerHTML = pic(2)
const e = { duration: 0.7, ease: 'elastic.out(.9, .7)' }, fade = (s, o, t) => tl.to(s, { opacity: o, duration: 0.18 }, t), tl = scene(6)
tl.fromTo('.p', { width: 26, height: 26, borderRadius: 13 }, { width: 190, height: 70, borderRadius: 35, ...e }, 0.1); fade('.c1', 1, 0.35); fade('.c1', 0, 1)
tl.to('.p', { width: () => Math.min(460, innerWidth * 0.86), height: 84, borderRadius: 42, ...e }, 1.1); fade('.c2', 1, 1.3); tl.to('u', { width: '100%', duration: 0.6 }, 1.45); fade('.c2', 0, 2.05)
tl.to('.p', { width: () => Math.min(620, innerWidth * 0.86), height: () => Math.min(400, innerHeight * 0.55), borderRadius: 34, ...e }, 2.15); fade('.c0', 1, 2.25); fade('.c0', 0, 3.2)
tl.to('.p', { width: () => innerWidth, height: () => innerHeight, borderRadius: 0, duration: 0.8, ease: 'power3.inOut' }, 3.2); fade('.c4', 1, 3.7)
```

### 148. Chapter in a zero
A big 0 becomes a door: you go through it, and behind it stands the 1, then the 2.
```html
<div class="s"></div>
```
```css
.s { position: absolute; inset: 0; } .i { position: absolute; inset: 0; display: grid; place-items: center; } .i svg { width: 60vmin; height: 74vmin; }
```
```js
const col = [ink, hot, bone], fg = [bone, ink, hot], big = 26
const shape = ['<ellipse cx="50" cy="60" rx="34" ry="46" fill="none" stroke-width="17"/>', '<path d="M30 30L56 12V108" fill="none" stroke-width="17"/>', '<path d="M22 38C22 2 80 6 76 40C74 62 34 78 22 100H82" fill="none" stroke-width="17"/>']
const c = make(3, (i) => `<svg viewBox="0 0 100 120" stroke="${fg[i]}">${shape[i]}</svg>`, 'i', q('.s'))
c.forEach((e, i) => { e.style.background = col[i]; e.style.zIndex = i })
follow(5, (p) => {
  const u = Math.min(innerWidth, innerHeight) / 100
  for (let i = 0; i < 3; i++) { // scene i opens inside the hole of the figure before it
    const k = i ? part(p, i * 0.5 - 0.46, i * 0.5 - 0.02) : 1, z = Math.pow(big, ease(k)), nx = i < 2 ? part(p, i * 0.5 + 0.04, i * 0.5 + 0.48) : 0
    c[i].style.clipPath = i ? `ellipse(${15.6 * u * z}px ${22.8 * u * z}px at 50% ${50 }%)` : 'none'
    if (i) c[i].style.visibility = k > 0 || i === 1 ? 'visible' : 'hidden'
    c[i].firstChild.style.transform = `scale(${i ? lerp(0.32, 1, ease(k)) : 1}) scale(${i === 0 ? Math.pow(big, ease(nx)) : 1 + ease(nx) * 0.6})`
  }
})
```

### 149. Bento split
One block divides, divides again, and settles as a neat bento board with its content popping in.
```html
<div class="b"></div>
```
```css
.b { position: relative; width: min(90vw, 140vh); height: min(56vw, 82vh); } .i { position: absolute; overflow: clip; border-radius: 1.4vw; background: var(--hot); } .i img { position: absolute; inset: 0; } .i strong { position: absolute; left: 1.4vw; bottom: 1vw; font-size: 3.4vw; color: var(--ink); }
```
```js
const f = [[0, 0, 50, 60], [50, 0, 25, 35], [75, 0, 25, 35], [50, 35, 50, 25], [0, 60, 25, 40], [25, 60, 40, 40], [65, 60, 35, 40]] // x, y, w, h in %
const s = [[0, 0, 100, 100], [100, 0, 0, 35], [100, 0, 0, 35], [50, 60, 50, 0], [0, 100, 25, 0], [25, 100, 40, 0], [100, 60, 0, 40]], bg = [hot, bone, '#3a342d', '#b8420f', bone, '#26221d', hot]
const c = make(7, (i) => (i % 2 ? `<strong>${['', '24k', '', '3.1s', '', '98', ''][i]}</strong>` : pic(i)), 'i', q('.b'))
c.forEach((e, i) => { e.style.background = bg[i] }); c[5].firstChild.style.color = bone
follow(4, (p) => c.forEach((e, i) => {
  const k = ease(part(p, 0.04 + (i ? 0.04 + i * 0.05 : 0), 0.4 + i * 0.06)), r = f[i].map((v, j) => lerp(s[i][j], v, k)), pop = out(part(p, 0.62 + i * 0.03, 0.8 + i * 0.03))
  Object.assign(e.style, { left: `calc(${r[0]}% + .4vw)`, top: `calc(${r[1]}% + .4vw)`, width: `max(0px, calc(${r[2]}% - .8vw))`, height: `max(0px, calc(${r[3]}% - .8vw))` })
  e.firstChild.style.opacity = pop; e.firstChild.style.transform = `scale(${i % 2 ? 0.4 + pop * 0.6 : 1.4 - pop * 0.4})`
}))
```

### 150. Grand finale
Every picture on the page orbits, spirals inwards, and is pressed into one glowing button.
```html
<div class="o"></div><b class="btn">Let's talk</b>
```
```css
.o { position: absolute; left: 50%; top: 50%; } .i { position: absolute; width: 22vmin; height: 15vmin; margin: -7.5vmin -11vmin; overflow: clip; } .btn { grid-area: 1/1; z-index: 2; background: var(--hot); color: var(--ink); font-size: clamp(1.4rem, 5vmin, 3.4rem); padding: 1em 1.7em; border-radius: 9em; }
```
```js
const n = 24, c = make(n, (i) => pic(i), 'i', q('.o')), btn = q('.btn')
follow(5, (p) => {
  const W = innerWidth, H = innerHeight
  c.forEach((e, i) => {
    const k = ease(part(p, 0.12 + (i / n) * 0.22, 0.52 + (i / n) * 0.26)), a = i * 2.39996 + p * 2.4 + k * 4.5, r = Math.sqrt((i + 1.5) / n) * (1 - k)
    e.style.transform = `translate(${Math.cos(a) * r * W * 0.52}px, ${Math.sin(a) * r * H * 0.52}px) rotate(${k * 200}deg) scale(${1 - k * 0.92})`; e.style.borderRadius = `${k * 50}%`; e.style.opacity = k > 0.98 ? 0 : 1
  })
  const b = part(p, 0.5, 0.94), s = part(p, 0.4, 0.6) * 0.25 + out(b) * 0.75 + Math.sin(b * 26) * (1 - b) * 0.1
  btn.style.transform = `scale(${Math.max(0, s)})`; btn.style.boxShadow = `0 0 ${s * 14}vmin ${s * 2}vmin #ff5a1f66`
})
```

## Checklist

- [ ] The scene plays the same forwards and backwards, slowly and fast.
- [ ] The first and the last frame look finished on their own.
- [ ] It works at 390 × 844 and at 1920 × 1080, and nothing makes the page scroll sideways.
- [ ] After a resize and after turning a phone, everything is still in place.
- [ ] With reduced motion on, it is one still screen and all text can be read.
- [ ] There are no errors in the console, also after leaving the page and coming back.
- [ ] No parent of the section has `overflow: hidden`.
