# Analysis & Implementation Plan: Scroll-Linked Title Transformation

**Milestone 1 — Feature 1.1: Scroll-Linked Title Transformation (Hero)**

---

## 1. Overview
The goal is to morph the active hero subhead text (either `"the machine that thinks in maybes"` in the simple track or `"unitary computation in complex hilbert space"` in the technical track) into a single animated qubit representing a Bloch sphere as the user scrolls past the hero section.

To achieve this seamlessly, we will:
1. Layer the subheads and a new SVG qubit element on top of each other using a CSS grid-layering container.
2. Drive the fading out of the subhead text and fading in/scaling up of the qubit using a single coordinated GSAP Timeline and ScrollTrigger.
3. Use lightweight CSS keyframes to wobble the qubit vector and dot, giving it a persistent feeling of quantum uncertainty.
4. Support `prefers-reduced-motion` by disabling scaling, translation, and wobble animations, falling back to a clean opacity fade.

---

## 2. HTML Structure Changes (`index.html`)

We wrap the track subheads and insert our SVG qubit inside a new `.hero-subhead-wrapper` container. This allows them to center perfectly at the same coordinate space.

### Location:
Line 33 to 38 in `index.html`.

### Proposed HTML modification:
```html
    <!-- Combined subheads container with SVG Qubit -->
    <div class="hero-subhead-wrapper">
      <div class="track-simple">
        <p class="hero-subhead">the machine that thinks in maybes</p>
      </div>
      <div class="track-technical">
        <p class="hero-subhead">unitary computation in complex hilbert space</p>
      </div>

      <!-- Feature 1.1 Qubit -->
      <div class="hero-qubit-container" aria-hidden="true">
        <svg class="hero-qubit-svg" viewBox="0 0 100 100" width="100" height="100">
          <!-- Bloch sphere background representation -->
          <circle class="qubit-sphere-bg" cx="50" cy="50" r="45" fill="none" stroke="var(--muted-slate)" stroke-width="0.75" stroke-dasharray="3 3" opacity="0.3" />
          <ellipse class="qubit-equator" cx="50" cy="50" rx="45" ry="15" fill="none" stroke="var(--muted-slate)" stroke-width="0.75" stroke-dasharray="3 3" opacity="0.2" />
          
          <!-- Spherical Axes -->
          <line class="qubit-axis" x1="50" y1="5" x2="50" y2="95" stroke="var(--muted-slate)" stroke-width="0.75" opacity="0.2" />
          <line class="qubit-axis" x1="5" y1="50" x2="95" y2="50" stroke="var(--muted-slate)" stroke-width="0.75" opacity="0.2" />
          
          <!-- Poles: |0> at top, |1> at bottom -->
          <circle class="qubit-pole" cx="50" cy="5" r="2.5" fill="var(--muted-slate)" opacity="0.6" />
          <circle class="qubit-pole" cx="50" cy="95" r="2.5" fill="var(--muted-slate)" opacity="0.6" />
          <text class="qubit-label" x="55" y="10" fill="var(--muted-slate)" font-family="var(--font-mono)" font-size="7" opacity="0.5">|0⟩</text>
          <text class="qubit-label" x="55" y="94" fill="var(--muted-slate)" font-family="var(--font-mono)" font-size="7" opacity="0.5">|1⟩</text>
          
          <!-- State Vector: wobbling line and dot -->
          <g class="qubit-state-vector">
            <line class="qubit-vector-line" x1="50" y1="50" x2="50" y2="15" stroke="var(--collapse-amber)" stroke-width="1.5" />
            <circle class="qubit-vector-dot" cx="50" cy="15" r="4.5" fill="var(--collapse-amber)" />
            <!-- Pulsing outer ring -->
            <circle class="qubit-vector-pulse" cx="50" cy="15" r="4.5" fill="none" stroke="var(--collapse-amber)" stroke-width="1" opacity="0.6" />
          </g>
        </svg>
      </div>
    </div>
```

---

## 3. CSS Styles (`src/styles/v2-additions.css`)

The styles utilize existing CSS variables (`--muted-slate`, `--collapse-amber`, etc.) and establish a grid layering layout.

