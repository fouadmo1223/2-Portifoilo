'use client'

import { useEffect, useRef, useState } from 'react'
import { GLYPHS } from './lens'

// The portrait, set in code characters by a small WebGL shader. Characters are chosen by brightness.
// The real photograph shows through only where the pointer has just been.
const TRAIL = 22
const PORTRAIT_GRID = [112, 70]
const FACE = (t) => [0.69 + 0.13 * Math.sin(t / 1300), 0.27 + 0.15 * Math.sin(t / 1900 + 1)]

const VERT = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}'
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

function glyphAtlas() {
  const c = document.createElement('canvas')
  c.width = GLYPHS.length * 40
  c.height = 64
  const x = c.getContext('2d')
  x.fillStyle = '#fff'
  x.font = '700 50px Consolas, "Cascadia Code", Menlo, monospace'
  x.textAlign = 'center'
  x.textBaseline = 'middle'
  ;[...GLYPHS].forEach((g, i) => x.fillText(g, i * 40 + 20, 34))
  return c
}

function program(gl) {
  const pr = gl.createProgram()
  for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) {
    const s = gl.createShader(type)
    gl.shaderSource(s, src)
    gl.compileShader(s)
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s))
    gl.attachShader(pr, s)
  }
  gl.linkProgram(pr)
  return pr
}

const DRAW = 1900 // how long the drawing takes, in ms

// place(width, height) returns the drawing's box in stage pixels: { left, top, w, h }.
// draw(width, height), when given, supplies the picture as a canvas instead of the photo.
export function CodePortrait({ place, alt, className = '', src = '/portrait/cut.webp', poster = '/portrait/code.webp', draw, stillClass = '', solid, cell, reach = 0.13, wander = FACE, onStart }) {
  const stage = useRef(null)
  const canvas = useRef(null)
  const [live, setLive] = useState(false)

  useEffect(() => {
    const el = stage.current
    let box = { left: 0, top: 0, w: 1, h: 1 }
    let W = 1
    let H = 1
    const layout = () => {
      W = el.clientWidth
      H = el.clientHeight
      box = place(W, H)
    }
    layout()
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const gl = canvas.current.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'high-performance' })
    if (!gl) {
      const only = new ResizeObserver(layout)
      only.observe(el)
      return () => only.disconnect()
    }

    let pr
    try { pr = program(gl) } catch (e) { console.error('[portrait]', e.message); return }
    gl.useProgram(pr)
    const quad = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, quad)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const at = gl.getAttribLocation(pr, 'p')
    gl.enableVertexAttribArray(at)
    gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0)
    const u = Object.fromEntries(['photo', 'glyphs', 'box', 'trail', 'aspect', 'time', 'intro', 'grid', 'solid'].map((n) => [n, gl.getUniformLocation(pr, n)]))
    const slots = [gl.createTexture(), gl.createTexture()]
    const texture = (unit, image) => {
      const t = slots[unit]
      gl.activeTexture(gl.TEXTURE0 + unit)
      gl.bindTexture(gl.TEXTURE_2D, t)
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image)
      for (const [k, val] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, val)
    }
    texture(1, glyphAtlas())
    gl.uniform1i(u.photo, 0)
    gl.uniform1i(u.glyphs, 1)
    gl.uniform4f(u.solid, ...(solid ?? [0, 0, 0, 0]))

    const resize = () => {
      if (!canvas.current) return // the page changed while something was still loading
      layout()
      const dpr = Math.min(window.devicePixelRatio || 1, W < 800 ? 1.75 : 1.5)
      canvas.current.width = Math.round(W * dpr)
      canvas.current.height = Math.round(H * dpr)
      gl.viewport(0, 0, canvas.current.width, canvas.current.height)
      gl.uniform4f(u.box, box.left / W, 1 - (box.top + box.h) / H, box.w / W, box.h / H)
      gl.uniform2f(u.grid, ...(cell ? cell(box.w, box.h) : PORTRAIT_GRID))
      if (draw) texture(0, draw(box.w, box.h))
      gl.uniform1f(u.aspect, W / H)
    }

    const pts = new Float32Array(TRAIL * 3).fill(9).map((x, i) => (i % 3 === 2 ? 0 : x))
    const p = { x: 0.6, y: 0.6, cx: 0.6, cy: 0.6, on: false, last: -1e9 }
    const move = (e) => {
      const r = el.getBoundingClientRect()
      p.x = (e.clientX - r.left) / r.width
      p.y = 1 - (e.clientY - r.top) / r.height
      p.on = true
      p.last = performance.now()
    }
    const leave = () => { p.on = false }
    const area = el.closest('[data-portrait-area]') ?? el
    area.addEventListener('pointermove', move, { passive: true })
    area.addEventListener('pointerdown', move, { passive: true })
    area.addEventListener('pointerleave', leave)

    let raf = 0
    let prev = 0
    let start = 0
    let visible = true
    let ready = false
    let gone = false
    const frame = (now) => {
      raf = visible ? requestAnimationFrame(frame) : 0
      if (!ready) return
      if (!start) { start = now; onStart?.() }
      const dt = Math.min(0.05, (now - prev) / 1000)
      prev = now
      // Left alone, the reveal wanders over the face so the effect explains itself.
      if (now - p.last > 3500 && !calm) {
        const [wx, wy] = wander(now)
        p.x = (box.left + box.w * wx) / W
        p.y = 1 - (box.top + box.h * wy) / H
        p.on = true
      }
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
      gl.uniform3fv(u.trail, pts)
      gl.uniform1f(u.time, calm ? 1 : (now / 1000) % 1000)
      gl.uniform1f(u.intro, calm ? 1 : Math.min(1, (now - start) / DRAW))
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }

    const begin = () => {
      if (gone) return
      resize()
      ready = true
      setLive(true)
    }
    if (draw) document.fonts.ready.then(begin)
    else {
      const image = new window.Image()
      image.src = src
      image.decode().then(() => { if (!gone) { texture(0, image); begin() } }).catch(() => {})
    }
    const ro = new ResizeObserver(resize)
    ro.observe(el)
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      if (visible && !raf) { prev = performance.now(); raf = requestAnimationFrame(frame) }
    })
    io.observe(el)
    return () => {
      gone = true
      visible = false
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      area.removeEventListener('pointermove', move)
      area.removeEventListener('pointerdown', move)
      area.removeEventListener('pointerleave', leave)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [place, src, draw])

  return (
    <div ref={stage} role="img" aria-label={alt} className={`[container-type:size] ${className}`}>
      {/* A ready-made picture of the same drawing. It fades in only if the live one has not started (no WebGL, no script). */}
      {!draw && <img src={poster} alt="" fetchPriority="high" className={`portrait-still pointer-events-none absolute max-w-none ${stillClass} ${live ? 'invisible' : ''}`} />}
      <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 size-full" />
    </div>
  )
}
