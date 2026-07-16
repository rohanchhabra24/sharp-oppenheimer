# Handoff Report - Explorer 2

## 1. Observation
* **Pop-up box `#reveal-card` definition**: Defined in `index.html` lines 63–90:
  ```html
  <div id="reveal-card" class="reveal-card" data-state="collapsed" tabindex="-1">
  ```
  Styled in `src/styles/index.css` lines 62–66:
  ```css
  .reveal-card { position: fixed; bottom: 0; left: 50%; transform: translateX(-50%); width: min(90vw, 600px); background: rgba(10, 11, 13, 0.95); backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px); border: 1px solid rgba(245, 241, 232, 0.1); border-radius: 1.5rem 1.5rem 0 0; padding: 3rem 2.5rem; z-index: 100; transition: transform 0.6s var(--ease-out-expo), opacity 0.6s var(--ease-out-expo); }
  ```
  Opened/Closed in `src/main.js` lines 121–137:
  ```javascript
  if (childContainer) {
    childContainer.addEventListener('click', () => {
      triggerCollapse(() => {
        if (revealCard) { revealCard.dataset.state = 'expanded'; revealCard.focus(); }
      });
    });
  ...
  if (continueBtn) {
    continueBtn.addEventListener('click', () => {
      if (revealCard) revealCard.dataset.state = 'collapsed';
      lenis.scrollTo('#technical', { duration: 1.5 });
    });
  }
  ```
* **Section 5 ("Where it's actually being used" / `#industry`)**: Defined in `index.html` lines 385–473, animated in `src/animations.js` lines 289–332 via `initIndustry()`.
* **Section 7 ("Common Misconceptions" / `#misconceptions`)**: Defined in `index.html` lines 530–557, animated in `src/animations.js` lines 438–458 via `initMisconceptions()`.
* **Section 9 ("Glossary of Terms" / `#glossary`)**: Defined in `index.html` lines 699–774, animated in `src/animations.js` lines 502–523 via `initGlossary()`.
* **Track Switching and Re-initialization**: `src/main.js` lines 71–94 registers track toggle which calls `setupScrollTriggers()`. `setupScrollTriggers()` (lines 22–47) calls `ScrollTrigger.getAll().forEach(t => t.kill())` and then `initAnimations()`.
* **GSAP from() calls**: All sections use `gsap.from()` (e.g. `gsap.from(children, { opacity: 0, y: 20 })`).
* **Section trigger thresholds**: Bottom sections (Misconceptions, Glossary) are configured with trigger `start: 'top 85%'` or `start: 'top 75%'`.
* **CSS scroll-behavior**: `src/styles/index.css` line 23 defines:
  ```css
  html { scroll-behavior: smooth; }
  ```
* **Horizontal timeline transition**: `src/animations.js` lines 367–381 calculates translation value statically on initialization:
  ```javascript
  const timelineWidth = timeline.scrollWidth - window.innerWidth;
  ```

## 2. Logic Chain
1. **R1: Pop-up overflow**: The CSS rule `.reveal-card` (Observation 1) has no vertical bounds (`max-height` or `height`) or scroll parameters (`overflow`). When text inside it is expanded (especially under the technical track or on small viewports), it exceeds screen height and overflows, making it cut off. This leads to the conclusion that adding `max-height: 90vh; overflow-y: auto;` is required.
2. **R2: Content visibility**:
   - *GSAP Lock-in*: When `setupScrollTriggers()` runs (Observation 5), it kills existing triggers but does not revert/kill GSAP tweens, leaving inline `opacity: 0` on elements. When `initAnimations()` runs again, `gsap.from(..., { opacity: 0 })` (Observation 6) sets the animation's target destination to the current state (`opacity: 0`). This freezes the elements at `opacity: 0`. Thus, converting `gsap.from` to `gsap.fromTo` is required to specify explicit start and end states.
   - *Viewport Limits*: Bottom sections (Observation 7) have only a footer beneath them. Since the page cannot scroll past its bottom limit, their tops never reach `85%` or `75%` viewport height. This prevents the trigger from firing, leaving elements stuck at `opacity: 0`. Raising the start threshold to `top 95%` or `top bottom-=50px` is required.
   - *Scroll Conflict*: The CSS native smooth scroll (Observation 8) fights with Lenis's custom smooth scroll logic. This disrupts ScrollTrigger's scroll position tracking. Changing `scroll-behavior` to `auto` resolves this conflict.
   - *Dynamic Layouts*: The static timelineWidth calculation (Observation 9) does not account for layout adjustments/font loading after initial script execution. Using function-based values (`x: () => ...`) and setting `invalidateOnRefresh: true` ensures accuracy.

## 3. Caveats
* We did not run builds or run start commands as we are operating in a read-only investigation mode.
* It is assumed that the Three.js and Lenis setups in the project do not have further hidden side effects.

## 4. Conclusion
The layout issues are caused by:
1. Missing CSS constraints (`max-height`, `overflow-y`) on `.reveal-card`.
2. GSAP `gsap.from` capturing pre-existing inline `opacity: 0` styles when ScrollTriggers are killed and rebuilt, locking opacity to 0.
3. Unreachable ScrollTrigger thresholds (`start: 'top 85%'`) on sections near the bottom of the page.
4. Smooth scroll conflicts between native CSS and Lenis.
5. Static offset calculations in `#future` timeline translation.

## 5. Verification Method
* The worker agent can verify the styling fixes by checking if `#reveal-card` has a `max-height` limit and scrolls internally.
* Verify visibility fixes by scrolling through Sections 5, 7, and 9 under both Simple and Technical tracks, checking if elements fade in and out correctly.
* Run `npm run build` to confirm compilation completes without error.
