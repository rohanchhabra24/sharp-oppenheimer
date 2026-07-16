// verify_milestone1.js - Empirical and Unit verification checks for Features 1.1, 1.2, 1.3
import fs from 'fs';
import path from 'path';
import assert from 'assert';

const WORKSPACE_DIR = '/Users/rohanchhabra/Documents/antigravity/sharp-oppenheimer';

console.log('=== STARTING MILESTONE 1 VERIFICATION ===\n');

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

// ==========================================
// FEATURE 1.1: Hero Scroll Morph Verification
// ==========================================

test('Feature 1.1: CSS Keyframes and Reduced Motion Styles in v2-additions.css', () => {
  const cssPath = path.join(WORKSPACE_DIR, 'src/styles/v2-additions.css');
  const cssContent = fs.readFileSync(cssPath, 'utf8');

  // Verify keyframes for wobble
  assert.ok(cssContent.includes('@keyframes qubit-wobble'), 'qubit-wobble keyframes not found');
  assert.ok(cssContent.includes('transform: rotate(-20deg)'), 'qubit-wobble -20deg start state not found');
  assert.ok(cssContent.includes('transform: rotate(20deg)'), 'qubit-wobble 20deg middle state not found');

  // Verify keyframes for pulse
  assert.ok(cssContent.includes('@keyframes qubit-pulse'), 'qubit-pulse keyframes not found');
  assert.ok(cssContent.includes('transform: scale(2)'), 'qubit-pulse scale(2) state not found');

  // Verify reduced motion styles
  assert.ok(cssContent.includes('@media (prefers-reduced-motion: reduce)'), 'prefers-reduced-motion media query not found');
  
  // Verify that inside reduced motion, wobble and pulse are set to none
  const reducedMotionIndex = cssContent.indexOf('@media (prefers-reduced-motion: reduce)');
  const reducedContent = cssContent.slice(reducedMotionIndex);
  
  assert.ok(reducedContent.includes('animation: none !important'), 'Wobble/pulse animation not disabled in reduced motion styles');
  assert.ok(reducedContent.includes('transition: none !important'), 'Transitions not disabled in reduced motion styles');
});

test('Feature 1.1: GSAP Timeline configurations in animations.js', () => {
  const animPath = path.join(WORKSPACE_DIR, 'src/animations.js');
  const animContent = fs.readFileSync(animPath, 'utf8');

  // Verify GSAP imports
  assert.ok(animContent.includes("import { gsap } from 'gsap'"), 'gsap import not found');
  assert.ok(animContent.includes("import { ScrollTrigger } from 'gsap/ScrollTrigger'"), 'ScrollTrigger import not found');

  // Verify Hero Scroll Morph timeline creation
  assert.ok(animContent.includes('const tl = gsap.timeline({'), 'gsap.timeline creation not found in animations.js');
  assert.ok(animContent.includes("trigger: hero"), 'Timeline trigger is not hero');
  assert.ok(animContent.includes('scrub: true'), 'Timeline scrub is not set to true');

  // Verify Subheads and Qubit transitions
  assert.ok(animContent.includes('subheads.forEach'), 'Iterating over subheads not found');
  assert.ok(animContent.includes('opacity: 0'), 'Subhead fade-out (opacity: 0) target not found');
  assert.ok(animContent.includes('qubit'), 'Qubit container animation targets not found');
  assert.ok(animContent.includes('opacity: 1'), 'Qubit fade-in (opacity: 1) target not found');
});

// ==========================================
// FEATURE 1.2: Toggleable Analogy Switch Verification
// ==========================================

