## 2026-07-14T16:13:06Z
Objective:
Implement the UI and UX fixes in the Quantum Explainer website as identified by the explorers.

Detailed Tasks:
1. Fix `#reveal-card` overflow and scrolling in `src/styles/index.css`:
   Add height constraint and allow vertical scroll:
   ```css
   .reveal-card {
     max-height: 90vh;
     overflow-y: auto;
   }
   ```
2. Fix native smooth scroll conflict with Lenis in `src/styles/index.css`:
   Change `scroll-behavior: smooth;` to `scroll-behavior: auto;` (or remove it).
3. Fix GSAP "from" tween lock-in on track switch in `src/animations.js`:
   Convert all `gsap.from()` calls animating visibility/opacity to `gsap.fromTo()` calls to explicitly define both start (`opacity: 0`, and any `y` offset) and destination (`opacity: 1`, `y: 0`) values.
   Specifically check and update:
   - `initChildThinking()`
   - `initTechnical()`
   - `initHardwareDeepDive()`
   - `initIndustry()`
   - `initFuture()`
   - `initCTA()`
   - `initMisconceptions()`
   - `initRoadmap()`
   - `initGlossary()`
   - `initFooter()`
4. Adjust ScrollTrigger start thresholds for bottom-of-page sections in `src/animations.js`:
   - Section 7 (`#misconceptions`): Change `start: 'top 85%'` to `start: 'top 95%'` or `start: 'top bottom-=50px'`.
   - Section 8 (`#roadmap`): Change `start: 'top 85%'` to `start: 'top 95%'`.
   - Section 9 (`#glossary`): Change `start: 'top 85%'` to `start: 'top 95%' or `start: 'top bottom-=50px'`.
   - Footer: Change `start: 'top 90%'` to `start: 'top bottom'`.
5. Fix static calculation of `timelineWidth` in the `#future` section animation in `src/animations.js`:
   Update `gsap.to(timeline, ...)` horizontal translation to compute coordinates dynamically on refresh:
   - Use dynamic values: `x: () => -(timeline.scrollWidth - window.innerWidth)`
   - Set `end: () => "+=" + timeline.scrollWidth` (or similar)
   - Enable `invalidateOnRefresh: true`
6. Compile the code:
   Run `npm run build` and ensure there are no bundler or compilation errors. Record the build command output.
