/**
 * coherenceRace.js
 *
 * Feature 4.2 — Coherence-Time Race Animation
 * A horizontal bar/timer visualization showing how long different qubit
 * technologies can hold their quantum state before decohering.
 *
 * Conceptual accuracy:
 *  - Coherence times are physics-grounded estimates from literature (2024):
 *    Superconducting: T2 ~ 100–500 µs (state of the art)
 *    Trapped ion:     T2 ~ 10–100 s (world-leading coherence)
 *    Photonic:        T2 ~ femtoseconds at room temp (decoherence not applicable in same way)
 *    Neutral atom:    T2 ~ 1–10 s
 *    NMR (SpinQ):     T2 ~ seconds (but doesn't scale)
 *  - We normalize these to a relative log scale for visual comparison.
 *  - The animation runs as an animated "race" of bars growing simultaneously.
 */

const TECHNOLOGIES = [
  {
    name: 'Superconducting',
    detail: '~100–500 µs (IBM, Google)',
    coherenceUs: 300,       // µs — representative state-of-the-art T2
    logValue: 2.5,          // log10(300µs) — for visual bar length
    color: '#5c7fa3',
    icon: '❄️',
  },
  {
    name: 'Neutral Atom',
    detail: '~1–10 s (QuEra, Pasqal)',
    coherenceUs: 5_000_000, // 5 s in µs
    logValue: 6.7,
    color: '#8b6fa0',
    icon: '⚛️',
  },
  {
    name: 'Trapped Ion',
    detail: '~10–100 s (IonQ, Quantinuum)',
    coherenceUs: 50_000_000, // 50 s in µs
    logValue: 7.7,
    color: '#e88d4e',
    icon: '⚡',
  },
  {
    name: 'NMR (SpinQ)',
    detail: '~1–10 s (not scalable)',
    coherenceUs: 5_000_000,
    logValue: 6.7,
    color: '#4e9e6e',
    icon: '🔬',
  },
];

// Normalize logValues to percentage of container width
const MAX_LOG = Math.max(...TECHNOLOGIES.map(t => t.logValue));
const MIN_LOG = Math.min(...TECHNOLOGIES.map(t => t.logValue));

function normalize(logVal) {
  if (MAX_LOG === MIN_LOG) return 100;
  return Math.round(((logVal - MIN_LOG) / (MAX_LOG - MIN_LOG)) * 85 + 10); // 10%–95%
}

export function initCoherenceRace() {
  const container = document.getElementById('coherence-race');
  if (!container) return;

  const raceTrack = container.querySelector('#coherence-race-track');
  const startBtn = container.querySelector('#coherence-start-btn');

  if (!raceTrack) return;

  // Build race bars
  raceTrack.innerHTML = '';
  TECHNOLOGIES.forEach((tech, i) => {
    const pct = normalize(tech.logValue);
    const row = document.createElement('div');
    row.className = 'coherence-row';
    row.innerHTML = `
      <div class="coherence-label">
        <span class="coherence-icon">${tech.icon}</span>
        <span class="coherence-name">${tech.name}</span>
      </div>
      <div class="coherence-bar-track">
        <div class="coherence-bar" id="coherence-bar-${i}" style="width:0%; background:${tech.color};" data-target="${pct}"></div>
      </div>
      <div class="coherence-detail">${tech.detail}</div>
    `;
    raceTrack.appendChild(row);
  });

  function runRace() {
    const bars = raceTrack.querySelectorAll('.coherence-bar');
    bars.forEach((bar) => {
      bar.style.width = '0%';
    });

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduced) {
      bars.forEach(bar => {
        bar.style.width = `${bar.dataset.target}%`;
        bar.style.transition = 'none';
      });
      return;
    }

    // Stagger-animate each bar
    bars.forEach((bar, i) => {
      setTimeout(() => {
        bar.style.transition = `width 1.2s cubic-bezier(0.25, 1, 0.5, 1)`;
        bar.style.width = `${bar.dataset.target}%`;
      }, i * 150);
    });
  }

  if (startBtn) {
    startBtn.addEventListener('click', runRace);
  }

  // Auto-run when scrolled into view
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          setTimeout(runRace, 400);
          observer.disconnect();
        }
      });
    },
    { threshold: 0.3 }
  );
  observer.observe(container);
}
