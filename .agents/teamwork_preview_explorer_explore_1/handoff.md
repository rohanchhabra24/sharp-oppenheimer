# Handoff Report: Investigation of Quantum Explainer UI/UX Issues

This report summarizes the observations, logic chain, caveats, and recommended solutions for the pop-up card and hidden section issues on the Quantum Explainer website.

---

## 1. Observation

* **File Paths and Lines for `#reveal-card`**:
  * **HTML Definition**: `index.html` (lines 63–90):
    ```html
    <div id="reveal-card" class="reveal-card" data-state="collapsed" tabindex="-1">
    ```
  * **CSS Styling**: `src/styles/index.css` (lines 62–66):
    ```css
    .reveal-card { position: fixed; bottom: 0; left: 50%; transform: translateX(-50%); width: min(90vw, 600px); background: rgba(10, 11, 13, 0.95); backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px); border: 1px solid rgba(245, 241, 232, 0.1); border-radius: 1.5rem 1.5rem 0 0; padding: 3rem 2.5rem; z-index: 100; transition: transform 0.6s var(--ease-out-expo), opacity 0.6s var(--ease-out-expo); }
    ```
  * **JS Open/Close logic**: `src/main.js`:
    * Click/Enter/Space listener on `#child-particle-container` (lines 121–130) calls `triggerCollapse()` and sets `revealCard.dataset.state = 'expanded'`.
    * Click listener on `#continue-btn` (lines 132–137) sets `revealCard.dataset.state = 'collapsed'` and scrolls to `#technical`.

* **File Paths and Lines for Sections 5, 7, and 9**:
  * **HTML Definitions**:
    * Section 5 (`#industry`): `index.html` (lines 385–473).
    * Section 7 (`#misconceptions`): `index.html` (lines 530–557).
    * Section 9 (`#glossary`): `index.html` (lines 699–774).
  * **JS Animation logic**: `src/animations.js`:
    * Section 5: `initIndustry()` (lines 289–332).
    * Section 7: `initMisconceptions()` (lines 438–458).
    * Section 9: `initGlossary()` (lines 502–523).
  * **Unified trigger re-creation**: `src/main.js` (lines 22–47):
    `setupScrollTriggers()` kills all active ScrollTriggers (`ScrollTrigger.getAll().forEach(t => t.kill())`) and re-runs `initAnimations()` to rebuild triggers whenever the track switch is toggled.

---

## 2. Logic Chain

1. **Pop-up Overflow**:
   * **Fact**: `.reveal-card` lacks any `max-height` or `overflow-y` properties.
   * **Fact**: The height of `.reveal-card` expands dynamically based on padding (3rem), headers, content track blocks, and the continue button.
   * **Deduction**: On viewports with heights smaller than the card's natural height (e.g. mobile/tablet/laptops, especially on the verbose "Technical" track), the card overflows the screen boundary. Because it has `position: fixed` and no scrollbars, the top is cut off and users cannot scroll down to see it.
   * **Proposed Fix**: Add `max-height: 90vh; overflow-y: auto;` to `.reveal-card` in `src/styles/index.css`.

2. **GSAP From Tween Lock-in**:
   * **Fact**: When `setupScrollTriggers` runs, it calls `initAnimations()`.
   * **Fact**: `initAnimations()` uses `gsap.from()` for fade-in animations on sections.
   * **Fact**: `gsap.from(target, { opacity: 0 })` captures the current inline style as the final destination. On the first run, GSAP sets the target inline opacity to `0` (waiting to animate to `1`).
   * **Fact**: When a track toggles, `setupScrollTriggers` is run again. It calls `initAnimations()` while the elements still have the inline `opacity: 0` style applied by the first run.
   * **Deduction**: The second `gsap.from()` captures `opacity: 0` as the final destination state, animating from `opacity: 0` to `opacity: 0`. The elements become locked at `opacity: 0` and are permanently invisible.
   * **Proposed Fix**: Systematically change all `gsap.from` scroll-driven opacity animations to `gsap.fromTo` in `src/animations.js` so both the starting and final states are explicitly defined.

3. **Bottom-of-page Scroll Limit**:
   * **Fact**: `#misconceptions` and `#glossary` sections are located near the bottom of the page.
   * **Fact**: Their ScrollTrigger configuration uses `start: 'top 85%'`.
   * **Deduction**: Due to the limited document height remaining beneath these sections, the window reaches its maximum scroll point before the top of these sections can scroll up to 85% of the viewport height. The triggers never fire, and the content stays hidden at `opacity: 0`.
   * **Proposed Fix**: Relax the scroll triggers to `start: 'top 95%'` or `start: 'top bottom-=50px'` so they fire immediately when entering the viewport.

---

## 3. Caveats

* **Execution**: We did not execute `npm run build` or run a local server because we are a read-only exploration agent.
* **Environment**: We assume standard CSS/JS rendering tree behavior. We did not investigate third-party browser-specific rendering bugs (e.g., Safari's handling of `backdrop-filter`).

---

## 4. Conclusion

* `#reveal-card` overflows because it lacks height and scrolling constraints. The fix is adding `max-height` and `overflow-y: auto` to `.reveal-card` in `src/styles/index.css`.
* Content in Sections 5, 7, and 9 is hidden due to two bugs:
  1. GSAP `from` tweens lock in `opacity: 0` when rebuilt. The fix is changing `gsap.from` to `gsap.fromTo` in `src/animations.js`.
  2. Bottom sections never reach `'top 85%'` scroll thresholds. The fix is changing bottom section thresholds to `'top 95%'` or `'top bottom-=50px'` in `src/animations.js`.

---

## 5. Verification Method

* **Verification commands**:
  * Build command: `npm run build` to verify there are no compilation/bundling errors.
* **Inspect files**:
  * Check `src/styles/index.css` for `.reveal-card` styling.
  * Check `src/animations.js` for conversions of `gsap.from` to `gsap.fromTo` and relaxed scroll trigger thresholds for bottom sections.
* **Invalidation condition**: If changing to `gsap.fromTo` does not clear the lock-in, verify if `clearProps: "all"` or `gsap.set` is needed during ScrollTrigger destruction.
