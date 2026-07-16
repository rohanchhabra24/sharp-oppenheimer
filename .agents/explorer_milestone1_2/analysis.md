# Feature 1.2 Analysis: Toggleable Analogy Switch

This analysis outlines the implementation plan for the **Toggleable Analogy Switch** (Chapter 1 Reveal Card) to help users compare "the coin (simplified)" and "the ripple (more accurate)" concepts.

---

## 1. Target Insertion in `index.html`

The Reveal Card (`#reveal-card`) in Section 2 (`#child-thinking`, labeled Chapter 1) is where the "useful lie" of the coin is contrasted with the "honest caveat" of the wave ripples. 

### Location:
Right under the first `<p>` block inside `<div class="track-simple">` (approx. line 69). This ensures the interactive demo is nestled precisely within the narrative context where both concepts are introduced. Putting it inside the `.track-simple` element also automatically hides it when the user switches to the "Technical" track.

### Proposed HTML Snippet:
```html
      <div class="track-simple">
        <h3>Here's a useful lie of convenience.</h3>
        <p>A regular computer's switches are only ever off or on. A quantum computer's switches are like a coin still spinning in the air — not yet landed, so not yet "heads" or "tails."
        <br><br>
        <strong>The honest caveat:</strong> A spinning coin is <em>secretly</em> either heads or tails already — you just don't know which until it lands. That is a hidden variable picture. A qubit is different — it exists in a genuine superposition of weights and directions (phases) until measured. Think of it like overlapping ripples in a pond: they can add together or cancel each other out.</p>

        <!-- Feature 1.2: Toggleable Analogy Switch Container -->
        <div class="analogy-container">
          <!-- Glassmorphic Tabs (Visible on Mobile/Tablet only) -->
          <div class="analogy-toggle-wrapper">
            <div class="analogy-toggle" role="tablist" aria-label="Analogy Selector" data-active="coin">
              <div class="analogy-toggle-slider"></div>
              <button class="analogy-toggle-btn active" role="tab" aria-selected="true" aria-controls="analogy-coin-panel" id="analogy-tab-coin" data-target="coin">
                The Coin
              </button>
              <button class="analogy-toggle-btn" role="tab" aria-selected="false" aria-controls="analogy-ripple-panel" id="analogy-tab-ripple" data-target="ripple">
                The Ripple
              </button>
            </div>
          </div>

          <!-- Display Panels (Mobile: Switchable tabs | Desktop: Side-by-Side) -->
          <div class="analogy-display-wrapper">
            <!-- Coin Analogy Panel -->
            <div class="analogy-panel active" id="analogy-coin-panel" role="tabpanel" aria-labelledby="analogy-tab-coin">
              <div class="analogy-canvas-container">
                <canvas id="coin-analogy-canvas" width="400" height="250" aria-label="3D spinning coin animation representing classical uncertainty"></canvas>
              </div>
              <p class="analogy-note">
                <strong>Classical Spin (Simplified):</strong> A spinning coin is always either heads or tails under the hood. It lacks interference potential.
              </p>
            </div>

            <!-- Ripple Analogy Panel -->
            <div class="analogy-panel" id="analogy-ripple-panel" role="tabpanel" aria-labelledby="analogy-tab-ripple">
              <div class="analogy-canvas-container">
                <canvas id="ripple-analogy-canvas" width="400" height="250" aria-label="Overlapping ripple waves showing constructive and destructive interference patterns"></canvas>
              </div>
              <p class="analogy-note">
                <strong>Quantum Interference (Accurate):</strong> Intersecting waves create lines of cancellation (stillness) and amplification (brightness). This models <em>relative phase</em>.
              </p>
            </div>
          </div>
        </div>
      </div>
```

---

## 2. Animation Implementation (HTML5 Canvas 2D)

Using two separate `HTML5 Canvas 2D` elements is the optimal, lightweight approach. It matches the site's existing interactive visual language without loading heavy rendering libraries (like Three.js) for simple 2D concepts.

