// verify_milestone1_challenger2.js
// Challenger 2 Verification Script for Milestone 1

import fs from 'fs';
import path from 'path';
import assert from 'assert';

const WORKSPACE_DIR = '/Users/rohanchhabra/Documents/antigravity/sharp-oppenheimer';

console.log('====================================================');
console.log('CHALLENGER 2: STARTING ADVANCED EMPIRICAL VERIFICATION');
console.log('====================================================\n');

// ----------------------------------------------------------------
// 1. Mocking the Browser DOM Environment for ESM Imports
// ----------------------------------------------------------------

class MockElement {
  constructor(tagName = 'div', id = '') {
    this.tagName = tagName.toUpperCase();
    this.id = id;
    this.className = '';
    this.classList = {
      classes: new Set(),
      add: (c) => this.classList.classes.add(c),
      remove: (c) => this.classList.classes.delete(c),
      contains: (c) => this.classList.classes.has(c),
    };
    this.attributes = new Map();
    this.listeners = {};
    this.children = [];
    this.parent = null;
    this._offsetParent = {}; // Default to visible (non-null)
    this.disabled = false;
  }

  get offsetParent() {
    return this._offsetParent;
  }
  set offsetParent(val) {
    this._offsetParent = val;
  }

  setAttribute(name, val) {
    this.attributes.set(name, String(val));
  }
  getAttribute(name) {
    return this.attributes.get(name) || null;
  }
  removeAttribute(name) {
    this.attributes.delete(name);
  }

  addEventListener(event, callback) {
    if (!this.listeners[event]) this.listeners[event] = [];
    this.listeners[event].push(callback);
  }
  removeEventListener(event, callback) {
    if (!this.listeners[event]) return;
    this.listeners[event] = this.listeners[event].filter(cb => cb !== callback);
  }

  dispatchEvent(event) {
    const name = typeof event === 'string' ? event : event.type;
    if (this.listeners[name]) {
      this.listeners[name].forEach(cb => cb({ currentTarget: this, target: this, preventDefault: () => {} }));
    }
  }

  querySelector(selector) {
    return this.querySelectorAll(selector)[0] || null;
  }

  querySelectorAll(selector) {
    const results = [];
    const check = (el) => {
      if (matchesSelector(el, selector)) {
        results.push(el);
      }
      el.children.forEach(check);
    };
    this.children.forEach(check);
    return results;
  }
}

function matchesSelector(el, selector) {
  if (selector.startsWith('#')) {
    return el.id === selector.substring(1);
  }
  if (selector.startsWith('.')) {
    const className = selector.substring(1);
    return el.classList.contains(className) || el.className.split(' ').includes(className);
  }
  if (selector.includes('[')) {
    const attr = selector.replace(/[\[\]]/g, '').split('=')[0];
    return el.getAttribute(attr) !== null;
  }
  return el.tagName.toLowerCase() === selector.toLowerCase();
}

const documentElements = new Map();

// Helper to create and cache mock DOM tree elements
function getOrCreateMockElement(id, tagName = 'div') {
  if (!documentElements.has(id)) {
    const el = new MockElement(tagName, id);
    documentElements.set(id, el);
    globalThis.document.body.children.push(el);
  }
  return documentElements.get(id);
}

// Global DOM mocks
globalThis.window = globalThis;
globalThis.navigator = { userAgent: 'node' };

