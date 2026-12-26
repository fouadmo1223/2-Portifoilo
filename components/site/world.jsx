'use client'

import { useEffect, useRef, useState } from 'react'
import { gsap, prefersReducedMotion } from '@/components/motion/gsap'
import { makeShape } from './world-shapes'

// One field of light behind the whole home page. Sections name the shape they want with data-shape; the field
// flows from one to the next as they scroll past. All movement happens in the vertex shader, so the page's own
// thread only reads a few rectangles per frame.
//
// The portrait is the real photograph, drawn by its own small shader. SWEEP decides where it breaks into light first,
// and both shaders read it, so every spark leaves from the piece of the photo that just went.
const SWEEP = `
float hh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1.,0.)),f.x),mix(hh(i+vec2(0.,1.)),hh(i+vec2(1.,1.)),f.x),f.y);}
float sweep(vec2 p){return clamp((p.y+.5)*.62+vn(p*7.)*.26+vn(p*31.)*.14,0.,1.);}
`
const PHOTO_VERT = `attribute vec2 a;uniform vec4 box;uniform vec2 view;varying vec2 uv;
void main(){uv=a;gl_Position=vec4((box.xy+(a-.5)*box.zw)*2./view,0.,1.);}`
const PHOTO_FRAG = `precision highp float;varying vec2 uv;
uniform sampler2D photo;uniform float gone,came;
${SWEEP}
void main(){
  vec2 p=uv-.5;vec2 q=vec2(uv.x,1.-uv.y);
  vec4 c=texture2D(photo,q);
  vec3 col=c.rgb/max(c.a,.02);                        // the photo exactly as it was taken
  float w=sweep(p);
  float a=smoothstep(.5,.96,c.a);
  float left=1.-smoothstep(w*.41-.05,w*.41+.03,gone);
  float back=smoothstep(.56+w*.41-.06,.56+w*.41+.03,came);
  float foot=smoothstep(.02,.2,uv.y-(vn(p*26.)-.5)*.14)*(1.-smoothstep(.93,.99,uv.x));
  a*=left*back*foot;
  float burn=(1.-left)*left*4.+(1.-back)*back*4.;     // the edge glows as it goes
  col+=vec3(.36,.5,1.)*burn*.7;
  gl_FragColor=vec4(col*a,a);
}`
const VERT = `precision highp float;${SWEEP}
attribute vec3 a,b;attribute vec4 ca,cb;attribute float id;
uniform mat3 ra,rb;uniform vec3 sa,sb,oa,ob;
uniform vec4 ka,kb;            // per shape: dot size in px, photo 0/1, globe 0/1, brightness
uniform vec4 wa,wb;            // per shape: wave height, tunnel 0/1, push from the pointer, drift
uniform vec4 tint;uniform vec3 mouse;uniform vec2 view,solid; // solid: 1 keeps colours as they are, 0 adds light on light
uniform float t,time,flow,dpr,far,intro;
varying vec4 v;
float h(float n){return fract(sin(n*91.3458)*47453.5453);}
vec3 place(vec3 p,mat3 r,vec3 s,vec3 o,vec4 w){
  if(w.y>.5)p.z=mod(p.z+flow,5.)-4.4;
  p.y+=w.x*(sin(p.x*5.+time*.55+p.z*2.)*.5+sin(p.z*6.-time*.8)*.35+sin(p.x*11.-p.z*4.+time*.4)*.15);
  p+=w.w*vec3(sin(time*.3+id*40.),cos(time*.23+id*70.),sin(time*.2+id*20.));
  return r*(p*s)+o;
}
vec3 grade(vec3 c,float real){
  float l=pow(dot(c,vec3(.3,.59,.11)),.72);
  vec3 d=mix(vec3(.05,.07,.25),vec3(.3,.42,1.),smoothstep(.05,.44,l));
  d=mix(d,vec3(.86,.9,1.),smoothstep(.44,.95,l));
  return mix(d,pow(c,vec3(.82))*1.12,real);
}
void main(){
  float n=h(id*613.);
  float own=n;
  n=mix(n,sweep(a.xy)*.9+n*.1,ka.y);n=mix(n,sweep(b.xy)*.9+own*.1,kb.y*(1.-ka.y));
  float e=clamp(t*1.7-n*.7,0.,1.);e=e*e*(3.-2.*e);
  vec3 p=mix(place(a,ra,sa,oa,wa),place(b,rb,sb,ob,wb),e);
  float mid=sin(e*3.14159);
  float th=id*220.+time*.25;
  p+=mid*far*.17*vec3(sin(th)+sin(p.y*.006),cos(th*1.3)+sin(p.x*.005),sin(th*.7)*1.6)*(.3+n);
  // Arrival: the points fall into place from all around.
  float g=clamp(intro*1.8-n*.8,0.,1.);g=1.-pow(1.-g,3.);
  p+=(1.-g)*far*vec3(sin(id*900.)*.9,cos(id*700.)*.7,.2+n*.6);
  float w=1.-p.z/far;
  vec2 q=p.xy/max(w,.05);
  vec2 d=q-mouse.xy;float l=length(d);
  float photo=mix(ka.y,kb.y,e),push=mix(wa.z,wb.z,e)*mouse.z;
  float near=1.-smoothstep(0.,150.,l);
  q+=normalize(d+.001)*near*near*46.*push*(1.-photo);
  float real=photo*.55;
  vec3 A=mix(ca.rgb,grade(ca.rgb,real),ka.y),B=mix(cb.rgb,grade(cb.rgb,real),kb.y);
  vec3 col=mix(A,B,e);
  col=mix(col,tint.rgb,tint.a*.8);
  // The far side of the globe is dimmed.
  float dim=1.;
  float back=mix(ka.z,kb.z,e);
  if(back>.01){vec3 c0=ka.z>.5?oa:ob;float s0=ka.z>.5?sa.x:sb.x;dim=mix(1.,smoothstep(-.12,.3,(p.z-c0.z)/s0),back*step(.5,ka.z>.5?1.-e+.5*step(.5,kb.z):e));}
  float light=mix(ka.w,kb.w,e);
  // The figure melts into the dark towards the bottom.
  dim*=mix(1.,smoothstep(-.5,-.24,a.y),ka.y*(1.-e))*mix(1.,smoothstep(-.5,-.24,b.y),kb.y*e);
  float fog=smoothstep(4.8,1.6,w)*smoothstep(.12,.45,w);
  v=vec4(col*light*fog*g*dim*(1.+mid*.35)*mix(1.,smoothstep(.0,.04,t),ka.y)*mix(1.,1.-smoothstep(.97,1.,t),kb.y*(1.-ka.y)),mix(solid.x,solid.y,e)*(1.-mid)*dim*g);
  // Like a printed photograph, dark areas get smaller dots.
  float tone=pow(dot(mix(ca.rgb,cb.rgb,e),vec3(.3,.59,.11)),.45);
  float size=mix(ca.a*ka.x,cb.a*kb.x,e)*mix(1.,mix(.5+.55*tone,1.,real),photo)/max(w,.12);
  gl_PointSize=size*dpr<.35||w<.12?0.:max(1.,size*dpr);
  gl_Position=size<.2||w<.12?vec4(9.,9.,9.,1.):vec4(q*2./view,0.,1.);
  v*=min(1.,size*dpr);
}`
const FRAG = `precision mediump float;varying vec4 v;
void main(){vec2 d=gl_PointCoord-.5;float k=smoothstep(.5,.36,length(d));if(k<.02)discard;gl_FragColor=vec4(v.rgb*k,k*v.a);}`

