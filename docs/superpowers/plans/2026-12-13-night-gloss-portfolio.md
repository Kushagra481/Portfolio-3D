# Night Gloss Portfolio Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build Kushagra Shukla's portfolio as a static Next.js site with one persistent dark, glossy R3F scene scrubbed by scroll, plus a plain `/resume` page.

**Architecture:** All copy lives in `src/content.ts` (typed, unit-tested against the brief's rules). Pages render real HTML from it; a client-only `<Stage>` canvas is dynamically imported after first paint and reads a single scroll progress value (Lenis + GSAP ScrollTrigger) to blend between per-chapter objects. Reduced-motion / no-WebGL users get static per-chapter stills.

**Tech Stack:** Next 16 (`output: 'export'`), React 19, TypeScript, @react-three/fiber 9, @react-three/drei 10, three 0.187, GSAP 3.15 ScrollTrigger, Lenis 1.3, Vitest; screenshots with the preinstalled `playwright` module.

**Spec:** `docs/superpowers/specs/2026-12-13-portfolio-design.md`

## Global Constraints
- Colours: ground `#0D0E11`, text `#ECECE6`, secondary `#9A9A93`, accent `#FF6A3D` only.
- Fonts: Bricolage Grotesque + Geist Mono (mono only for real numbers). Self-hosted via `next/font/google`.
- No phone number anywhere. Amari: "In progress", no code link, never link the `SLAM` repo.
- Explanatory 3D labelled "Illustration". Copy first person, short, every claim has a number or link.
- Aether: "predicts rule-defined cascades"; live link note "first load takes about a minute"; fire alerts "not in the live deployment".
- DPR ≤ 2; loop paused when hidden; canvas lazy-loaded; scroll never hijacked.
- Banned: purple/blue gradients, neon glow, glassmorphism, card grids, fade-up on every block, typewriter, skill bars, emoji, Inter/Poppins/Space Grotesk.

## Review Focus
1. JS disabled / WebGL fails to init: all content still readable, no blank hero → test: HTML of `/` contains name, intro and all project titles without the canvas.
2. `prefers-reduced-motion`: no animated canvas, static still shown → Playwright check with `reducedMotion: 'reduce'` finds `[data-still]` and no running loop.
3. Phone width 390: no horizontal overflow, text not covered by 3D → Playwright `scrollWidth <= 390`.
4. Fast scroll up/down: scene state follows progress both ways (reversible) → progress→chapter mapping unit test covers 0, boundaries, 1 and values outside [0,1].
5. Keyboard: every link reachable with visible focus → Playwright tab-walk counts focusable links equal to rendered links.

---

### Task 1: Scaffold + content.ts
**Files:** Create `package.json`, `next.config.ts`, `tsconfig.json`, `src/content.ts`, `src/content.test.ts`, `vitest.config.ts`.
**Produces:** `content` object: `person`, `links`, `openSource[] {repo, number, title, state: 'merged'|'open', date?: string, url}`, `experience[]`, `projects[] {id: 'synapse'|'aether'|'amari', title, status: 'shipped'|'in-progress', blurb, stats[] {value, label}, links[] {label, href, note?}, story?}`, `achievements`, `chapters[] {id, title}`.
- [ ] Test: exactly 3 projects with ids synapse/aether/amari; amari status in-progress and no link containing `github`; no string anywhere matches `/\d{10}/` or `8290501512`; no href contains `/SLAM`; PR states match: 1228,1326,1429,1466 merged, 1518,1482 open, cuopt 2431 open; Aether stats include `0.962` and `0.925`.
- [ ] Run `npx vitest run` → FAIL, implement content, → PASS. Commit.

### Task 2: `/resume`
**Files:** Create `src/app/layout.tsx`, `src/app/globals.css`, `src/app/resume/page.tsx`.
- [ ] Plain one-page semantic HTML from `content`, print stylesheet, link back to `/`. `next build` emits `out/resume.html` containing "Kushagra Shukla" and "SmoothedTVPrior" and no phone number (checked by `scripts/check-build.mjs`). Commit.

### Task 3: Home HTML shell + scroll progress
**Files:** `src/app/page.tsx`, `src/components/Chapters.tsx`, `src/lib/progress.ts` (+ test).
**Produces:** `chapterAt(p: number): {index: number, local: number}` (clamps p to [0,1], 6 chapters), `useScrollProgress()` store (`getProgress(): number`) fed by Lenis + ScrollTrigger.
- [ ] Unit test for `chapterAt` at −0.1, 0, 0.1666…, 0.5, 1, 1.2. Implement. Chapters render as real sections with ids. Commit.

### Task 4: Stage (vertical slice: hero + Amari)
**Files:** `src/components/stage/Stage.tsx` (Canvas, DPR [1,2], frameloop paused when hidden), `HeroBlob.tsx` (GLSL displacement via `onBeforeCompile` on MeshPhysicalMaterial, cursor lean), `AmariCloud.tsx` (instanced ellipsoids, edge points still jittering), `CameraRig.tsx`, `src/components/StageLoader.tsx` (`dynamic(..., {ssr:false})`, mounts after idle; reduced-motion/no-WebGL → `<img data-still>`).
- [ ] Playwright screenshots `/` at 1440×900 and 390×844 (hero and Amari scrolled), zero console errors. **STOP for approval.**

### Task 5–9 (after approval): Open source (λ slider + LP polytope), Experience (fusion, gate, graph), Synapse + Aether, Achievements + Contact, then critique/animate/audit/optimize/polish and the metrics report.
