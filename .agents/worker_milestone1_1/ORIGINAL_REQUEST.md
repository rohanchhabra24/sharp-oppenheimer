## 2026-07-14T16:39:46Z
You are Worker 1 for Milestone 1.
Your working directory is /Users/rohanchhabra/Documents/antigravity/sharp-oppenheimer/.agents/worker_milestone1_1.
Your task is to implement all 3 features of Milestone 1 based on the analysis files created by the Explorers:
- Explorer 1 analysis: /Users/rohanchhabra/Documents/antigravity/sharp-oppenheimer/.agents/explorer_milestone1_1/analysis.md
- Explorer 2 analysis: /Users/rohanchhabra/Documents/antigravity/sharp-oppenheimer/.agents/explorer_milestone1_2/analysis.md
- Explorer 3 analysis: /Users/rohanchhabra/Documents/antigravity/sharp-oppenheimer/.agents/explorer_milestone1_3/analysis.md

Here is a summary of the implementation steps:
1. **Feature 1.1 (Hero Scroll-Linked Title Morph)**:
   - Modify `index.html` to group subheads and add the SVG qubit inside `.hero-subhead-wrapper` container.
   - Modify `src/styles/v2-additions.css` to add the layout styles, keyframes for the wobble and pulse, and media queries for `prefers-reduced-motion`.
   - Modify `src/animations.js`'s `initHero()` to use a coordinated GSAP timeline that scrub-links the fadeout of the headline/subheads and fade-in/scale-up of the qubit.

2. **Feature 1.2 (Toggleable Analogy Switch)**:
   - Modify `index.html` to insert the glassmorphic toggle switch and two canvases inside the `.track-simple` block of `#reveal-card`.
   - Create `src/analogySwitch.js` to implement the 3D-like spinning coin and the two-source wave interference canvas animations.
   - Modify `src/styles/v2-additions.css` to add glassmorphic styling, transition effects, and the media query for comparative layout side-by-side for screens >= 800px.
   - Import and initialize it in `src/main.js`.

3. **Feature 1.3 (Tap-to-Collapse / Born Rule Simulator)**:
   - Modify `index.html` to append the `#qubit-playground` wrapper inside `#reveal-card` (above the `#continue-btn` button).
   - Create `src/qubitPlayground.js` to implement the SVG qubit state vector oblique projection coordinate mapping, state visualization update loop, measurement click handler, and reset.
   - Modify `src/styles/v2-additions.css` to style the qubit playground, the customized glass range slider, the outcome readout, and responsiveness down to 140px on small screens.
   - Import and initialize it in `src/main.js`.

4. **Verify compilation**:
   - Run `npm run build` to ensure the project bundles successfully without any syntax or packaging errors.

MANDATORY INTEGRITY WARNING:
> DO NOT CHEAT. All implementations must be genuine. DO NOT
> hardcode test results, create dummy/facade implementations, or
> circumvent the intended task. A Forensic Auditor will independently
> verify your work. Integrity violations WILL be detected and your
> work WILL be rejected.

When complete, write your handoff.md in your directory showing:
- Verified implementation details
- Build output/status
- Layout/responsiveness compliance
And report back to the parent orchestrator via send_message.
