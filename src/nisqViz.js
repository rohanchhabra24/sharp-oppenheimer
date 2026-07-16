/**
 * nisqViz.js
 *
 * Feature 7.1 — NISQ vs. FTQC Noise Visualization
 * Two side-by-side SVG qubits: one wobbles and randomly flips (NISQ),
 * the other stays rock-steady on the Bloch sphere (FTQC/logical qubit).
 *
 * Conceptual accuracy:
 *  - NISQ: physical qubits experience stochastic phase-flip and bit-flip errors.
 *    Represented as random angular jitter on the Bloch sphere + occasional
 *    full flip to the opposite pole (bit-flip).
 *  - FTQC (logical qubit): error correction via surface codes keeps the
 *    state stable. Represented as a steady state vector with no jitter.
 */

export function initNisqViz() {
  const container = document.getElementById('nisq-viz');
  if (!container) return;

  const nisqSvg = container.querySelector('#nisq-qubit-svg');
  const ftqcSvg = container.querySelector('#ftqc-qubit-svg');

  if (!nisqSvg || !ftqcSvg) return;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // NISQ qubit state
  let nisqTheta = Math.PI / 4; // polar angle (0 = |0⟩, π = |1⟩)
  let nisqPhi = 0;             // azimuthal angle

  function blochToSVG(theta, phi, cx, cy, r) {
    // Project 3D Bloch sphere point onto 2D SVG
    // x = r·sin(θ)·cos(φ), y = -r·cos(θ) (y-axis up → down in SVG)
    const x = cx + r * Math.sin(theta) * Math.cos(phi);
    const y = cy - r * Math.cos(theta);
    return { x, y };
  }

  function updateNisqVector() {
    const line = nisqSvg.querySelector('#nisq-vector-line');
    const dot  = nisqSvg.querySelector('#nisq-vector-dot');
    if (!line || !dot) return;
    const pos = blochToSVG(nisqTheta, nisqPhi, 100, 100, 75);
    line.setAttribute('x2', pos.x);
    line.setAttribute('y2', pos.y);
    dot.setAttribute('cx', pos.x);
    dot.setAttribute('cy', pos.y);
  }

  function updateFtqcVector() {
    // FTQC stays perfectly at |0⟩ (north pole)
    const line = ftqcSvg.querySelector('#ftqc-vector-line');
    const dot  = ftqcSvg.querySelector('#ftqc-vector-dot');
    if (!line || !dot) return;
    // North pole in SVG coords: (100, 25) for r=75, cy=100
    line.setAttribute('x2', 100);
    line.setAttribute('y2', 25);
    dot.setAttribute('cx', 100);
    dot.setAttribute('cy', 25);
  }

  if (reduced) {
    updateNisqVector();
    updateFtqcVector();
    return;
  }

  let frame = 0;
  let flipCooldown = 0;

  function animateNisq() {
    frame++;
    flipCooldown--;

    // Add random jitter (phase flip and amplitude noise)
    nisqTheta += (Math.random() - 0.5) * 0.08;
    nisqPhi   += (Math.random() - 0.5) * 0.12;

    // Clamp theta to valid range [0, π]
    nisqTheta = Math.max(0.05, Math.min(Math.PI - 0.05, nisqTheta));

    // Random bit-flip event (approximately every 3 seconds at 60fps ~ 180 frames)
    if (flipCooldown <= 0 && Math.random() < 0.005) {
      nisqTheta = nisqTheta < Math.PI / 2 ? Math.PI * 0.85 : Math.PI * 0.15;
      flipCooldown = 120; // cooldown before next flip
    }

    updateNisqVector();
    requestAnimationFrame(animateNisq);
  }

  updateFtqcVector();
  animateNisq();
}
