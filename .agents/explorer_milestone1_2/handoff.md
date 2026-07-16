# Handoff Report: Feature 1.2 Toggleable Analogy Switch

## 1. Observation
* **File & Lines:** `index.html` (lines 63–70) shows the first part of the `#reveal-card` element where the simple track is introduced:
  ```html
  <div id="reveal-card" class="reveal-card" data-state="collapsed" tabindex="-1">
    <div class="track-simple">
      <h3>Here's a useful lie of convenience.</h3>
      <p>A regular computer's switches are only ever off or on. A quantum computer's switches are like a coin still spinning in the air — not yet landed, so not yet "heads" or "tails."
      <br><br>
      <strong>The honest caveat:</strong> A spinning coin is <em>secretly</em> either heads or tails already — you just don't know which until it lands. That is a hidden variable picture. A qubit is different — it exists in a genuine superposition of weights and directions (phases) until measured. Think of it like overlapping ripples in a pond: they can add together or cancel each other out.</p>
    </div>
  ```
* **File:** `src/main.js` (lines 53–58) shows the DOMContentLoaded listener where existing widgets are initialized:
  ```javascript
  try { initChildParticles('child-particle-container'); } catch(e) { console.error('Child particles:', e); }
  try { initBlochSphere('bloch-sphere-container', { entangled: false }); } catch(e) { console.error('Bloch sphere:', e); }
  try { initBlochSphere('entanglement-container', { entangled: true }); } catch(e) { console.error('Entangled spheres:', e); }
  try { initIndustryMap(); } catch(e) { console.error('Industry map:', e); }
  try { initModal(); } catch(e) { console.error('Modal:', e); }
  try { initTracker(); } catch(e) { console.error('Tracker:', e); }
  ```
* **File:** `src/styles/v2-additions.css` (lines 220–235) shows the glassmorphic styling applied to navigation controls (e.g. `backdrop-filter: blur(20px)` and CSS variables like `var(--collapse-amber)`).
* **File:** `src/animations.js` (lines 14–15) reveals the check for motion reduction:
  ```javascript
  const prefersReducedMotion = () =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  ```

---

## 2. Logic Chain
1. Since the Reveal Card contains blocks separated by track classes, placing our markup under `.track-simple` inside `index.html` (Observation 1) ensures it is only loaded and rendered when the "Simple" track is active. This keeps the "Technical" track clean.
2. The user request asks for two animated versions representing "the coin" and "the ripple". To maintain visual performance without loading extra dependencies, we can implement 2D canvas loops (using a performance-friendly, downscaled $200 \times 125$ render buffer scaled up via CSS) to render these animations.
3. On mobile viewports, screen width is limited, meaning side-by-side displays will shrink the canvases beyond legibility. Therefore, a tabbed toggle is required for screens under $800\text{px}$. On desktop, the `#reveal-card` width can be increased to $880\text{px}$, enabling both animations to sit side-by-side for comparison.
4. If a user has `prefers-reduced-motion` enabled (Observation 4), we must freeze the canvas frame time parameter ($t=0$) and halt coin spin updating. This ensures accessibility compliance by preventing unwanted motion while maintaining visual layouts.

---

## 3. Caveats
* **Performance:** High-density wave calculations on standard displays can cause sluggishness if computed pixel-by-pixel at native resolutions. Downscaling the canvas internal buffer is essential.
* **Canvas Sizing:** The canvas sizing must use CSS percentage scaling to ensure it adapts dynamically to mobile viewports.

---

## 4. Conclusion
We recommend introducing a responsive comparative layout (tabs on mobile, side-by-side on desktop) inside the simple track of `#reveal-card`. The implementation utilizes HTML5 2D Canvas loops to render the 3D coin spin and the wave superposition interference pattern, while fully respecting system motion sensitivity configurations.

All proposed files and patches are located in the working folder:
* **Analysis & Specs:** `analysis.md`
* **Widget JS Code:** `proposed_analogySwitch.js`
* **HTML/JS Injection Patch:** `proposed_diff.patch`

---

## 5. Verification Method
1. Apply the patch `proposed_diff.patch` and copy `proposed_analogySwitch.js` to `src/analogySwitch.js`.
2. Run `npm run build` in the workspace root. Ensure the Vite compiler completes with zero errors.
3. Open the webpage in a browser, trigger the Reveal Card by clicking the question marks, and confirm that:
   * The Coin vs. Ripple switch works and shows smooth rendering on mobile sizes.
   * Both animations display side-by-side on desktop viewports.
   * Turning on the operating system's "Reduce Motion" setting stops all coin rotations and wave movements instantly.
