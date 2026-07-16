import * as THREE from 'three';

let renderer, scene, camera, chandelierGroup, particleSystem, particleMaterial;
let animationFrameId = null;
let container = null;
let clock = new THREE.Clock();
let originalMaterials = [];
let isReducedMotion = false;

/**
 * Initialise the chandelier (quantum cryostat) scene inside the given container.
 * @param {string} containerId – DOM element id
 */
export function initChandelier(containerId) {
  container = document.getElementById(containerId);
  if (!container) return;

  isReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ── Renderer ──────────────────────────────────────────────────────
  renderer = new THREE.WebGLRenderer({
    alpha: true,
    antialias: true,
    powerPreference: 'high-performance',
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
  camera.position.set(0, 0, 12);
  camera.lookAt(0, 0, 0);

  // ── Lights ────────────────────────────────────────────────────────
  const ambient = new THREE.AmbientLight(0x404050, 0.4);
  scene.add(ambient);

  const directional = new THREE.DirectionalLight(0xffffff, 1.5);
  directional.position.set(5, 8, 5);
  scene.add(directional);

  const chipLight = new THREE.PointLight(0x8fe3f0, 0.5);
  chipLight.position.set(0, -3, 0);
  scene.add(chipLight);

  // ── Chandelier group ──────────────────────────────────────────────
  chandelierGroup = new THREE.Group();
  scene.add(chandelierGroup);

  const goldMaterial = new THREE.MeshStandardMaterial({
    color: 0xc9a05c,
    metalness: 0.85,
    roughness: 0.2,
  });

  // 5 concentric rings – largest at top, smallest at bottom
  const ringCount = 5;
  const radii = [3, 2.4, 1.8, 1.3, 0.8];
  const ringSpacing = 1.2;
  const rings = [];

  for (let i = 0; i < ringCount; i++) {
    const torusGeo = new THREE.TorusGeometry(radii[i], 0.04, 16, 64);
    const ring = new THREE.Mesh(torusGeo, goldMaterial.clone());
    ring.position.y = (ringCount - 1) * ringSpacing * 0.5 - i * ringSpacing;
    ring.rotation.x = Math.PI / 2;
    chandelierGroup.add(ring);
    rings.push(ring);
    originalMaterials.push(ring.material);
  }

  // 12 cables between adjacent rings
  const cableCount = 12;
  const cableMaterial = goldMaterial.clone();

  for (let i = 0; i < ringCount - 1; i++) {
    const topY = rings[i].position.y;
    const botY = rings[i + 1].position.y;
    const height = topY - botY;
    const topR = radii[i];
    const botR = radii[i + 1];

    for (let c = 0; c < cableCount; c++) {
      const angle = (c / cableCount) * Math.PI * 2;
      const topX = Math.cos(angle) * topR;
      const topZ = Math.sin(angle) * topR;
      const botX = Math.cos(angle) * botR;
      const botZ = Math.sin(angle) * botR;

      // Create a thin cylinder and position/orient it between the two points
      const cableGeo = new THREE.CylinderGeometry(0.015, 0.015, height, 6);
      const cable = new THREE.Mesh(cableGeo, cableMaterial);
      cable.position.set(
        (topX + botX) / 2,
        (topY + botY) / 2,
        (topZ + botZ) / 2,
      );

      // Orient the cable from top to bottom ring attachment points
      const dir = new THREE.Vector3(botX - topX, botY - topY, botZ - topZ).normalize();
      const up = new THREE.Vector3(0, 1, 0);
      const quat = new THREE.Quaternion().setFromUnitVectors(up, dir);
      cable.quaternion.copy(quat);

      // Adjust height to match actual distance
      const actualDist = new THREE.Vector3(botX - topX, botY - topY, botZ - topZ).length();
      cable.scale.y = actualDist / height;

      chandelierGroup.add(cable);
    }
  }

  // Glowing chip at bottom center
  const chipGeo = new THREE.SphereGeometry(0.15, 24, 24);
  const chipMat = new THREE.MeshStandardMaterial({
    color: 0x8fe3f0,
    emissive: 0x8fe3f0,
    emissiveIntensity: 0.8,
  });
  const chip = new THREE.Mesh(chipGeo, chipMat);
  chip.position.y = rings[ringCount - 1].position.y - 0.3;
  chandelierGroup.add(chip);

  // ── Particle system ───────────────────────────────────────────────
  const particleCount = 300;
  const positions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 8;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 8;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 8;
  }

  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

  particleMaterial = new THREE.PointsMaterial({
    color: 0x8fe3f0,
    size: 0.03,
    transparent: true,
    opacity: 0.5,
    sizeAttenuation: true,
  });

  particleSystem = new THREE.Points(particleGeo, particleMaterial);
  scene.add(particleSystem);

  // ── Events ────────────────────────────────────────────────────────
  window.addEventListener('resize', onResize);

  // Start animation loop
  animate();
}

/**
 * Update camera and model based on scroll progress (0–1).
 * @param {number} progress – 0 at top, 1 at bottom
 */
export function updateChandelier(progress) {
  if (!camera || !chandelierGroup) return;

  const p = Math.max(0, Math.min(1, progress));

  if (p <= 0.15) {
    // Phase 1 (0.0 – 0.15): Slow orbit at radius 12, Y ≈ 0
    const t = p / 0.15;
    const angle = t * Math.PI * 0.5;
    camera.position.x = Math.sin(angle) * 12;
    camera.position.z = Math.cos(angle) * 12;
    camera.position.y = 0;
  } else if (p <= 0.4) {
    // Phase 2 (0.15 – 0.4): Push toward chandelier
    const t = (p - 0.15) / 0.25;
    const angle = Math.PI * 0.5 + t * Math.PI * 0.3;
    const radius = THREE.MathUtils.lerp(12, 6, t);
    camera.position.x = Math.sin(angle) * radius;
    camera.position.z = Math.cos(angle) * radius;
    camera.position.y = THREE.MathUtils.lerp(0, 2, t);
  } else if (p <= 0.7) {
    // Phase 3 (0.4 – 0.7): Close and inside
    const t = (p - 0.4) / 0.3;
    const angle = Math.PI * 0.8 + t * Math.PI * 0.5;
    const radius = THREE.MathUtils.lerp(6, 2, t);
    camera.position.x = Math.sin(angle) * radius;
    camera.position.z = Math.cos(angle) * radius;
    camera.position.y = THREE.MathUtils.lerp(2, 0, t);
  } else {
    // Phase 4 (0.7 – 1.0): Pull back, wireframe transition, fade
    const t = (p - 0.7) / 0.3;
    const angle = Math.PI * 1.3 + t * Math.PI * 0.2;
    const radius = THREE.MathUtils.lerp(2, 10, t);
    camera.position.x = Math.sin(angle) * radius;
    camera.position.z = Math.cos(angle) * radius;
    camera.position.y = THREE.MathUtils.lerp(0, 3, t);

    // Wireframe & opacity transition
    chandelierGroup.traverse((child) => {
      if (child.isMesh && child.material) {
        child.material.wireframe = t > 0.3;
        child.material.transparent = true;
        child.material.opacity = THREE.MathUtils.lerp(1, 0, t);
      }
    });
  }

  // Reset wireframe/opacity if we're NOT in phase 4
  if (p <= 0.7) {
    chandelierGroup.traverse((child) => {
      if (child.isMesh && child.material) {
        child.material.wireframe = false;
        child.material.transparent = false;
        child.material.opacity = 1;
      }
    });
  }

  camera.lookAt(0, 0, 0);
}

/**
 * Dispose all Three.js resources and remove canvas.
 */
export function disposeChandelier() {
  if (animationFrameId !== null) {
    cancelAnimationFrame(animationFrameId);
    animationFrameId = null;
  }

  window.removeEventListener('resize', onResize);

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
        if (Array.isArray(obj.material)) {
          obj.material.forEach((m) => m.dispose());
        } else {
          obj.material.dispose();
        }
      }
    });
  }

  renderer = null;
  scene = null;
  camera = null;
  chandelierGroup = null;
  particleSystem = null;
  particleMaterial = null;
  container = null;
  originalMaterials = [];
}

// ── Internal helpers ──────────────────────────────────────────────────

function animate() {
  animationFrameId = requestAnimationFrame(animate);

  if (!isReducedMotion) {
    const elapsed = clock.getElapsedTime();

    // Gentle idle rotation on chandelier group
    if (chandelierGroup) {
      chandelierGroup.rotation.y += 0.0005;
    }

    // Particle drift: subtle sine-wave Y displacement
    if (particleSystem) {
      const positions = particleSystem.geometry.attributes.position.array;
      for (let i = 0; i < positions.length / 3; i++) {
        positions[i * 3 + 1] += Math.sin(elapsed + i * 0.5) * 0.0008;
      }
      particleSystem.geometry.attributes.position.needsUpdate = true;
    }
  }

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
