# Portfolio design: "Night gloss"

Date: 2026-12-13. Status: awaiting approval.

## Intent
Kushagra Shukla's personal site. Hiring managers, research leads and maintainers should leave convinced the work is real (links, PR states, numbers) and remember the site as a cinematic 3D piece (Lusion-level craft). Success: a visitor opens a PR/project link or `/resume`.

## Decisions already made (by Kushagra)
- Direction F "Night gloss" chosen from stills (`docs/directions/F-night-gloss-*.png`).
- SLAM-run concept dropped ("not necessary, anything cool looking works"). No trajectory map, no `traj.txt`, no splat scene needed.
- Content block from the original brief stays the single source of truth; invent nothing. Proposals accepted: deepinv #1482 shown as open; cuOpt #2431 shown as open with an LP illustration (not vehicle routing); Aether fire alerts described as "firmware + model, not in the live deployment"; no headline number for Synapse.
- Stack: Next.js static export, TypeScript, React Three Fiber, drei, GSAP ScrollTrigger, Lenis, custom GLSL.

## Goals
- One persistent full-screen WebGL canvas behind the page. Each chapter has one glossy hero object; scroll scrubs the camera and morphs between them (reversible, never hijacks scroll).
- Cursor gives life: the hero form leans toward the pointer; objects respond to hover.
- Text is real HTML, readable before WebGL loads.

## Non-goals
- No blog, no CMS, no contact form (mailto only), no deployment until asked.

## Anti-goals (would make it a failure even if it works)
- Looking like a template: card grids, glassmorphism, neon glow, gradient text, fade-up on every block, typewriter intro, skill bars, logo walls, emoji.
- Any claim without a number or link; any faked data.
- A slow or janky first load.

## World
- Ground `#0D0E11`, text `#ECECE6`, secondary `#9A9A93`, one accent orange `#FF6A3D` (links, highlights, the "fault"/residual marks in illustrations). Materials: glossy black ceramic (clearcoat), satin orange, porcelain white, a little chrome.
- Type: Bricolage Grotesque (display + text), Geist Mono only for real numbers. Self-hosted via `next/font`.
- Huge faint display words behind the 3D (as in the hero still).

## Chapters (one scroll each, object morphs between)
| # | Chapter | 3D object (all labelled "illustration" where explanatory) | Content |
|---|---|---|---|
| 0 | Hero | Morphing black gloss blob (GLSL noise displacement), orange + white satellites, leans to cursor | Name, one-line intro, Résumé link (first screen) |
| 1 | Open source | Blob surface goes noisy; a λ slider smooths it (TV-regulariser illustration). Then an LP polytope with an orange path along its edges for cuOpt | deepinv PR list with true states/dates; cuOpt #2431 open |
| 2 | Experience | Three small objects: two halves fusing into one sphere (Dual-View SkinNet), two streams of beads into a ring gate (moderation), a node graph with a few orange faulty nodes (Android bugs) | Three roles with numbers |
| 3 | Projects | Synapse: scattered bits condensing into one orange core. Aether: dark globe with orange cascade arcs drawing in. Amari: cloud of Gaussian ellipsoids, still settling at its edges; "In progress" | Exactly three; Aether leak story + live-link wake note; Amari no code link |
| 4 | Achievements | Objects recede; quiet typographic list | Hackathons, LeetCode, Kaggle, certs, memberships |
| 5 | Contact | Blob returns, calm | Email, GitHub, LinkedIn, LeetCode, Résumé |

## Navigation
Top bar: name (home), chapter links, Résumé. A small chapter index (0–5) at the right edge shows position; both keyboard reachable.

## Performance and access
- LCP is the HTML hero text; canvas is dynamically imported after first paint. DPR capped at 2; render loop paused when tab hidden or canvas off-screen.
- Phone: own composition (object above text), lower geometry detail and instance counts.
- `prefers-reduced-motion` or no WebGL: pre-rendered still per chapter (PNG/AVIF) in place of the canvas.
- Postprocessing: none by default; add only a subtle film grain/vignette if it measurably helps.
- `/resume`: plain one-page HTML from the same `content.ts`, print-friendly, linked from the first screen; links `resume.pdf` once you add it.
- Keyboard navigable, visible focus, Lighthouse a11y ≥ 95, LCP < 2.5 s, 60 fps laptop / 30+ fps mid phone.

## Approaches considered
1. **One persistent R3F canvas, objects morph between chapters (chosen).** Most cinematic, matches Lusion; harder to keep fast, solved with lazy load + LOD.
2. One canvas per chapter, mounted on scroll. Simpler, but objects pop in/out and GPU contexts churn.
3. Pre-rendered video scrubbed by scroll. Gorgeous and cheap at runtime, but heavy downloads and no real interactivity.

## Build order
1. `content.ts` + `/resume`.
2. Vertical slice: Hero + Amari chapter; Playwright screenshots at 1440 and 390; stop for your review.
3. Remaining chapters one at a time with screenshots.
4. Critique, motion, audit, performance and polish passes; report fps, LCP, Lighthouse, console errors, link check. Deploy only when asked.

## Left to the builder
Exact shader noise, camera paths, easing, object geometry detail, and copy edits within the content rules.

## Still missing from you
`resume.pdf` (the `/resume` page works without it; the download link appears when added).
