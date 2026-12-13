import { describe, expect, it } from 'vitest';
import { content } from './content';

const all = JSON.stringify(content);

describe('content rules from the brief', () => {
  it('has exactly three projects: synapse, aether, amari', () => {
    expect(content.projects.map((p) => p.id)).toEqual(['synapse', 'aether', 'amari']);
  });

  it('marks Amari in progress with no code link', () => {
    const amari = content.projects.find((p) => p.id === 'amari')!;
    expect(amari.status).toBe('in-progress');
    expect((amari.links as readonly { href: string }[]).some((l) => l.href.includes('github'))).toBe(false);
  });

  it('never shows a phone number or the SLAM repo', () => {
    expect(all).not.toMatch(/8290501512/);
    expect(all).not.toMatch(/\b\d{10}\b/);
    expect(all).not.toMatch(/\/SLAM\b/i);
  });

  it('reports verified PR states', () => {
    const state = (n: number) => content.openSource.find((p) => p.number === n)?.state;
    for (const n of [1228, 1326, 1429, 1466]) expect(state(n)).toBe('merged');
    for (const n of [1518, 1482, 2431]) expect(state(n)).toBe('open');
  });

  it('keeps Aether honest', () => {
    const aether = content.projects.find((p) => p.id === 'aether')!;
    const values = aether.stats.map((s) => s.value);
    expect(values).toContain('0.962');
    expect(values).toContain('0.925');
    expect(JSON.stringify(aether)).toMatch(/rule-defined cascades/);
    expect(JSON.stringify(aether)).toMatch(/about a minute/);
    expect(JSON.stringify(aether)).toMatch(/not in the live deployment/);
  });

  it('defines six chapters in order', () => {
    expect(content.chapters.map((c) => c.id)).toEqual([
      'hero', 'open-source', 'experience', 'projects', 'achievements', 'contact',
    ]);
  });
});