### 2.1 The Coin Animation (3D-like spinning coin)
* **3D Illusion:** Drawn as a horizontal ellipse whose height is scaled by `Math.abs(Math.cos(theta))`. This gives the appearance of a spinning coin rotating on its vertical axis.
* **Double-Sided Detail:** When `Math.cos(theta) >= 0`, draw the "Heads" coin face (gold gradient + "H" label). When `Math.cos(theta) < 0`, draw the "Tails" face (gold gradient + "T" label).
* **Depth & Rim:** We offset a second ellipse downwards by a few pixels (`thickness`) to render the coin's edge in a darker bronze shade (`#C76A32`) to give it physical 3D depth.
* **Physics-like Bobbing:** Bob the coin up and down dynamically using `Math.sin(theta * 2) * 12` to simulate a floating tumble.
* **Under-Coin Shadow:** Draw a fuzzy dark ellipse on the canvas floor. Scale its opacity and radius based on the coin's vertical position: higher bob height results in a wider, fainter, and blurrier shadow, while landing low results in a sharp, dark shadow.

### 2.2 The Ripple Animation (Overlapping interference waves)
* **Interference Physics:** Two point sources are defined on the canvas representing the center of two wave emitters. For each pixel $(x, y)$, calculate distance $r_1$ and $r_2$ to both sources.
* **Superposition Formula:** Compute the wave heights using:
  $$w(x, y) = A_1 \sin(r_1 \cdot k - \omega t) + A_2 \sin(r_2 \cdot k - \omega t)$$
  where $A_i$ decays with distance to simulate realistic dampening.
* **Performance Tuning:** Doing pixel calculations at $400 \times 250 = 100,000$ points per frame can cause frame drops. Instead, calculate heights on a downscaled grid (e.g. $200 \times 125$ pixels = $25,000$ points) and render it to the canvas scaled up with `imageSmoothingEnabled = true` for high performance and a smooth glow effect.
* **Color Mapping:**
  * Background base is deep dark `#0A0B0D` (RGB: 10, 11, 13).
  * Positive wave heights (crests) transition to glowing amber `#E8814A` (`--collapse-amber`, RGB: 232, 129, 74).
  * Negative wave heights (troughs) transition to deep slate/blue (RGB: 20, 40, 70).
  * Net zero heights (destructive interference) remain dark and static. This renders sharp, visible bands of cancellation radiating outward between lines of intense ripples.

---

## 3. Styling & Responsive Layout (`v2-additions.css`)

The styles are styled glassmorphically to integrate with the existing top navigation and card design.

### Responsive Design Decision:
* **Mobile/Tablet Viewports (< 800px):** Display the sliding tab switch. Only one animation panel is active and visible at a time to fit cleanly within the 600px Reveal Card width.
* **Desktop Viewports (>= 800px):** Automatically broaden the Reveal Card's width and display the Coin and Ripple side-by-side. The toggle bar is hidden. This permits instant comparative learning on larger screens.

