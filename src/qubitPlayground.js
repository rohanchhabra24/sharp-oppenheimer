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
