# Feature 1.3: Tap-to-Collapse Interaction (Born Rule Simulator) — Analysis & Implementation Plan

This document outlines the analysis and implementation details for Feature 1.3: Tap-to-Collapse Interaction, situated in Chapter 1 / Chapter 2 (Reveal Card).

---

## 1. Placement Analysis & Recommendations

### Option A: Place inside the `#reveal-card` (Recommended)
* **Rationale**: The `#reveal-card` is a glassmorphic bottom sheet that appears *after* the user triggers the collapse of the 3D child silhouette (`#child-particle-container`). The card contains explanations for both the simple track (the "coin flip" analogy) and the technical track (Dirac notation and measurement projection).
* **Pros**:
  - Links the interactive simulator directly with the text that describes it.
  - Keeps the 3D child particle silhouette clean and artistically intact.
  - Allows track-specific customization: the playground text and readout format adapt automatically to simple/technical tracks.
  - Highly responsive and contained within the scrollable glass panel.
* **Cons**:
  - Adds height to the `#reveal-card`, but this is mitigated by the previously implemented `max-height: 90vh; overflow-y: auto;` scroll constraint on the card.

### Option B: Replace or extend `#child-particle-container`
* **Rationale**: Modify the Three.js scene to render a single interactive qubit sphere in place of, or next to, the child silhouette.
* **Pros**:
  - Puts the interactive qubit at the forefront of the section before the modal opens.
* **Cons**:
  - Destroys the thematic "thinking child silhouette" particle artwork.
  - Overloading the Three.js scene with SVG/HTML overlays and a slider is visually cluttered and technically complex to build responsively compared to an SVG/HTML widget.

### **Final Recommendation**: Option A (Inside `#reveal-card`)
The interactive qubit should be appended inside the `#reveal-card` element, right before the `#continue-btn`. It should be a shared component, with internal copy that adjusts based on the active track (`.track-simple` and `.track-technical`).

---

## 2. Component Design & Code Structure

We will implement this widget using a combination of **HTML5 (responsive SVG + control sliders)**, **CSS3 (glassmorphic variables + transitions)**, and **JavaScript (requestAnimationFrame phase-loop + GSAP easing snaps)**.

### A. HTML Structure
We insert this container in `index.html` inside `#reveal-card` before the `#continue-btn` button:

```html
<!-- Inside #reveal-card, right before <button id="continue-btn" ...> -->
<div id="qubit-playground" class="qubit-playground">
  <div class="qubit-header">
    <h4 class="track-simple">Tap to Collapse (Born Rule)</h4>
    <h4 class="track-technical">Qubit State Vector Projection</h4>
    
    <p class="qubit-desc track-simple">
      A qubit in superposition is like a spinning coin. Drag the slider to adjust the bias, and tap the qubit to force a collapse.
    </p>
    <p class="qubit-desc track-technical">
      Adjust the state slider to vary the amplitudes $\alpha$ and $\beta$. Tap the qubit to perform a projective measurement, collapsing $|\psi\rangle$ onto the computational basis $\{|0\rangle, |1\rangle\}$ with probability $|\alpha|^2$ and $|\beta|^2$.
    </p>
  </div>

  <div class="qubit-visualization-area">
    <svg id="qubit-svg" viewBox="0 0 200 200" width="100%" height="100%" role="img" aria-label="Interactive qubit sphere showing superposition state vector">
      <!-- Sphere Outline -->
      <circle cx="100" cy="100" r="80" class="qubit-sphere-bg" />
      
      <!-- Equator (3D guide) -->
      <ellipse cx="100" cy="100" rx="80" ry="15" class="qubit-equator" />
      
      <!-- Current State Slice (Dashed Ellipse representing path of spin) -->
      <ellipse id="qubit-slice-ellipse" cx="100" cy="100" rx="80" ry="15" class="qubit-slice-guide" />
      
      <!-- Axes -->
      <line x1="100" y1="20" x2="100" y2="180" class="qubit-axis" />
      <line x1="20" y1="100" x2="180" y2="100" class="qubit-axis axis-horizontal" />
      
      <!-- Poles and Labels -->
      <circle cx="100" cy="20" r="4" class="qubit-pole" />
      <text x="100" y="14" text-anchor="middle" class="qubit-pole-label">|0⟩</text>
      
      <circle cx="100" cy="180" r="4" class="qubit-pole" />
      <text x="100" y="194" text-anchor="middle" class="qubit-pole-label">|1⟩</text>
      
      <!-- State Vector (Line + Dot) -->
      <line id="qubit-vector-line" x1="100" y1="100" x2="100" y2="20" class="qubit-vector" />
      <circle id="qubit-vector-dot" cx="100" cy="20" r="6" class="qubit-vector-dot" />
    </svg>
    
    <!-- Large, accessible tap area overlapping the SVG -->
    <div class="qubit-tap-overlay" id="qubit-tap-area" role="button" aria-label="Tap to measure qubit" tabindex="0"></div>
  </div>

  <div class="qubit-controls">
    <!-- Live Math Readout -->
    <div class="qubit-formula-container">
      <div class="track-simple font-mono">
        Chance of |0⟩: <span id="lbl-prob-zero">70%</span> | Chance of |1⟩: <span id="lbl-prob-one">30%</span>
      </div>
      <div class="track-technical font-mono formula-block">
        |ψ⟩ = <span id="lbl-amp-alpha">0.84</span>|0⟩ + <span id="lbl-amp-beta">0.55</span>|1⟩
      </div>
    </div>

    <!-- Probability Slider -->
    <div class="slider-wrapper">
      <span class="slider-label">|1⟩ (0%)</span>
      <input type="range" id="qubit-prob-slider" class="qubit-slider" min="0" max="100" value="70" aria-label="Probability of collapse to |0⟩">
      <span class="slider-label">|0⟩ (100%)</span>
    </div>

    <!-- Trigger Buttons -->
    <div class="qubit-buttons">
      <button id="qubit-measure-btn" class="qubit-btn">Measure Qubit</button>
      <button id="qubit-reset-btn" class="qubit-btn secondary" disabled>Reset Qubit</button>
    </div>

    <!-- Outcome Readout -->
    <div id="qubit-readout-panel" class="qubit-readout-panel hidden">
      <span class="readout-title">Collapse Outcome:</span>
      <span id="qubit-outcome-text" class="readout-text">--</span>
    </div>
  </div>
</div>
```

### B. JavaScript Module (`src/qubitPlayground.js`)
We will create a modular script to handle the visual updates, animations, and math checks. We will project the qubit state onto a **3D tilted Bloch Sphere slice** in SVG using oblique coordinates, giving the vector a 3D orbit.