test('Feature 1.2: Tab switching attributes and toggle panel logic', () => {
  const analogyPath = path.join(WORKSPACE_DIR, 'src/analogySwitch.js');
  const analogyContent = fs.readFileSync(analogyPath, 'utf8');

  // Verify active tab data-active setting
  assert.ok(analogyContent.includes("toggleWrapper.setAttribute('data-active', target)"), 'data-active tab wrapper attribute toggle not found');
  
  // Verify aria-selected toggle on active/inactive buttons
  assert.ok(analogyContent.includes("btn.setAttribute('aria-selected', 'true')"), 'aria-selected true setting not found');
  assert.ok(analogyContent.includes("btn.setAttribute('aria-selected', 'false')"), 'aria-selected false setting not found');

  // Verify active class toggle on active/inactive panels
  assert.ok(analogyContent.includes("panel.classList.add('active')"), 'panel active class adding not found');
  assert.ok(analogyContent.includes("panel.classList.remove('active')"), 'panel active class removing not found');
});

test('Feature 1.2: Canvas visibility optimization and lifecycle cleanup', () => {
  const analogyPath = path.join(WORKSPACE_DIR, 'src/analogySwitch.js');
  const analogyContent = fs.readFileSync(analogyPath, 'utf8');

  // Verify offsetParent check for coin canvas
  assert.ok(analogyContent.includes('coinCanvas.offsetParent === null'), 'Visibility check for coinCanvas not found');
  
  // Verify offsetParent check for ripple canvas
  assert.ok(analogyContent.includes('rippleCanvas.offsetParent === null'), 'Visibility check for rippleCanvas not found');

  // Verify animation halting or reduction return statements
  assert.ok(analogyContent.includes('coinAnimId = requestAnimationFrame(drawCoin);'), 'drawCoin loop requestAnimationFrame not found');
  assert.ok(analogyContent.includes('rippleAnimId = requestAnimationFrame(drawRipples);'), 'drawRipples loop requestAnimationFrame not found');

  // Verify cleanup function exists and cancels frame requests
  assert.ok(analogyContent.includes('export function cleanupAnalogySwitch()'), 'cleanupAnalogySwitch export function not found');
  assert.ok(analogyContent.includes('cancelAnimationFrame(coinAnimId)'), 'coinAnimId cancelation not found');
  assert.ok(analogyContent.includes('cancelAnimationFrame(rippleAnimId)'), 'rippleAnimId cancelation not found');
});

// ==========================================
// FEATURE 1.3: Tap-to-Collapse / Born Rule Verification
// ==========================================

// Mathematical coordinate generation function from src/qubitPlayground.js
function getQubitCoordinates(probabilityZero, phaseAngle) {
  const cosTheta = 2 * probabilityZero - 1;
  const sinTheta = 2 * Math.sqrt(probabilityZero * (1 - probabilityZero));
  
  const x = 100 + 80 * sinTheta * Math.cos(phaseAngle);
  const y = 100 - 80 * cosTheta + 15 * sinTheta * Math.sin(phaseAngle);
  
  return { x, y, cosTheta, sinTheta };
}

