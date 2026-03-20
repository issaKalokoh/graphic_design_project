/**
 * Main entry - Procedural City Generator
 * Graphics Design Exam Project: L-Systems + Noise
 */

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { CityGenerator } from './city-generator.js';

// Scene setup
const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(80, 60, 80);
camera.lookAt(0, 0, 0);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1;
renderer.outputColorSpace = THREE.SRGBColorSpace;
document.getElementById('canvas-container').appendChild(renderer.domElement);
renderer.domElement.setAttribute('tabindex', '0');
renderer.domElement.focus();

// Controls
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.05;
controls.minDistance = 25;
controls.maxDistance = 300;
controls.maxPolarAngle = Math.PI / 2 + 0.1;

// Lighting (updated by theme)
let ambientLight, sunLight, hemisphereLight;
function setupLights(isNight) {
  if (ambientLight) scene.remove(ambientLight);
  if (sunLight) scene.remove(sunLight);
  if (hemisphereLight) scene.remove(hemisphereLight);

  if (isNight) {
    ambientLight = new THREE.AmbientLight(0x1a2030, 0.4);
    hemisphereLight = new THREE.HemisphereLight(0x2a3040, 0x0a0e18, 0.5);
    sunLight = new THREE.DirectionalLight(0x8090c0, 0.8);
    sunLight.position.set(30, 80, -40);
  } else {
    ambientLight = new THREE.AmbientLight(0x6080b0, 0.5);
    hemisphereLight = new THREE.HemisphereLight(0x87ceeb, 0x2d5016, 0.6);
    sunLight = new THREE.DirectionalLight(0xfff5e6, 1.0);
    sunLight.position.set(60, 120, 60);
  }
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.width = 2048;
  sunLight.shadow.mapSize.height = 2048;
  sunLight.shadow.camera.near = 0.5;
  sunLight.shadow.camera.far = 350;
  sunLight.shadow.camera.left = -120;
  sunLight.shadow.camera.right = 120;
  sunLight.shadow.camera.top = 120;
  sunLight.shadow.camera.bottom = -120;
  sunLight.shadow.bias = -0.0001;

  scene.add(ambientLight);
  scene.add(hemisphereLight);
  scene.add(sunLight);
}
setupLights(false);

function setSceneTheme(isNight) {
  scene.background = new THREE.Color(isNight ? 0x0a0e1a : 0x87ceeb);
  scene.fog = new THREE.Fog(isNight ? 0x0a0e1a : 0x87ceeb, 120, 380);
  scene.fog.density = isNight ? 0.003 : 0.001;
  setupLights(isNight);
  if (cityObjects.buildings && cityObjects.buildings.traverse) {
    cityObjects.buildings.traverse(c => {
      if (c.material && c.material.emissive) {
        c.material.emissive.setHex(isNight ? 0x111830 : 0x000000);
        c.material.emissiveIntensity = isNight ? 0.15 : 0;
      }
    });
  }
}

// City state
let cityObjects = { roads: null, buildings: null, terrain: null };
let generator = null;
let liveUpdate = false;
let regenerateTimeout = null;

function getOptions() {
  return {
    lSystemIterations: parseInt(document.getElementById('l-system-iterations').value),
    roadLength: parseFloat(document.getElementById('road-length').value),
    buildingDensity: parseFloat(document.getElementById('building-density').value),
    noiseScale: parseFloat(document.getElementById('noise-scale').value),
    seed: Date.now(),
    isNight: document.getElementById('theme-toggle').classList.contains('night'),
  };
}

function clearCity() {
  if (cityObjects.roads) scene.remove(cityObjects.roads);
  if (cityObjects.buildings) scene.remove(cityObjects.buildings);
  if (cityObjects.terrain) scene.remove(cityObjects.terrain);
}

function generateCity(showLoading = true) {
  const btn = document.getElementById('regenerate');
  if (showLoading) {
    btn.classList.add('loading');
    btn.disabled = true;
  }
  clearCity();
  generator = new CityGenerator(getOptions());
  const result = generator.generate();

  scene.add(result.terrain);
  scene.add(result.roads);
  scene.add(result.buildings);

  cityObjects = result;
  setSceneTheme(getOptions().isNight);

  document.getElementById('road-count').textContent = result.stats.roadCount;
  document.getElementById('building-count').textContent = result.stats.buildingCount;

  if (showLoading) {
    requestAnimationFrame(() => {
      btn.classList.remove('loading');
      btn.disabled = false;
    });
  }
}

function scheduleRegenerate() {
  if (!liveUpdate) return;
  clearTimeout(regenerateTimeout);
  regenerateTimeout = setTimeout(() => generateCity(false), 300);
}

// UI: Slider value display
document.getElementById('l-system-iterations').addEventListener('input', (e) => {
  document.getElementById('iter-val').textContent = e.target.value;
  scheduleRegenerate();
});
document.getElementById('road-length').addEventListener('input', (e) => {
  document.getElementById('road-val').textContent = e.target.value;
  scheduleRegenerate();
});
document.getElementById('building-density').addEventListener('input', (e) => {
  document.getElementById('density-val').textContent = e.target.value;
  scheduleRegenerate();
});
document.getElementById('noise-scale').addEventListener('input', (e) => {
  document.getElementById('noise-val').textContent = e.target.value;
  scheduleRegenerate();
});

// Regenerate button
document.getElementById('regenerate').addEventListener('click', () => generateCity(true));

// Live toggle
document.getElementById('live-toggle').addEventListener('click', () => {
  liveUpdate = !liveUpdate;
  const badge = document.querySelector('#live-toggle .live-badge');
  badge.textContent = liveUpdate ? 'ON' : 'OFF';
  if (liveUpdate) scheduleRegenerate();
});

// Panel collapse
document.getElementById('panel-toggle').addEventListener('click', () => {
  const panel = document.getElementById('ui-panel');
  const content = document.querySelector('.panel-content');
  const toggle = document.getElementById('panel-toggle');
  if (content.style.display === 'none') {
    content.style.display = 'block';
    toggle.textContent = '▼';
    toggle.title = 'Collapse';
  } else {
    content.style.display = 'none';
    toggle.textContent = '▶';
    toggle.title = 'Expand';
  }
});

// Camera presets
const cameraPresets = {
  default: { pos: [80, 60, 80], target: [0, 0, 0] },
  top: { pos: [0, 180, 0.1], target: [0, 0, 0] },
  iso: { pos: [100, 100, 100], target: [0, 10, 0] },
  close: { pos: [40, 30, 40], target: [0, 5, 0] },
};

document.querySelectorAll('.preset-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.preset-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const p = cameraPresets[btn.dataset.preset];
    if (p) {
      camera.position.set(...p.pos);
      controls.target.set(...p.target);
    }
  });
});

// Theme toggle (day/night)
document.getElementById('theme-toggle').addEventListener('click', () => {
  const el = document.getElementById('theme-toggle');
  el.classList.toggle('night');
  setSceneTheme(el.classList.contains('night'));
});

// Keyboard shortcut
document.addEventListener('keydown', (e) => {
  if (e.key === 'r' || e.key === 'R') {
    if (!e.ctrlKey && !e.metaKey && document.activeElement?.tagName !== 'INPUT') {
      e.preventDefault();
      generateCity(true);
    }
  }
});

// Handle resize
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// Initial generation
generateCity(true);

// Animation loop
function animate() {
  requestAnimationFrame(animate);
  controls.update();
  renderer.render(scene, camera);
}
animate();