```javascript
import { gsap } from 'gsap';

export function initQubitPlayground() {
  // DOM Cache
  const playground = document.getElementById('qubit-playground');
  if (!playground) return;

  const slider = document.getElementById('qubit-prob-slider');
  const btnMeasure = document.getElementById('qubit-measure-btn');
  const btnReset = document.getElementById('qubit-reset-btn');
  const tapArea = document.getElementById('qubit-tap-area');
  
  const vectorLine = document.getElementById('qubit-vector-line');
  const vectorDot = document.getElementById('qubit-vector-dot');
  const sliceEllipse = document.getElementById('qubit-slice-ellipse');
  
  const lblProbZero = document.getElementById('lbl-prob-zero');
  const lblProbOne = document.getElementById('lbl-prob-one');
  const lblAmpAlpha = document.getElementById('lbl-amp-alpha');
  const lblAmpBeta = document.getElementById('lbl-amp-beta');
  
  const readoutPanel = document.getElementById('qubit-readout-panel');
  const outcomeText = document.getElementById('qubit-outcome-text');

  // Animation & Physics Variables
  let p0 = 0.70; // Probability of |0⟩ (slider value / 100)
  let phase = 0; // Relative phase angle (φ) in radians
  let isCollapsed = false;
  let animationFrameId = null;
  let activeGSAPTween = null;

  // Accessibility Check
  const isReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Math Helper: calculate state coordinates
  // Uses 3D oblique projection parameters for the sphere
  function getQubitCoordinates(probabilityZero, phaseAngle) {
    // cos(θ) = 2*P(|0⟩) - 1. Vertically, |0⟩ is at +Z and |1⟩ is at -Z.
    const cosTheta = 2 * probabilityZero - 1;
    // sin(θ) = 2 * sqrt(P0 * P1)
    const sinTheta = 2 * Math.sqrt(probabilityZero * (1 - probabilityZero));
    
    // Oblique projection coordinates
    // Center is (100, 100), radius is 80, equatorial tilt is 15px vertically
    const x = 100 + 80 * sinTheta * Math.cos(phaseAngle);
    const y = 100 - 80 * cosTheta + 15 * sinTheta * Math.sin(phaseAngle);
    
    return { x, y, cosTheta, sinTheta };
  }

  // 2. Render Loop (Superposition Spin)
  function renderLoop() {
    if (isCollapsed) return;

    // Increment phase for rotation (skip if user prefers reduced motion)
    if (!isReducedMotion) {
      phase += 0.04;
      if (phase > Math.PI * 2) phase -= Math.PI * 2;
    }

    const { x, y, cosTheta, sinTheta } = getQubitCoordinates(p0, phase);

    // Update state vector line and pointer dot
    vectorLine.setAttribute('x2', x);
    vectorLine.setAttribute('y2', y);
    vectorDot.setAttribute('cx', x);
    vectorDot.setAttribute('cy', y);

    // Update the slice path (dashed ellipse showing the latitude of spin)
    sliceEllipse.setAttribute('cy', 100 - 80 * cosTheta);
    sliceEllipse.setAttribute('rx', 80 * sinTheta);
    sliceEllipse.setAttribute('ry', 15 * sinTheta);

    animationFrameId = requestAnimationFrame(renderLoop);
  }

  // 3. Update interface labels based on slider state
  function updateSliderDisplay() {
    p0 = parseFloat(slider.value) / 100;
    const p1 = 1 - p0;

    // Update simple percentage labels
    lblProbZero.textContent = `${Math.round(p0 * 100)}%`;
    lblProbOne.textContent = `${Math.round(p1 * 100)}%`;

    // Update amplitudes α, β (where P0 = |α|^2, P1 = |β|^2)
    const alpha = Math.sqrt(p0);
    const beta = Math.sqrt(p1);
    lblAmpAlpha.textContent = alpha.toFixed(2);
    lblAmpBeta.textContent = beta.toFixed(2);

    // Force rendering update immediately when slider moves
    if (!isCollapsed) {
      const { x, y, cosTheta, sinTheta } = getQubitCoordinates(p0, phase);
      vectorLine.setAttribute('x2', x);
      vectorLine.setAttribute('y2', y);
      vectorDot.setAttribute('cx', x);
      vectorDot.setAttribute('cy', y);
      
      sliceEllipse.setAttribute('cy', 100 - 80 * cosTheta);
      sliceEllipse.setAttribute('rx', 80 * sinTheta);
      sliceEllipse.setAttribute('ry', 15 * sinTheta);
    }
  }

  // 4. Born Rule Collapse (Triggered on click/tap)
  function measureQubit() {
    if (isCollapsed) return;
    isCollapsed = true;

    // Cancel animation loop
    if (animationFrameId) {
      cancelAnimationFrame(animationFrameId);
    }

    // Disable slider inputs during collapsed state
    slider.disabled = true;
    btnMeasure.disabled = true;
    btnReset.disabled = false;

    // Roll random number against Born rule probability
    const roll = Math.random();
    const collapsedToZero = roll < p0;

    // Target coordinates: top pole (100, 20) for |0⟩, bottom pole (100, 180) for |1⟩
    const targetX = 100;
    const targetY = collapsedToZero ? 20 : 180;

    // Update readout copy
    const isSimple = document.body.dataset.track === 'simple';
    if (isSimple) {
      const probPercent = Math.round((collapsedToZero ? p0 : 1 - p0) * 100);
      outcomeText.textContent = collapsedToZero 
        ? `|0⟩ (Heads) — had a ${probPercent}% chance` 
        : `|1⟩ (Tails) — had a ${probPercent}% chance`;
    } else {
      const probValue = collapsedToZero ? p0 : 1 - p0;
      outcomeText.textContent = collapsedToZero
        ? `|0⟩ — collapsed with probability |α|² = ${probValue.toFixed(2)}`
        : `|1⟩ — collapsed with probability |β|² = ${probValue.toFixed(2)}`;
    }

    // Current coordinates for animation origin
    const currentX = parseFloat(vectorDot.getAttribute('cx'));
    const currentY = parseFloat(vectorDot.getAttribute('cy'));

    const animState = { x: currentX, y: currentY };

    if (isReducedMotion) {
      // Snap instantly to target for reduced motion accessibility
      vectorLine.setAttribute('x2', targetX);
      vectorLine.setAttribute('y2', targetY);
      vectorDot.setAttribute('cx', targetX);
      vectorDot.setAttribute('cy', targetY);
      readoutPanel.classList.remove('hidden');
    } else {
      // Elastic snap animation using GSAP
      activeGSAPTween = gsap.to(animState, {
        x: targetX,
        y: targetY,
        duration: 0.5,
        ease: 'back.out(1.5)',
        onUpdate: () => {
          vectorLine.setAttribute('x2', animState.x);
          vectorLine.setAttribute('y2', animState.y);
          vectorDot.setAttribute('cx', animState.x);
          vectorDot.setAttribute('cy', animState.y);
        },
        onComplete: () => {
          // Reveal result readout with pop effect
          readoutPanel.classList.remove('hidden');
          // Add a subtle border flash to highlight outcome
          readoutPanel.classList.add('collapse-flash');
          setTimeout(() => readoutPanel.classList.remove('collapse-flash'), 300);
        }
      });
    }
  }

  // 5. Reset to superposition spin state
  function resetQubit() {
    isCollapsed = false;
    
    // Clear GSAP tween if running
    if (activeGSAPTween) {
      activeGSAPTween.kill();
      activeGSAPTween = null;
    }

    // Reset controls
    slider.disabled = false;
    btnMeasure.disabled = false;
    btnReset.disabled = true;
    readoutPanel.classList.add('hidden');

    // Restart rendering loop
    renderLoop();
  }

  // 6. Bind Event Listeners
  slider.addEventListener('input', updateSliderDisplay);
  btnMeasure.addEventListener('click', measureQubit);
  btnReset.addEventListener('click', resetQubit);
  tapArea.addEventListener('click', measureQubit);
  
  // Keyboard navigation for tap area
  tapArea.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      measureQubit();
    }
  });

  // 7. Initial Kickoff
  updateSliderDisplay();
  renderLoop();
}
```

