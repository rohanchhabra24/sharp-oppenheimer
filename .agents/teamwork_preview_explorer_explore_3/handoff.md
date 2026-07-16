# Handoff Report - Explorer 3

## 1. Observation
* **HTML Definitions**:
  * `#reveal-card` is defined in `index.html` at lines 63–88.
  * Section 5 (`#industry`) is defined in `index.html` at lines 385–473.
  * Section 7 (`#misconceptions`) is defined in `index.html` at lines 530–557.
  * Section 9 (`#glossary`) is defined in `index.html` at lines 699–774.
* **CSS Styles**:
  * `.reveal-card` is styled in `src/styles/index.css` (lines 62–66):
    ```css
    .reveal-card { position: fixed; bottom: 0; left: 50%; transform: translateX(-50%); width: min(90vw, 600px); background: rgba(10, 11, 13, 0.95); backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px); border: 1px solid rgba(245, 241, 232, 0.1); border-radius: 1.5rem 1.5rem 0 0; padding: 3rem 2.5rem; z-index: 100; transition: transform 0.6s var(--ease-out-expo), opacity 0.6s var(--ease-out-expo); }
    ```
    There are no `max-height` or `overflow-y` rules on `.reveal-card`.
* **JS Code and Triggers**:
  * In `src/main.js` (lines 71–94), switching tracks triggers `setupScrollTriggers()`.
  * `setupScrollTriggers()` (lines 22–47) kills all triggers and runs `initAnimations()`.
  * In `src/animations.js`, `initMisconceptions()` (lines 438–458) and `initGlossary()` (lines 502–523) use `gsap.from()` animations:
    ```javascript
    gsap.from(children, {
      opacity: 0,
      y: reduced ? 0 : 20,
      duration: 0.6,
      stagger: 0.1,
      scrollTrigger: {
        trigger: section,
        start: 'top 85%',
        toggleActions: 'play none none reverse',
      },
    });
    ```
    The trigger start points are set to `top 85%`.

---

## 2. Logic Chain
* **Pop-Up Overflow**:
  * The `.reveal-card` element is set to a fixed position at the bottom of the viewport with a fixed width of `min(90vw, 600px)` but lacks a `max-height` or `overflow-y` constraint.
  * When the height of the card content exceeds the viewport height (especially on mobile/shorter viewports or when verbose technical text is active), the top portion of the card overflows off-screen.
  * Since there is no internal scrolling enabled, this content is permanently inaccessible. Adding `max-height: 90vh; overflow-y: auto;` forces internal scrolling.
* **Content Visibility**:
  * **GSAP from Lock-in**:
    * When `setupScrollTriggers()` kills all triggers and rebuilds them on track switch, it re-executes `gsap.from(children, { opacity: 0, y: 20 })`.
    * If these sections were not yet scrolled into view, they already have an inline style of `opacity: 0` (set by the previous execution of GSAP).
    * During the second execution, GSAP reads this inline style of `opacity: 0` as the target/final destination state. This traps the elements in a permanently invisible state (`opacity: 0` to `opacity: 0`). Replaced with `gsap.fromTo` or clearing inline styles resets this.
  * **Scroll Limit Boundary**:
    * For bottom-most sections like Section 9 (`#glossary`) and Section 7 (`#misconceptions`), the ScrollTrigger start threshold is set to `top 85%`.
    * Since there is insufficient scrollable document space below these sections (only a small footer remains), the webpage hits its maximum scroll limit before the top of these sections can scroll up to 85% of the viewport height.
    * The ScrollTriggers never fire, and the content stays invisible at `opacity: 0`. Adjusting the start thresholds to `top 95%` or `top bottom-=50px` solves this.

---

## 3. Caveats
* The investigation is read-only. We did not run the application or compile the assets.
* We assumed the standard GSAP behavior where `gsap.from` captures current styles as destinations (which is verified standard behavior).

---

## 4. Conclusion
* `#reveal-card` overflow is resolved by adding height constraints and enabling vertical scroll.
* Hidden content in Sections 5, 7, and 9 is resolved by switching `gsap.from` to `gsap.fromTo` in `src/animations.js` and adjusting trigger start thresholds for bottom sections.

---

## 5. Verification Method
* Build: Run `npm run build` and ensure it completes without compilation errors.
* Layout: Verify that `#reveal-card` has a vertical scrollbar when screen height is low.
* Scroll Triggers: Verify that Sections 5, 7, and 9 correctly animate to `opacity: 1` when scrolled into view, even after switching tracks multiple times.