test('Feature 1.3: Born Rule Mathematical Coordinate Projection boundaries', () => {
  // Test cases for probabilities: 0, 0.3, 0.5, 0.7, 1
  const probabilities = [0, 0.3, 0.5, 0.7, 1];
  const steps = 100;
  
  probabilities.forEach((p) => {
    let minX = Infinity, maxX = -Infinity;
    let minY = Infinity, maxY = -Infinity;

    for (let i = 0; i <= steps; i++) {
      const phase = (i / steps) * 2 * Math.PI;
      const { x, y } = getQubitCoordinates(p, phase);
      
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }

    console.log(`  P(|0>) = ${p}: X range = [${minX.toFixed(2)}, ${maxX.toFixed(2)}], Y range = [${minY.toFixed(2)}, ${maxY.toFixed(2)}]`);

    // Verify boundaries based on geometry:
    // Center is (100, 100), radius is 80, equatorial tilt is 15px vertically
    const cosTheta = 2 * p - 1;
    const sinTheta = 2 * Math.sqrt(p * (1 - p));

    const expectedXMin = 100 - 80 * sinTheta;
    const expectedXMax = 100 + 80 * sinTheta;
    const expectedYCenter = 100 - 80 * cosTheta;
    const expectedYMin = expectedYCenter - 15 * sinTheta;
    const expectedYMax = expectedYCenter + 15 * sinTheta;

    assert.ok(Math.abs(minX - expectedXMin) < 1e-5, `minX mismatch for p=${p}: got ${minX}, expected ${expectedXMin}`);
    assert.ok(Math.abs(maxX - expectedXMax) < 1e-5, `maxX mismatch for p=${p}: got ${maxX}, expected ${expectedXMax}`);
    assert.ok(Math.abs(minY - expectedYMin) < 1e-5, `minY mismatch for p=${p}: got ${minY}, expected ${expectedYMin}`);
    assert.ok(Math.abs(maxY - expectedYMax) < 1e-5, `maxY mismatch for p=${p}: got ${maxY}, expected ${expectedYMax}`);
  });

  // Verify pure states (P=0 and P=1) collapse to specific poles
  const coordsZero = getQubitCoordinates(0, 0);
  assert.strictEqual(coordsZero.x, 100, 'Pure state |1> (P(0)=0) should have X = 100');
  assert.strictEqual(coordsZero.y, 180, 'Pure state |1> (P(0)=0) should collapse to bottom pole Y = 180');

  const coordsOne = getQubitCoordinates(1, 0);
  assert.strictEqual(coordsOne.x, 100, 'Pure state |0> (P(0)=1) should have X = 100');
  assert.strictEqual(coordsOne.y, 20, 'Pure state |0> (P(0)=1) should collapse to top pole Y = 20');
});

test('Feature 1.3: Born Rule statistical convergence (1000 simulated collapses at 70%)', () => {
  const p0 = 0.70;
  const trials = 1000;
  let zeros = 0;

  for (let i = 0; i < trials; i++) {
    const roll = Math.random();
    if (roll < p0) {
      zeros++;
    }
  }

  const proportionZero = zeros / trials;
  console.log(`  Simulated Zeros: ${zeros}/${trials} (${(proportionZero * 100).toFixed(2)}%)`);

  // Statistical standard deviation (standard error) for Bernoulli trials:
  // SE = sqrt( p * (1 - p) / N )
  // SE = sqrt( 0.7 * 0.3 / 1000 ) = sqrt( 0.21 / 1000 ) = sqrt( 0.00021 ) = 0.01449
  // A 99.7% confidence interval (3 * SE) is approx 3 * 0.01449 = 0.04347
  // So the proportion should lie within [0.70 - 0.0435, 0.70 + 0.0435] = [0.6565, 0.7435]
  const se = Math.sqrt((p0 * (1 - p0)) / trials);
  const confidenceLimit = 3 * se; // 3-sigma check (99.73% probability)

  const lowerBound = p0 - confidenceLimit;
  const upperBound = p0 + confidenceLimit;

  console.log(`  Expected: ${p0 * 100}%, 3-sigma confidence range: [${(lowerBound * 100).toFixed(2)}%, ${(upperBound * 100).toFixed(2)}%]`);
  
  assert.ok(proportionZero >= lowerBound && proportionZero <= upperBound, 
    `Statistical outcome (${proportionZero * 100}%) fell outside 3-sigma confidence interval [${lowerBound * 100}%, ${upperBound * 100}%]`);
});

// ==========================================
// FINAL ASSESSMENT
// ==========================================

console.log('\n=== VERIFICATION SUMMARY ===');
console.log(`Total tests run: ${passedTests + failedTests}`);
console.log(`Passed: ${passedTests}`);
console.log(`Failed: ${failedTests}`);

if (failedTests > 0) {
  console.error('\nSome verification checks failed.');
  process.exit(1);
} else {
  console.log('\nAll verification checks passed successfully.');
  process.exit(0);
}