### C. CSS Additions (`src/styles/v2-additions.css`)
Add the following styles to support glassmorphism, responsive sizing, and interactive feedback:

```css
/* ==========================================================================
   Qubit Collapse Playground (Feature 1.3)
   ========================================================================== */
.qubit-playground {
  background: rgba(245, 241, 232, 0.02);
  border: 1px solid rgba(245, 241, 232, 0.08);
  border-radius: 1.25rem;
  padding: 1.5rem;
  margin: 2rem auto;
  width: 100%;
  max-width: 440px;
  box-shadow: 0 8px 32px 0 rgba(0, 0, 0, 0.4);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  display: flex;
  flex-direction: column;
  align-items: center;
  transition: border-color 0.3s ease;
}

.qubit-playground:hover {
  border-color: rgba(232, 129, 74, 0.2);
}

.qubit-header {
  width: 100%;
  text-align: center;
  margin-bottom: 1rem;
}

.qubit-header h4 {
  font-family: var(--font-display);
  font-size: 1.15rem;
  font-weight: 700;
  color: var(--signal-cream);
  margin-bottom: 0.5rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.qubit-desc {
  font-size: 0.85rem;
  color: var(--muted-slate);
  line-height: 1.5;
  margin-bottom: 0;
}

.qubit-visualization-area {
  position: relative;
  width: 160px;
  height: 160px;
  margin: 0.5rem auto;
  cursor: pointer;
}

.qubit-tap-overlay {
  position: absolute;
  inset: 0;
  z-index: 5;
  border-radius: 50%;
  outline: none;
}

.qubit-tap-overlay:focus-visible {
  box-shadow: 0 0 0 2px var(--collapse-amber);
}

/* SVG Rendering Elements */
.qubit-sphere-bg {
  fill: rgba(245, 241, 232, 0.01);
  stroke: rgba(245, 241, 232, 0.1);
  stroke-width: 1.5px;
}

.qubit-equator {
  fill: none;
  stroke: rgba(245, 241, 232, 0.05);
  stroke-width: 1px;
}

.qubit-slice-guide {
  fill: none;
  stroke: var(--collapse-amber);
  stroke-width: 1px;
  stroke-dasharray: 3 3;
  opacity: 0.45;
}

.qubit-axis {
  stroke: rgba(245, 241, 232, 0.08);
  stroke-width: 1px;
}

.axis-horizontal {
  opacity: 0.5;
}

.qubit-pole {
  fill: var(--signal-cream);
  opacity: 0.5;
}

.qubit-pole-label {
  font-family: var(--font-mono);
  font-size: 11px;
  fill: var(--muted-slate);
  font-weight: 500;
}

.qubit-vector {
  stroke: var(--collapse-amber);
  stroke-width: 2.5px;
  stroke-linecap: round;
}

.qubit-vector-dot {
  fill: var(--collapse-amber);
  filter: drop-shadow(0 0 4px var(--collapse-amber));
}

/* Qubit Controls & Formula styles */
.qubit-controls {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.qubit-formula-container {
  text-align: center;
  min-height: 24px;
}

.qubit-formula-container div {
  font-size: 0.85rem;
  color: var(--muted-slate);
}

.formula-block {
  color: var(--collapse-amber) !important;
}

.slider-wrapper {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  width: 100%;
}

.slider-label {
  font-family: var(--font-mono);
  font-size: 0.7rem;
  color: var(--muted-slate);
  white-space: nowrap;
}

/* Custom Input Range styling (Glassmorphic) */
.qubit-slider {
  -webkit-appearance: none;
  appearance: none;
  width: 100%;
  height: 6px;
  background: rgba(245, 241, 232, 0.08);
  border-radius: 3px;
  outline: none;
  border: 1px solid rgba(245, 241, 232, 0.03);
}

.qubit-slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: var(--signal-cream);
  border: 2px solid var(--chamber-black);
  cursor: pointer;
  transition: background 0.2s, transform 0.1s;
}

.qubit-slider::-webkit-slider-thumb:hover {
  background: var(--collapse-amber);
  transform: scale(1.15);
}

.qubit-slider:disabled::-webkit-slider-thumb {
  opacity: 0.3;
  cursor: not-allowed;
  transform: none;
}

/* Buttons style */
.qubit-buttons {
  display: flex;
  gap: 0.75rem;
  width: 100%;
}

.qubit-btn {
  flex: 1;
  font-family: var(--font-mono);
  font-size: 0.8rem;
  letter-spacing: 0.05em;
  color: var(--chamber-black);
  background: var(--signal-cream);
  border: 1px solid var(--signal-cream);
  border-radius: 1.5rem;
  padding: 0.55rem 1rem;
  cursor: pointer;
  transition: all 0.3s ease;
  font-weight: 700;
}

.qubit-btn:hover:not(:disabled) {
  background: var(--collapse-amber);
  border-color: var(--collapse-amber);
  color: var(--signal-cream);
}

.qubit-btn:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}

.qubit-btn.secondary {
  background: transparent;
  color: var(--signal-cream);
  border-color: rgba(245, 241, 232, 0.25);
}

.qubit-btn.secondary:hover:not(:disabled) {
  border-color: var(--signal-cream);
  background: rgba(245, 241, 232, 0.04);
}

/* Outcome readout panel */
.qubit-readout-panel {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: rgba(232, 129, 74, 0.06);
  border: 1px solid rgba(232, 129, 74, 0.15);
  border-radius: 0.75rem;
  padding: 0.6rem;
  width: 100%;
  animation: panel-pulse 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}

.qubit-readout-panel.hidden {
  display: none;
}

.readout-title {
  font-family: var(--font-mono);
  font-size: 0.7rem;
  text-transform: uppercase;
  color: var(--muted-slate);
  letter-spacing: 0.05em;
  margin-bottom: 0.25rem;
}

.readout-text {
  font-family: var(--font-display);
  font-size: 1rem;
  font-weight: 700;
  color: var(--collapse-amber);
}

@keyframes panel-pulse {
  0% { transform: scale(0.96); opacity: 0; }
  100% { transform: scale(1); opacity: 1; }
}

@media (max-width: 480px) {
  .qubit-playground {
    padding: 1.25rem;
    margin: 1.5rem auto;
  }
  .qubit-visualization-area {
    width: 140px;
    height: 140px;
  }
}
```

