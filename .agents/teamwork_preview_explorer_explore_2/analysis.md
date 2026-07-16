# Codebase Analysis Report: Quantum Explainer UI/UX & Layout Issues

This report details the HTML definition, CSS styling, JS logic, and root causes for the layout and visibility issues identified on the Quantum Explainer website.

---

## 1. Pop-Up Box (`#reveal-card`) Analysis

### Definition, Styling, and Interaction Flow
* **HTML Definition**: Defined in `index.html` (lines 63–90) inside `#child-thinking` (Section 2).
  * Structure includes `.track-simple` content (lines 64–69, 78–82), `.track-technical` content (lines 70–77, 83–86), and a closing button `<button id="continue-btn" class="continue-btn">See how it actually works</button>`.
* **CSS Styling**: Styled in `src/styles/index.css` (lines 62–66).
  * Has layout: `position: fixed; bottom: 0; left: 50%; transform: translateX(-50%); width: min(90vw, 600px);`
  * State styles:
    * `[data-state='collapsed']`: `transform: translateX(-50%) translateY(100%); opacity: 0; pointer-events: none;`
    * `[data-state='expanded']`: `transform: translateX(-50%) translateY(0); opacity: 1;`
  * Mobile media query (`@media (max-width: 768px)` at line 124) adjusts padding: `.reveal-card { padding: 2rem 1.5rem; }`
* **JS Interaction Logic**: Managed in `src/main.js`:
  * **Open**: When `#child-particle-container` is clicked (or focused and Enter/Space is pressed), it calls `triggerCollapse()` (defined in `src/childParticles.js`). Upon completion, it sets `revealCard.dataset.state = 'expanded'` and calls `revealCard.focus()` (lines 121–130).
  * **Close**: When `#continue-btn` is clicked, it sets `revealCard.dataset.state = 'collapsed'` and scrolls to `#technical` using Lenis (lines 132–137).

### Root Cause of Overflow/Scrolling Bug
The card has a fixed width but no height constraints (`max-height`). On smaller/standard viewports (especially on mobile devices, tablets, or smaller laptops) or when verbose technical text is visible, the card's height exceeds the viewport height. Because it is positioned `fixed` and has no overflow scroll behavior defined, the top part of the card goes off-screen, cutting off headings and text, and the user cannot scroll internally to read it.

### Recommended Fix Strategy
Add vertical height limits and enable vertical scrollbar when overflow occurs.
Modify `.reveal-card` class in `src/styles/index.css` (line 62):
```css
.reveal-card {
  position: fixed;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: min(90vw, 600px);
  max-height: 90vh; /* Constraint to viewport height */
  overflow-y: auto; /* Enable vertical scroll when content overflows */
  background: rgba(10, 11, 13, 0.95);
  ...
}
```

---

## 2. Hidden Content Analysis (Sections 5, 7, and 9)

The affected sections are:
* **Section 5 ("Where it's actually being used" / `#industry`)**: `index.html` (lines 385–473); animated in `src/animations.js` (lines 289–332, `initIndustry()`).
* **Section 7 ("Common Misconceptions" / `#misconceptions`)**: `index.html` (lines 530–557); animated in `src/animations.js` (lines 438–458, `initMisconceptions()`).
* **Section 9 ("Glossary of Terms" / `#glossary`)**: `index.html` (lines 699–774); animated in `src/animations.js` (lines 502–523, `initGlossary()`).

### Root Cause 1: GSAP `from` Tween Lock-in on Track Switch
* **Mechanism**: When the track toggles (in `src/main.js` lines 71–94), it changes the body `data-track` attribute and calls `setupScrollTriggers()`.
* **The Glitch**: `setupScrollTriggers()` kills all existing triggers (`ScrollTrigger.getAll().forEach(t => t.kill())`) and executes `initAnimations()` again to rebuild them.
* **GSAP Gotcha**: `initAnimations()` uses `gsap.from()` (e.g., `gsap.from(children, { opacity: 0, y: 20 })`).
  * If the user switches tracks when these sections are not yet scrolled into view, the elements already have an inline style of `opacity: 0` applied by the first run of the script.
  * When `gsap.from()` is re-executed, GSAP captures the *current* inline styling (`opacity: 0`) as the animation's target destination.
  * Consequently, the animation is initialized to run from `opacity: 0` to `opacity: 0`, trapping the elements in a permanently invisible state (`opacity: 0`), regardless of ScrollTrigger activation.