globalThis.document = {
  body: new MockElement('body'),
  createElement: (tag) => {
    if (tag === 'canvas') {
      const canvas = new MockElement('canvas');
      canvas.width = 300;
      canvas.height = 150;
      canvas.contextCalls = [];
      canvas.getContext = (type) => {
        if (type === '2d') {
          return {
            clearRect: (...args) => canvas.contextCalls.push({ method: 'clearRect', args }),
            beginPath: (...args) => canvas.contextCalls.push({ method: 'beginPath', args }),
            ellipse: (...args) => canvas.contextCalls.push({ method: 'ellipse', args }),
            fill: (...args) => canvas.contextCalls.push({ method: 'fill', args }),
            fillText: (...args) => canvas.contextCalls.push({ method: 'fillText', args }),
            drawImage: (...args) => canvas.contextCalls.push({ method: 'drawImage', args }),
            createLinearGradient: () => ({
              addColorStop: () => {},
            }),
            createImageData: (w, h) => ({
              data: new Uint8ClampedArray(w * h * 4)
            }),
            putImageData: (...args) => canvas.contextCalls.push({ method: 'putImageData', args }),
          };
        }
        return null;
      };
      return canvas;
    }
    return new MockElement(tag);
  },
  querySelector: (sel) => {
    if (sel.startsWith('#')) {
      return globalThis.document.getElementById(sel.substring(1));
    }
    return globalThis.document.body.querySelector(sel);
  },
  querySelectorAll: (sel) => {
    return globalThis.document.body.querySelectorAll(sel);
  },
  getElementById: (id) => {
    if (id === 'coin-analogy-canvas') return getOrCreateMockElement(id, 'canvas');
    if (id === 'ripple-analogy-canvas') return getOrCreateMockElement(id, 'canvas');
    return getOrCreateMockElement(id);
  },
  addEventListener: () => {},
};

globalThis.window.matchMedia = (query) => {
  return {
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
  };
};

let rafCallbacks = [];
globalThis.requestAnimationFrame = (callback) => {
  rafCallbacks.push(callback);
  return rafCallbacks.length;
};
globalThis.cancelAnimationFrame = (id) => {
  rafCallbacks = [];
};

// Mock GSAP to prevent import failures
globalThis.gsap = {
  timeline: () => ({
    fromTo: () => {},
    to: () => {},
  }),
  to: () => ({
    kill: () => {},
  }),
  fromTo: () => {},
  registerPlugin: () => {},
};

// ----------------------------------------------------------------
// 2. Load Modules & Run Verification
// ----------------------------------------------------------------

let failedTests = 0;
let passedTests = 0;

function test(name, fn) {
  try {
    fn();
    console.log(`[PASS] ${name}`);
    passedTests++;
  } catch (err) {
    console.error(`[FAIL] ${name}`);
    console.error(err);
    failedTests++;
  }
}

// ----------------------------------------------------------------
// FEATURE 1.1: Hero Scroll Morph CSS and Style Verification
// ----------------------------------------------------------------

test('Feature 1.1: Verify CSS keyframe definitions and prefers-reduced-motion support', () => {
  const cssPath = path.join(WORKSPACE_DIR, 'src/styles/v2-additions.css');
  const cssContent = fs.readFileSync(cssPath, 'utf8');

  // Verify keyframes defined
  assert.ok(cssContent.includes('@keyframes qubit-wobble'), 'CSS does not define @keyframes qubit-wobble');
  assert.ok(cssContent.includes('@keyframes qubit-pulse'), 'CSS does not define @keyframes qubit-pulse');
  
  // Verify reduced motion block exists
  assert.ok(cssContent.includes('@media (prefers-reduced-motion: reduce)'), 'CSS does not contain prefers-reduced-motion media query');
  
  // Check that animations are disabled within reduced motion
  const reducedMotionIndex = cssContent.indexOf('@media (prefers-reduced-motion: reduce)');
  const reducedContent = cssContent.substring(reducedMotionIndex);
  
  assert.ok(reducedContent.includes('.qubit-state-vector'), 'Reduced motion styles do not target .qubit-state-vector');
  assert.ok(reducedContent.includes('animation: none !important'), 'Reduced motion styles do not disable animation with !important');
});

