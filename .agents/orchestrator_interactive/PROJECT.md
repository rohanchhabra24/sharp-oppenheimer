# Project: Quantum Explainer Interactive Features

## Architecture
- Frontend application built with Vite, HTML, CSS, Three.js, GSAP (ScrollTrigger), and Lenis.
- Modern CSS variables used for styling, maintaining glassmorphic visual style.
- Interactive features built using Web standards (WebGL via Three.js, custom canvas/SVG, GSAP, and native JS).

## Code Layout
- `index.html`: Main HTML entry point.
- `src/main.js`: Main JS entry point and initialization logic.
- `src/animations.js`: Scroll Trigger setup.
- `src/blochSphere.js`: Bloch Sphere Three.js logic.
- `src/childParticles.js`: Child particle thinking simulation.
- `src/industryMap.js`: Interactive industry nodes/cards.
- `src/styles/index.css`: General styling and utility variables.
- `src/styles/v2-additions.css`: Additional styling for widgets, cards, and pages.

## Milestones
| # | Name | Scope | Dependencies | Status |
|---|------|-------|-------------|--------|
| 1 | Chapter 1 & 2 Features | Hero Title Morph, Toggleable Analogy Switch, Born Rule Tap-to-Collapse | none | IN_PROGRESS |
| 2 | Chapter 3 Core Features (Part 1) | Mini Bloch Sphere controls/readouts, Superposition Sandbox, Entanglement Correlator snap | Chapter 1 & 2 | PLANNED |
| 3 | Chapter 3 Core Features (Part 2) | Interference Playground, Tiny Circuit Builder | Chapter 3 Core 1 | PLANNED |
| 4 | Chapter 4 & 4.6 Features | Filterable Hardware Cards, Coherence-Time Race, Annealer vs Universal Toggle, Hover-Map | Chapter 3 Core 2 | PLANNED |
| 5 | Chapter 5 Features | Animated QUBO Visualization, Shor's Clock Animation, Harvest Now Timeline | Chapter 4 | PLANNED |
| 6 | Chapter 6 & 7 Features | Scrubbable Roadmap Timeline, NISQ vs FTQC Noise, Quiz Cards | Chapter 5 | PLANNED |
| 7 | Chapter 8, 9 & Site-wide | T/F Gamified Flip Cards, Hover-Linked Terms, Ambient Audio, Accessibility & Mobile Fallbacks | Chapter 6 & 7 | PLANNED |

## Interface Contracts
- All interactive features must strictly use existing CSS variables (e.g. `var(--collapse-amber)`, `var(--signal-cream)`, `var(--muted-slate)`).
- Accessibility: Ensure `@media (prefers-reduced-motion: reduce)` is respected for all animations and JS transitions.
- Mobile-first responsiveness: Complex 3D components must gracefully degrade to 2D canvas/SVG or static elements on small viewports.
- Code changes must build clean (`npm run build`).
