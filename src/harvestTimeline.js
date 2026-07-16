/**
 * harvestTimeline.js
 *
 * Feature 6.1 — "Harvest Now, Decrypt Later" Interactive Timeline
 * A draggable marker on a timeline from "today" through
 * "PQC deployment" to "cryptographically-relevant quantum computer".
 * As the marker moves, an intercepted data packet shows as locked or unlocked.
 *
 * Conceptual accuracy:
 *  - "Harvest now, decrypt later" is a real documented threat vector.
 *  - PQC standardization (NIST FIPS 203/204/205) was completed in 2024.
 *  - Cryptographically Relevant Quantum Computer (CRQC) capable of breaking
 *    RSA-2048 requires ~20M physical qubits — broadly estimated 2030s–2040s.
 *  - Timeline positions: Today (2026) | PQC deployment (2027–2028) | CRQC (2035+).
 */

const MILESTONES = [
  { id: 'today',    label: 'Today (2026)',          year: 0,  },
  { id: 'pqc',      label: 'PQC Deployed',           year: 2,  },
  { id: 'crqc',     label: 'CRQC Arrives (~2035+)',  year: 9,  },
];

const TOTAL_YEARS = 9;

export function initHarvestTimeline() {
  const container = document.getElementById('harvest-timeline');
  if (!container) return;

  const track = container.querySelector('#harvest-track');
  const thumb = container.querySelector('#harvest-thumb');
  const yearLabel = container.querySelector('#harvest-year');
  const packetEl = container.querySelector('#harvest-packet');
  const statusLabel = container.querySelector('#harvest-status');
  const milestoneEls = container.querySelectorAll('.harvest-milestone');

  if (!track || !thumb) return;

  let isDragging = false;
  let progress = 0; // 0 → 1

  function getProgressFromEvent(e) {
    const rect = track.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const raw = (clientX - rect.left) / rect.width;
    return Math.max(0, Math.min(1, raw));
  }

  function update(p) {
    progress = p;
    const pct = Math.round(p * 100);
    const year = 2026 + Math.round(p * TOTAL_YEARS);

    // Move thumb
    thumb.style.left = `${pct}%`;

    // Update year label
    if (yearLabel) yearLabel.textContent = year >= 2035 ? '2035+' : year;

    // Determine threat state
    const pqcPassed = p >= (2 / TOTAL_YEARS);
    const crqcPassed = p >= 1.0;

    // Packet lock state
    if (!pqcPassed) {
      // Before PQC: packet collected but not yet protected — VULNERABLE after CRQC
      packetEl?.setAttribute('data-state', 'vulnerable');
      if (statusLabel) {
        statusLabel.textContent = 'Data is being collected. Not yet protected by PQC.';
        statusLabel.dataset.threat = 'medium';
      }
    } else if (pqcPassed && !crqcPassed) {
      // PQC deployed, CRQC not yet here: safe
      packetEl?.setAttribute('data-state', 'safe');
      if (statusLabel) {
        statusLabel.textContent = 'PQC deployed. Data is quantum-safe.';
        statusLabel.dataset.threat = 'low';
      }
    } else {
      // CRQC arrived — check if PQC was deployed before harvest
      packetEl?.setAttribute('data-state', 'crqc-arrived');
      if (statusLabel) {
        statusLabel.textContent = 'CRQC arrived. Historically harvested non-PQC data is now decryptable.';
        statusLabel.dataset.threat = 'high';
      }
    }

    // Highlight active milestones
    milestoneEls.forEach(el => {
      const mYear = parseInt(el.dataset.year);
      el.classList.toggle('passed', mYear <= year);
    });
  }

  // Mouse events
  thumb.addEventListener('mousedown', (e) => {
    isDragging = true;
    e.preventDefault();
  });
  document.addEventListener('mousemove', (e) => {
    if (!isDragging) return;
    update(getProgressFromEvent(e));
  });
  document.addEventListener('mouseup', () => { isDragging = false; });

  // Touch events
  thumb.addEventListener('touchstart', (e) => {
    isDragging = true;
    e.preventDefault();
  }, { passive: false });
  document.addEventListener('touchmove', (e) => {
    if (!isDragging) return;
    update(getProgressFromEvent(e));
  }, { passive: true });
  document.addEventListener('touchend', () => { isDragging = false; });

  // Click on track
  track.addEventListener('click', (e) => {
    update(getProgressFromEvent(e));
  });

  // Keyboard support for thumb
  thumb.setAttribute('tabindex', '0');
  thumb.setAttribute('role', 'slider');
  thumb.setAttribute('aria-valuemin', '0');
  thumb.setAttribute('aria-valuemax', '100');
  thumb.addEventListener('keydown', (e) => {
    const STEP = 1 / TOTAL_YEARS;
    if (e.key === 'ArrowRight') update(Math.min(1, progress + STEP));
    if (e.key === 'ArrowLeft') update(Math.max(0, progress - STEP));
  });

  // Init
  update(0);
}