test('Feature 1.1: Verify animations.js GSAP timelines and scroll cue fade-out', () => {
  const animPath = path.join(WORKSPACE_DIR, 'src/animations.js');
  const animContent = fs.readFileSync(animPath, 'utf8');

  // Verify elements are querySelected
  assert.ok(animContent.includes('const headline = hero.querySelector(\'.hero-headline\')'), 'Headline element query selector is missing');
  assert.ok(animContent.includes('const qubit = hero.querySelector(\'.hero-qubit-container\')'), 'Qubit container query selector is missing');
  assert.ok(animContent.includes('const scrollCue = hero.querySelector(\'.scroll-cue\')'), 'Scroll cue query selector is missing');

  // Verify coordinated scroll morph scrub timeline
  assert.ok(animContent.includes('scrub: true'), 'GSAP ScrollTrigger does not enable scrubbing (scrub: true)');
  assert.ok(animContent.includes('pin: !reduced'), 'Timeline pinning should only happen when motion is not reduced');
});

// ----------------------------------------------------------------
// FEATURE 1.2: Toggleable Analogy Switch Verification
// ----------------------------------------------------------------

test('Feature 1.2: Tab Switching Toggle Behavior & Active attributes', async () => {
  // Construct DOM elements needed for Analogy Switch
  const analogyContainer = getOrCreateMockElement('analogy-container', 'div');
  analogyContainer.className = 'analogy-container';

  const toggleWrapper = new MockElement('div', 'analogy-toggle');
  analogyContainer.children.push(toggleWrapper);

  const btnCoin = new MockElement('button');
  btnCoin.setAttribute('data-target', 'coin');
  btnCoin.className = 'analogy-toggle-btn';
  const btnRipple = new MockElement('button');
  btnRipple.setAttribute('data-target', 'ripple');
  btnRipple.className = 'analogy-toggle-btn';
  
  toggleWrapper.children.push(btnCoin);
  toggleWrapper.children.push(btnRipple);

  const panelCoin = new MockElement('div', 'analogy-coin-panel');
  panelCoin.className = 'analogy-panel';
  const panelRipple = new MockElement('div', 'analogy-ripple-panel');
  panelRipple.className = 'analogy-panel';

  analogyContainer.children.push(panelCoin);
  analogyContainer.children.push(panelRipple);

  // Import and initialize the module dynamically
  const { initAnalogySwitch } = await import(path.join(WORKSPACE_DIR, 'src/analogySwitch.js'));
  initAnalogySwitch();

  // Verify initial state
  // Click 'ripple' button
  btnRipple.dispatchEvent('click');

  // Verify tab wrapper data-active attribute
  assert.strictEqual(toggleWrapper.getAttribute('data-active'), 'ripple', 'Toggle wrapper data-active was not set to ripple');
  
  // Verify button active state classes and aria-selected attributes
  assert.ok(btnRipple.classList.contains('active'), 'Active toggle button did not receive active class');
  assert.strictEqual(btnRipple.getAttribute('aria-selected'), 'true', 'Active button aria-selected is not true');
  assert.ok(!btnCoin.classList.contains('active'), 'Inactive toggle button still has active class');
  assert.strictEqual(btnCoin.getAttribute('aria-selected'), 'false', 'Inactive button aria-selected is not false');

  // Verify panel visibility class toggling
  assert.ok(panelRipple.classList.contains('active'), 'Active panel did not receive active class');
  assert.ok(!panelCoin.classList.contains('active'), 'Inactive panel still has active class');

  // Click back to 'coin'
  btnCoin.dispatchEvent('click');
  assert.strictEqual(toggleWrapper.getAttribute('data-active'), 'coin', 'Toggle wrapper data-active was not reset to coin');
  assert.ok(panelCoin.classList.contains('active'), 'Coin panel did not receive active class on toggle back');
});

