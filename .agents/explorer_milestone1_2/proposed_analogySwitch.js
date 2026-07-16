import { getScrollProgress } from './animations.js';

let coinCanvas = null;
let rippleCanvas = null;
let coinCtx = null;
let rippleCtx = null;
let animationFrameId = null;

let coinTheta = 0;
let rippleTime = 0;

let prefersReducedMotion = false;
let isInitialized = false;

/**
 * Initialize the Toggleable Analogy Switch widget.
 * Binds tabs toggle handlers and starts the requestAnimationFrame rendering loop.
 */
export function initAnalogySwitch() {
  if (isInitialized) return;
  
  const container = document.querySelector('.analogy-container');
  if (!container) return;

  coinCanvas = document.getElementById('coin-analogy-canvas');
  rippleCanvas = document.getElementById('ripple-analogy-canvas');
  
  if (!coinCanvas || !rippleCanvas) return;

  coinCtx = coinCanvas.getContext('2d');
  rippleCtx = rippleCanvas.getContext('2d');

  prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Active panel toggle handles for mobile/narrow viewports
  const toggle = container.querySelector('.analogy-toggle');
  const buttons = container.querySelectorAll('.analogy-toggle-btn');
  const panels = container.querySelectorAll('.analogy-panel');

  if (toggle && buttons.length) {
    buttons.forEach(btn => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.target;
        
        // Update toggle wrapper sliding index attribute
        toggle.setAttribute('data-active', target);
        
        // Update active tab buttons
        buttons.forEach(b => {
          if (b === btn) {
            b.classList.add('active');
            b.setAttribute('aria-selected', 'true');
          } else {
            b.classList.remove('active');
            b.setAttribute('aria-selected', 'false');
          }
        });

        // Toggle panel display classes
        panels.forEach(panel => {
          if (panel.id === `analogy-${target}-panel`) {
            panel.classList.add('active');
          } else {
            panel.classList.remove('active');
          }
        });
      });
    });
  }

  // Monitor system motion preference changes dynamically
  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const handleMotionChange = (e) => {
    prefersReducedMotion = e.matches;
  };
  motionQuery.addEventListener('change', handleMotionChange);

  isInitialized = true;
  tick();
}

/**
 * Animation loop callback
 */
function tick() {
  if (!prefersReducedMotion) {
    coinTheta += 0.04;
    rippleTime += 0.06;
  }

  drawCoin();
  drawRipple();

  animationFrameId = requestAnimationFrame(tick);
}

/**
 * Renders a 3D-like spinning coin projected as a changing 2D ellipse.
 */