---

## 3. Responsiveness, Styling & Accessibility Compliance

### Glassmorphic System Compatibility
The `.qubit-playground` class uses the workspace variables:
* Colors: `var(--chamber-black)`, `var(--signal-cream)`, `var(--collapse-amber)`, `var(--muted-slate)`
* Fonts: `var(--font-display)`, `var(--font-mono)`, `var(--font-body)`
* Backdrop blur filters and alpha-valued borders match the main cards exactly.

### Responsiveness
* Visualizations and SVGs use flexible widths (`width: 100%; height: 100%`) and scale relative to `.qubit-visualization-area` bounding boxes.
* Mobile-specific media query limits card padding and SVG size down to `140px` on small devices (under `480px` wide).

### Accessibility
1. **Keyboard Accessibility**: The qubit tap area `#qubit-tap-area` is a focused element (`tabindex="0"`), and keyboard listeners listen to `Enter` and `Space` to trigger measurement collapse.
2. **Reduced Motion**:
   - The media query `prefers-reduced-motion` is queried.
   - If user motion preference is `reduce`, the continuous `phase` increment inside the rendering loop is bypassed. The vector remains stationary at the static angle.
   - GSAP animation for the "snap" is skipped, snapping the coordinates instantly to prevent layout motion.
   - Glow transitions and scaling updates are rendered without motion.

---

## 4. Proposed Integration Plan (For Implementer)

### Step 1: Insert HTML Markup
Place the HTML snippet for `#qubit-playground` inside `index.html` within the `#reveal-card` div, directly above the `<button id="continue-btn" ...>` node.

### Step 2: Append CSS Styles
Append the CSS playground rules to `src/styles/v2-additions.css`.

### Step 3: Create JS Module
Create `src/qubitPlayground.js` and paste the JavaScript module content.

### Step 4: Import and Initialize inside `src/main.js`
At the top of `src/main.js`, add:
```javascript
import { initQubitPlayground } from './qubitPlayground.js';
```
And inside `document.addEventListener('DOMContentLoaded', () => { ... })`, add:
```javascript
try { initQubitPlayground(); } catch(e) { console.error('Qubit playground:', e); }
```

### Step 5: Verify Build
Run the package build script to ensure there are no bundling or asset errors:
```bash
npm run build
```
