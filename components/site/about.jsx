import { Cut } from '@/components/motion/cut'
import { Numbers } from './numbers'

// Who I am, beside the world as seen from Mansoura, then the numbers I can explain.
export function About({ c, profile, job, numbers, facts }) {
  const rows = [
    ...(job ? [[facts.now, job.company]] : []),
    ...profile.education.slice(0, 2).map((e, i) => [i ? '' : c.studied, e.place]),
    [facts.front, <bdi key="f">React, Next.js, React Native</bdi>],
    [facts.back, <bdi key="b">Node, Nest, MongoDB, PostgreSQL</bdi>],
    [facts.auto, <bdi key="a">n8n, RAG, WhatsApp bots</bdi>],
  ]
  return (
    <section id="about" className="me" aria-labelledby="about-title">
      <div className="wrap me-grid">
        <div className="me-text">
          <Cut id="about-title" text={c.title} className="t-big" />
          {c.text.map((p, i) => <p key={i} className={`t-read ${i ? 'text-soft' : ''}`}>{p}</p>)}
          <dl>{rows.map(([k, v], i) => <div key={i}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
        </div>
        <div className="me-world" data-shape="globe" role="img" aria-label={c.globe} />
      </div>
      <Numbers c={numbers} />
    </section>
  )
}