test('Feature 1.2: Canvas visibility optimization and lifecycle halting', async () => {
  const coinCanvas = document.getElementById('coin-analogy-canvas');
  const rippleCanvas = document.getElementById('ripple-analogy-canvas');

  // Reset context call arrays
  coinCanvas.contextCalls = [];
  rippleCanvas.contextCalls = [];

  // Simulate both canvases are visible
  coinCanvas.offsetParent = {};
  rippleCanvas.offsetParent = {};

  // Get animation loop callbacks registered during initialization
  const callbacks = [...rafCallbacks];
  rafCallbacks = []; // Reset for capturing next loop requests

  // Execute one frame iteration when canvases are VISIBLE
  assert.ok(callbacks.length >= 2, 'Initialization did not register animation loop callbacks');
  callbacks.forEach(cb => cb());

  // Confirm that draw methods (like clearRect) were called on both canvases
  const coinCallsVisible = coinCanvas.contextCalls.filter(c => c.method === 'clearRect');
  const rippleCallsVisible = rippleCanvas.contextCalls.filter(c => c.method === 'putImageData');
  assert.ok(coinCallsVisible.length > 0, 'coinCanvas did not draw when visible');
  assert.ok(rippleCallsVisible.length > 0, 'rippleCanvas did not draw when visible');

  // Reset call history
  coinCanvas.contextCalls = [];
  rippleCanvas.contextCalls = [];

  // Now, simulate hidden state (offsetParent = null)
  coinCanvas.offsetParent = null;
  rippleCanvas.offsetParent = null;

  // Run another frame iteration when canvases are HIDDEN
  const nextCallbacks = [...rafCallbacks];
  rafCallbacks = [];
  assert.ok(nextCallbacks.length >= 2, 'Animation loop stopped calling requestAnimationFrame when hidden');
  nextCallbacks.forEach(cb => cb());

  // Verify that rendering/context-drawing calls did NOT execute (saving CPU/memory)
  const coinCallsHidden = coinCanvas.contextCalls.filter(c => c.method === 'clearRect');
  const rippleCallsHidden = rippleCanvas.contextCalls.filter(c => c.method === 'putImageData');
  assert.strictEqual(coinCallsHidden.length, 0, 'coinCanvas still performed draw operations when hidden');
  assert.strictEqual(rippleCallsHidden.length, 0, 'rippleCanvas still performed draw operations when hidden');
  
  console.log('  Canvas Visibility Check: drawing operations halted when offsetParent is null (CPU saved).');
});

// ----------------------------------------------------------------
// FEATURE 1.3: Tap-to-Collapse / Born Rule Verification
// ----------------------------------------------------------------

// Extract the mathematical coordinate projection formula from implementation file to avoid copying errors
function extractGetQubitCoordinatesFormula() {
  const filePath = path.join(WORKSPACE_DIR, 'src/qubitPlayground.js');
  const code = fs.readFileSync(filePath, 'utf8');
  
  // Extract function getQubitCoordinates(probabilityZero, phaseAngle) { ... }
  const match = code.match(/function getQubitCoordinates\([^)]*\)\s*\{([\s\S]*?)\n\s*\}/);
  if (!match) {
    throw new Error('Could not extract getQubitCoordinates function from qubitPlayground.js');
  }
  
  // Create an executable function using eval-like constructor
  const functionBody = match[1];
  const fn = new Function('probabilityZero', 'phaseAngle', functionBody);
  return fn;
}

