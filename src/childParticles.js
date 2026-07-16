import * as THREE from 'three';

let renderer, scene, camera, particleSystem;
let questionSpheres = [];
let questionLabels = [];
let container = null;
let animationFrameId = null;
let clock = new THREE.Clock();
let isReducedMotion = false;

/**
 * Generate ~400 points for a seated/thinking child silhouette.
 * @returns {Float32Array} positions (x, y, z) interleaved
 */
function generateChildPoints() {
  const points = [];

  // Helper: distribute N points on a circle at given center and radius
  function circlePoints(cx, cy, radius, count) {
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2;
      const r = radius * (0.85 + Math.random() * 0.15);
      points.push(
        cx + Math.cos(angle) * r,
        cy + Math.sin(angle) * r,
        (Math.random() - 0.5) * 0.6,
      );
    }
  }

  // Helper: scatter N points inside a polygon area
  function scatterInRect(x1, y1, x2, y2, count) {
    for (let i = 0; i < count; i++) {
      points.push(
        x1 + Math.random() * (x2 - x1),
        y1 + Math.random() * (y2 - y1),
        (Math.random() - 0.5) * 0.6,
      );
    }
  }

  // Helper: points along a quadratic bezier curve
  function curvePoints(p0, p1, p2, count) {
    for (let i = 0; i < count; i++) {
      const t = i / (count - 1);
      const mt = 1 - t;
      const x = mt * mt * p0[0] + 2 * mt * t * p1[0] + t * t * p2[0];
      const y = mt * mt * p0[1] + 2 * mt * t * p1[1] + t * t * p2[1];
      points.push(x, y, (Math.random() - 0.5) * 0.6);
    }
  }

  // Head: circle at (0, 2.5), radius 0.8, ~80 points
  circlePoints(0, 2.5, 0.8, 80);

  // Body: trapezoid from roughly (0, 2) down to (0, -1), ~150 points
  // Wider at bottom to suggest sitting
  for (let i = 0; i < 150; i++) {
    const t = Math.random(); // 0 = top, 1 = bottom
    const y = 2.0 - t * 3.0; // from 2 to -1
    const halfWidth = 0.3 + t * 0.6; // narrow at top, wider at bottom
    const x = (Math.random() - 0.5) * 2 * halfWidth;
    points.push(x, y, (Math.random() - 0.5) * 0.6);
  }

  // Arm: curve from shoulder (~-0.6, 1.5) to chin (~0.2, 2.0), ~50 points
  curvePoints([-0.6, 1.5], [-0.8, 2.0], [0.2, 2.0], 50);

  // Legs: bent for sitting – two leg segments, ~120 points total
  // Left leg: thigh horizontal-ish, shin hangs down
  for (let i = 0; i < 60; i++) {
    const t = Math.random();
    if (t < 0.5) {
      // Thigh: roughly horizontal from body to knee
      const s = t * 2;
      const x = -0.2 - s * 0.8;
      const y = -1.0 + (Math.random() - 0.5) * 0.2;
      points.push(x, y, (Math.random() - 0.5) * 0.6);
    } else {
      // Shin: hanging down from knee
      const s = (t - 0.5) * 2;
      const x = -1.0 + (Math.random() - 0.5) * 0.15;
      const y = -1.0 - s * 1.0;
      points.push(x, y, (Math.random() - 0.5) * 0.6);
    }
  }

  // Right leg: similar
  for (let i = 0; i < 60; i++) {
    const t = Math.random();
    if (t < 0.5) {
      const s = t * 2;
      const x = 0.2 + s * 0.8;
      const y = -1.0 + (Math.random() - 0.5) * 0.2;
      points.push(x, y, (Math.random() - 0.5) * 0.6);
    } else {
      const s = (t - 0.5) * 2;
      const x = 1.0 + (Math.random() - 0.5) * 0.15;
      const y = -1.0 - s * 1.0;
      points.push(x, y, (Math.random() - 0.5) * 0.6);
    }
  }

  return new Float32Array(points);
}

/**
 * Create the child particle scene.
 * @param {string} containerId – DOM element id
 */