// The night turns to morning on the way down: colour, place (of the screen, or of the slot when it sticks to it), size, strength.
const LIGHT = {
  top: ['74 102 255', 0.66, 0.36, 1, 1, true],
  statement: ['58 84 235', 0.5, 1.02, 0.95, 0.62],
  work: ['tint', 0.5, 0.5, 0.85, 0.42],
  archive: ['66 60 190', 0.78, 0.55, 0.8, 0.55],
  about: ['255 128 62', 0.8, 0.24, 0.92, 0.8, true],
  experience: ['232 112 52', 0.5, 1.12, 0.95, 0.55],
  services: ['64 92 240', 0.55, 0.5, 1.05, 0.5, true],
  automation: ['40 62 200', 0.5, 0.62, 0.9, 0.5],
  tools: ['150 74 190', 0.5, 0.95, 0.85, 0.6],
  'open-source': ['214 88 82', 0.12, 0.9, 0.8, 0.6],
  contact: ['255 146 84', 0.66, 0.36, 1, 0.95, true],
}
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const FULL = new Set(['wave', 'tunnel', 'dust'])
const spin = (x, y) => { const [a, b, c, d] = [Math.cos(x), Math.sin(x), Math.cos(y), Math.sin(y)]; return [c, b * d, -a * d, 0, a, b, d, -b * c, a * c] }

