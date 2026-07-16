# Handoff Report: Feature 1.3 - Tap-to-Collapse Interaction (Born Rule Simulator)

## 1. Observation

During our investigation of the codebase, we observed the following components and structures:
* **`index.html` (lines 60-90)**: Defines the HTML container for Chapter 1.
  - Line 60: `<div id="child-particle-container" tabindex="0" role="button" aria-label="Tap to reveal the explanation"></div>` is a Three.js scene showing a child silhouette.
  - Line 63: `<div id="reveal-card" class="reveal-card" data-state="collapsed" tabindex="-1">` defines the glassmorphic modal containing textual explanations for the `track-simple` and `track-technical` tracks.
* **`src/main.js` (lines 121-130)**: Sets up event listeners on `childContainer`. Tapping it collapses the 3D question marks and sets the state of `#reveal-card` to expanded:
  ```javascript
  if (childContainer) {
    childContainer.addEventListener('click', () => {
      triggerCollapse(() => {
        if (revealCard) { revealCard.dataset.state = 'expanded'; revealCard.focus(); }
      });
    });
  }
  ```
* **`src/styles/v2-additions.css` (lines 312-313)**: Hides/shows elements automatically based on track attributes using body-level classes:
  ```css
  body[data-track="simple"] .track-technical { display: none !important; }
  body[data-track="technical"] .track-simple { display: none !important; }
  ```
* **`src/childParticles.js` (lines 209-264)**: Runs the Three.js collapse animation (lerping orbiting question marks to a single point over 400ms, flashing amber, and calling the reveal-card callback).

---

## 2. Logic Chain

1. **Aesthetic Retention**: Replacing or extending the Three.js silhouette directly inside `#child-particle-container` would discard the pre-existing 3D particle art. It would also lead to layout crowding since the user has no conceptual context of superposition yet (this context is introduced *inside* the `#reveal-card`).
2. **Context Alignment**: The `#reveal-card` contains text discussing the "coin flip" (simple track) and "measurement projection" (technical track). Adding the interactive qubit simulator directly inside this card makes it a sandboxed space where users can play with the concept right next to the corresponding descriptions.
3. **Automatic Track Visibility**: The project already implements `body[data-track="simple"] .track-technical { display: none !important; }` and vice-versa. By creating a unified qubit simulator block with `.track-simple` and `.track-technical` classes inside its text descriptions, we can build a single container that automatically displays the correct educational content depending on the active track switch.
4. **Oblique Bloch Projection**: Implementing a 3D-like orbit in SVG using a tilted slice formula $x = 100 + 80 \sin(\theta)\cos(\varphi)$, $y = 100 - 80\cos(\theta) + 15\sin(\theta)\sin(\varphi)$ allows us to mathematically represent the relative phase $\varphi$ as horizontal orbit and the probability weight as vertical latitude. This teaches both superposition weights and phase rotation visually without requiring a separate WebGL context.
5. **Accessibility**: Modern accessibility standards require focus states, keyboard triggers, and motion reduction. By adding `tabindex="0"` and mapping key presses to the tap overlay, we ensure keyboard accessibility. Checking `window.matchMedia('(prefers-reduced-motion: reduce)')` enables disabling the phase animation and bypassing the GSAP snap interpolation, resolving accessibility concerns.

---

## 3. Caveats

- We assumed that GSAP is globally active and loaded (as seen in `src/main.js` line 11: `import { gsap } from 'gsap';`), which is confirmed by the dependencies in `package.json` (`"gsap": "^3.12.7"`).
- We did not implement code directly because this is a read-only investigation. The actual integration will be completed by the Implementer agent.

---

## 4. Conclusion

The Tap-to-Collapse Interaction (Feature 1.3) should be implemented as an SVG/HTML/JS widget (`#qubit-playground`) inside the `#reveal-card` panel. This provides a clean, responsive, and responsive Born rule simulation that updates dynamically with a slider, features dual-track copy, uses GSAP for snapping, and adheres to accessibility requirements for motion reduction and keyboard usage.

Detailed integration instructions and code assets are documented in `/Users/rohanchhabra/Documents/antigravity/sharp-oppenheimer/.agents/explorer_milestone1_3/analysis.md`.

---

## 5. Verification Method

To verify the proposed implementation plan:
1. Confirm the existence and syntax of `src/qubitPlayground.js`, HTML additions in `index.html`, and CSS rules in `src/styles/v2-additions.css`.
2. Verify clean compilation and bundling by executing:
   ```bash
   npm run build
   ```
3. Run the dev server (`npm run dev`) and test manually:
   - Click the 3D child particles to trigger collapse.
   - Confirm the `#reveal-card` opens and contains the Born rule widget.
   - Drag the slider and observe that the dashed ellipse (latitude slice) moves vertically and scales horizontally.
   - Click "Measure Qubit" or tap the qubit circle. Verify that the vector snaps to the correct pole and displays the matching Born rule probability readout.
   - Set browser preferences to "Reduce Motion". Verify the qubit vector stays static and snaps immediately on tap.
