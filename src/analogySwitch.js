// Feature 1.2: Toggleable Analogy Switch Module
let coinAnimId = null;
let rippleAnimId = null;
let activeTab = 'coin';

export function initAnalogySwitch() {
  const container = document.querySelector('.analogy-container');
  if (!container) return;

  const toggleWrapper = container.querySelector('.analogy-toggle');
  const toggleButtons = container.querySelectorAll('.analogy-toggle-btn');
  const panels = container.querySelectorAll('.analogy-panel');

  const coinCanvas = document.getElementById('coin-analogy-canvas');
  const rippleCanvas = document.getElementById('ripple-analogy-canvas');

  if (!coinCanvas || !rippleCanvas) return;

  const coinCtx = coinCanvas.getContext('2d');
  const rippleCtx = rippleCanvas.getContext('2d');

  // Accessibility Check
  const isReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ── Tab Switch Handler ──
  function switchTab(target) {
    activeTab = target;
    toggleWrapper.setAttribute('data-active', target);

    toggleButtons.forEach((btn) => {
      if (btn.getAttribute('data-target') === target) {
        btn.classList.add('active');
        btn.setAttribute('aria-selected', 'true');
      } else {
        btn.classList.remove('active');
        btn.setAttribute('aria-selected', 'false');
      }
    });

    panels.forEach((panel) => {
      if (panel.getAttribute('id') === `analogy-${target}-panel`) {
        panel.classList.add('active');
      } else {
        panel.classList.remove('active');
      }
    });
  }

  toggleButtons.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      const target = e.currentTarget.getAttribute('data-target');
      switchTab(target);
    });
  });

  // ── 1. Coin Animation Loop ──
  let coinTheta = 0.6; // initial angle in radians

  function drawCoin() {
    // If not visible, skip rendering to save CPU
    if (coinCanvas.offsetParent === null) {
      coinAnimId = requestAnimationFrame(drawCoin);
      return;
    }

    coinCtx.clearRect(0, 0, coinCanvas.width, coinCanvas.height);

    const cx = coinCanvas.width / 2;
    const baseCy = coinCanvas.height / 2;
    const radius = 50;

    // Physics-like Bobbing and Spin
    let bob = 0;
    if (!isReducedMotion) {
      coinTheta += 0.04;
      if (coinTheta > Math.PI * 2) coinTheta -= Math.PI * 2;
      bob = Math.sin(coinTheta * 2.5) * 15;
    }
    const cy = baseCy + bob;

    // 1. Draw floor shadow
    const dist = 15 - bob; // range 0 to 30
    const shadowOpacity = 0.45 - (dist / 30) * 0.3; // range 0.15 to 0.45
    const shadowRadiusX = 40 + (dist / 30) * 20; // range 40 to 60
    const shadowRadiusY = 10 + (dist / 30) * 5;  // range 10 to 15

    coinCtx.beginPath();
    coinCtx.ellipse(cx, 210, shadowRadiusX, shadowRadiusY, 0, 0, 2 * Math.PI);
    coinCtx.fillStyle = `rgba(0, 0, 0, ${shadowOpacity})`;
    coinCtx.fill();

    // 2. Draw coin
    const h = radius * Math.abs(Math.cos(coinTheta));

    // Gradient for coin face
    const grad = coinCtx.createLinearGradient(cx - radius, cy - h, cx + radius, cy + h);
    grad.addColorStop(0, '#FFE082');
    grad.addColorStop(0.5, '#FFB300');
    grad.addColorStop(1, '#FF6F00');

    // Draw rim thickness offset downwards
    const rimThickness = 6 * Math.abs(Math.sin(coinTheta));
    coinCtx.fillStyle = '#C76A32'; // darker bronze rim
    for (let offset = rimThickness; offset > 0; offset -= 0.5) {
      coinCtx.beginPath();
      coinCtx.ellipse(cx, cy + offset, radius, h, 0, 0, 2 * Math.PI);
      coinCtx.fill();
    }

    // Draw coin face
    coinCtx.fillStyle = grad;
    coinCtx.beginPath();
    coinCtx.ellipse(cx, cy, radius, h, 0, 0, 2 * Math.PI);
    coinCtx.fill();

    // Draw Face label ("H" or "T")
    coinCtx.fillStyle = '#4A2306';
    const fontSize = Math.max(10, Math.round(28 * Math.abs(Math.cos(coinTheta))));
    coinCtx.font = `bold ${fontSize}px sans-serif`;
    coinCtx.textAlign = 'center';
    coinCtx.textBaseline = 'middle';
    const text = Math.cos(coinTheta) >= 0 ? 'H' : 'T';
    coinCtx.fillText(text, cx, cy);

    coinAnimId = requestAnimationFrame(drawCoin);
  }

  // ── 2. Ripple Animation Loop ──
  // Downscaled resolution grid for high performance
  const gridW = 200;
  const gridH = 125;
  const offscreenCanvas = document.createElement('canvas');
  offscreenCanvas.width = gridW;
  offscreenCanvas.height = gridH;
  const offscreenCtx = offscreenCanvas.getContext('2d');
  const imgData = offscreenCtx.createImageData(gridW, gridH);
  const data = imgData.data;

  // Wave parameters
  const s1 = { x: 75, y: 62 }; // point source 1
  const s2 = { x: 125, y: 62 }; // point source 2
  const k = 0.35; // wave number
  const omega = 0.08; // wave frequency
  let rippleTime = 0;

  function drawRipples() {
    // If not visible, skip rendering to save CPU
    if (rippleCanvas.offsetParent === null) {
      rippleAnimId = requestAnimationFrame(drawRipples);
      return;
    }

    if (!isReducedMotion) {
      rippleTime += 1;
    }

    // Update pixel buffer
    for (let y = 0; y < gridH; y++) {
      for (let x = 0; x < gridW; x++) {
        // Distance to sources
        const dx1 = x - s1.x;
        const dy1 = y - s1.y;
        const r1 = Math.sqrt(dx1 * dx1 + dy1 * dy1);

        const dx2 = x - s2.x;
        const dy2 = y - s2.y;
        const r2 = Math.sqrt(dx2 * dx2 + dy2 * dy2);

        // Wave amplitudes with distance decay
        const a1 = 12 / (r1 + 8);
        const a2 = 12 / (r2 + 8);

        // Superposition equation
        const w = a1 * Math.sin(r1 * k - rippleTime * omega) + a2 * Math.sin(r2 * k - rippleTime * omega);

        // Map w to color buffer
        const idx = (y * gridW + x) * 4;

        if (w >= 0) {
          // Interpolate between base (#0A0B0D: 10, 11, 13) and glowing amber (#E8814A: 232, 129, 74)
          const factor = Math.min(1.0, w);
          data[idx]     = 10 + factor * 222;
          data[idx + 1] = 11 + factor * 118;
          data[idx + 2] = 13 + factor * 61;
        } else {
          // Interpolate between base (#0A0B0D: 10, 11, 13) and deep slate/blue (20, 40, 70)
          const factor = Math.min(1.0, -w);
          data[idx]     = 10 + factor * 10;
          data[idx + 1] = 11 + factor * 29;
          data[idx + 2] = 13 + factor * 57;
        }
        data[idx + 3] = 255; // Alpha
      }
    }

    offscreenCtx.putImageData(imgData, 0, 0);

    // Draw offscreen canvas scaled up onto the main canvas with smoothing
    rippleCtx.imageSmoothingEnabled = true;
    rippleCtx.clearRect(0, 0, rippleCanvas.width, rippleCanvas.height);
    rippleCtx.drawImage(offscreenCanvas, 0, 0, rippleCanvas.width, rippleCanvas.height);

    rippleAnimId = requestAnimationFrame(drawRipples);
  }

  // Start both animation loops
  drawCoin();
  drawRipples();
}

export function cleanupAnalogySwitch() {
  if (coinAnimId) {
    cancelAnimationFrame(coinAnimId);
    coinAnimId = null;
  }
  if (rippleAnimId) {
    cancelAnimationFrame(rippleAnimId);
    rippleAnimId = null;
  }
}