// Compiling can take a graphics driver more than a second, so it is started here and only asked about once it is done.
function program(gl, vert, frag) {
  const p = gl.createProgram()
  const parts = [[gl.VERTEX_SHADER, vert], [gl.FRAGMENT_SHADER, frag]].map(([type, src]) => {
    const s = gl.createShader(type)
    gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s)
    return s
  })
  gl.linkProgram(p)
  return { p, check() { if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(parts.map((x) => gl.getShaderInfoLog(x)).join(' ') + gl.getProgramInfoLog(p)); return p } }
}

export function World() {
  const canvas = useRef(null)
  const back = useRef(null)
  const [plain, setPlain] = useState(false) // no WebGL: show the still portrait instead

  useEffect(() => {
    let end
    // The photo and the name are painted first; the light starts right after.
    const t = setTimeout(() => { end = begin() }, 350)
    return () => { clearTimeout(t); end?.() }
  }, [])

  function begin() {
    const el = canvas.current
    const gl = el.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, powerPreference: 'high-performance' })
    const fail = (why) => { console.warn('[world]', why); setPlain(true); document.documentElement.dataset.world = 'off' }
    if (!gl) { fail('no WebGL'); return }
    const soon = gl.getExtension('KHR_parallel_shader_compile')
    const made = [program(gl, VERT, FRAG), program(gl, PHOTO_VERT, PHOTO_FRAG)]
    let stop; let wait
    const poll = () => {
      if (soon && !made.every(({ p }) => gl.getProgramParameter(p, soon.COMPLETION_STATUS_KHR))) { wait = setTimeout(poll, 60); return }
      try { stop = run(...made.map((m) => m.check())) } catch (e) { fail(e.message) }
    }
    wait = setTimeout(poll, 0)

    function run(pr, ph) {
      const calm = prefersReducedMotion()
      const small = innerWidth < 1024
      const N = small ? 21000 : 52000
      gl.useProgram(pr)
      gl.enable(gl.BLEND)
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
      const u = Object.fromEntries(['ra', 'rb', 'sa', 'sb', 'oa', 'ob', 'ka', 'kb', 'wa', 'wb', 'tint', 'mouse', 'view', 'solid', 't', 'time', 'flow', 'dpr', 'far', 'intro'].map((n) => [n, gl.getUniformLocation(pr, n)]))
      const at = Object.fromEntries(['a', 'b', 'ca', 'cb', 'id'].map((n) => [n, gl.getAttribLocation(pr, n)]))
      const upload = (data) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); return b }
      const ids = upload(Float32Array.from({ length: N }, (_, i) => (i + 0.5) / N))
      gl.enableVertexAttribArray(at.id); gl.vertexAttribPointer(at.id, 1, gl.FLOAT, false, 0, 0)

      // The photograph.
      const pu = Object.fromEntries(['photo', 'box', 'view', 'gone', 'came'].map((n) => [n, gl.getUniformLocation(ph, n)]))
      const quad = upload(new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]))
      const corner = gl.getAttribLocation(ph, 'a')
      let gone = false
      let picture = false
      const img = new Image()
      img.onload = () => {
        if (gone) return
        gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img)
        for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v)
        picture = true
      }
      img.src = '/portrait/cut.webp'

      const shapes = {}
      const keep = (key, s) => { if (!gone) shapes[key] = { ready: true, dot: s.dot, pos: upload(s.pos), col: upload(s.col) } }
      const here = (key) => makeShape(key, N).then((s) => keep(key, s)).catch((e) => console.warn('[world]', key, e?.message))
      let worker = null
      try {
        worker = new Worker(new URL('./world-worker.js', import.meta.url), { type: 'module' })
        worker.onmessage = ({ data }) => (data.error ? here(data.key) : keep(data.key, data.shape))
        // A browser that cannot run the worker does the work itself.
        worker.onerror = () => { worker = null; for (const k in shapes) if (!shapes[k].ready) here(k) }
      } catch { worker = null }
      const want = (key) => {
        if (shapes[key]) return
        shapes[key] = { ready: false }
        if (worker) worker.postMessage({ key, n: N, base: location.origin })
        else here(key)
      }
      const bound = {}
      const bind = (side, key) => {
        if (bound[side] === key) return
        bound[side] = key
        gl.bindBuffer(gl.ARRAY_BUFFER, shapes[key].pos); gl.enableVertexAttribArray(at[side]); gl.vertexAttribPointer(at[side], 3, gl.FLOAT, false, 0, 0)
        gl.bindBuffer(gl.ARRAY_BUFFER, shapes[key].col); gl.enableVertexAttribArray(at[`c${side}`]); gl.vertexAttribPointer(at[`c${side}`], 4, gl.UNSIGNED_BYTE, true, 0, 0)
      }
  
      const lamps = [...back.current.children].map((el) => ({ el, color: '' }))
      const slots = [...document.querySelectorAll('[data-shape]')].map((s) => ({ el: s, host: s.closest('section') ?? s, key: s.dataset.shape, light: LIGHT[s.closest('section')?.id], lead: small || calm ? 0 : Number(s.dataset.lead ?? 0), was: null, turn: 1 }))
      slots.slice(0, 2).forEach((s) => want(s.key))
      const rest = [...new Set([...slots.map((s) => s.key), 'web', 'api', 'auto', 'mobile', 'shops', 'care', 'plane'])]
      const idle = window.requestIdleCallback ?? ((f) => setTimeout(f, 200))
      const next = () => { if (gone || !rest.length) return; want(rest.shift()); idle(next) }
      const later = setTimeout(() => idle(next), 1500)

      let W = 1; let H = 1; let dpr = 1; let most = Math.min(devicePixelRatio || 1, small ? 1.75 : 1.5); let count = N
      const size = () => { W = el.clientWidth; H = el.clientHeight; dpr = most; el.width = Math.round(W * dpr); el.height = Math.round(H * dpr); gl.viewport(0, 0, el.width, el.height) }
      size()
      const ro = new ResizeObserver(size); ro.observe(el)

      const m = { x: 0, y: 0, tx: 0, ty: 0, on: 0, aim: 0, last: -1e9 }
      const move = (e) => { m.tx = e.clientX - W / 2; m.ty = H / 2 - e.clientY; m.aim = 1; m.last = performance.now() }
      const leave = () => { m.aim = 0 }
      addEventListener('pointermove', move, { passive: true }); addEventListener('pointerdown', move, { passive: true })
      document.documentElement.addEventListener('pointerleave', leave)

      const root = document.documentElement
      let start = 0; let prev = 0; let slow = 0; let flow = 0; let lastY = scrollY
      const tint = [0, 0, 0, 0]
      const side = (key, box, now) => {
        const s = shapes[key]
        const full = FULL.has(key)
        const cx = full ? 0 : box.left + box.width / 2 - W / 2
        const cy = full ? 0 : H / 2 - box.top - box.height / 2
        const unit = full ? Math.max(W, H) : Math.min(box.width, box.height)
        const lx = clamp(m.x / W, -0.5, 0.5); const ly = clamp(m.y / H, -0.5, 0.5)
        const o = { rot: spin(0, 0), scale: [unit, unit, unit], off: [cx, cy, 0], k: [small ? 5.4 : 7.2, 0, 0, 1], w: [0, 0, 1, 0] }
        if (key === 'portrait') Object.assign(o, { k: [unit * s.dot, 1, 0, 1], w: [0, 0, 0, calm ? 0 : 0.0006] })
        else if (key === 'wave') Object.assign(o, { rot: spin(0.13, lx * 0.12), off: [0, -H * 0.4, -unit * 0.1], k: [small ? 6 : 7.5, 0, 0, 0.95], w: [0.09, 0, 1, 0] })
        else if (key === 'tunnel') Object.assign(o, { rot: spin(-ly * 0.12, lx * 0.12), scale: [W * 0.75, H * 0.95, unit * 0.85], k: [small ? 7 : 9, 0, 0, 1], w: [0, 1, 0.4, 0] })
        else if (key === 'dust') Object.assign(o, { scale: [W, H * 1.2, unit * 0.6], k: [small ? 6 : 8, 0, 0, 0], w: [0, 0, 1, 0.012] })
        else if (key === 'globe') Object.assign(o, { rot: spin(0.42 - ly * 0.25, -0.5 + Math.sin(now * 0.00022) * 0.32 + lx * 0.7), k: [small ? 5.6 : 7.4, 0, 1, 1] })
        else Object.assign(o, { rot: spin(0.2 - ly * 0.4, (key === 'plane' ? 0.5 : -0.42) + Math.sin(now * 0.0005) * 0.22 + lx * 0.7), k: [small ? 5 : 6.4, 0, 0, 1], w: [0, 0, 1, 0.002] })
        return o
      }
  
      const covers = [...document.querySelectorAll('[data-cover]')]
      const draw = () => {
        // The projects fill the whole screen with their own colour, so there is nothing to draw behind them.
        if (covers.some((el) => { const r = el.getBoundingClientRect(); return r.top <= 0 && r.bottom >= innerHeight })) return
        if (start && root.dataset.splash === 'on') return // the splash covers everything: one frame is ready behind it
        const now = performance.now()
        if (document.hidden || !slots.length) return
        const first = slots[0].key
        if (!shapes[first]?.ready || !picture || (root.dataset.splash !== 'on' && performance.now() < 1500)) return // behind the splash, the heavy first frame is best done at once
        if (!start) { start = now; root.dataset.world = 'on'; dispatchEvent(new Event('world')) }
        const dt = Math.min(0.05, (now - prev) / 1000 || 0.016)
        // If frames are slow for a while, draw fewer pixels, then fewer points.
        if (now - start > 4000 && prev) { slow = now - prev > 26 ? slow + 1 : Math.max(0, slow - 0.5); if (slow > 40) { slow = 0; if (most > 1) { most = 1; size() } else if (count > N * 0.45) count = Math.floor(count * 0.75) } }
        prev = now

        let i = 0; let t = 0
        const rects = slots.map((s) => s.host.getBoundingClientRect())
        for (let k = 1; k < slots.length; k++) { const p = clamp((H * (0.92 + slots[k].lead) - rects[k].top) / (H * 0.78)); if (p > 0) { i = k - 1; t = p } }
        if (t >= 1) { i += 1; t = 0 }
        let A = slots[i]; let B = slots[Math.min(i + 1, slots.length - 1)]
        // A section may change its own shape; that change plays over time, not over scroll.
        for (const s of slots) if (s.el.dataset.shape !== s.key && (want(s.el.dataset.shape), shapes[s.el.dataset.shape].ready)) { s.was = s.key; s.key = s.el.dataset.shape; s.turn = calm ? 1 : 0 }
        if (A.turn < 1) A.turn = Math.min(1, A.turn + dt / 1.25)
        let ka = A.key; let kb = B.key; let boxA = A.el.getBoundingClientRect(); let boxB = B.el.getBoundingClientRect()
        if (t === 0 && A.turn < 1) { ka = A.was; kb = A.key; boxB = boxA; t = A.turn } else if (t === 0) { kb = ka; boxB = boxA }
        if (!shapes[ka]?.ready) { want(ka); ka = shapes.dust?.ready ? 'dust' : first }
        if (!shapes[kb]?.ready) { want(kb); kb = ka; boxB = boxA }

        if (now - m.last > 3200) { m.tx = 0; m.ty = 0; m.aim = 0 }
        const f = 1 - Math.exp(-dt * 7)
        m.x += (m.tx - m.x) * f; m.y += (m.ty - m.y) * f; m.on += (m.aim - m.on) * f
        flow += dt * 0.12 + Math.abs(scrollY - lastY) / H * 0.55; lastY = scrollY

        const css = root.style.getPropertyValue('--world-tint').split(' ').map(Number)
        const goal = css.length === 3 && (ka === 'tunnel' || kb === 'tunnel') ? [...css.map((x) => x / 255), 1] : [tint[0], tint[1], tint[2], 0]
        goal.forEach((g, k) => { tint[k] += (g - tint[k]) * (1 - Math.exp(-dt * 5)) })

        const a = side(ka, boxA, now); const b = side(kb, boxB, now)
        bind('a', ka); bind('b', kb)
        for (const [n, x] of [['a', a], ['b', b]]) {
          gl.uniformMatrix3fv(u[`r${n}`], false, x.rot)
          gl.uniform3fv(u[`s${n}`], x.scale); gl.uniform3fv(u[`o${n}`], x.off)
          gl.uniform4fv(u[`k${n}`], x.k); gl.uniform4fv(u[`w${n}`], x.w)
        }
        gl.uniform4fv(u.tint, tint)
        gl.uniform3f(u.mouse, m.x, m.y, m.on)
        gl.uniform2f(u.view, W, H); gl.uniform2f(u.solid, FULL.has(ka) ? 0 : 1, FULL.has(kb) ? 0 : 1)
        gl.uniform1f(u.t, t); gl.uniform1f(u.time, calm ? 0 : (now - start) / 1000); gl.uniform1f(u.flow, calm ? 0 : flow)
        gl.uniform1f(u.dpr, dpr); gl.uniform1f(u.far, Math.max(W, H) * 1.25)
        gl.uniform1f(u.intro, 1)
        gl.clear(gl.COLOR_BUFFER_BIT)
        if (!(ka === 'portrait' && kb === 'portrait')) gl.drawArrays(gl.POINTS, 0, count) // at rest there is only the photo
        const pic = ka === 'portrait' ? boxA : kb === 'portrait' ? boxB : null
        // Two lamps cross-fade from one section's light to the next.
        const from = slots[i]; const next = slots[Math.min(i + 1, slots.length - 1)]
        const move = ka !== kb || from !== next ? (from.turn < 1 ? 0 : t) : 0
        ;[[from, 1 - move], [next, from === next ? 0 : move]].forEach(([q, on]) => {
          const l = lamps[slots.indexOf(q) % 2]
          if (!q.light) { l.el.style.opacity = 0; return }
          const [color, x, y, big, bright, stuck] = q.light
          const now = color === 'tint' ? `rgb(${root.style.getPropertyValue('--world-tint') || '90 118 255'})` : `rgb(${color})`
          if (l.color !== now) l.el.style.color = l.color = now
          const r = stuck ? (q === from && from.turn < 1 ? boxA : q.el.getBoundingClientRect()) : null
          const u2 = r ? Math.min(r.width, r.height) / 1000 : Math.max(W, H) / 1000
          l.el.style.opacity = on * bright
          l.el.style.transform = `translate(${r ? r.left + r.width * x : W * x}px, ${r ? r.top + r.height * y : H * y}px) scale(${big * u2})`
        })
        if (pic && pic.bottom > 0 && pic.top < H) {
          gl.useProgram(ph)
          gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.enableVertexAttribArray(corner); gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0)
          const unit = Math.min(pic.width, pic.height)
          gl.uniform1i(pu.photo, 0)
          gl.uniform4f(pu.box, pic.left + pic.width / 2 - W / 2, H / 2 - pic.top - pic.height / 2, unit, unit)
          gl.uniform2f(pu.view, W, H)
          gl.uniform1f(pu.gone, ka === 'portrait' && kb !== 'portrait' ? t : 0); gl.uniform1f(pu.came, ka === 'portrait' ? 1 : t)
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
          // The quad borrowed one of the points' attribute slots: hand it back.
          bound.a = bound.b = null
          gl.useProgram(pr)
          gl.bindBuffer(gl.ARRAY_BUFFER, ids); gl.vertexAttribPointer(at.id, 1, gl.FLOAT, false, 0, 0)
        }
      }
      gsap.ticker.add(draw)
      const lost = (e) => { e.preventDefault(); gsap.ticker.remove(draw) }
      el.addEventListener('webglcontextlost', lost)
      return () => {
        gone = true
        clearTimeout(later)
        worker?.terminate()
        gsap.ticker.remove(draw)
        ro.disconnect()
        el.removeEventListener('webglcontextlost', lost)
        removeEventListener('pointermove', move); removeEventListener('pointerdown', move)
        root.removeEventListener('pointerleave', leave)
        root.style.removeProperty('--world-tint')
        delete root.dataset.world
      }
      }
    return () => { clearTimeout(wait); stop?.(); gl.getExtension('WEBGL_lose_context')?.loseContext() }
  }

  return <><div ref={back} className="world-back" aria-hidden="true"><i /><i /></div>{!plain && <canvas ref={canvas} aria-hidden="true" className="world" />}</>
}