export function initChildParticles(containerId) {
  container = document.getElementById(containerId);
  if (!container) return;

  isReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ── Renderer ──────────────────────────────────────────────────────
  renderer = new THREE.WebGLRenderer({
    alpha: true,
    antialias: true,
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(container.clientWidth, container.clientHeight);
  container.appendChild(renderer.domElement);

  // ── Scene & Camera ────────────────────────────────────────────────
  scene = new THREE.Scene();
  scene.background = null;

  camera = new THREE.PerspectiveCamera(
    50,
    container.clientWidth / container.clientHeight,
    0.1,
    100,
  );
  camera.position.set(0, 1, 8);
  camera.lookAt(0, 1, 0);

  // ── Lights ────────────────────────────────────────────────────────
  scene.add(new THREE.AmbientLight(0x404050, 0.5));
  const pointLight = new THREE.PointLight(0xffffff, 1.0);
  pointLight.position.set(2, 4, 5);
  scene.add(pointLight);

  // ── Child silhouette particles ────────────────────────────────────
  const positions = generateChildPoints();
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

  const material = new THREE.PointsMaterial({
    color: 0xf5f1e8,
    size: 0.05,
    transparent: true,
    opacity: 0.35,
    sizeAttenuation: true,
  });

  particleSystem = new THREE.Points(geometry, material);
  scene.add(particleSystem);

  // ── Question mark orbiting spheres ────────────────────────────────
  questionSpheres = [];
  questionLabels = [];

  for (let i = 0; i < 6; i++) {
    const sphereGeo = new THREE.SphereGeometry(0.06, 12, 12);
    const sphereMat = new THREE.MeshStandardMaterial({
      color: 0x8fe3f0,
      emissive: 0x8fe3f0,
      emissiveIntensity: 1.0,
    });
    const sphere = new THREE.Mesh(sphereGeo, sphereMat);

    const orbitRadius = 1.5 + Math.random() * 0.5;
    const speed = 0.3 + Math.random() * 0.6;
    const phase = (i / 6) * Math.PI * 2;
    const yOffset = 2.5; // orbit around head

    questionSpheres.push({ mesh: sphere, orbitRadius, speed, phase, yOffset });
    scene.add(sphere);

    // HTML '?' label
    const label = document.createElement('div');
    label.textContent = '?';
    Object.assign(label.style, {
      position: 'absolute',
      pointerEvents: 'none',
      fontFamily: '"IBM Plex Mono", monospace',
      fontSize: '0.9rem',
      color: '#8FE3F0',
      textShadow: '0 0 6px rgba(143,227,240,0.7)',
      zIndex: '10',
    });
    container.appendChild(label);
    questionLabels.push(label);
  }

  // ── Click → collapse ──────────────────────────────────────────────
  container.addEventListener('click', onContainerClick);

  // ── Resize ────────────────────────────────────────────────────────
  window.addEventListener('resize', onResize);

  // ── Animate ───────────────────────────────────────────────────────
  animate();
}

/**
 * Trigger the collapse animation.
 * @param {Function} [callback] – called when the animation completes
 */
export function triggerCollapse(callback) {
  if (!scene || questionSpheres.length === 0) {
    if (callback) callback();
    return;
  }

  const mergeTarget = new THREE.Vector3(0, 3, 0);
  const startPositions = questionSpheres.map((qs) => qs.mesh.position.clone());
  const startTime = performance.now();

  // Disable orbiting during collapse
  const frozen = true;

  function collapseLoop() {
    const now = performance.now();
    const elapsed = now - startTime;

    if (elapsed < 400) {
      // Phase 1: lerp question spheres to merge target (400ms)
      const t = elapsed / 400;
      const eased = t * t * (3 - 2 * t);
      questionSpheres.forEach((qs, i) => {
        qs.mesh.position.lerpVectors(startPositions[i], mergeTarget, eased);
      });
      requestAnimationFrame(collapseLoop);
    } else if (elapsed < 600) {
      // Phase 2: flash amber (200ms)
      questionSpheres.forEach((qs) => {
        qs.mesh.position.copy(mergeTarget);
        qs.mesh.material.emissive.setHex(0xd4a05c);
        qs.mesh.material.color.setHex(0xd4a05c);
      });
      requestAnimationFrame(collapseLoop);
    } else {
      // Phase 3: merge to single visible point, hide labels
      questionSpheres.forEach((qs, i) => {
        if (i > 0) qs.mesh.visible = false;
        qs.mesh.material.emissive.setHex(0x8fe3f0);
        qs.mesh.material.color.setHex(0x8fe3f0);
      });
      questionLabels.forEach((lbl) => {
        lbl.style.display = 'none';
      });

      // Call callback after 100ms
      setTimeout(() => {
        if (callback) callback();
      }, 100);
    }
  }

  requestAnimationFrame(collapseLoop);
}

/**
 * Dispose all resources.
 */
export function disposeChildParticles() {
  if (animationFrameId !== null) {
    cancelAnimationFrame(animationFrameId);
    animationFrameId = null;
  }

  if (container) {
    container.removeEventListener('click', onContainerClick);
  }
  window.removeEventListener('resize', onResize);

  // Remove labels
  questionLabels.forEach((lbl) => {
    if (lbl.parentElement) lbl.parentElement.removeChild(lbl);
  });

  if (renderer) {
    renderer.dispose();
    if (renderer.domElement && renderer.domElement.parentElement) {
      renderer.domElement.parentElement.removeChild(renderer.domElement);
    }
  }

  if (scene) {
    scene.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) {
        if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
        else obj.material.dispose();
      }
    });
  }

  renderer = null;
  scene = null;
  camera = null;
  particleSystem = null;
  questionSpheres = [];
  questionLabels = [];
  container = null;
}

// ── Internal helpers ──────────────────────────────────────────────────

function onContainerClick() {
  triggerCollapse();
}

function animate() {
  animationFrameId = requestAnimationFrame(animate);
  const elapsed = clock.getElapsedTime();

  // Orbit question spheres around head
  if (!isReducedMotion) {
    questionSpheres.forEach((qs) => {
      if (!qs.mesh.visible) return;
      const angle = elapsed * qs.speed + qs.phase;
      qs.mesh.position.set(
        Math.cos(angle) * qs.orbitRadius,
        qs.yOffset + Math.sin(elapsed * 0.5 + qs.phase) * 0.3,
        Math.sin(angle) * qs.orbitRadius,
      );
    });
  }

  // Update question label positions
  questionSpheres.forEach((qs, i) => {
    if (!qs.mesh.visible || !questionLabels[i]) return;
    const worldPos = new THREE.Vector3();
    qs.mesh.getWorldPosition(worldPos);
    const projected = worldPos.clone().project(camera);
    const x = (projected.x * 0.5 + 0.5) * container.clientWidth;
    const y = (-projected.y * 0.5 + 0.5) * container.clientHeight;
    questionLabels[i].style.left = `${x}px`;
    questionLabels[i].style.top = `${y}px`;
    questionLabels[i].style.transform = 'translate(-50%, -100%)';
  });

  if (renderer && scene && camera) {
    renderer.render(scene, camera);
  }
}

function onResize() {
  if (!container || !camera || !renderer) return;
  camera.aspect = container.clientWidth / container.clientHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(container.clientWidth, container.clientHeight);
}