### Root Cause 2: Viewport Scroll Limit for Bottom Sections
* **Mechanism**: In `src/animations.js`, the ScrollTrigger configurations for `#misconceptions` and `#glossary` use `start: 'top 85%'` or `start: 'top 75%'`.
* **The Glitch**: These sections are located near the bottom of the webpage (with only a small footer below `#glossary`).
* **Trigger Failure**: Due to the limited document scrollable height remaining, the window reaches the bottom of the page *before* the top of `#glossary` or `#misconceptions` can scroll up to 85% or 75% of the viewport height. Thus, the trigger is never reached, the animation never runs, and the content stays stuck at `opacity: 0`.

### Root Cause 3: CSS Smooth Scrolling Conflict
* **Mechanism**: `html` has `scroll-behavior: smooth;` styled in `src/styles/index.css` (line 23).
* **The Glitch**: The site uses the Lenis library for smooth scrolling. Applying native CSS `scroll-behavior: smooth` causes conflicts with Lenis's programmatic scroll adjustments. This can lock up scrolling, cause jumpy animations, and produce inaccurate scroll values in GSAP ScrollTrigger.

---

## 3. Recommended Fix Strategy for the Implementer

### Fix 1: Convert `gsap.from` to `gsap.fromTo` in `src/animations.js`
To prevent GSAP from capturing `opacity: 0` as the target state when recreating triggers, explicitly define both the starting state and final destination state.
Modify `src/animations.js` to change all `gsap.from()` calls for the scroll-animated sections into `gsap.fromTo()` calls.

* **Before (example from `initMisconceptions`):**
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

* **After:**
  ```javascript
  gsap.fromTo(children, 
    {
      opacity: 0,
      y: reduced ? 0 : 20
    },
    {
      opacity: 1,
      y: 0,
      duration: 0.6,
      stagger: 0.1,
      scrollTrigger: {
        trigger: section,
        start: 'top 85%',
        toggleActions: 'play none none reverse',
      },
    }
  );
  ```
  *(Apply this change systematically to `initChildThinking()`, `initTechnical()`, `initHardwareDeepDive()`, `initIndustry()`, `initFuture()`, `initCTA()`, `initMisconceptions()`, `initRoadmap()`, `initGlossary()`, and `initFooter()` in `src/animations.js`)*.

### Fix 2: Adjust ScrollTrigger Start Points for Bottom Sections
Change the trigger thresholds so they trigger as soon as the sections enter the viewport, bypassing bottom-of-page scroll limit issues.
Modify `src/animations.js` for sections `#misconceptions`, `#roadmap`, `#glossary`, and the footer:
* For `#misconceptions` (line 453): Change `start: 'top 85%'` to `start: 'top 95%'` or `start: 'top bottom-=50px'`.
* For `#roadmap` (lines 476, 493): Change `start: 'top 85%'` to `start: 'top 95%'`.
* For `#glossary` (line 517): Change `start: 'top 85%'` to `start: 'top 95%'` or `start: 'top bottom-=50px'`.

### Fix 3: Remove `scroll-behavior: smooth` in `src/styles/index.css`
In `src/styles/index.css` (line 23), change or remove native smooth scroll so Lenis can function smoothly without collision:
```css
html {
  /* Remove or change to auto */
  scroll-behavior: auto;
}
```

### Fix 4: Fix Static timelineWidth calculation in `#future` Section
In `src/animations.js` `initFuture()`, the horizontal timeline's translation width `timelineWidth` is calculated statically during initialization:
```javascript
const timelineWidth = timeline.scrollWidth - window.innerWidth;
```
If fonts/images are not loaded when this runs, `scrollWidth` is incorrect and remains incorrect even when ScrollTrigger refreshes on window load.
To fix this, change the tween to calculate `x` dynamically or refresh it on ScrollTrigger's update:
```javascript
    gsap.to(timeline, {
      x: () => -(timeline.scrollWidth - window.innerWidth),
      ease: 'none',
      scrollTrigger: {
        trigger: '#future',
        start: 'top top',
        end: () => `+=${timeline.scrollWidth}`,
        scrub: 1,
        pin: true,
        invalidateOnRefresh: true, // Recalculates start/end and tween values on refresh
        anticipatePin: 1,
      },
    });
```