### Proposed CSS (added to `v2-additions.css`):
```css
/* ── Feature 1.2: Toggleable Analogy Switch ──────────────── */

.analogy-container {
  margin: var(--space-lg) auto;
  width: 100%;
  max-width: 800px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-md);
}

/* Glassmorphic Toggle Bar (Mobile Only) */
.analogy-toggle-wrapper {
  background: rgba(245, 241, 232, 0.03);
  border: 1px solid rgba(245, 241, 232, 0.08);
  border-radius: 2rem;
  padding: 4px;
  display: inline-flex;
  position: relative;
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
}

.analogy-toggle {
  display: flex;
  position: relative;
  width: 280px;
  height: 36px;
}

.analogy-toggle-slider {
  position: absolute;
  top: 0;
  left: 0;
  width: 50%;
  height: 100%;
  background: var(--collapse-amber);
  border-radius: 1.8rem;
  transition: transform 0.35s var(--ease-out-expo);
  z-index: 1;
}

.analogy-toggle[data-active="ripple"] .analogy-toggle-slider {
  transform: translateX(100%);
}

.analogy-toggle-btn {
  flex: 1;
  background: none;
  border: none;
  font-family: var(--font-mono);
  font-size: 0.7rem;
  letter-spacing: 0.08em;
  color: var(--muted-slate);
  cursor: pointer;
  z-index: 2;
  transition: color 0.3s ease;
  outline: none;
  text-transform: uppercase;
}

.analogy-toggle-btn.active {
  color: var(--chamber-black);
  font-weight: bold;
}

.analogy-toggle-btn:focus-visible {
  outline: 2px solid var(--collapse-amber);
  outline-offset: 2px;
  border-radius: 1.8rem;
}

/* Displays Panels */
.analogy-display-wrapper {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.analogy-panel {
  display: none;
  width: 100%;
  flex-direction: column;
  align-items: center;
  opacity: 0;
  transform: translateY(8px);
}

.analogy-panel.active {
  display: flex;
  animation: analogyFadeIn 0.4s var(--ease-out-expo) forwards;
}

@keyframes analogyFadeIn {
  to { opacity: 1; transform: translateY(0); }
}

.analogy-canvas-container {
  width: 100%;
  max-width: 400px;
  height: 250px;
  background: rgba(10, 11, 13, 0.4);
  border: 1px solid rgba(245, 241, 232, 0.06);
  border-radius: 0.75rem;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
}

.analogy-canvas-container canvas {
  width: 100%;
  height: 100%;
  display: block;
}

.analogy-note {
  font-size: 0.85rem;
  color: var(--muted-slate);
  margin-top: 0.75rem;
  text-align: center;
  max-width: 45ch;
  line-height: 1.45;
}

.analogy-note strong {
  color: var(--signal-cream);
}

/* Desktop Comparative Layout (Side-by-Side) */
@media (min-width: 800px) {
  /* Broaden reveal-card container to fit comparative look */
  .reveal-card {
    width: min(95vw, 880px);
  }
  
  .analogy-container {
    max-width: 100%;
    margin-top: var(--space-xl);
  }

  .analogy-toggle-wrapper {
    display: none; /* Hide toggle since both are side-by-side */
  }

  .analogy-display-wrapper {
    flex-direction: row;
    justify-content: center;
    gap: var(--space-lg);
    width: 100%;
  }

  .analogy-panel {
    display: flex !important;
    opacity: 1 !important;
    transform: none !important;
    flex: 1;
  }
}
```

---

## 4. Accessibility & Responsiveness

### 4.1 Accessibility (`prefers-reduced-motion`)
We read user system preferences to adapt the rendering loop:
1. **Coin Animation:** Halt the spin logic. Draw the coin statically suspended in the air at an angle (e.g. `theta = 0.6` radians), showing the coin's face, shadow, and rim thickness details without moving.
2. **Ripple Animation:** Freeze the timeline parameter (`rippleTime = 0`). This draws a static, high-fidelity interference wave pattern with zero active motion.
3. **Tab Transitions:** Eliminate fading keyframe transitions. Set panel displays immediately (`animation: none; opacity: 1; transform: none;`).

### 4.2 Responsiveness & Density
* **Canvas Dimension:** The canvases are initialized with a physical aspect ratio of 1.6 ($400 \times 250$).
* **High-DPI Support:** The canvases use CSS scaling `width: 100%; height: 100%;` to scale smoothly. The container maintains aspect ratio.
* **Semantic ARIA Labels:** The canvas elements include explicit `aria-label` tags describing what is shown (spinning coin vs interference wave) to screen readers.

---

## 5. Detailed Step-by-Step Implementation Plan

### Step 1: Add HTML Structure
Open `index.html` and locate line 69 inside the `<div class="track-simple">` wrapper. Insert the HTML markup containing the switch wrapper, panels, and canvases.

### Step 2: Implement Animation Script (`src/analogySwitch.js`)
Create a new file `src/analogySwitch.js` to contain the Canvas rendering logic, initialization routine, active panel toggle handles, and `prefers-reduced-motion` detection (see the proposed codebase file).

### Step 3: Inject Styles into `v2-additions.css`
Append the CSS specifications to `src/styles/v2-additions.css`. These define the glassmorphic toggle pill, panel visibility states, and the desktop `@media (min-width: 800px)` side-by-side comparative override.

### Step 4: Import and Initialize in `src/main.js`
Modify `src/main.js` to:
1. Import `initAnalogySwitch` and `cleanupAnalogySwitch` from `./analogySwitch.js`.
2. Invoke `initAnalogySwitch()` inside the `DOMContentLoaded` listener.
3. Add a check inside `trackSwitch`'s toggle callback to refresh or re-bind events if necessary. (Note: Because it is contained in `.track-simple`, it is hidden/shown by CSS display properties automatically, meaning no re-initialization is needed when switching tracks. However, keeping the loop running in the background when hidden is slightly wasteful, so we can check if `.track-simple` is visible before rendering, or simply let it run as it is extremely light).
