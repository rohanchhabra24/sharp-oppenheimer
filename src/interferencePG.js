/**
 * interferencePG.js
 *
 * Feature 3.3 — Interference Playground
 * A 2-path interferometer rendered on a <canvas>. The user nudges a
 * "phase" dial and watches two sine waves shift from reinforcing
 * (bright / large amplitude output) to cancelling (dark / zero output).
 *
 * Conceptual accuracy:
 *  - Two paths of equal amplitude A = 1 are drawn.
 *  - Path 1 has phase = 0.
 *  - Path 2 has phase = φ (user-controlled via slider, 0 → 2π).
 *  - The summed output amplitude = 2·cos(φ/2) (from phasor addition).
 *  - Output intensity ∝ |amplitude|² = 4·cos²(φ/2).
 *  - At φ = 0   → constructive (bright): output = 2.
 *  - At φ = π   → destructive (dark):   output ≈ 0.
 *  - At φ = 2π  → constructive again.
 */

export function initInterferencePG() {
  const container = document.getElementById('interference-playground');
  if (!container) return;

  const canvas = container.querySelector('#interference-canvas');
  const phaseSlider = container.querySelector('#phase-slider');
  const phaseLabel = container.querySelector('#phase-label');
  const outputLabel = container.querySelector('#output-label');
  const outputBar = container.querySelector('#output-bar');

  if (!canvas || !phaseSlider) return;

  const ctx = canvas.getContext('2d');
  const W = canvas.offsetWidth || 500;
  const H = canvas.offsetHeight || 220;
  canvas.width = W;
  canvas.height = H;

  // Resize handler for responsiveness
  const ro = new ResizeObserver(() => {
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
    draw();
  });
  ro.observe(canvas);

  const WAVE_COLOR_1 = '#5c7fa3'; // muted blue
  const WAVE_COLOR_2 = '#e88d4e'; // collapse amber
  const SUM_COLOR = '#f5f1e8';    // signal cream

  function getPhase() {
    // slider value in degrees (0–360), converted to radians
    return (parseFloat(phaseSlider.value) * Math.PI) / 180;
  }

  function draw() {
    const cW = canvas.width;
    const cH = canvas.height;
    ctx.clearRect(0, 0, cW, cH);

    const phi = getPhase();
    const A = 0.35; // amplitude in fraction of half-canvas height
    const freq = 2; // number of full cycles across canvas
    const midY = cH / 2;

    // Draw path 1 (phase = 0)
    ctx.beginPath();
    ctx.strokeStyle = WAVE_COLOR_1;
    ctx.lineWidth = 1.5;
    ctx.globalAlpha = 0.6;
    for (let x = 0; x < cW; x++) {
      const t = (x / cW) * freq * 2 * Math.PI;
      const y = midY - A * cH * Math.sin(t);
      x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Draw path 2 (phase = phi)
    ctx.beginPath();
    ctx.strokeStyle = WAVE_COLOR_2;
    ctx.lineWidth = 1.5;
    ctx.globalAlpha = 0.6;
    for (let x = 0; x < cW; x++) {
      const t = (x / cW) * freq * 2 * Math.PI + phi;
      const y = midY - A * cH * Math.sin(t);
      x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Draw sum wave (output)
    // sum at each x = sin(t) + sin(t + phi) = 2·cos(phi/2)·sin(t + phi/2)
    const sumAmplitude = 2 * Math.cos(phi / 2);
    ctx.beginPath();
    ctx.strokeStyle = SUM_COLOR;
    ctx.lineWidth = 2.5;
    ctx.globalAlpha = 1.0;
    for (let x = 0; x < cW; x++) {
      const t = (x / cW) * freq * 2 * Math.PI;
      const y = midY - (A * cH / 2) * (Math.sin(t) + Math.sin(t + phi));
      x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.globalAlpha = 1.0;

    // Update intensity bar & label
    // Intensity = |sumAmplitude|² / 4 (normalized 0→1)
    const intensity = Math.cos(phi / 2) ** 2; // ranges 0 to 1
    const intensityPct = Math.round(intensity * 100);
    const phiDeg = Math.round((phi * 180) / Math.PI);

    if (phaseLabel) phaseLabel.textContent = `φ = ${phiDeg}°`;
    if (outputBar) outputBar.style.width = `${intensityPct}%`;
    if (outputLabel) {
      if (intensity > 0.85) {
        outputLabel.textContent = 'Constructive — paths reinforce';
        outputLabel.dataset.type = 'constructive';
      } else if (intensity < 0.15) {
        outputLabel.textContent = 'Destructive — paths cancel';
        outputLabel.dataset.type = 'destructive';
      } else {
        outputLabel.textContent = 'Partial interference';
        outputLabel.dataset.type = 'partial';
      }
    }
  }

  phaseSlider.addEventListener('input', () => {
    draw();
  });

  // Initial draw
  draw();
}
