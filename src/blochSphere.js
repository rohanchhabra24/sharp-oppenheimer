import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

/**
 * Initialise a Bloch sphere (or entangled pair) inside the given container.
 *
 * @param {string} containerId – DOM element id
 * @param {{ entangled?: boolean }} options
 * @returns {{ dispose: Function }}
 */
export function initBlochSphere(containerId, options = {}) {
  const entangled = options.entangled === true;
  const container = document.getElementById(containerId);
  if (!container) return { dispose: () => {} };

  const isReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ── Renderer ──────────────────────────────────────────────────────
  const renderer = new THREE.WebGLRenderer({
    alpha: true,
    antialias: true,
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(container.clientWidth, container.clientHeight);
  container.appendChild(renderer.domElement);

  // ── Scene & Camera ────────────────────────────────────────────────
  const scene = new THREE.Scene();
  scene.background = null;

  const camera = new THREE.PerspectiveCamera(
    50,
    container.clientWidth / container.clientHeight,
    0.1,
    100,
  );
  camera.position.set(0, 0, entangled ? 14 : 8);
  camera.lookAt(0, 0, 0);

  // ── Lights ────────────────────────────────────────────────────────
  scene.add(new THREE.AmbientLight(0x404050, 0.6));
  const point = new THREE.PointLight(0xffffff, 1.2);
  point.position.set(3, 5, 5);
  scene.add(point);

  // ── OrbitControls ─────────────────────────────────────────────────
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.enablePan = false;

  // ── Build spheres ─────────────────────────────────────────────────
  const offsets = entangled ? [-3, 3] : [0];
  const sphereGroups = [];
  const stateData = []; // { group, statePoint, trail, trailPositions, theta, phi, collapsing }
  const labels = [];     // { el, worldPos, camera }

  offsets.forEach((offsetX, idx) => {
    const group = new THREE.Group();
    group.position.x = offsetX;
    scene.add(group);
    sphereGroups.push(group);

    // Wireframe sphere
    const sphereGeo = new THREE.SphereGeometry(2, 32, 32);
    const sphereMat = new THREE.MeshBasicMaterial({
      color: 0xf5f1e8,
      wireframe: true,
      transparent: true,
      opacity: 0.12,
    });
    group.add(new THREE.Mesh(sphereGeo, sphereMat));

    // Axis lines
    const axisColor = 0x7a7e85;
    const axisLength = 2.5;
    const axes = [
      [new THREE.Vector3(-axisLength, 0, 0), new THREE.Vector3(axisLength, 0, 0)],
      [new THREE.Vector3(0, -axisLength, 0), new THREE.Vector3(0, axisLength, 0)],
      [new THREE.Vector3(0, 0, -axisLength), new THREE.Vector3(0, 0, axisLength)],
    ];
    axes.forEach(([a, b]) => {
      const geo = new THREE.BufferGeometry().setFromPoints([a, b]);
      const mat = new THREE.LineBasicMaterial({ color: axisColor });
      group.add(new THREE.Line(geo, mat));
    });

    // North pole
    const npGeo = new THREE.SphereGeometry(0.08, 12, 12);
    const npMat = new THREE.MeshBasicMaterial({ color: 0xf5f1e8 });
    const northPole = new THREE.Mesh(npGeo, npMat);
    northPole.position.set(0, 2, 0);
    group.add(northPole);

    // South pole
    const spGeo = new THREE.SphereGeometry(0.08, 12, 12);
    const spMat = new THREE.MeshBasicMaterial({ color: 0xf5f1e8 });
    const southPole = new THREE.Mesh(spGeo, spMat);
    southPole.position.set(0, -2, 0);
    group.add(southPole);

    // Pole labels (HTML overlays)
    const createLabel = (text, worldPos) => {
      const el = document.createElement('div');
      el.textContent = text;
      Object.assign(el.style, {
        position: 'absolute',
        pointerEvents: 'none',
        fontFamily: '"IBM Plex Mono", monospace',
        fontSize: '0.8rem',
        color: '#F5F1E8',
        textShadow: '0 0 4px rgba(0,0,0,0.6)',
        zIndex: '10',
      });
      container.appendChild(el);
      labels.push({ el, worldPos: worldPos.clone(), groupIndex: idx });
      return el;
    };

    createLabel('|0⟩', new THREE.Vector3(0, 2.3, 0));
    createLabel('|1⟩', new THREE.Vector3(0, -2.3, 0));

    // State point
    const stateGeo = new THREE.SphereGeometry(0.12, 16, 16);
    const stateMat = new THREE.MeshStandardMaterial({
      color: 0x8fe3f0,
      emissive: 0x8fe3f0,
      emissiveIntensity: 1.0,
    });
    const statePoint = new THREE.Mesh(stateGeo, stateMat);
    const theta = Math.PI / 2;
    const phi = Math.PI / 4;
    statePoint.position.set(
      2 * Math.sin(theta) * Math.cos(phi),
      2 * Math.cos(theta),
      2 * Math.sin(theta) * Math.sin(phi),
    );
    group.add(statePoint);

    // Trail
    const maxTrail = 20;
    const trailPositions = [];
    for (let i = 0; i < maxTrail; i++) {
      trailPositions.push(statePoint.position.clone());
    }
    const trailGeo = new THREE.BufferGeometry().setFromPoints(trailPositions);
    const trailMat = new THREE.LineBasicMaterial({
      color: 0x8fe3f0,
      transparent: true,
      opacity: 0.4,
    });
    const trail = new THREE.Line(trailGeo, trailMat);
    group.add(trail);

    stateData.push({
      group,
      statePoint,
      trail,
      trailPositions,
      theta,
      phi,
      collapsing: false,
      collapseTarget: null,
      collapseStart: 0,
      collapseDuration: 400,
    });
  });

  // Entanglement connecting line
  let entangleLine = null;
  if (entangled && sphereGroups.length === 2) {
    const points = [
      stateData[0].statePoint.position.clone().add(sphereGroups[0].position),
      stateData[1].statePoint.position.clone().add(sphereGroups[1].position),
    ];
    const lineGeo = new THREE.BufferGeometry().setFromPoints(points);
    const lineMat = new THREE.LineBasicMaterial({ color: 0x6c4cd1 });
    entangleLine = new THREE.Line(lineGeo, lineMat);
    scene.add(entangleLine);
  }

  // ── Double-click → collapse ───────────────────────────────────────
  renderer.domElement.addEventListener('dblclick', () => {
    stateData.forEach((sd) => {
      if (sd.collapsing) return;
      // Determine nearest pole
      const distNorth = sd.statePoint.position.distanceTo(new THREE.Vector3(0, 2, 0));
      const distSouth = sd.statePoint.position.distanceTo(new THREE.Vector3(0, -2, 0));
      sd.collapseTarget = distNorth <= distSouth
        ? new THREE.Vector3(0, 2, 0)
        : new THREE.Vector3(0, -2, 0);
      sd.collapseStart = performance.now();
      sd.collapsing = true;
    });
  });

  // ── Animation loop ────────────────────────────────────────────────
  let animId = null;
  const clock = new THREE.Clock();

  function animate() {
    animId = requestAnimationFrame(animate);
    const elapsed = clock.getElapsedTime();
    const now = performance.now();

    stateData.forEach((sd, idx) => {
      if (sd.collapsing) {
        // Collapse lerp
        const t = Math.min(1, (now - sd.collapseStart) / sd.collapseDuration);
        const eased = t * t * (3 - 2 * t); // smoothstep
        sd.statePoint.position.lerpVectors(
          sd.trailPositions[sd.trailPositions.length - 1],
          sd.collapseTarget,
          eased,
        );

        // Flash amber during middle portion
        if (t > 0.3 && t < 0.7) {
          sd.statePoint.material.emissive.setHex(0xd4a05c);
        } else {
          sd.statePoint.material.emissive.setHex(0x8fe3f0);
        }

        if (t >= 1) {
          sd.collapsing = false;
          sd.statePoint.material.emissive.setHex(0x8fe3f0);
        }
      } else if (!isReducedMotion) {
        // Gentle idle precession
        sd.phi += 0.008;
        sd.theta += Math.sin(elapsed * 0.3) * 0.002;
        sd.statePoint.position.set(
          2 * Math.sin(sd.theta) * Math.cos(sd.phi),
          2 * Math.cos(sd.theta),
          2 * Math.sin(sd.theta) * Math.sin(sd.phi),
        );
      }

      // Update trail
      sd.trailPositions.push(sd.statePoint.position.clone());
      if (sd.trailPositions.length > 20) sd.trailPositions.shift();
      sd.trail.geometry.setFromPoints(sd.trailPositions);
      sd.trail.geometry.attributes.position.needsUpdate = true;

      // Entangled counter-rotation
      if (entangled && idx === 1 && !isReducedMotion) {
        sd.group.rotation.y = -sphereGroups[0].rotation.y;
      }
    });

    // Update entangle line
    if (entangleLine && stateData.length === 2) {
      const pts = [
        stateData[0].statePoint.position.clone().applyMatrix4(sphereGroups[0].matrixWorld),
        stateData[1].statePoint.position.clone().applyMatrix4(sphereGroups[1].matrixWorld),
      ];
      entangleLine.geometry.setFromPoints(pts);
      entangleLine.geometry.attributes.position.needsUpdate = true;
    }

    // Update HTML label positions
    labels.forEach((lbl) => {
      const worldPos = lbl.worldPos.clone();
      const g = sphereGroups[lbl.groupIndex];
      worldPos.applyMatrix4(g.matrixWorld);
      const projected = worldPos.clone().project(camera);
      const x = (projected.x * 0.5 + 0.5) * container.clientWidth;
      const y = (-projected.y * 0.5 + 0.5) * container.clientHeight;
      lbl.el.style.left = `${x}px`;
      lbl.el.style.top = `${y}px`;
      lbl.el.style.transform = 'translate(-50%, -50%)';
    });

    controls.update();
    renderer.render(scene, camera);
  }

  animate();

  // ── Resize handler ────────────────────────────────────────────────
  function onResize() {
    camera.aspect = container.clientWidth / container.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(container.clientWidth, container.clientHeight);
  }
  window.addEventListener('resize', onResize);

  // ── Dispose ───────────────────────────────────────────────────────
  function dispose() {
    if (animId !== null) cancelAnimationFrame(animId);
    window.removeEventListener('resize', onResize);

    labels.forEach((lbl) => {
      if (lbl.el.parentElement) lbl.el.parentElement.removeChild(lbl.el);
    });

    controls.dispose();
    renderer.dispose();
    if (renderer.domElement && renderer.domElement.parentElement) {
      renderer.domElement.parentElement.removeChild(renderer.domElement);
    }

    scene.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) {
        if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
        else obj.material.dispose();
      }
    });
  }

  return { dispose };
}
