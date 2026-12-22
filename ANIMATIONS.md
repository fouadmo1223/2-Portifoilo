# Animation build guide

This is a brief for a developer or coding agent who must rebuild every animation and interaction on this site **exactly as it is now**. For each one it gives the idea, the trigger, the numbers, the code that does the work, and what happens on phones, in Arabic and with reduced motion.

## How to use this guide

1. Work from this repository if you can. Every section names its source file and its styles in [app/globals.css](app/globals.css). **If this guide and the code ever disagree, the code is right.**
2. Build in the order in [Build order](#build-order). The shared parts come first because every section uses them.
3. Copy the numbers as written. Durations, eases, thresholds and spring values were tuned by eye; rounding them changes the feel.
4. The code blocks are taken directly from the source files. They show the motion logic, not whole components: markup, text and styles are in the linked files.
5. Finish with the [checklist](#checklist).

**Contents:** [Rules](#rules-for-all-motion) · [Shared parts](#shared-parts) · [Whole-site motion](#whole-site-motion) · [Home page](#home-page-in-order) · [Project page](#project-page) · [Footer](#footer-the-business-card) · [Chat](#chat) · [Pictures](#pictures-the-animations-need) · [Checklist](#checklist)

---

## Rules for all motion

**Stack:** Next.js 16.2 (App Router, JavaScript), React 19, Tailwind CSS 4, GSAP 3 with ScrollTrigger and `@gsap/react`, Lenis, Motion (chat only), plain WebGL and canvas 2D. No Three.js.

**One idea per section.** Each section is a physical thing that behaves like itself: a desk, a billboard, doors, a card file, a dial, a keyboard, a shutter, a letter, a card. Do not replace one with a generic fade or card grid.

**Colours**

| Token | Value | Meaning |
|---|---|---|
| `--ink` | `#08090c` | main dark ground |
| `--coal` | `#0f1116` | second dark ground |
| `--ice` | `#e9ebef` | light ground |
| `--code` | `#5f7dff` | anything drawn by the machine |
| code ground | `#2a41c8` | full blue sections |
| `--skin` | `#f3b893` | the few marks a person makes |

Each section sets `data-tone="ink" / "coal" / "ice" / "code"`. That sets `--bg`, `--fg`, `--soft`, `--rule` and `--pop`, and everything inside reads those.

**Type:** Archivo (variable, with its width axis; headings use `font-stretch: 125%`) and Alexandria for Arabic.

**Eases**

| Name | Value | Use |
|---|---|---|
| `--glide` | `cubic-bezier(0.16, 1, 0.3, 1)` | things arriving, hovers |
| `--snap` | `cubic-bezier(0.77, 0, 0.18, 1)` | things changing place |
| GSAP default | `expo.out`, 1.1 s | anything without its own ease |
| `smooth(t)` | `t * t * (3 - 2 * t)` | scroll-driven steps |

**Rules that apply everywhere**

- Scroll-driven scenes are tall sections with a `position: sticky; top: 0; height: 100svh` stage inside. Only *Process* uses a ScrollTrigger pin.
- Scroll sets a **target**. A ticker moves the drawn value towards it by a fixed share per frame (0.13 to 0.17). This is what makes the dial, drum and shutter feel heavy.
- Each scroll step has a **rest** part where nothing moves, so text can be read, and then a **travel** part.
- Text beside a moving object appears only when the object has arrived. Hidden panels are `inert`.
- Any canvas or ticker stops when its section is off screen (IntersectionObserver or ScrollTrigger toggle).
- Dragging needs 6 to 8 px of movement before it counts. A drag must never fire the link or button under it.
- On touch, sideways and vertical dragging never blocks page scrolling: use `touch-action: pan-y`. Only small handles use `touch-action: none`.
- **Arabic:** letters join, so animate whole words, never single letters. Set `letter-spacing: 0`. Mirror directions with `dir === 'rtl' ? -1 : 1`.
- **Reduced motion:** check `prefersReducedMotion()` before creating any effect. Scenes become normal stacked sections with everything visible.
- Do not add a click effect, a loading splash, floating particles, or a Page/Code switch. They were tried and removed.

---

## Shared parts

### GSAP setup

Source: [components/motion/gsap.js](components/motion/gsap.js). Plugins are registered once and every component imports from here.

```js
// Register once; every component imports gsap from here.
if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger, useGSAP)
  gsap.defaults({ ease: 'expo.out', duration: 1.1 })
}

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
```

### Smooth scrolling

Source: [components/motion/smooth-scroll.jsx](components/motion/smooth-scroll.jsx). Lenis runs on GSAP's ticker, so scroll position and ScrollTrigger never drift apart. `useSmoothScroll()` gives `{ lenis, scrollTo }`; `scrollTo` lasts 1.6 s by default. With reduced motion Lenis is not created at all.

```js
if (prefersReducedMotion()) return
const instance = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9, smoothWheel: true })
lenisRef.current = instance
setLenis(instance)
instance.on('scroll', ScrollTrigger.update)
const tick = (time) => instance.raf(time * 1000)
gsap.ticker.add(tick)
gsap.ticker.lagSmoothing(0)
```

### Words rising out of a mask

Source: [components/motion/cut.jsx](components/motion/cut.jsx), styles `.cut`. Used for almost every section heading.

- Split the text into words. Each word is `<span class="cut"><span>word</span></span>`; the outer span clips.
- From `yPercent: 115`, 1.3 s, `expo.out`, stagger 0.06 s, once, when the heading reaches 86% of the window height.
- The plain sentence is in an `sr-only` span and the split copy is `aria-hidden`.
- `.cut` has extra bottom padding (0.16em, more in Arabic) with an equal negative margin, so letters like g and y are not clipped.

### Code-character shader

Source: [components/site/code-portrait.jsx](components/site/code-portrait.jsx). One full-screen WebGL triangle redraws a picture in characters. Used by the hero portrait, the name in the footer and the 404 page.

- The 16 characters, dark to bright: `` .:-=+*/<>{}#&%@`` (the first is a space). They are drawn once into a texture, 40 × 64 px each.
- The portrait uses a grid of 112 × 70 characters. Brightness picks the character.
- **Drawing in:** 1.9 s, line by line from the top. New characters scramble and glow, then settle.
- **Reveal:** 22 trail points follow the pointer. The first follows at `1 - exp(-dt * 11)`, each later one a little slower than the last. Together they make a liquid shape, and inside it the real photograph shows.
- **Left alone** for 3.5 s, the reveal wanders over the face by itself so visitors discover it.
- Resolution is capped at 1.5× (1.75× below 800 px wide). Drawing stops off screen.
- If WebGL is missing, a ready-made picture of the same drawing (`/portrait/code.webp`) fades in after 3 s.

The fragment shader:

```js
const FRAG = `precision highp float;
varying vec2 v;
uniform sampler2D photo,glyphs;
uniform vec4 box;            // figure position in the stage: x, y, width, height (0..1, y up)
uniform vec3 trail[${TRAIL}]; // x, y, radius
uniform float aspect,time,intro;
uniform vec2 grid;            // characters across and down
uniform vec4 solid;           // flat colour for the revealed layer; alpha 0 keeps the photo
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
void main(){
  vec2 f=(v-box.xy)/box.zw;
  if(f.x<0.||f.x>1.||f.y<0.||f.y>1.){gl_FragColor=vec4(0.);return;}
  vec2 cell=floor(f*grid),mid=(cell+.5)/grid,in_=fract(f*grid);
  vec4 c=texture2D(photo,mid);
  // typed line by line from the top; the newest characters scramble and glow
  float age=intro*1.14-(1.-mid.y)*.76-mid.x*.2-hash(cell)*.04;
  float shown=smoothstep(0.,.012,age),fresh=shown*(1.-smoothstep(0.,.11,age));
  // liquid field left by the pointer
  vec2 q=v*vec2(aspect,1.);float field=0.;
  for(int i=0;i<${TRAIL};i++){vec2 d=q-trail[i].xy*vec2(aspect,1.);field+=trail[i].z*trail[i].z/(dot(d,d)+.0035);}
  field+=(noise(q*6.+time*.5)-.5)*.45*min(field,1.);
  float real=smoothstep(.95,1.05,field),near=smoothstep(.25,.95,field)*(1.-real);
  // code layer
  float lum=clamp(pow(dot(c.rgb,vec3(.3,.59,.11)),.52)*1.14-.05,0.,.999);
  float flick=step(.988,hash(cell+floor(time*5.)))+near*step(.45,hash(cell+floor(time*14.)))+fresh;
  float id=floor(mix(lum,hash(cell*1.7+floor(time*14.)),clamp(flick,0.,1.))*${GLYPHS.length}.);
  float g=texture2D(glyphs,vec2((id+in_.x)/${GLYPHS.length}.,in_.y)).a;
  vec3 low=vec3(.03,.045,.12),blue=vec3(.28,.42,1.),white=vec3(.9,.93,1.);
  vec3 ink=mix(blue,white,smoothstep(.34,.86,lum))*mix(.75,1.12,lum);
  vec3 col=low*(.8+lum*.9)+g*ink*1.18+near*g*vec3(.35,.4,.5)+fresh*g*vec3(.6,.65,.8);
  float a=step(.5,c.a)*shown;
  vec4 code=vec4(min(col,1.)*a,a);
  vec4 ph=texture2D(photo,f);ph.rgb=mix(ph.rgb,solid.rgb,solid.a);float pa=smoothstep(.3,.8,ph.a);
  gl_FragColor=mix(code,vec4(ph.rgb*pa,pa),real);
}`
```

The trail, run every frame:

```js
const k = 1 - Math.exp(-dt * 11)
if (pts[0] > 5) { p.cx = p.x; p.cy = p.y; for (let i = 0; i < TRAIL; i++) { pts[i * 3] = p.x; pts[i * 3 + 1] = p.y } }
p.cx += (p.x - p.cx) * k
p.cy += (p.y - p.cy) * k
const size = (box.h / H) * reach
pts[0] = p.cx
pts[1] = p.cy
pts[2] += ((p.on && now - start > DRAW ? size : 0) - pts[2]) * (1 - Math.exp(-dt * 6))
for (let i = 1; i < TRAIL; i++) {
  const q = 1 - Math.exp(-dt * (27 - i * 0.6))
  const a = (i - 1) * 3
  const b = i * 3
  pts[b] += (pts[a] - pts[b]) * q
  pts[b + 1] += (pts[a + 1] - pts[b + 1]) * q
  pts[b + 2] += (pts[2] * 0.32 * (1 - i / TRAIL) - pts[b + 2]) * (1 - Math.exp(-dt * 6))
}
```

### Name set in code

Source: [components/site/code-word.jsx](components/site/code-word.jsx). The word is drawn onto a canvas with a top-to-bottom gradient (`#f4f6ff` to `#3a4470`, so the characters vary) and given to the shader above. Under the pointer it turns **solid** near-white instead of showing a photo. `reach` is 0.3. Left alone, the reveal sweeps from side to side.

---

## Whole-site motion

### Page change

Source: [components/site/page-transition.jsx](components/site/page-transition.jsx), styles `.pass`. The next page's own colour opens from the height you pressed at, with its name set large. On a project, that name flies to exactly where the page's title sits, so one screen becomes the other.

1. Remember the pointer's height on every `pointerdown`.
2. Colour comes from `paintOf(slug)`; other pages use blue `#2a41c8`. The name is split into `.cut` words and sized with `sizeFor(name)`, the **same function the project title uses**, so the two match.
3. **Cover:** `clip-path` opens from a line at the pressed height to the full window, 0.75 s `expo.inOut`. Words rise from 118% over 0.8 s, stagger 0.05, starting at 0.3 s. A thin line along the bottom starts to fill at 0.7 s.
4. Go to the new page only once the screen is covered (0.76 s).
5. **Landing on a project:** wait until the name has been shown for 1.05 s, measure the real title, move the name there in 0.95 s `expo.inOut`, then fade the cover in 0.3 s. `data-landing` on `<html>` tells the project page not to play its own title entrance.
6. **Landing anywhere else:** words leave upwards (0.6 s `expo.in`), then the cover closes upwards (0.8 s `expo.inOut`). If the link had a `#section`, the page is already at that section when the cover opens.
7. If the next page has not arrived after 15 s, load it normally.

`TransitionLink` replaces `next/link` for internal links. It preloads a page only when someone points at or focuses the link. Modified clicks and new tabs behave normally.

```js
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
```

```js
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
```

### Cursor

Source: [components/site/cursor.jsx](components/site/cursor.jsx), styles `.cur`. A small square point that never lags, inside four corner marks that snap around whatever can be pressed. Mouse only.

| Mode | When | Corners |
|---|---|---|
| rest | nothing to press | 28 × 28 px around the point |
| `snap` | a control under 520 × 130 px | the control's box plus 7 px at the sides and 5 px above and below |
| `big` | a larger target or a range slider | 48 × 48 px |
| `say` | `data-cursor="drag"` or `"open"`, or a large link | dark label with the word, 40 px high |
| `text` | text fields | corners hide, the point becomes a 2 × 26 px bar |

- Corners move 0.34 of the remaining distance per frame, 0.26 when snapping. The point itself moves instantly.
- Pressing pulls the corners in by 6 px (4 when snapping). There is no other click effect.
- Its colour copies the text colour under the pointer, so it is readable on every ground.
- It checks again on scroll, because the page can move under a still pointer.

### Header

Source: [components/site/nav.jsx](components/site/nav.jsx), styles `.bar`. A 4.5rem row of cells that stays still at all times.

- A solid block grows up from the bottom of the cell you point at and slides between cells (left and width 0.6 s, height 0.45 s, `--glide`). With nothing pointed at, it rests on the section you are in. The label rolls in from below, 0.45 s.
- The ground turns solid after 60 px of scroll and clears again below 20 px. The gap between the two prevents flicker.
- A 2 px blue line along the bottom shows how far you have read, by `scaleX`.
- The menu button's label rolls from *Menu* to *Close*; its four squares turn 135° and close up into a diamond.

### Menu

Same file, styles `.map`. The blue sheet opens downwards by `clip-path`, 0.8 s `--snap`.

- Section names fill the left side as running text. Each rises from 115% over 0.9 s, starting at 0.24 s and 26 ms apart.
- On the right is the page itself in miniature: a strip of 16 section pictures, tilted `rotateX(9deg) rotateY(-17deg) rotateZ(3deg)`. Pointing at a name winds the strip to that picture in 1 s: `translateY((at + 0.5) * -1 * 100% / 16)`. The other pictures are at 42% opacity.
- While open: scrolling stops, focus stays inside, Escape closes, focus returns to the button, and the chat button hides.
- Phones show the names only.

---

## Home page, in order

### 1. Hero

Source: [components/site/hero.jsx](components/site/hero.jsx), styles `.hero-*`. The portrait draws itself in code, then the facts arrive around it in a fixed order.

| Time after the drawing starts | What enters |
|---|---|
| 0 | portrait draws, 1.9 s |
| 1.3 s | left column: line, intro (+130 ms), buttons (+260 ms) |
| 1.75 s | right column: facts, 90 ms apart, then links |
| 2.45 s | role line, then the name, one letter every 38 ms (Arabic: whole words, 160 ms apart) |
| 3.1 s | four numbers, 110 ms apart |

- Each part uses one CSS animation: 0.9 s `--glide`, 18 px up with a fade. Letters rise 38% of their height. The delay is `--d`.
- All of them start **paused**. The hero gets `data-go` when the shader draws its first frame, or after 2 s at the latest, and that releases them. The order therefore holds on slow connections.
- The photo is placed so the head's centre sits at 70% / 27% of the picture. `.hero-still` repeats that sum in CSS for the first paint, so nothing jumps.

### 2. Statement: falling through a tap

Source: [components/site/statement.jsx](components/site/statement.jsx) and [components/site/city.jsx](components/site/city.jsx), styles `.tap*`. It tells what happens in the half second after a button is pressed. Five full-window scenes: button, request, rule, database row, customer. In each scene one coloured block **is** the next scene seen from far away, and scrolling dives into it.

- The section is `620svh` tall. Progress is multiplied by 4.5, so the last scene has half a step to stay.
- The first 40% of each step is for reading, then the dive starts.
- The zoom is **exponential**, `zoom ** e`, so its speed looks constant. A linear scale would rush at the start.
- Each block has one fixed point that lets it grow from its own place to cover the window exactly. The next scene is revealed through a `clip-path` that follows the block's edges, and its content grows from 0.8 to 1.
- A clock in the corner counts from 0.00 to 0.50 s with the scroll.
- A skin-coloured fingertip lands on the button first (`--press`, 0 to 1). Pressing the button scrolls to the next scene in 2.2 s.
- Lines in a scene enter 65 ms apart.

```js
const measure = () => {
  W = stage.current.clientWidth
  H = stage.current.clientHeight
  doors = scenes.map((s) => {
    const el = s.querySelector('[data-door]')
    if (!el) return null
    const d = boxIn(el, s)
    const zoom = Math.max(W / d.w, H / d.h)
    // The one point that stays still while the door grows from its own place to cover the window.
    return { ...d, zoom, ox: (zoom * (d.x + d.w / 2) - W / 2) / (zoom - 1), oy: (zoom * (d.y + d.h / 2) - H / 2) / (zoom - 1) }
  })
}
const render = (raw) => {
  const p = clamp(raw, 0, LAST)
  const i = Math.min(LAST, Math.floor(p))
  const f = p - i
  const z = clamp((f - HOLD) / (1 - HOLD))
  const e = z * z * (3 - 2 * z)
  const d = doors[i]
  const s = d ? d.zoom ** e : 1
  scenes.forEach((el, k) => {
    const here = k === i
    const next = k === i + 1 && z > 0
    el.style.visibility = here || next ? 'visible' : 'hidden'
    if (here) {
      el.style.clipPath = 'none'
      el.style.transformOrigin = d ? `${d.ox}px ${d.oy}px` : ''
      el.style.transform = s > 1 ? `scale(${s})` : 'none'
      el.style.setProperty('--label', 1 - smooth(0.05, 0.32, e))
    }
    if (next) {
      const x = d.ox + s * (d.x - d.ox)
      const y = d.oy + s * (d.y - d.oy)
      el.style.transform = 'none'
      el.style.clipPath = `inset(${Math.max(0, y)}px ${Math.max(0, W - x - d.w * s)}px ${Math.max(0, H - y - d.h * s)}px ${Math.max(0, x)}px)`
    }
    el.lastElementChild.style.transform = next ? `scale(${0.8 + 0.2 * e})` : 'none'
    el.toggleAttribute('data-on', here || (next && e > 0.6))
  })
  city.current?.(i === LAST || (i === LAST - 1 && e > 0.6))
  stage.current.style.setProperty('--press', i === 0 ? smooth(0.08, HOLD, f) : 1)
  stage.current.style.setProperty('--clock', [2, 4].includes(z > 0.9 ? i + 1 : i) ? '#0b0d13' : '#e9ebf2')
  clock.current.textContent = ((p / LAST) * 0.5).toFixed(2)
}
```

**The town (last scene), canvas 2D.** A 10 × 10 grid of blocks in a two-to-one angled view, drawn from back to front.

- Blocks rise outwards from the customer's house (0.05 s later per block, 0.9 s each).
- At 0.7 s the route draws itself through the streets in 1.5 s. When it arrives, the house turns skin-coloured and the order label appears.
- From 2.3 s a courier dot rides the route every 7 s.
- Blocks near the pointer lift. Blocks between the viewer and the route stay low so it is never hidden.

### 3. About: the desk

Source: [components/site/about.jsx](components/site/about.jsx), styles `.desk*`. A desk from above with eight objects. It arrives as a mess and tidies itself.

- Everything on the desk is sized in hundredths of the desk's width (`cqw`), so it scales as one picture. Phones have their own positions and 1.35× sizes.
- **Tidying:** when 45% of the desk is visible, every object travels from its mess position to its place: 1.5 s `expo.inOut`, 0.05 s apart. A button switches between the two at any time.
- **Dragging:** the object follows over 0.35 s `power3.out` and swings by `movement * 0.7`, at most 9°. It comes to the top, grows to 1.06, and its shadow gets longer. When released it straightens in 0.6 s.
- **The pointer is a lamp:** its position sets `--lx` and `--ly`, and every shadow falls away from it. Taller objects (`--z`) have longer shadows.
- **Pressing** an object tells its story beside the desk and dims the others to 32%. Pressing the laptop again slides to its next screen (0.9 s). The notebook sketch draws itself line by line. The clock shows the real time in Egypt.

The layout, as `[x, y]`, size, height off the table, and mess `[shift x, shift y, turn]`:

```js
const THINGS = [
  { key: 'book', at: [2, 6], phone: [4, 82], size: [20, 27], z: 1.4, mess: [21, 17, -24] },
  { key: 'laptop', at: [25.5, 2], phone: [4, 2], size: [45, 55], z: 1.2, mess: [5, 9, 9] },
  { key: 'phone', at: [75, 3], phone: [70, 3], size: [15, 31], z: 0.8, mess: [-27, 16, -31] },
  { key: 'badge', at: [4.5, 39], phone: [36, 82], size: [15, 20], z: 0.4, mess: [35, 7, 38] },
  { key: 'notebook', at: [74, 39.5], phone: [68, 50], size: [22.5, 31], z: 0.7, mess: [-37, -16, 17] },
  { key: 'clock', at: [4, 64], phone: [70, 125], size: [16, 16], z: 1.8, mess: [55, -34, 70] },
  { key: 'box', at: [25.5, 62], phone: [36, 115], size: [21, 17], z: 3, mess: [28, -22, -16] },
  { key: 'note', at: [51.5, 62], phone: [68, 97], size: [17, 17], z: 0.3, mess: [-31, -11, -12] },
]
```

### 4. Expertise: six words that do their job

Source: [components/site/expertise.jsx](components/site/expertise.jsx), styles `.craft*`. Six full windows slide over one another. In each, a huge word behaves like the thing it names.

- Each panel is `sticky` at the top with a `45svh` bottom margin. While the next one arrives, the current content moves up 16%. Grounds go ink, blue, ice, ink, blue, ice.
- A panel's text enters when its top reaches 45% of the window: 1.6rem up, 90 ms apart.
- Each word's clock restarts when it comes on screen.

| Word | Behaviour | With the pointer |
|---|---|---|
| Interface | one letter is selected and stretches up to 62% taller, with a frame showing its real size | selects the letter under it |
| Motion | letters ride a sine wave and tilt with it | faster movement makes a bigger wave |
| API and auth | code symbols are checked and become letters, 0.13 s apart | scrambles letters near it again |
| Data | the word is cut in 7 rows that slide in and line up | pushes nearby rows sideways |
| Automation | a dot runs along a wire every 3.4 s and each letter hops as it passes | restarts the run |
| Delivery | letters drop in one at a time with a small bounce | makes a letter jump |

```js
const ACTS = {
  // Interface: a selected letter stretches, the way a component does.
  ui({ ls, t, x, w, frame }) {
    const at = x ?? w * (0.5 - 0.5 * Math.cos(t * 0.7))
    let best = ls[0]
    for (const l of ls) {
      l.v += (Math.exp(-(((l.c - at) / (w * 0.13)) ** 2)) - l.v) * 0.12
      l.el.style.transform = `scaleY(${1 + l.v * 0.62})`
      if (Math.abs(l.c - at) < Math.abs(best.c - at)) best = l
    }
    const h = best.h * 0.74 * (1 + best.v * 0.62)
    frame.style.transform = `translate(${best.x}px, ${best.y + best.h * 0.87 - h}px)`
    frame.style.width = `${best.w}px`
    frame.style.height = `${h}px`
    frame.firstChild.textContent = `${Math.round(best.w)} × ${Math.round(h)}`
  },
  // Motion: the letters ride a wave, and a fast pointer makes it bigger.
  motion({ ls, t, speed, s }) {
    s.amp = (s.amp ?? 0) + ((0.1 + clamp(speed / 40) * 0.26) * clamp(t * 1.4) - (s.amp ?? 0)) * 0.05
    ls.forEach((l, i) => { const a = t * 2.1 - i * 0.62; l.el.style.transform = `translateY(${Math.sin(a) * s.amp * l.h}px) rotate(${Math.cos(a) * s.amp * 52}deg)` })
  },
  // API and auth: nothing is readable until it has been checked.
  api({ ls, t, x, w }) {
    ls.forEach((l, i) => {
      if (x !== null && Math.abs(l.c - x) < w * 0.05) l.until = t + 0.45
      const locked = t < 0.35 + i * 0.13 || t < (l.until ?? 0)
      if (locked) { if (Math.floor(t * 18) !== l.beat) { l.beat = Math.floor(t * 18); l.el.textContent = CODE[(Math.random() * CODE.length) | 0] } } else if (l.el.textContent !== l.ch) l.el.textContent = l.ch
      l.el.style.opacity = locked ? 0.45 : 1
    })
  },
  // Data: the word is stored in rows, and the rows sort themselves.
  data({ rows, t, y, x, w, h }) {
    rows.forEach((r, i) => {
      const settle = Math.exp(-Math.max(0, t - 0.15 - i * 0.07) * 3.4)
      const near = y === null ? 0 : Math.exp(-((((i + 0.5) / ROWS - y / h) * 5) ** 2)) * ((x / w - 0.5) * 0.34)
      r.v = (r.v ?? 0) + (near - (r.v ?? 0)) * 0.1
      r.el.style.transform = `translateX(${((i % 2 ? 1 : -1) * (0.16 + (i * 37 % 11) / 40) * settle + r.v) * w}px)`
    })
  },
  // Automation: one trigger, and every letter fires the next.
  auto({ ls, t, x, w, dot, s }) {
    if (x !== null && s.was === null) s.from = t
    s.was = x
    const p = ((t - (s.from ?? 0)) % 3.4) / 2.3
    const at = p * (w * 1.1) - w * 0.05
    for (const l of ls) {
      const hit = Math.exp(-(((l.c - at) / (w * 0.055)) ** 2))
      l.el.style.transform = `translateY(${-hit * l.h * 0.17}px)`
      l.el.style.opacity = l.c < at || p > 1 ? 1 : 0.38
    }
    dot.style.transform = `translateX(${clamp(at, 0, w)}px)`
    dot.style.opacity = p > 1.02 ? 0 : 1
  },
  // Delivery: each letter lands, one at a time, and stays put.
  ops({ ls, t, x, w }) {
    ls.forEach((l, i) => {
      if (x !== null && Math.abs(l.c - x) < l.w * 0.5 && t > (l.at ?? 0) + 1.1) l.at = t
      const again = l.at !== undefined
      const k = Math.max(0, t - (again ? l.at : 0.1 + i * 0.09))
      const top = again ? 0.42 : 2.6
      const bounce = again ? Math.max(0, Math.sin(Math.min(1, k / 0.55) * Math.PI)) * top : k < 0.42 ? (1 - (k / 0.42) ** 2) * top : Math.max(0, Math.sin(clamp((k - 0.42) / 0.3) * Math.PI)) * 0.13
      l.el.style.transform = `translateY(${-bounce * l.h}px)`
    })
  },
}
```

### 5. Selected work: the billboard

Source: [components/site/selected.jsx](components/site/selected.jsx), styles `.board*`. A rotating billboard of upright blocks that turn one after another to the next poster.

- 12 blocks (6 on phones). Each is a real 3D prism: four faces 90° apart, each showing its own slice of the poster. Only the faces next to the current one are visible.
- Each poster takes `74svh` of scroll. The first 66% of a step stands still, and the turn uses the rest. **Keep the turn this short.**
- The blocks do not turn together: the first and last start 0.45 of the turn apart. The direction alternates, because the words change sides on each poster.
- While turning, a block would grow past its slot, so its scale is divided by `|cos| + |sin|`. It also dips 3% and darkens at the middle of the turn.
- Moving the pointer across the picture nudges the blocks near it, and the next poster shows at their edges.
- Text arrives before the blocks stop (at 64% of the turn; 90% on phones). Words rise with a 4° tilt, 20 ms apart. The phone picture slides up from below over 1.1 s.
- Pictures load only when the section is within 1.5 windows.

```js
const render = () => {
  const n = window.innerWidth < 1024 ? 6 : 12
  const i = Math.min(sides - 1, Math.floor(at))
  const t = at - i
  const lean = i === sides - 1 ? -1 : 1
  if (last !== i) {
    blocks.forEach((b) => [...b.children].forEach((f, j) => { f.style.visibility = Math.abs(j - i) < 2 ? 'visible' : 'hidden' }))
    last = i
  }
  for (let k = 0; k < n; k++) {
    const order = right(i + 1) ? 1 - k / (n - 1) : k / (n - 1)
    const p = smooth(clamp(t * (1 + WAVE) - order * WAVE))
    const peek = tilt[k] * (1 - Math.min(1, t * 8)) * lean
    const a = (p + peek) * Math.PI / 2
    const fit = 1 / (Math.abs(Math.cos(a)) + Math.abs(Math.sin(a)))
    const dip = 1 - Math.abs(Math.sin(2 * a)) * 0.03
    blocks[k].style.transform = `scale(${fit * dip}, ${dip}) perspective(1500px) translateZ(calc(var(--w) / -2)) rotateY(${-(i + p + peek) * 90}deg)`
    blocks[k].style.setProperty('--shade', Math.abs(Math.sin(2 * a)).toFixed(3))
  }
}
```

```js
const update = (self) => {
  const raw = self.progress * sides
  const i = Math.min(sides - 1, Math.floor(raw))
  at = i === sides - 1 ? i : i + clamp((raw - i - REST) / (1 - REST))
  if (at % 1 > 0.999) at = Math.round(at)
  render()
  const ahead = window.innerWidth < 1024 ? 0.1 : 0.36
  const to = Math.ceil(at)
  setShown(at - i < 0.05 ? i : to - at < ahead ? to : -1)
}
```

### 6. Nibras: three doors

Source: [components/site/spotlight.jsx](components/site/spotlight.jsx), styles `.doors*`, `.doorway*`, `.leaf*`. The e-learning platform as a wall with three doors: students, staff and the API. Scrolling walks to each door, opens it, and finally goes **through** the last one.

- Four steps of `95svh`. The first 42% of each step is standing still.
- The camera is one transform on the wall. Each stop is a pose: a point on the wall, where it lands on screen, where the floor is, and how close we stand. Scale is mixed exponentially, like in the statement.
- A door starts opening halfway through the walk, up to 88°. Light falls on the floor in the door's colour, and the screen inside goes from 15% to full brightness.
- The last walk has two halves: up to the blue door, then through it with a squared ease. The room fades in during the last 10%.
- Pointing at a closed door leans it open 24% (`back.out(2)`, 0.7 s). Pressing it walks there in 1.8 s.
- **The API room:** choosing a client sends a dot along its line to the API (1.1 s), then three dots go on to PostgreSQL, Stripe and S3 storage.

```js
const raw = self.progress * STEPS
const i = Math.min(STEPS - 1, Math.floor(raw))
const t = i === STEPS - 1 ? 0 : clamp((raw - i - REST) / (1 - REST))
// The last walk has two halves: up to the blue door, then through it.
const [from, to, k] = i === 2 && t > 0 ? (t < 0.5 ? [2, 3, smooth(t * 2)] : [3, 4, ((t - 0.5) * 2) ** 2]) : i === 3 ? [4, 4, 0] : [i, i + 1, smooth(t)]
const a = poses[from]
const b = poses[to]
const s = a.s * (b.s / a.s) ** k
const x = mix(a.x, b.x, k)
const y = to === 4 && from === 3 ? mix(a.y - (wallH * a.s) / 2, H / 2, k) + (wallH * s) / 2 : mix(a.y, b.y, k)
wall.current.style.transform = `translate3d(${x - mix(a.c, b.c, k) * s}px, ${y - wallH * s}px, 0) scale(${s})`
// The API door waits further down the wall while the staff text is up.
const wait = wide ? (from === 1 ? k : from === 2 ? 1 - k : 0) : 0
doors[2].style.transform = wait ? `translate3d(${(rtl ? -1 : 1) * wait * Math.max(0, (W * 0.8) / a.s - Math.abs(mid[2] - mid[1]) + doors[2].offsetWidth / 2)}px, 0, 0)` : ''
floor.style.transform = `translate3d(0, ${Math.min(H, y)}px, 0)`
open[0] = i > 0 ? 1 : smooth(clamp((t - 0.5) / 0.5))
open[1] = i > 1 ? 1 : i === 1 ? smooth(clamp((t - 0.5) / 0.5)) : 0
open[2] = i > 2 ? 1 : i === 2 ? smooth(clamp((t - 0.36) / 0.4)) : 0
open.forEach((_, d) => swing(d))
const inside = i === 3 ? 1 : i === 2 ? clamp((t - 0.9) / 0.1) : 0
room.style.opacity = inside
room.style.visibility = inside ? 'visible' : 'hidden'
setShown(t < 0.06 ? i : t > 0.8 && !(i === 2 && t < 0.97) ? i + 1 : -1)
```

### 7. Archive: the card file

Source: [components/site/archive.jsx](components/site/archive.jsx), styles `.file*`. One stack's projects as a deck of file cards. Every card shows its name on the top edge, and the front one shows its screen.

- Each card is 0.955 the size of the one in front. The visible edges therefore form a geometric series, and the code works out how many fit.
- Going forward tips the front card towards you, 72° around its bottom edge, while it drops 34% of its height and fades.
- Changing filter: cards sink (0.4 s `power2.in`), the new deck rises from the back (1.1 s `expo.out`).
- Pointing at a card behind lifts it by 0.75 of an edge.
- Dragging: 150 px sideways or 95 px vertically is one card. Touch uses sideways only.
- There is no "All" filter. Shopify projects also show the store's preview password.

```js
const place = () => {
  const edge = cards[0].firstElementChild.firstElementChild.offsetHeight
  const tall = cards[0].offsetHeight
  const room = el.clientHeight - tall
  // How many cards fit behind the front one, from the sum of their shrinking edges.
  const fit = Math.log(Math.max(0.05, 1 - (room * (1 - SHRINK)) / edge)) / Math.log(SHRINK)
  cards.forEach((card, i) => {
    const d = i - at.v
    const back = Math.max(0, d)
    const out = clamp(-d, 0, 1)
    const s = SHRINK ** back
    const y = room - (edge * (1 - s)) / (1 - SHRINK) + (1 - rise[i].v) * (tall + 80) - lift[i].v * edge * 0.75 * Math.min(1, back) + out * tall * 0.34
    const seen = clamp(fit - back + 0.35, 0, 1) * (1 - out ** 3) * Math.min(1, rise[i].v * 3)
    card.style.transformOrigin = d < 0 ? '50% 100%' : '50% 0'
    card.style.transform = `translate3d(0, ${y}px, 0) scale(${s}) rotateX(${-out * 72}deg)`
    card.style.opacity = seen
    card.style.visibility = seen > 0.01 ? 'visible' : 'hidden'
    card.style.pointerEvents = out > 0.4 ? 'none' : ''
  })
}
```

### 8. Experience: the dial

Source: [components/site/experience.jsx](components/site/experience.jsx), styles `.dial*`. A dial of months. Scrolling turns time back from today, and each job is an arc on it. Canvas 2D.

- Every date is one number: months since year 0, with the day as a fraction.
- The dial's radius is 62% of the window width (105% on phones, at least 460 px), so only its top shows.
- `85svh` per step. The first 64% moves through the job's own months, and the rest travels to the next job.
- Drawn time follows its target by 0.17 per frame. That gives the dial its weight.
- Ticks near the needle grow by up to 34 px on a bell curve. The month name hides where the large date covers it.
- On entry the dial rises 75% of its height, `1 - (1 - p)³`, while the section goes from 75% of the window to the top.
- Dragging moves the page, 2.2 px per pixel dragged, so scroll and drag never disagree. Pressing an arc goes to that job.

```js
const update = (self) => {
  const raw = self.progress * steps
  const i = Math.min(steps - 1, Math.floor(raw))
  const f = raw - i
  const next = jobs[i] // the job after step i, since step 0 is the title
  if (i === 0) s.to = today
  else {
    const j = jobs[i - 1]
    const edge = Math.min(0.4, (j.b - j.a) * 0.12)
    const start = j.b - (j.current ? 0 : edge)
    const last = i === steps - 1
    const inside = clamp(f / (last ? 0.9 : HOLD))
    s.to = start + (j.a + edge - start) * inside
    if (!last && f > HOLD) s.to += (next.b - Math.min(0.4, (next.b - next.a) * 0.12) - s.to) * smooth((f - HOLD) / (1 - HOLD))
  }
  const at = i === steps - 1 || f < HOLD + 0.06 ? i : f > 0.86 ? i + 1 : -1
  if (s.on !== at - 1) { s.on = at - 1; s.dirty = true }
  setShown(at)
}
```

### 9. Process: one line

Source: [components/site/process.jsx](components/site/process.jsx). On desktop the page moves sideways while one unbroken line draws every step.

- The five drawings are single SVG paths, 280 units wide, that start and end at height 150. Placed side by side they join into one line.
- ScrollTrigger pins the section for 1.05× the track's extra width, scrub 0.6.
- Path `i` draws from `0.02 + i * 0.18` for 0.19 of the timeline, by `stroke-dashoffset`.
- Below 1024 px the steps are a sideways swipe list with everything already drawn. In Arabic the direction and drawings are mirrored.

```js
const ART = {
  ask: 'M0 150H50V50H230V150H110L78 182V150H50M50 150H280',
  model: 'M0 150H40V60H120V100H160V60H240V130H160V100M200 130V150H280M40 90H120',
  build: 'M0 150H30V40H250V150H280M30 72H250M105 92L78 112L105 132M175 92L202 112L175 132M152 86L128 138',
  test: 'M0 150H60M60 150A62 62 0 1 1 198 150M96 104L124 132L172 78M198 150H280',
  ship: 'M0 150H40V118H90V150M90 118V84H150V150M150 84V44H210V150H40M210 150H280',
}
```

```js
const rtl = document.documentElement.dir === 'rtl'
const distance = () => track.current.scrollWidth - window.innerWidth
const paths = gsap.utils.toArray('.draw')
paths.forEach((p) => { const l = p.getTotalLength(); gsap.set(p, { strokeDasharray: l, strokeDashoffset: l }) })
const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: root.current, start: 'top top', end: () => `+=${distance() * 1.05}`, pin: true, scrub: 0.6, invalidateOnRefresh: true, anticipatePin: 1 } })
tl.to(track.current, { x: () => (rtl ? distance() : -distance()), duration: 1 }, 0)
paths.forEach((p, i) => tl.to(p, { strokeDashoffset: 0, duration: 0.19 }, 0.02 + i * 0.18))
```

### 10. What I can build: twelve pieces

Source: [components/site/capabilities.jsx](components/site/capabilities.jsx), styles `.build*`. The same twelve pieces rearrange into six things: a web app, an API, an automation, a phone app, shops and a performance report.

- Every piece keeps its identity between layouts. Only its position, size, colour and height change: 0.95 s `--snap`, each piece 22 ms after the last. That is what makes it read as one kit.
- The table is tilted (16°, -10°) and leans towards the pointer over 1 s.
- It changes by itself every 3.6 s while visible, until the visitor chooses one. After that it never moves alone.
- The chosen name widens from 100% to 125% `font-stretch`, and its text unfolds with `grid-template-rows: 0fr` to `1fr`.
- Pictures fade in 0.35 s after the move starts.

Each entry is `[x, y, width, height, colour, lift, text or picture]`, in percent of the table:

```js
const K = '#0b0d13', B = '#2f4bd6', W = '#ffffff', S = '#f3b893', G = '#c6ccd9'
const pic = (src) => ({ src })
const SETS = {
  web: [[20, 12, 72, 74, K, 0, pic('nibrasdash')], [6, 12, 12, 74, K, 20], [6, 3, 86, 7, W, 20, 'nibras / dashboard'], [8, 18, 8, 3, B, 40], [8, 25, 8, 2, G, 40], [8, 31, 8, 2, G, 40], [8, 37, 8, 2, G, 40], [78, 62, 20, 32, B, 90, 'Next.js'], [2, 70, 16, 22, S, 70, 'React'], [81, 4, 3, 5, S, 40], [85, 4, 3, 5, G, 40], [89, 4, 2, 5, B, 40]],
  api: [[12, 3, 76, 11, K, 10, 'POST   /auth/login'], [16, 17, 76, 11, B, 30, 'GET    /courses'], [8, 31, 76, 11, K, 20, 'POST   /orders'], [20, 45, 76, 11, W, 60, 'GET    /orders/:id'], [12, 59, 76, 11, K, 20, 'PATCH  /users/:id/role'], [16, 73, 76, 11, S, 40, 'POST   /payments/webhook'], [8, 87, 76, 10, K, 10, 'GET    /health'], [90, 3, 8, 11, G, 40, '200'], [2, 17, 12, 11, G, 40, '200'], [86, 31, 12, 11, B, 60, '201'], [2, 45, 16, 11, G, 30, '200'], [2, 73, 12, 11, K, 30, '200']],
  auto: [[2, 38, 20, 24, S, 60, 'WhatsApp'], [22, 49.2, 14, 1.6, K, 5], [36, 34, 24, 32, B, 90, 'AI agent'], [60, 49.2, 8, 1.6, K, 5], [67.2, 16, 1.6, 68, K, 5], [68, 16, 8, 1.6, K, 5], [68, 82.4, 8, 1.6, K, 5], [68, 49.2, 8, 1.6, K, 5], [76, 5, 22, 23, K, 60, 'Sheets'], [76, 38.5, 22, 23, W, 50, 'Gmail'], [76, 72, 22, 23, K, 60, 'Telegram'], [44, 72, 10, 16, G, 30, 'RAG']],
  mobile: [[36, 0, 28, 100, K, 90, pic('nibras-m')], [7, 13, 24, 82, K, 40, pic('wyngo-m')], [69, 13, 24, 82, K, 40, pic('smart-m')], [1, 4, 16, 14, B, 110, 'React Native'], [84, 80, 15, 15, S, 110, 'iOS, Android'], [32, 30, 3, 3, B, 20], [32, 36, 3, 3, G, 20], [32, 42, 3, 3, G, 20], [65, 60, 3, 3, S, 20], [65, 66, 3, 3, G, 20], [65, 72, 3, 3, G, 20], [88, 4, 9, 7, G, 20]],
  shops: [[4, 4, 44, 56, K, 40, pic('alnasr')], [51, 4, 21, 42, K, 70, pic('hearth')], [75, 4, 21, 42, K, 30, pic('volt')], [51, 50, 45, 46, K, 50, pic('buyit')], [4, 64, 21, 32, B, 80, 'Shopify'], [28, 64, 20, 14, S, 60, 'Zid'], [28, 81, 20, 15, W, 60, 'Webflow'], [88, 36, 6, 8, B, 100], [64, 36, 6, 8, S, 100], [40, 50, 6, 8, W, 90], [88, 85, 6, 8, S, 100], [6, 7, 9, 6, B, 90]],
  care: [[6, 6, 88, 9, G, 0, 'HTML'], [10, 18, 74, 9, G, 0, 'CSS'], [18, 30, 72, 9, G, 0, 'JavaScript'], [22, 42, 70, 9, G, 0, 'Images'], [34, 54, 60, 9, G, 0, 'Fonts'], [6, 6, 22, 9, K, 50], [10, 18, 14, 9, K, 50], [18, 30, 24, 9, B, 80], [22, 42, 18, 9, B, 80], [34, 54, 9, 9, B, 80], [43, 2, 0.7, 96, S, 110], [6, 74, 34, 20, K, 60, 'Performance, SEO, a11y']],
}
```

### 11. Automation: a running workflow

Source: [components/site/automation.jsx](components/site/automation.jsx), data in [content/workflows.json](content/workflows.json). Real n8n workflows drawn as a graph you can run and rearrange.

- The canvas opens from one side by `clip-path`, 1.2 s `power4.inOut`. The first run starts by itself 1.4 s later.
- A run moves half a step every 230 ms. A node lights at its distance from the trigger; the lines leaving it light half a step later. After the end it stays for four steps, then clears.
- Nodes can be dragged, and their lines follow. Distances are found by walking the graph from the trigger, so any workflow works.

### 12. Tools: the keyboard

Source: [components/site/tools.jsx](components/site/tools.jsx), logos in [content/logos.json](content/logos.json), styles `.kbd*`. 36 tools as a real keyboard, in their brand colours.

- The board tips up from the desk with the scroll: `rotationX` 52° to 14°, 90 px up, scale 0.9 to 1, scrub 0.5.
- Then one ripple crosses it. A key's delay is its distance in pixels × 0.85 ms, and it stays lit for 240 ms. Pressing any key starts a ripple there.
- A pressed key moves down 6 px, loses its side, and fills with its brand colour. Dark or light ink is chosen by the colour's brightness. Black brands use near-white.
- **Typing works:** while the section is visible, a letter lights every tool that starts with it, and pressing again names the next one. Typing in fields is ignored.
- The heading becomes the tool's name, with the projects that use it. Those come from the project list and are never written by hand.
- Lenis, OAuth and Zid show their first letter because no logo is available for them.

```js
const ripple = (from = 0) => {
  if (prefersReducedMotion()) return
  const keys = [...board.current.querySelectorAll('.kbd-key')]
  const at = (k) => { const r = k.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2] }
  const [x, y] = at(keys[from])
  keys.forEach((k) => { const [a, b] = at(k); const d = Math.hypot(a - x, b - y); setTimeout(() => { k.dataset.wave = ''; setTimeout(() => delete k.dataset.wave, 240) }, d * 0.85) })
}
```

### 13. Numbers: four that stretch

Source: [components/site/highlights.jsx](components/site/highlights.jsx), shapes in [content/numerals.json](content/numerals.json), styles `.num*`. Four numbers share one line. The chosen one stretches wide and shows what it counts.

- The numbers are real letter outlines, saved as paths and used as `clipPath` with `objectBoundingBox` units, so they stretch with their box.
- Closed width is `0.4 + ratio * 0.42`, open width is `2.4 + ratio * 1.35`, animated with `flex-grow`, 0.95 s `--snap`.
- Inside: 30% fills with a loading bar, 15 shows 15 small workflows, 5 and 2 show real project screens.
- On entry each number is wiped up from its base: 1.3 s, 0.09 s apart.
- On phones the numbers stack and stretch in height.

### 14. Open source: counting real renders

Source: [components/site/open-source.jsx](components/site/open-source.jsx). Twelve real React components. Pressing the button changes one of them.

- Each cell runs an effect after every render, adds one to the counter and flashes blue for 0.75 s. **Nothing is faked:** without memo all twelve flash, with memo only the changed one does.

### 15. Open to work: the shutter

Source: [components/site/availability.jsx](components/site/availability.jsx), styles `.shut*`. A blue workshop shutter with the words painted across it. Scroll or pull it up and the light comes on.

- 12 slats. The section is `240svh`. The shutter opens between 6% and 78% of the scroll.
- The drawn position follows by 0.14 per frame. Slats near the top curl back, up to 74°, and darken as they roll away.
- **Every slat hangs on its own loose spring** (stiffness 0.12, damping 0.86). Moving the door makes neighbours shake in opposite directions, and brushing it with the pointer rattles the slats under it.
- The handle moves the **page**, so pulling and scrolling are the same thing. Let go past 35% and it finishes opening, otherwise it closes, in 0.9 s. A press toggles it in 1.6 s.
- Behind it: the room brightens with `--open`, the photo rises 16%, and three roles change the text and the size of the block behind the photo.
- *Write to me about it* sends an `ask` event with the subject, then scrolls to the letter.

```js
const tick = () => {
  if (!s.seen) return
  const d = s.aim - s.v
  s.v = Math.abs(d) < 0.0004 ? s.aim : s.v + d * 0.14
  let moving = s.v !== s.last
  // Every slat hangs on a loose spring, so the door rattles when it moves or gets touched.
  s.kick.forEach((k, i) => {
    k[1] += -k[0] * 0.12 + d * (i % 2 ? 3 : -3)
    k[1] *= 0.86
    k[0] += k[1]
    if (Math.abs(k[0]) + Math.abs(k[1]) > 0.02) moving = true
  })
  if (!moving) return
  s.last = s.v
  const h = H / N
  const up = s.v * (H - top - grip.current.offsetHeight)
  slats.forEach((slat, i) => {
    const y = i * h - up
    const curl = clamp((top + h * 1.5 - y - h) / (h * 1.8)) * clamp(s.v * 8)
    slat.style.visibility = y + h < top - 2 ? 'hidden' : ''
    slat.style.transform = `translate3d(0,${-up}px,0) perspective(900px) rotateX(${curl * 74 + s.kick[i][0]}deg)`
    slat.style.setProperty('--dim', curl * 0.75)
  })
  door.firstChild.style.transform = `translate3d(0,${-up}px,0)`
  grip.current.style.transform = `translate3d(0,${-up}px,0)`
  el.style.setProperty('--open', s.v)
  setOpen(s.v > 0.8)
}
```

### 16. Contact: the letter and its envelope

Source: [components/site/contact.jsx](components/site/contact.jsx), styles `.mail*`. A form written as a letter. The envelope beside it is addressed as you type.

- Entry: the letter from 28% below, turned 7°, 1.5 s; the envelope from 60% below, turned -16°, 1.6 s.
- The letter lies at 1.2° and straightens while you write.
- **On success only:** the text fades, the letter folds to a third of its height, flies into the envelope, and a postmark with today's date lands on it.
- On an error the letter shakes: 10 px, six times 0.07 s. Errors appear under their own lines.

```js
gsap.timeline({ defaults: { ease: 'power3.inOut' }, onComplete: () => { gsap.set(paper.current, { clearProps: 'all' }); setForm(EMPTY); setStatus('sent') } })
  .to(paper.current.querySelector('form'), { opacity: 0, duration: 0.3 })
  .to(paper.current, { scaleY: 0.34, duration: 0.55 }, 0.15)
  .to(paper.current, { x: b.left + b.width / 2 - a.left - a.width / 2, y: b.top + b.height / 2 - a.top - a.height / 2, scaleX: (b.width / a.width) * 0.9, scaleY: (b.height / a.height) * 0.8, rotation: -5, duration: 0.8 }, 0.6)
  .to(cover.current, { scale: 1.06, duration: 0.4 }, 0.9)
  .fromTo(stamp, { scale: 2.6, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.24, ease: 'power4.in' }, 1.5)
  .to(cover.current, { scale: 1, rotation: '-=2.5', duration: 0.5, ease: 'elastic.out(1.1, 0.4)' }, 1.74)
```

---

## Project page

Source: [app/(site)/work/[slug]/page.jsx](<app/(site)/work/[slug]/page.jsx>). Each project has its own colours, from [lib/paint.js](lib/paint.js): six set by hand, the rest taken from the project's own cover by [scripts/paint.mjs](scripts/paint.mjs).

### The drum

Source: [components/site/roll.jsx](components/site/roll.jsx), styles `.roll*`. The whole site is wound onto a drum. Scrolling turns it, dragging spins it, and the story changes beside it. Canvas 2D, no 3D library.

- It is drawn in slices 3 px high. For each slice, `asin(y / R)` gives the angle, which gives the row of the picture to show. A small perspective factor narrows the slices that turn away.
- The drum leans 5° (3° on phones). A gradient in the project's colour hides both ends.
- It starts large and low under the title, then rises beside the text during the first part of the scroll.
- Position follows the scroll by 0.13 per frame. A mouse drag adds spin, which slows by 0.95 per frame.
- On arrival it spins up from below: 2 s `expo.out`.
- If the picture is missing or takes longer than 1.2 s, a screen set in type (project name and stack) is wound on instead. It is never blank.
- Text panels leave upwards and arrive from below: 0.9 s `--glide`, 60 ms apart.
- On phones the drum sits between the title and the text. When the text is long the drum dims to 14% behind it.

```js
const draw = () => {
  x.setTransform(scale, 0, 0, scale, 0, 0)
  x.clearRect(0, 0, W, H)
  const ready = pics.filter(Boolean)
  if (!ready.length) return
  const rise = calm ? 1 : ease(clamp(s.p * (panels - 1) / 0.75))
  const w = wide ? mix(0.56, 0.6, rise) * W : mix(0.84, 0.88, rise) * W
  const R = wide ? mix(0.62, 0.68, rise) * H : mix(s.half, 0.25, rise) * H
  const cx = wide ? (rtl ? 0.31 : 0.69) * W : W / 2
  const cy = (wide ? mix(1.0, 0.54, rise) : mix(s.mid, 0.33, rise)) * H + (1 - s.in) * H * 0.5
  const one = w * 0.625 // each screen is 16 by 10
  const gap = w * 0.018
  const cell = one + gap
  const total = cell * ready.length
  // Start with the first screen facing up, then travel through every one of them.
  const start = one * (wide ? 0.62 : 0.5)
  const at = start - (wide ? (1 - rise) * R * 0.42 : 0) + s.p * cell * Math.max(1, screens.length - 0.4) + s.extra - (1 - s.in) * cell * 1.6
  const far = W * 1.5
  x.save()
  x.translate(cx, cy)
  x.rotate(((rtl ? 1 : -1) * (wide ? 5 : 3) * Math.PI) / 180)
  x.imageSmoothingQuality = 'medium'
  for (let y = -R; y < R; y += STEP) {
    const a = Math.asin(clamp(y / R, -1, 1))
    const b = Math.asin(clamp((y + STEP) / R, -1, 1))
    const pos = (((at + a * R) % total) + total) % total
    const i = Math.floor(pos / cell)
    const inside = pos - i * cell
    const k = far / (far + R * 1.5 * (1 - Math.cos((a + b) / 2)))
    const ww = w * k
    if (inside > one) { x.fillStyle = paint.fg; x.globalAlpha = 0.2; x.fillRect(-ww / 2, y, ww, STEP + 0.6); x.globalAlpha = 1; continue }
    const im = ready[i]
    const iw = im.naturalWidth || im.width
    const src = iw / w
    const vis = Math.min(im.naturalHeight || im.height, iw * 0.625)
    const sy = Math.min(vis - 1, inside * src)
    x.drawImage(im, 0, sy, iw, Math.max(1, Math.min(vis - sy, (b - a) * R * src)), -ww / 2, y, ww, STEP + 0.6)
  }
  // The roll turns away from the light at both ends.
  x.globalCompositeOperation = 'source-atop'
  const g = x.createLinearGradient(0, -R, 0, R)
  g.addColorStop(0, paint.bg); g.addColorStop(0.16, `${paint.bg}99`); g.addColorStop(0.36, `${paint.bg}00`); g.addColorStop(0.66, `${paint.bg}00`); g.addColorStop(0.87, `${paint.bg}aa`); g.addColorStop(1, paint.bg)
  x.fillStyle = g
  x.fillRect(-w, -R - 4, w * 2, R * 2 + 8)
  x.restore()
  x.globalCompositeOperation = 'source-over'
}
```

### Desktop to phone

Source: [components/site/resize.jsx](components/site/resize.jsx), styles `.fit*`. One window with two real screens. Pull its edge in and the desktop page gives way to the phone one.

- When 60% visible it shows the move once by itself (1.7 s `expo.inOut`), unless the visitor has already used it.
- The picture changes below 42% of the range. Releasing goes to the nearer end in 0.8 s. Arrow keys work.
- Shown only for projects with a phone screen.

### Next project

Source: [components/site/next-project.jsx](components/site/next-project.jsx), styles `.onward*`. The next project waits behind a slit in its own colour. `--open` goes from 0 to 1 with the scroll (scrub 0.4) and the slit opens from `inset(46% 12%)` to the full picture.

---

## Footer: the business card

Source: [components/site/card.jsx](components/site/card.jsx) and [components/site/footer.jsx](components/site/footer.jsx), styles `.card*` and `.end*`. A thick card you can spin, flip and keep.

- Thickness is six skin-coloured layers 2 px apart, with a face on each side.
- **Entry:** it is thrown in from below while turning 500°, and settles on its front.
- **Spring to the nearest side:** speed gains 0.012 of the distance each frame and keeps 0.9 of itself.
- **Drag:** half a card's width is half a turn. When released it continues with its speed and settles on whichever side that reaches.
- **Press** flips it. Links on the back still work, and a drag that starts on a link does not open it.
- It leans up to 8° towards the mouse. A band of light slides across as it turns.
- The hidden side is `inert`, so the keyboard never reaches it.
- *Save my contact* makes a vCard file in the browser. The name in code characters is below.

```js
const face = () => {
  const n = ((Math.round(s.ry / 180) % 2) + 2) % 2
  if (n !== s.side) { s.side = n; setSide(n); onSide?.(n) }
}
const paint = () => {
  el.style.transform = `translate3d(0,${s.y * 110}%,0) rotateX(${s.rx + s.tx}deg) rotateY(${s.ry + s.ty}deg)`
  // Light slides across the face as it turns.
  el.style.setProperty('--shine', `${50 + Math.sin(((s.ry + s.ty) * Math.PI) / 90) * 120}%`)
  face()
}
const tick = (_, ms) => {
  if (!s.seen || !s.on) return
  const k = Math.min(2, ms / 16.7)
  if (!s.grab) {
    s.vy = (s.vy + (s.to - s.ry) * 0.012 * k) * Math.pow(0.9, k)
    s.ry += s.vy * k
    s.vx = (s.vx - s.rx * 0.05 * k) * Math.pow(0.84, k)
    s.rx += s.vx * k
  }
  s.vv = (s.vv - s.y * 0.012 * k) * Math.pow(0.86, k)
  s.y += s.vv * k
  paint()
}
const flip = () => {
  s.to = Math.round(s.to / 180) * 180 + 180
  if (calm) { s.ry = s.to; paint() } else s.vx += 1.6
}
api.current = { flip }
```

---

## Chat

Source: [components/site/chatbot.jsx](components/site/chatbot.jsx), styles `.chat-*`.

- The button can be dragged anywhere (also with Shift and the arrow keys), stays inside the window, and is remembered.
- The panel opens **from the button**, on the side with more room: a spring (stiffness 330, damping 27, mass 0.8) from 0.72.
- Answers are typed out at 70 characters a second or faster, and never take more than 5 s. Pressing the text finishes it. Unfinished Markdown is hidden while typing.
- The empty field types and erases suggested questions: 45 ms per letter in, 18 ms out, 2.2 s pause.
- A line over the field grows with what you write. The arrow flies out of its button on send. Three squares hop while waiting.

---

## Pictures the animations need

| Files | Used by | Made by |
|---|---|---|
| `public/portrait/cut.webp`, `code.webp` | hero shader and its fallback | prepared once from the real photo |
| `public/portrait/fouad-cut.webp` | shutter, stamp, source for the card | cut out of the real photo |
| `public/figure.webp` | business card | `node scripts/figure.mjs` |
| `app/favicon.ico`, `icon.png`, `apple-icon.png` | browser and phone icons | `node scripts/favicon.mjs` |
| `public/work/*.webp` | billboard, desk, pieces, numbers | captured from the live sites |
| `public/work/640`, `content/blur.json` | small copies and blurred previews | `node scripts/pictures.mjs` |
| `public/work/roll`, `content/paint.json`, `content/screens.json` | drum and page colours | `node scripts/paint.mjs` |
| `public/menu/*.webp` | menu miniature, 960 × 540 | captured from this site; recapture after a section changes |

[scripts/figure.mjs](scripts/figure.mjs) traces the photo into flat tones: three edge-keeping blurs, enlarged four times, then each pixel takes one of a few fixed skin, wool or dark tones. The face is never redrawn. The scripts use `sharp`, which comes with Next.js.

---

## Build order

1. Colours, type and tones in `globals.css`, then `gsap.js`, `smooth-scroll.jsx` and `cut.jsx`.
2. The shader, then hero, footer name and 404.
3. Page change, header, menu and cursor.
4. Home sections in page order.
5. Project page, footer card and chat.
6. Phone sizes, Arabic and reduced motion for each section **as you build it**, not at the end.
7. Capture the menu pictures last.

To run it: `npm install`, copy `.env.example` to `.env.local` and fill it in, `npm run build`, `npm start`, then open `http://localhost:3100`. Judge motion on a production build; development mode is slower.

## Checklist

- [ ] No sideways scrolling at 360, 390, 820, 1280, 1440 and 1905 px.
- [ ] Each section viewed in English and Arabic; no clipped letters.
- [ ] With reduced motion, all text is visible and no scene is empty.
- [ ] Everything can be reached and used with the keyboard.
- [ ] Dragging never opens a link. Page scrolling works over every canvas on a phone.
- [ ] Console is clean after going home → project → home → `/#archive`.
- [ ] Scrolling fast to the end and back leaves every scene in the right state.
- [ ] Off-screen canvases have stopped.
- [ ] A project without a picture shows the typed screen.
- [ ] No invented facts, numbers or testimonials anywhere.
