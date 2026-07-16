# Context: Quantum Explainer UI/UX Fixes

## Project Overview
The "Quantum Explainer" website has two main UI/UX issues:
1. The pop-up box (`#reveal-card`) that appears when clicking the question mark overflows off the screen on smaller/standard viewports. It must have a height constraint (e.g., `max-height: 90vh; overflow-y: auto;`) and scrollable internal content.
2. The content inside "Common Misconceptions" (Section 7), "Glossary of Terms" (Section 9), and "Where it's actually being used" (Section 5) is not visible. This is likely due to GSAP ScrollTrigger, CSS opacity, or layout styles hiding this content.

## Technical Stack
- Build Tool: Vite
- CSS: `src/styles/index.css`, `src/styles/v2-additions.css`
- Libraries: GSAP (with ScrollTrigger), Three.js, Lenis (smooth scroll)
- Source files:
  - `index.html`
  - `src/main.js`
  - `src/animations.js`
  - `src/modal.js`
  - `src/blochSphere.js`
  - `src/chandelier.js`
  - `src/childParticles.js`
  - `src/industryMap.js`
  - `src/tracker.js`