```css
/* ── Feature 1.1: Hero Scroll-Linked Title Transformation ── */
.hero-subhead-wrapper {
  position: relative;
  width: 100%;
  display: grid;
  place-items: center;
  margin-top: var(--space-md);
  min-height: 4rem; /* Safe space to prevent layout shifts */
  z-index: 2;
}

/* Force both track divs and qubit container into the same grid cell to layer them */
.hero-subhead-wrapper > div {
  grid-area: 1 / 1;
  width: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
}

.hero-qubit-container {
  grid-area: 1 / 1;
  width: 100px;
  height: 100px;
  opacity: 0;
  transform: scale(0.2);
  pointer-events: none;
  display: flex;
  justify-content: center;
  align-items: center;
  transition: opacity 0.3s var(--ease-out-expo), transform 0.3s var(--ease-out-expo);
}

.hero-qubit-svg {
  width: 100%;
  height: 100%;
  overflow: visible;
}

/* Wobbling animation for the state vector group */
.qubit-state-vector {
  transform-origin: 50px 50px;
  animation: qubit-wobble 4s ease-in-out infinite;
}

/* Pulsing outer ring on the state dot */
.qubit-vector-pulse {
  animation: qubit-pulse 2s ease-in-out infinite;
  transform-origin: 50px 15px; /* Relative to its center inside the SVG */
}

@keyframes qubit-wobble {
  0%, 100% {
    transform: rotate(-20deg);
  }
  50% {
    transform: rotate(20deg);
  }
}

@keyframes qubit-pulse {
  0% {
    transform: scale(1);
    opacity: 0.8;
  }
  100% {
    transform: scale(2);
    opacity: 0;
  }
}

/* Accessibility: Support prefers-reduced-motion */
@media (prefers-reduced-motion: reduce) {
  .qubit-state-vector {
    animation: none !important;
    transform: rotate(-10deg) !important; /* static position */
  }
  .qubit-vector-pulse {
    animation: none !important;
    opacity: 0 !important;
  }
  .hero-qubit-container {
    transition: none !important;
  }
}
```

---

## 4. ScrollTrigger Configuration (`src/animations.js`)

We will rewrite `initHero()` in `src/animations.js` to coordinate the pinning, fadeout of headline/subhead, and fade-in of the qubit using a single GSAP Timeline.

### Code updates:
```javascript
function initHero() {
  const hero = document.querySelector('#hero');
  if (!hero) return;

  const reduced = prefersReducedMotion();

  const headline = hero.querySelector('.hero-headline');
  const subheads = getVisible(hero, '.hero-subhead');
  const scrollCue = hero.querySelector('.scroll-cue');
  const qubit = hero.querySelector('.hero-qubit-container');

  // Coordinated timeline with scrubbing & pinning
  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: hero,
      start: 'top top',
      end: reduced ? 'bottom top' : '+=100vh',
      pin: !reduced,
      pinSpacing: !reduced,
      scrub: true,
      onUpdate: (self) => {
        scrollProgress.hero = self.progress;
      },
    },
  });

  // 1. Scroll cue fades out immediately (first 20% scroll)
  if (scrollCue) {
    tl.fromTo(
      scrollCue,
      { opacity: 1 },
      { opacity: 0, ease: 'none', duration: 0.2 },
      0
    );
  }

  // 2. Headline fades out and scales down slightly (40% to 80% scroll)
  if (headline) {
    tl.fromTo(
      headline,
      { opacity: 1, scale: 1 },
      { opacity: 0, scale: reduced ? 1 : 0.95, ease: 'power1.inOut', duration: 0.4 },
      0.4
    );
  }

  // 3. Subheads (active track) fade out and scale down (20% to 60% scroll)
  subheads.forEach((subhead) => {
    tl.fromTo(
      subhead,
      { opacity: 1, scale: 1 },
      { opacity: 0, scale: reduced ? 1 : 0.5, ease: 'power1.inOut', duration: 0.4 },
      0.2
    );
  });

  // 4. Qubit container fades in and scales up (40% to 80% scroll)
  if (qubit) {
    tl.fromTo(
      qubit,
      { opacity: 0, scale: reduced ? 0.5 : 0.2 },
      { opacity: 1, scale: 1, ease: 'back.out(1.7)', duration: 0.4 },
      0.4
    );
  }
}
```

---

## 5. Rationale & Quality Factors

- **Coordinated Animations**: By using a single GSAP timeline and absolute track-independent coordinates, the morph visual effect is smooth and completely synchronous.
- **Responsiveness**: Centering with CSS Grid Layering (`grid-area: 1/1`) guarantees that wrap boundaries and viewport scaling won't cause the elements to drift apart.
- **No Layout Shifts**: Setting `min-height: 4rem` on the `.hero-subhead-wrapper` preserves a structural box in the flow.
- **Robust Track Toggles**: The track toggle in `main.js` kills existing ScrollTriggers and calls `initAnimations()`. Since `fromTo` resets target values, this implementation resets seamlessly when track toggling occurs.
- **Reduced Motion Support**: Scaling is disabled on components, and CSS/SVG wobble animations are stripped down to static displays if `prefers-reduced-motion` is active.
