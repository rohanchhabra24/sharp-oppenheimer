/**
 * superpositionSandbox.js
 *
 * Feature 3.1 — Superposition Sandbox
 * A single qubit starting in |0⟩ state, a Hadamard (H) gate button, and a
 * "Measure 100 times" button that runs a fast animated loop, tallying results
 * live into a bar chart — proving the 50/50 split instead of just asserting it.
 *
 * Conceptual accuracy:
 *  - The qubit starts in |0⟩ (north pole of Bloch sphere).
 *  - Pressing H applies the Hadamard gate: |0⟩ → (|0⟩ + |1⟩)/√2
 *    — equal superposition, equal probability of each outcome.
 *  - "Measure 100 times" collapses the state 100 times independently,
 *    each time with probability 0.5 for |0⟩ and 0.5 for |1⟩ (Born rule).
 *  - After measurement the state collapses, so a new H is needed to re-enter superposition.
 */

const ANIMATION_DELAY_MS = 30; // ms between each animated measurement tick

export function initSuperpositionSandbox() {
  const container = document.getElementById('superposition-sandbox');
  if (!container) return;

  // State
  let inSuperposition = false;
  let isMeasuring = false;
  let count0 = 0;
  let count1 = 0;
  let total = 0;

  // DOM refs
  const stateLabel = container.querySelector('#ss-state-label');
  const hadamardBtn = container.querySelector('#ss-hadamard-btn');
  const measureBtn = container.querySelector('#ss-measure-btn');
  const resetBtn = container.querySelector('#ss-reset-btn');
  const bar0 = container.querySelector('#ss-bar-0');
  const bar1 = container.querySelector('#ss-bar-1');
  const pct0 = container.querySelector('#ss-pct-0');
  const pct1 = container.querySelector('#ss-pct-1');
  const count0El = container.querySelector('#ss-count-0');
  const count1El = container.querySelector('#ss-count-1');
  const totalEl = container.querySelector('#ss-total');
  const svgQubit = container.querySelector('#ss-qubit-svg');

  function updateStateDisplay() {
    if (!inSuperposition) {
      stateLabel.textContent = '|0⟩';
      stateLabel.dataset.state = 'zero';
      svgQubit.dataset.state = 'zero';
    } else {
      stateLabel.textContent = '(|0⟩ + |1⟩) / √2';
      stateLabel.dataset.state = 'superposition';
      svgQubit.dataset.state = 'superposition';
    }
  }

  function updateBars() {
    const p0 = total === 0 ? 50 : Math.round((count0 / total) * 100);
    const p1 = total === 0 ? 50 : Math.round((count1 / total) * 100);
    bar0.style.width = `${p0}%`;
    bar1.style.width = `${p1}%`;
    pct0.textContent = `${p0}%`;
    pct1.textContent = `${p1}%`;
    count0El.textContent = count0;
    count1El.textContent = count1;
    totalEl.textContent = total;
  }

  function applyHadamard() {
    if (isMeasuring) return;
    inSuperposition = true;
    updateStateDisplay();
    hadamardBtn.disabled = true;
    measureBtn.disabled = false;
  }

  function collapseOnce() {
    // Born rule: each outcome equally likely (0.5/0.5)
    const outcome = Math.random() < 0.5 ? 0 : 1;
    if (outcome === 0) count0++;
    else count1++;
    total++;
    inSuperposition = false; // state collapses after measurement
    return outcome;
  }

  function runMeasurements() {
    if (!inSuperposition || isMeasuring) return;
    isMeasuring = true;
    measureBtn.disabled = true;
    hadamardBtn.disabled = true;
    resetBtn.disabled = true;

    const RUNS = 100;
    let run = 0;

    const tick = () => {
      if (run >= RUNS) {
        isMeasuring = false;
        updateStateDisplay();
        measureBtn.disabled = true; // state collapsed, need H again
        hadamardBtn.disabled = false;
        resetBtn.disabled = false;
        return;
      }
      collapseOnce();
      // Keep superposition display during run for visual clarity,
      // only collapse display at the end.
      updateBars();
      run++;
      // Re-enter superposition for next shot (conceptually: we prepare
      // 100 independent copies of the same state, each measured once)
      if (run < RUNS) inSuperposition = true;

      // Respect reduced motion
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduced) {
        tick(); // run synchronously
      } else {
        setTimeout(tick, ANIMATION_DELAY_MS);
      }
    };

    tick();
  }

  function resetSandbox() {
    if (isMeasuring) return;
    inSuperposition = false;
    count0 = 0;
    count1 = 0;
    total = 0;
    hadamardBtn.disabled = false;
    measureBtn.disabled = true;
    resetBtn.disabled = false;
    updateStateDisplay();
    updateBars();
  }

  // Wire up buttons
  hadamardBtn.addEventListener('click', applyHadamard);
  measureBtn.addEventListener('click', runMeasurements);
  resetBtn.addEventListener('click', resetSandbox);

  // Also support keyboard on buttons
  [hadamardBtn, measureBtn, resetBtn].forEach(btn => {
    btn.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); btn.click(); }
    });
  });

  // Init
  resetSandbox();
}
