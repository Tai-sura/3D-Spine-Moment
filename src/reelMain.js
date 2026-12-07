import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  FPS,
  TOTAL_FRAMES,
  WIDTH,
  HEIGHT,
  clamp,
  lerp,
  mapRange,
  easeInOutCubic,
  easeOutCubic,
  buildReelTimeline,
} from './spinePhysics.js';
import { SpineBiomech3D } from './spineScene3d.js';
import { drawSpineReelHud2D } from './reelHud2d.js';

const outCanvas = document.getElementById('stage-canvas');
const outCtx = outCanvas.getContext('2d', { alpha: false });

const webglCanvas = document.createElement('canvas');
webglCanvas.width = WIDTH;
webglCanvas.height = HEIGHT;

const uiCanvas = document.createElement('canvas');
uiCanvas.width = WIDTH;
uiCanvas.height = HEIGHT;
const uiCtx = uiCanvas.getContext('2d');

const renderer = new THREE.WebGLRenderer({
  canvas: webglCanvas,
  antialias: true,
  preserveDrawingBuffer: true,
  powerPreference: 'high-performance',
});
renderer.setSize(WIDTH, HEIGHT, false);
renderer.setPixelRatio(1);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.48;
pmrem.dispose();

const perspCam = new THREE.PerspectiveCamera(34, WIDTH / HEIGHT, 0.1, 80);
const orthoCam = new THREE.OrthographicCamera(-2.3, 2.3, 4.088, -4.088, 0.1, 80);

const bgDark = new THREE.Color(0x111827);
const bgLight = new THREE.Color(0xf5f2ea);

const hemiLight = new THREE.HemisphereLight(0xfff8ee, 0x334155, 0.95);
const keyLight = new THREE.DirectionalLight(0xfff7ed, 2.1);
keyLight.position.set(4.5, 7.0, 6.2);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(2048, 2048);
keyLight.shadow.camera.left = -5;
keyLight.shadow.camera.right = 5;
keyLight.shadow.camera.top = 6;
keyLight.shadow.camera.bottom = -2;
const rimLight = new THREE.DirectionalLight(0x93c5fd, 0.9);
rimLight.position.set(-4.5, 3.0, -4.0);
scene.add(hemiLight, keyLight, rimLight);

const studioFloor = new THREE.Mesh(
  new THREE.PlaneGeometry(30, 30),
  new THREE.MeshStandardMaterial({ color: 0x161f2e, roughness: 0.85, metalness: 0.05 })
);
studioFloor.rotation.x = -Math.PI / 2;
studioFloor.position.y = 0;
studioFloor.receiveShadow = true;
scene.add(studioFloor);

const biomech = new SpineBiomech3D();
scene.add(biomech.group);

const timeline = buildReelTimeline();

function renderCore(rawFrame) {
  const frame = clamp(Math.round(rawFrame), 0, TOTAL_FRAMES - 1);
  const st = timeline[frame];

  const isLightScene = st.cameraMode === 'ortho';
  scene.background = isLightScene ? bgLight : bgDark;
  studioFloor.visible = !isLightScene;
  hemiLight.intensity = isLightScene ? 1.25 : 0.9;
  keyLight.intensity = isLightScene ? 1.85 : 2.15;

  biomech.applyState(st.state, {
    xrayMix: st.xrayMix,
    showForces: st.showForces,
    showR: st.showR,
    showMomentArm: st.showMomentArm,
    showComponents: st.showComponents,
    showDimensions: st.cameraMode === 'ortho' && st.showDimensions,
    pulsePhase: (frame % 36) / 36,
  });

  // Framing centered cleanly between top titles & bottom cards
  let activeCam = perspCam;
  if (st.cameraMode === 'ortho') {
    biomech.group.scale.setScalar(1.0);
    biomech.group.position.set(0, 0, 0);
    activeCam = orthoCam;
    if (st.act === 3) {
      orthoCam.position.set(1.02, 1.38, 12);
      orthoCam.lookAt(1.02, 1.38, 0);
    } else {
      // Act 4 slightly zoomed in on P & F decomposition
      const zx = lerp(0.95, 0.85, mapRange(frame, 570, 650, 0, 1, easeInOutCubic));
      orthoCam.position.set(zx, 1.44, 12);
      orthoCam.lookAt(zx, 1.44, 0);
    }
    orthoCam.updateProjectionMatrix();
  } else {
    perspCam.fov = 34;
    perspCam.updateProjectionMatrix();
    if (st.act === 1) {
      biomech.group.scale.setScalar(1.0);
      biomech.group.position.set(0, 0, 0);
      const orbit = mapRange(frame, 0, 119, 2.2, 1.4, easeInOutCubic);
      perspCam.position.set(orbit, 2.45, 9.2);
      perspCam.lookAt(1.1, 1.25, 0);
    } else if (st.act === 2) {
      biomech.group.scale.setScalar(1.0);
      biomech.group.position.set(0, 0, 0);
      const t2 = mapRange(frame, 120, 240, 0, 1, easeInOutCubic);
      perspCam.position.set(lerp(1.4, 1.1, t2), lerp(2.45, 1.65, t2), lerp(9.2, 8.9, t2));
      perspCam.lookAt(1.1, lerp(1.25, 1.3, t2), 0);
    } else {
      // Act 5: Fig w -> Fig y upright in clean center frame above summary card
      const t5 = mapRange(frame, 810, 910, 0, 1, easeOutCubic);
      biomech.group.scale.setScalar(lerp(0.95, 0.72, t5));
      biomech.group.position.set(lerp(0, -0.1, t5), lerp(0, 0.38, t5), 0);
      perspCam.position.set(lerp(1.3, 1.6, t5), lerp(2.1, 2.45, t5), lerp(9.0, 9.6, t5));
      perspCam.lookAt(lerp(0.9, 0.05, t5), lerp(1.3, 1.4, t5), 0);
    }
    activeCam = perspCam;
  }

  renderer.render(scene, activeCam);
  drawSpineReelHud2D(uiCtx, frame, st);

  outCtx.clearRect(0, 0, WIDTH, HEIGHT);
  outCtx.drawImage(webglCanvas, 0, 0, WIDTH, HEIGHT);
  outCtx.drawImage(uiCanvas, 0, 0, WIDTH, HEIGHT);
}

let isReady = false;
const initPromise = (async () => {
  await document.fonts.ready;
  renderer.compile(scene, perspCam);
  renderer.compile(scene, orthoCam);
  renderCore(0);
  isReady = true;
  window.__ready = true;
})();

window.__hf = { buildReady: initPromise };

window.addEventListener('hf-seek', (e) => {
  const t = e.detail?.time ?? 0;
  const f = clamp(Math.round(t * FPS), 0, TOTAL_FRAMES - 1);
  if (!isReady && e.detail?.waitUntil) {
    e.detail.waitUntil(initPromise.then(() => renderCore(f)));
    return;
  }
  renderCore(f);
});
