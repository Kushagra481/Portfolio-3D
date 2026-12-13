import { content } from '@/content';
import type { Project } from '@/content';
import { LambdaSlider } from './LambdaSlider';
import s from './site.module.css';

const { person, links, openSource, experience, projects, achievements } = content;

const base = process.env.NEXT_PUBLIC_BASE_PATH ?? '';
/** Reduced-motion / no-WebGL frame for a stop; only fetched when html.still-mode is set. */
const still = (id: string) =>
  ({ '--still-d': `url(${base}/stills/${id}-d.jpg)`, '--still-p': `url(${base}/stills/${id}-p.jpg)` }) as React.CSSProperties;

function Stats({ items }: { items: readonly { value: string; label: string }[] }) {
  return (
    <dl className={s.stats}>
      {items.map((x) => (
        <div key={x.label}>
          <dt className="num">{x.value}</dt>
          <dd>{x.label}</dd>
        </div>
      ))}
    </dl>
  );
}

function ProjectStop({ p, index }: { p: Project; index: number }) {
  return (
    <section className={s.stop} data-stop={3 + index} id={p.id} style={still(p.id)} aria-labelledby={`${p.id}-h`}>
      <div className={s.col}>
        <h3 id={`${p.id}-h`} className={s.title}>
          {p.title}
          {p.status === 'in-progress' && <span className={s.tag}>In progress</span>}
        </h3>
        <p className={s.body}>{p.blurb}</p>
        {p.story && <p className={s.body}>{p.story}</p>}
        {p.stats.length > 0 && <Stats items={p.stats} />}
        <ul className={s.notes}>{p.notes.map((n) => <li key={n}>{n}</li>)}</ul>
        {p.links.length > 0 && (
          <p className={s.cta}>
            {p.links.map((l) => (
              <span key={l.href}>
                <a href={l.href}>{l.label}</a>
                {l.note && <span className={s.note}> {l.note}</span>}
              </span>
            ))}
          </p>
        )}
        <p className={s.illus}>Illustration{p.id === 'amari' ? ': a Gaussian map still settling at its edges.' : '.'}</p>
      </div>
    </section>
  );
}

export function Sections() {
  return (
    <>
      <section className={`${s.stop} ${s.hero}`} data-stop={0} id="hero" style={still("hero")} aria-labelledby="hero-h">
        <span className={s.giant} aria-hidden="true" data-text={"Kushagra\nShukla"} />
        <div className={s.heroCopy}>
          <h1 id="hero-h" className={s.name}>{person.name}</h1>
          <p className={s.intro}>
            I study AI/ML at {person.school}, class of <span className="num">{person.classOf}</span>. I write reconstruction code for{' '}
            <a href="https://github.com/deepinv/deepinv">deepinv</a> and I&apos;m building a Gaussian Splatting SLAM.
          </p>
          <p className={s.heroLinks}>
            <a className="acc" href={links.resume.href}>Résumé</a>
            <a href={links.github.href}>GitHub</a>
            <a href={links.email.href}>Email</a>
          </p>
          <p className={s.heroSide}>
            <span className="num">{openSource.filter((p) => p.repo === 'deepinv/deepinv' && p.state === 'merged').length}</span> merged PRs in deepinv
            <br />CGPA <span className="num">{person.cgpa}</span>
          </p>
        </div>

      </section>

      <section className={s.stop} data-stop={1} id="open-source" style={still("open-source")} aria-labelledby="os-h">
        <div className={s.col}>
          <h2 id="os-h" className={s.title}>Open source</h2>
          <p className={s.body}>Most of my open-source work is in deepinv, a PyTorch library for inverse problems in imaging.</p>
          <LambdaSlider />
          <ol className={s.prs}>
            {openSource.map((p) => (
              <li key={p.url}>
                <a href={p.url}><span className="num">#{p.number}</span> {p.title}</a>
                <span className={s.prMeta}>
                  {p.repo} · <span className={p.state === 'merged' ? s.merged : s.open}>{p.state}</span>
                  {'date' in p && p.date ? <> <span className="num">{p.date}</span></> : null}
                </span>
                <span className={s.prDetail}>{p.detail}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className={s.stop} data-stop={2} id="experience" style={still("experience")} aria-labelledby="exp-h">
        <div className={s.col}>
          <h2 id="exp-h" className={s.title}>Experience</h2>
          {experience.map((r) => (
            <article key={r.id} className={s.role}>
              <h3>{r.title}, {r.org} <span className={s.period}>{r.period}</span></h3>
              <p className={s.body}>{r.summary}</p>
              <Stats items={r.stats} />
              <p className={s.detail}>{r.detail}</p>
            </article>
          ))}
        </div>
      </section>

      <div id="projects">
        <h2 className="sr-only">Projects</h2>
        {projects.map((p, i) => <ProjectStop key={p.id} p={p} index={i} />)}
      </div>

      <section className={s.stop} data-stop={6} id="achievements" aria-labelledby="ach-h">
        <div className={s.col}>
          <h2 id="ach-h" className={s.title}>Achievements</h2>
          <dl className={s.stats}>
            {achievements.wins.map((w) => (
              <div key={w.label}>
                <dt className="num">{w.value}</dt>
                <dd>{'href' in w ? <a href={w.href}>{w.label}</a> : w.label}</dd>
              </div>
            ))}
          </dl>
          <p className={s.detail}>{achievements.certifications.join(' · ')}</p>
          <p className={s.detail}>{achievements.community.join(' · ')}</p>
        </div>
      </section>

      <section className={`${s.stop} ${s.contact}`} data-stop={7} id="contact" style={still("contact")} aria-labelledby="contact-h">
        <div className={s.col}>
          <h2 id="contact-h" className={s.title}>Say hello</h2>
          <p className={s.body}><a className={s.mail} href={links.email.href}>shuklakushagra678@gmail.com</a></p>
          <p className={s.heroLinks}>
            <a href={links.github.href}>GitHub</a>
            <a href={links.linkedin.href}>LinkedIn</a>
            <a href={links.leetcode.href}>LeetCode</a>
            <a className="acc" href={links.resume.href}>Résumé</a>
          </p>
        </div>
      </section>
    </>
  );
}
