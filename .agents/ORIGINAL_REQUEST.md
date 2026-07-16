# Original User Request

## Initial Request — 2026-07-14T21:38:43+05:30

# Teamwork Project Prompt — Draft

> Status: Launched
> Goal: Craft prompt → get user approval → delegate to teamwork_preview

Fix UI and UX issues in the Quantum Explainer website, specifically making the question-mark pop-up scrollable and fixing the visibility of content in the Industry, Misconceptions, and Glossary sections.

Working directory: /Users/rohanchhabra/Documents/antigravity/sharp-oppenheimer

Integrity mode: demo

## Requirements

### R1. Fix Pop-up Overflow
The pop-up box (`#reveal-card`) that appears when clicking the question mark must not overflow off the screen. Its internal content must be scrollable if it exceeds the viewport height.

### R2. Fix Content Visibility
The content inside "Common Misconceptions", "Glossary of Terms", and "Where it's actually being used" must be visible on the screen. Resolve any GSAP ScrollTrigger, CSS opacity, or layout issues hiding this content.

## Acceptance Criteria

### UI/UX Fix Verification (Agent-as-Judge)
- [ ] An independent auditing agent verifies that `#reveal-card` has a maximum height constraint (e.g., `max-height: 90vh; overflow-y: auto;`) allowing inner scrolling.
- [ ] An independent auditing agent verifies that the GSAP scroll triggers and CSS styles for sections 5, 7, and 9 correctly transition elements to `opacity: 1` when in the viewport.
- [ ] The auditing agent runs a local build (`npm run build`) and confirms it compiles without errors.

## Follow-up — 2026-07-14T22:04:39+05:30

# Teamwork Project Prompt — Draft

> Status: Launched
> Goal: Craft prompt → get user approval → delegate to teamwork_preview

Systematically implement the interactive features and animations outlined in the interactive features brainstorm analysis, adding them to the Quantum Explainer website one by one while preserving the existing UI design language and ensuring rigorous conceptual accuracy.

Working directory: /Users/rohanchhabra/Documents/antigravity/sharp-oppenheimer

Integrity mode: development

## Requirements

### R1. Iterative Feature Implementation
The team must implement the interactive features listed in the `interactive_features_analysis.md` artifact. The features must be tackled one by one, rather than attempting a massive rewrite at once. 

### R2. UI Consistency & Conceptual Accuracy
All new interactive components (Bloch spheres, toggle switches, hover maps, etc.) must perfectly match the existing visual design (colors, typography, spacing, glassmorphism) of the site. Furthermore, the logic behind the quantum features (e.g., superposition tallying, coherence times) must be conceptually correct.

### R3. Accessibility & Responsiveness
Implement `prefers-reduced-motion` fallbacks for all new animations and ensure that complex 3D or heavy interactive elements degrade gracefully or remain usable on mobile devices.

## Acceptance Criteria

### Verification (Programmatic)
- [ ] Automated verification script confirms that the project builds successfully (`npm run build`) after each feature is integrated.
- [ ] Programmatic validation ensures that newly added HTML elements utilize existing CSS variables (e.g., `var(--space-lg)`, `var(--chamber-black)`) to guarantee UI consistency.
- [ ] Programmatic check verifies the presence of `@media (prefers-reduced-motion: reduce)` rules for any new CSS animations, and `window.matchMedia('(prefers-reduced-motion: reduce)')` checks in any new JS animation logic.
