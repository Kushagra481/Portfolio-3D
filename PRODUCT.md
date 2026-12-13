# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Next.js static export, TypeScript, React Three Fiber, drei, GSAP ScrollTrigger, Lenis, custom GLSL for particles. Postprocessing only where it earns its cost. Splats: compare drei `<Splat>` with Spark. (User-specified.)

## Users

Primary: ML/research hiring managers, research-lab leads and open-source maintainers checking an AI/ML undergrad for internships and research roles. They arrive from a resume, a GitHub PR or LinkedIn, often on a laptop between other tabs, sometimes on a phone. Their job is to answer "is this person's work real and good?" in under a minute. Secondary: recruiters who need a plain one-page view (`/resume`).

## Product Purpose

The personal site of Kushagra Shukla (AI/ML undergrad, SRM KTR, class of 2027). It proves the work with links and numbers, and the form itself (a SLAM run) shows that he builds 3D vision systems. Success: a visitor follows one PR or project link, or opens `/resume`.

## Positioning

The site is a SLAM run through his work: one persistent point cloud, the camera moving along a trajectory, each keyframe a chapter, the particles converging on each subject like an optimisation. Amari (Gaussian Splatting SLAM, in progress) is his actual research subject, so the form is evidence, not decoration.

## Operating Context

Scroll-driven, scrubbed and reversible, never hijacked. A top-down trajectory map is the only nav. Text must be readable before WebGL loads. `/resume` is linked from the first screen.

## Capabilities and Constraints

- Chapters (keyframes): 0 Hero, 1 Open source, 2 Experience, 3 Projects (exactly three), 4 Achievements, 5 Contact.
- Explanatory visuals are labelled "illustration". No patient images, no harmful content.
- Amari: IN PROGRESS everywhere, no code link, never link the `SLAM` repo. The trajectory must be real (`assets/traj.txt` + TUM fr1/xyz ground truth); never faked.
- Budgets: LCP < 2.5 s, 60 fps laptop, 30+ fps mid-range phone, DPR ≤ 2, loop paused when hidden, phone gets its own composition with fewer particles, prefers-reduced-motion / no WebGL get static frames, keyboard navigable, Lighthouse a11y ≥ 95.
- No phone number on the site.

## Brand Commitments

- Copy: first person, short. Every claim has a number or a link. No "passionate developer" copy.
- Colour encodes data (depth, error) and nothing else, plus one link accent.
- Two typefaces at most; mono only for real numbers.
- Banned: purple/blue gradients, neon glow on black, glassmorphism, bento/card grids, particle-network backgrounds, typewriter intros, skill bars, logo walls, floating laptops, emoji, Inter/Poppins/Space Grotesk, fade-up on every block, fake terminals or telemetry.

## Evidence on Hand

Content block in the build brief is the single source of truth (overrides resume.pdf and READMEs). Verified 2026-12-13 via GitHub search:
- deepinv #1228 RecoveryCoefficient: merged. #1326 SmoothedTVPrior: merged. #1429 rcParams leak fix: merged. #1466 dtype fix: merged. #1518 AnatomicalPrior: open. #1482 Levin2009 deblurring dataset: open.
- NVIDIA/cuopt #2431 "Write the LP user problem file before any early return": open. Visual is an LP feasible-region illustration, not vehicle routing.
- Aether README: 5,629 events, 1,822 links, 583 chains; 0.962 / 0.925 ROC-AUC; notebook design 0.557 under fixed eval; label leak found (relation input revealed label). Fire alert model exists with ESP32 mesh firmware but is not in the live deployment. Live link sleeps (~1 min first load).
- Synapse README: no headline metric shown; link repo and eval method.

Missing (do not fabricate): `resume.pdf`, `assets/traj.txt`, TUM fr1/xyz `groundtruth.txt`, `assets/scene.splat`.

## Product Principles

1. The form is evidence: every visual is real data or labelled illustration.
2. Numbers and links over adjectives.
3. Content first, WebGL second: nothing important lives only in the canvas.
4. Honest state: merged vs open, in progress, sleeping servers, all said plainly.

## Accessibility & Inclusion

WCAG AA, keyboard navigable, reduced-motion static frames, Lighthouse a11y ≥ 95.