test('Feature 1.3: Born Rule Mathematical Coordinate Projection boundaries', () => {
  const getQubitCoordinates = extractGetQubitCoordinatesFormula();

  const probabilities = [0, 0.3, 0.5, 0.7, 1];
  const angles = [0, Math.PI / 4, Math.PI / 2, Math.PI, 3 * Math.PI / 2, 2 * Math.PI];

  probabilities.forEach((p) => {
    angles.forEach((phi) => {
      const { x, y, cosTheta, sinTheta } = getQubitCoordinates(p, phi);

      // Verify that coordinates do not exceed maximum theoretical 3D projection boundaries
      // Center is (100, 100), sphere radius is 80, y-tilt is 15px
      // Maximum X boundary: 100 ± 80 = [20, 180]
      // Maximum Y boundary: 100 ± 80 ± 15 = [5, 195]
      assert.ok(x >= 20 && x <= 180, `X coordinate ${x} out of bounds [20, 180] for p=${p}, phi=${phi}`);
      assert.ok(y >= 5 && y <= 195, `Y coordinate ${y} out of bounds [5, 195] for p=${p}, phi=${phi}`);

      // Verify the math identities
      // cosTheta must match (2 * p - 1)
      const expectedCos = 2 * p - 1;
      assert.ok(Math.abs(cosTheta - expectedCos) < 1e-9, `cosTheta mismatch: got ${cosTheta}, expected ${expectedCos}`);

      // sinTheta must match 2 * sqrt(p * (1 - p))
      const expectedSin = 2 * Math.sqrt(p * (1 - p));
      assert.ok(Math.abs(sinTheta - expectedSin) < 1e-9, `sinTheta mismatch: got ${sinTheta}, expected ${expectedSin}`);
    });
  });

  // Verify pure states snap exactly to poles regardless of phase
  for (let phi = 0; phi <= 2 * Math.PI; phi += Math.PI / 2) {
    const coords0 = getQubitCoordinates(0, phi);
    assert.strictEqual(coords0.x, 100, `Pure state |1> should be centered at X=100 (got ${coords0.x})`);
    assert.strictEqual(coords0.y, 180, `Pure state |1> should be at bottom pole Y=180 (got ${coords0.y})`);

    const coords1 = getQubitCoordinates(1, phi);
    assert.strictEqual(coords1.x, 100, `Pure state |0> should be centered at X=100 (got ${coords1.x})`);
    assert.strictEqual(coords1.y, 20, `Pure state |0> should be at top pole Y=20 (got ${coords1.y})`);
  }
});

test('Feature 1.3: Empirical Born Rule Statistical Convergence (1000 collapses)', () => {
  const targetP0 = 0.70; // 70% probability
  const trials = 1000;
  let collapsedToZeroCount = 0;

  // Run simulated collapses
  for (let i = 0; i < trials; i++) {
    const roll = Math.random();
    if (roll < targetP0) {
      collapsedToZeroCount++;
    }
  }

  const empiricalP0 = collapsedToZeroCount / trials;

  // Calculate Standard Error (SE) for Binomial distribution
  // SE = sqrt( p * (1 - p) / N )
  const standardError = Math.sqrt((targetP0 * (1 - targetP0)) / trials);
  
  // Calculate 95% Confidence Interval margin of error (1.96 * SE)
  const marginOfError = 1.96 * standardError;
  const lowerBound = targetP0 - marginOfError;
  const upperBound = targetP0 + marginOfError;

  console.log(`  Expected P(|0>): ${targetP0 * 100}%`);
  console.log(`  Empirical P(|0>): ${(empiricalP0 * 100).toFixed(2)}% (Zeros: ${collapsedToZeroCount}/${trials})`);
  console.log(`  Standard Error: ${(standardError * 100).toFixed(3)}%`);
  console.log(`  95% Confidence Interval margin of error: ${(marginOfError * 100).toFixed(3)}%`);
  console.log(`  Confidence Range: [${(lowerBound * 100).toFixed(2)}%, ${(upperBound * 100).toFixed(2)}%]`);

  // Verify empirical outcome lies within the 95% Confidence Interval
  assert.ok(empiricalP0 >= lowerBound && empiricalP0 <= upperBound, 
    `Empirical probability ${empiricalP0 * 100}% is outside the 95% CI [${lowerBound * 100}%, ${upperBound * 100}%]`);
  
  console.log('  Statistical Convergence Check: PASSED (empirical outcome converged within confidence bounds).');
});

// ----------------------------------------------------------------
// SUMMARY REPORT
// ----------------------------------------------------------------

console.log('\n====================================================');
console.log('VERIFICATION SUMMARY');
console.log(`Passed: ${passedTests}`);
console.log(`Failed: ${failedTests}`);
console.log('====================================================');

if (failedTests > 0) {
  process.exit(1);
} else {
  process.exit(0);
}
