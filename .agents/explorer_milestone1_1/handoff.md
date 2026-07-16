# Handoff Report: Scroll-Linked Title Transformation

**Agent**: Explorer 1 (Milestone 1)  
**Task**: Analyze Feature 1.1 (Hero Scroll-Linked Title Transformation)  
**Status**: Investigation Complete

---

## 1. Observation
1. **HTML Subheads Structure**: In `index.html` (lines 33-38), the two track subheads are structured as:
   ```html
   <div class="track-simple">
     <p class="hero-subhead">the machine that thinks in maybes</p>
   </div>
   <div class="track-technical">
     <p class="hero-subhead">unitary computation in complex hilbert space</p>
   </div>
   ```
2. **CSS Track Controls**: In `src/styles/v2-additions.css` (lines 312-313), visibility is toggled using `data-track`:
   ```css
   body[data-track="simple"] .track-technical { display: none !important; }
   body[data-track="technical"] .track-simple { display: none !important; }
   ```
3. **Reduced Motion System Reset**: In `src/styles/index.css` (lines 112-115), a global animation reset overrides all animations for reduced-motion:
   ```css
   @media (prefers-reduced-motion: reduce) {
     *, *::before, *::after {
       animation-duration: 0.01ms !important;
       animation-iteration-count: 1 !important;
       transition-duration: 0.01ms !important;
       scroll-behavior: auto;
     }
     .scroll-cue svg { animation: none; }
   }
   ```
4. **Existing Hero Scroll Trigger**: In `src/animations.js` (lines 30-100), `initHero()` configures separate ScrollTriggers and GSAP `fromTo` calls for `.hero-headline`, `.hero-subhead` (using a helper `getVisible`), and `.scroll-cue`.
5. **No Existing Test Suite**: Checking `package.json` and running `find_by_name` for `*test*` verified that no unit tests are present. Running `npm run build` completed successfully, compiling the client bundles to `/dist` in 271ms.

---

## 2. Logic Chain
1. To make the morph effect look like the subhead text is collapsing *directly* into a single qubit point, both the active subhead text and the new SVG qubit must share the same horizontal and vertical center inside `#hero`. (Observation 1)
2. A CSS Grid Layering layout using `grid-area: 1/1` allows layering the track divs and the qubit container on top of each other, satisfying centering and responsiveness without using complex absolute layout hacks. (Observation 1 & 2)
3. Using a unified GSAP Timeline (`gsap.timeline`) bound to a single pinning `ScrollTrigger` is cleaner and ensures the fadeout of the text and scale-up of the qubit are perfectly coordinated in terms of scroll percentage, preventing timing issues. (Observation 4)
4. Toggling tracks calls `setupScrollTriggers()`, which kills existing triggers and calls `initAnimations()`. Because `getVisible` only selects the display-visible subhead and `fromTo` forces animation starting bounds, the scroll progress state will recover perfectly when the track is switched. (Observation 2 & 4)
5. Under `prefers-reduced-motion: reduce`, we must disable pinning (handled in JS) and scaling/wobble animations (handled via media queries in CSS), ensuring a simple opacity fade transition. (Observation 3 & 4)

---

## 3. Caveats
- We assume that the user's browser correctly respects CSS Grid layouts and modern browser standards (standard behavior for macOS/Vite environments).
- `setupScrollTriggers` performs multiple delayed refreshes (`setTimeout` in `main.js`), which is necessary to allow elements to settle in the rendering tree. The timeline reconstruction timing depends on these triggers.

---

## 4. Conclusion
We recommend updating:
1. `index.html` by wrapping track elements and inserting the SVG qubit structure inside `.hero-subhead-wrapper`.
2. `src/styles/v2-additions.css` with CSS Grid centering styles, qubit SVG shapes, state vector wobble keyframes, and reduced-motion overrides.
3. `src/animations.js` by refactoring `initHero()` to use a single GSAP timeline and coordinate the morph sequences dynamically.

Detailed implementation code is documented in the plan at:
`/Users/rohanchhabra/Documents/antigravity/sharp-oppenheimer/.agents/explorer_milestone1_1/analysis.md`

---

## 5. Verification Method
1. **Compilation Check**: Run `npm run build` in the workspace to verify there are no compilation or syntax errors.
2. **Visual & Behavioral Verification**:
   - Start the dev server (`npm run dev`) and scroll down the page.
   - Verify that the active subhead text fades out and scales down, while the SVG qubit fades in, scales up, and performs a smooth, continuous wobble animation.
   - Switch tracks between Simple and Technical; scroll again to verify it works for both track subheads.
   - Emulate `prefers-reduced-motion: reduce` in DevTools; verify that pinning is bypassed and that the scroll transition collapses to a clean opacity fade.
