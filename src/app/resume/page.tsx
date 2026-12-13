import type { Metadata } from 'next';
import Link from 'next/link';
import { content } from '@/content';
import s from './resume.module.css';

export const metadata: Metadata = { title: 'Résumé · Kushagra Shukla' };

const { person, links, openSource, experience, projects, achievements } = content;

export default function Resume() {
  return (
    <main className={s.page}>
      <Link className={s.back} href="/">← Back to the site</Link>
      <header className={s.head}>
        <h1>{person.name}</h1>
        <p>
          {person.role}, {person.school}. Class of <span className="num">{person.classOf}</span>, CGPA{' '}
          <span className="num">{person.cgpa}</span>.
        </p>
        <ul className={s.links}>
          {[links.email, links.github, links.linkedin, links.leetcode].map((l) => (
            <li key={l.href}><a href={l.href}>{l.label === 'Email' ? 'shuklakushagra678@gmail.com' : l.label}</a></li>
          ))}
        </ul>
      </header>

      <section className={s.section} aria-labelledby="r-os">
        <h2 id="r-os">Open source</h2>
        {openSource.map((p) => (
          <div className={s.item} key={p.url}>
            <div className={s.row}>
              <h3><a href={p.url}>{p.repo} <span className="num">#{p.number}</span></a>: {p.title}</h3>
              <span className={s.state}>{p.state}{'date' in p && p.date ? <> <span className="num">{p.date}</span></> : null}</span>
            </div>
            <p>{p.detail}</p>
          </div>
        ))}
      </section>

      <section className={s.section} aria-labelledby="r-exp">
        <h2 id="r-exp">Experience</h2>
        {experience.map((r) => (
          <div className={s.item} key={r.id}>
            <div className={s.row}><h3>{r.title}, {r.org}</h3><span className={s.meta}>{r.period}</span></div>
            <p>{r.summary} {r.stats.map((x, i) => <span key={x.label}>{i ? ', ' : ''}<span className="num">{x.value}</span> {x.label}</span>)}.</p>
            <p className={s.meta}>{r.detail}</p>
          </div>
        ))}
      </section>

      <section className={s.section} aria-labelledby="r-proj">
        <h2 id="r-proj">Projects</h2>
        {projects.map((p) => (
          <div className={s.item} key={p.id}>
            <div className={s.row}>
              <h3>{p.title}{p.status === 'in-progress' && <span className={s.tag}>In progress</span>}</h3>
              <span className={s.meta}>{p.links.map((l, i) => <span key={l.href}>{i ? ' · ' : ''}<a href={l.href}>{l.label}</a></span>)}</span>
            </div>
            <p>{p.blurb}</p>
            {'story' in p && p.story && <p>{p.story}</p>}
            {p.stats.length > 0 && (
              <p className={s.meta}>{p.stats.map((x, i) => <span key={x.label}>{i ? ' · ' : ''}<span className="num">{x.value}</span> {x.label}</span>)}</p>
            )}
          </div>
        ))}
      </section>

      <section className={s.section} aria-labelledby="r-ach">
        <h2 id="r-ach">Achievements</h2>
        <p>{achievements.wins.map((w, i) => <span key={w.label}>{i ? ' · ' : ''}<span className="num">{w.value}</span> {w.label}</span>)}</p>
        <p className={s.meta} style={{ marginTop: 6 }}>{achievements.certifications.join(' · ')}</p>
        <p className={s.meta} style={{ marginTop: 6 }}>{achievements.community.join(' · ')}</p>
      </section>
    </main>
  );
}
