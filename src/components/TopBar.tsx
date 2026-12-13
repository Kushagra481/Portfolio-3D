import { content } from '@/content';
import s from './site.module.css';

export function TopBar() {
  return (
    <header className={s.top}>
      <a className={s.brand} href="#hero">{content.person.name}</a>
      <nav aria-label="Sections" className={s.nav}>
        <a href="#open-source">Open source</a>
        <a href="#experience">Experience</a>
        <a href="#projects">Projects</a>
        <a href="#contact">Contact</a>
        <a className="acc" href={content.links.resume.href}>Résumé</a>
      </nav>
    </header>
  );
}
