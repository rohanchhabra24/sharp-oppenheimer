# Project: Quantum Explainer UI/UX Fixes

## Architecture
- Frontend application built with Vite, HTML, CSS, Three.js, GSAP (ScrollTrigger), and Lenis.
- UI elements styled via CSS files in `src/styles/`.
- Interactive scroll animations managed via `src/animations.js` and `src/main.js`.
- Modals and pop-ups managed via `src/modal.js`.

## Code Layout
- `index.html`: Main HTML entry point.
- `src/main.js`: Main JS entry point.
- `src/animations.js`: Contains GSAP and ScrollTrigger animation logic.
- `src/modal.js`: Contains modal/pop-up logic.
- `src/styles/index.css`: General layout and styles.
- `src/styles/v2-additions.css`: Additional styling rules.

## Milestones
| # | Name | Scope | Dependencies | Status |
|---|------|-------|-------------|--------|
| 1 | Exploration | Analyze overflow in `#reveal-card` and hidden content in Sections 5, 7, 9 | none | DONE |
| 2 | Implementation | Implement CSS/JS fixes for pop-up overflow and scroll triggers | Exploration | DONE |
| 3 | Verification | Validate with Reviewer and Challenger agents | Implementation | DONE |
| 4 | Forensic Audit | Verify integrity of all changes with Forensic Auditor | Verification | DONE |

## Interface Contracts
- Modals/reveal cards should be scrollable internally when height exceeds viewport.
- Sections 5, 7, and 9 must transition correctly to visible/opacity: 1 when scrolled into view.