function drawCoin() {
  if (!coinCtx || !coinCanvas) return;
  const ctx = coinCtx;
  const w = coinCanvas.width;
  const h = coinCanvas.height;

  // Clean frame
  ctx.clearRect(0, 0, w, h);

  const cx = w / 2;
  const cy = h / 2 - 12; // float offset
  const coinRadius = 55;

  // Coin floating bob height
  const bobOffset = prefersReducedMotion ? 0 : Math.sin(coinTheta * 2) * 10;
  const coinY = cy + bobOffset;

  // 1. Render floor shadow
  ctx.save();
  ctx.beginPath();
  const shadowRadiusX = coinRadius * 0.85;
  const shadowRadiusY = 10;
  
  // Fade/scale shadow based on current floating height factor
  const heightFactor = (bobOffset + 10) / 20; // 0 to 1
  const scale = 0.8 + (1 - heightFactor) * 0.3; 
  const alpha = 0.12 + (1 - heightFactor) * 0.18; 

  ctx.fillStyle = `rgba(10, 11, 13, ${alpha})`;
  ctx.ellipse(cx, h - 35, shadowRadiusX * scale, shadowRadiusY * scale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 2. Render coin body
  ctx.save();
  ctx.translate(cx, coinY);
  
  // Ellipse vertical scale simulates 3D rotation
  const cosVal = Math.cos(coinTheta);
  const scaleY = prefersReducedMotion ? 0.55 : Math.abs(cosVal);
  const isHeads = cosVal >= 0;

  // Aesthetic static wobble tilt angle
  ctx.rotate(0.12);

  // Rim side-depth extrusion
  const thickness = 5;
  ctx.fillStyle = '#C76A32'; 
  ctx.beginPath();
  ctx.ellipse(0, thickness, coinRadius, coinRadius * scaleY, 0, 0, Math.PI * 2);
  ctx.fill();

  // Main coin face gradient
  const grad = ctx.createRadialGradient(-8, -8, 4, 0, 0, coinRadius);
  grad.addColorStop(0, '#FBE4A8'); 
  grad.addColorStop(0.5, '#E8814A'); 
  grad.addColorStop(1, '#B9521E'); 
  ctx.fillStyle = grad;

  ctx.beginPath();
  ctx.ellipse(0, 0, coinRadius, coinRadius * scaleY, 0, 0, Math.PI * 2);
  ctx.fill();

  // Inner border highlight
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 1.5;
  ctx.globalAlpha = 0.25;
  ctx.beginPath();
  ctx.ellipse(0, 0, coinRadius - 3, (coinRadius - 3) * scaleY, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.globalAlpha = 1.0;

  // Face text indicator
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `bold 26px ${getFontFamily()}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(0,0,0,0.35)';
  ctx.shadowBlur = 4;

  ctx.scale(1, scaleY);
  ctx.fillText(isHeads ? 'H' : 'T', 0, 0);

  ctx.restore();
}

/**
 * Renders two overlapping ripple wave sources interfering.
 */
function drawRipple() {
  if (!rippleCtx || !rippleCanvas) return;
  const ctx = rippleCtx;
  const w = rippleCanvas.width;
  const h = rippleCanvas.height;

  // Use a downscaled calculation grid to preserve performance
  const resolutionScale = 2;
  const gridW = Math.floor(w / resolutionScale);
  const gridH = Math.floor(h / resolutionScale);

  const imgData = ctx.createImageData(gridW, gridH);
  const data = imgData.data;

  // Dual coherent point sources
  const x1 = gridW * 0.35;
  const y1 = gridH * 0.5;
  const x2 = gridW * 0.65;
  const y2 = gridH * 0.5;

  const k = 0.26; // Wave number (frequency)
  
  for (let y = 0; y < gridH; y++) {
    for (let x = 0; x < gridW; x++) {
      const idx = (y * gridW + x) * 4;

      const dx1 = x - x1;
      const dy1 = y - y1;
      const r1 = Math.sqrt(dx1 * dx1 + dy1 * dy1);

      const dx2 = x - x2;
      const dy2 = y - y2;
      const r2 = Math.sqrt(dx2 * dx2 + dy2 * dy2);

      // Amplitude spatial decay factor
      const damp1 = 1 / (1 + 0.035 * r1);
      const damp2 = 1 / (1 + 0.035 * r2);
      
      const wave1 = damp1 * Math.sin(r1 * k - rippleTime);
      const wave2 = damp2 * Math.sin(r2 * k - rippleTime);
      
      const sum = wave1 + wave2;

      let r, g, b;

      // Base black color is #0A0B0D (10, 11, 13)
      // Constructive crest interference -> Glowing Amber #E8814A (232, 129, 74)
      // Constructive trough interference -> Slate Blue (20, 42, 68)
      if (sum > 0) {
        const factor = Math.min(sum, 1.4) / 1.4;
        r = Math.floor(10 + factor * 222);
        g = Math.floor(11 + factor * 118);
        b = Math.floor(13 + factor * 61);
      } else {
        const factor = Math.min(Math.abs(sum), 1.4) / 1.4;
        r = Math.floor(10 + factor * 10);
        g = Math.floor(11 + factor * 31);
        b = Math.floor(13 + factor * 55);
      }

      data[idx] = r;
      data[idx + 1] = g;
      data[idx + 2] = b;
      data[idx + 3] = 255;
    }
  }

  // Paint the grid stretched to target dimensions
  const tempCanvas = document.createElement('canvas');
  tempCanvas.width = gridW;
  tempCanvas.height = gridH;
  tempCanvas.getContext('2d').putImageData(imgData, 0, 0);

  ctx.clearRect(0, 0, w, h);
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(tempCanvas, 0, 0, w, h);

  // Render point source bubbles
  ctx.save();
  ctx.fillStyle = '#FFFFFF';
  ctx.shadowColor = 'rgba(232, 129, 74, 0.8)';
  ctx.shadowBlur = 8;
  
  ctx.beginPath();
  ctx.arc(x1 * resolutionScale, y1 * resolutionScale, 3, 0, Math.PI * 2);
  ctx.arc(x2 * resolutionScale, y2 * resolutionScale, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * Retrieve font family from document variables
 */
function getFontFamily() {
  const rootStyle = window.getComputedStyle(document.documentElement);
  const displayFont = rootStyle.getPropertyValue('--font-display').trim();
  return displayFont || 'Space Grotesk, sans-serif';
}

/**
 * Stop loops and clean up handles
 */
export function cleanupAnalogySwitch() {
  if (animationFrameId) {
    cancelAnimationFrame(animationFrameId);
    animationFrameId = null;
  }
  isInitialized = false;
}
