import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { computeSpineState } from './spinePhysics.js';
import { SpineBiomech3D } from './spineScene3d.js';
import { drawSpineDiagramAndGauge } from './diagram2d.js';
import { I18N, PART_INFO, QUIZ_QUESTIONS } from './i18n.js';

const STORAGE_LANG_KEY = 'spine-moment-lab-lang';
const STORAGE_QUIZ_KEY = 'spine-moment-lab-quiz';
const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
const isCaptureMode = new URLSearchParams(window.location.search).get('capture') === '1';

function readSavedLang() {
  try {
    const saved = localStorage.getItem(STORAGE_LANG_KEY);
    return saved === 'en' || saved === 'zh' ? saved : 'zh';
  } catch {
    return 'zh';
  }
}

function readSavedQuiz() {
  try {
    const raw = localStorage.getItem(STORAGE_QUIZ_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
}

const DEFAULT_STATE = {
  lang: readSavedLang(),
  activeTab: 'controls',
  postureDeg: 0,
  W: 500,
  L: 100,
  muscleAngleDeg: 10,
  xrayMix: 0.45,
  showR: true,
  showMomentArm: true,
  showComponents: false,
  showDimensions: true,
  playingPosture: false,
  postureAnimT: 0,
  pulsePhase: 0,
  ecoMode: false,
  selectedPart: null,
  currentView: '3d',
  tipDismissed: false,
};

const savedQuiz = readSavedQuiz();
const appState = {
  ...DEFAULT_STATE,
  quizQueue: Array.isArray(savedQuiz?.quizQueue) && savedQuiz.quizQueue.length
    ? savedQuiz.quizQueue
    : QUIZ_QUESTIONS.map((_, i) => i),
  quizCursor: Number.isInteger(savedQuiz?.quizCursor) ? savedQuiz.quizCursor : 0,
  quizAnswers: savedQuiz?.quizAnswers && typeof savedQuiz.quizAnswers === 'object' ? savedQuiz.quizAnswers : {},
  quizShowSummary: Boolean(savedQuiz?.quizShowSummary),
  quizAutoSync: savedQuiz?.quizAutoSync !== false,
};

function saveQuizState() {
  try {
    localStorage.setItem(
      STORAGE_QUIZ_KEY,
      JSON.stringify({
        quizQueue: appState.quizQueue,
        quizCursor: appState.quizCursor,
        quizAnswers: appState.quizAnswers,
        quizShowSummary: appState.quizShowSummary,
        quizAutoSync: appState.quizAutoSync,
      })
    );
  } catch {
    // ignore storage errors
  }
}

// ============================================================================
// 1. THREE.JS SETUP WITH WEBGL FALLBACK
// ============================================================================
const viewport = document.getElementById('viewport');
const canvas3d = document.getElementById('canvas3d');
const webglFallback = document.getElementById('webglFallback');

let webglAvailable = true;
let renderer = null;
let scene = null;
let camera = null;
let controls = null;
let keyLight = null;
let biomech = null;
let lastState = null;
let needsRender = true;
let tabHidden = document.hidden;

function markDirty() {
  needsRender = true;
}

try {
  renderer = new THREE.WebGLRenderer({
    canvas: canvas3d,
    antialias: true,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: isCaptureMode,
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x111926);

  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.48;
  pmrem.dispose();

  camera = new THREE.PerspectiveCamera(38, 1, 0.1, 80);
  camera.position.set(1.9, 2.55, 6.4);

  controls = new OrbitControls(camera, canvas3d);
  controls.enableDamping = true;
  controls.dampingFactor = 0.07;
  controls.target.set(0.85, 1.6, 0);
  controls.minDistance = 2.0;
  controls.maxDistance = 12.0;
  controls.maxPolarAngle = Math.PI * 0.85;
  controls.addEventListener('change', markDirty);

  const hemiLight = new THREE.HemisphereLight(0xfff8ee, 0x334155, 0.95);
  keyLight = new THREE.DirectionalLight(0xfff7ed, 2.1);
  keyLight.position.set(4.5, 7.0, 6.2);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.left = -4.5;
  keyLight.shadow.camera.right = 4.5;
  keyLight.shadow.camera.top = 5;
  keyLight.shadow.camera.bottom = -2;
  const rimLight = new THREE.DirectionalLight(0x93c5fd, 0.9);
  rimLight.position.set(-4.5, 3.2, -3.8);
  scene.add(hemiLight, keyLight, rimLight);

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(36, 36),
    new THREE.MeshStandardMaterial({ color: 0x161f2e, roughness: 0.86, metalness: 0.04 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = 0;
  floor.receiveShadow = true;
  scene.add(floor);

  biomech = new SpineBiomech3D();
  scene.add(biomech.group);
} catch (err) {
  console.warn('WebGL unavailable:', err);
  webglAvailable = false;
  canvas3d.classList.add('hidden');
  webglFallback.classList.remove('hidden');
  appState.activeTab = 'diagram';
}

// ============================================================================
// 2. CAMERA PRESETS & FLY-TO
// ============================================================================
const VIEW_PRESETS = {
  '3d': { pos: [1.9, 2.55, 6.4], target: [0.85, 1.6, 0] },
  side: { pos: [1.05, 1.5, 5.8], target: [1.05, 1.5, 0] },
  pivot: { pos: [0.35, 1.55, 2.85], target: [0.35, 1.38, 0] },
};

const camAnim = {
  active: false,
  startPos: new THREE.Vector3(),
  endPos: new THREE.Vector3(),
  startTarget: new THREE.Vector3(),
  endTarget: new THREE.Vector3(),
  t: 0,
};

function flyToCamera(pos, target, viewKey = null) {
  if (viewKey) appState.currentView = viewKey;
  elClickTipBox.classList.toggle('hidden', appState.tipDismissed || appState.currentView === 'pivot');
  if (!webglAvailable || !camera || !controls) return;
  if (prefersReducedMotion) {
    camera.position.set(pos[0], pos[1], pos[2]);
    controls.target.set(target[0], target[1], target[2]);
    controls.update();
    camAnim.active = false;
    markDirty();
    return;
  }
  camAnim.active = true;
  camAnim.startPos.copy(camera.position);
  camAnim.endPos.set(pos[0], pos[1], pos[2]);
  camAnim.startTarget.copy(controls.target);
  camAnim.endTarget.set(target[0], target[1], target[2]);
  camAnim.t = 0;
  markDirty();
}

// ============================================================================
// 3. CLICK-TO-INSPECT RAYCASTER
// ============================================================================
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let downPos = { x: 0, y: 0 };
const PRIORITY_PARTS = new Set(['pivotP', 'muscleF', 'reactionR', 'weightW', 'loadL', 'spineRod']);

canvas3d.addEventListener('pointerdown', (e) => {
  downPos = { x: e.clientX, y: e.clientY };
});
canvas3d.addEventListener('pointerup', (e) => {
  if (!webglAvailable || !biomech || !camera) return;
  if (Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y) > 6) return;
  const rect = canvas3d.getBoundingClientRect();
  pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(biomech.getVisibleClickableMeshes(), false);
  if (hits.length > 0) {
    const minDist = hits[0].distance;
    let picked = hits[0].object.userData?.partId || null;
    for (const h of hits) {
      if (h.distance - minDist > 0.45) break;
      const pid = h.object.userData?.partId;
      if (pid && PRIORITY_PARTS.has(pid)) {
        picked = pid;
        break;
      }
    }
    if (picked) showPartInspector(picked);
  }
});

// ============================================================================
// 4. DOM REFS & SYNC
// ============================================================================
const elClickTipBox = document.getElementById('clickTipBox');
const elInspector = document.getElementById('partInspector');
const elPartPicker = document.getElementById('partPicker');
const elStatusBox = document.getElementById('liveStatusBox');
const elDiagramCanvas = document.getElementById('diagramCanvas');
const elGlossaryTable = document.getElementById('glossaryTable');

const PART_ORDER = ['pivotP', 'spineRod', 'muscleF', 'weightW', 'loadL', 'reactionR'];

function showPartInspector(partId) {
  appState.selectedPart = partId;
  const info = PART_INFO[partId]?.[appState.lang];
  if (!info) return;
  document.getElementById('partName').textContent = info.name;
  document.getElementById('partDesc').textContent = info.desc;
  elInspector.classList.remove('hidden');
  elPartPicker.value = partId;
}

function populatePartPicker() {
  const t = I18N[appState.lang];
  elPartPicker.innerHTML = '';
  const ph = document.createElement('option');
  ph.value = '';
  ph.textContent = t.partPickerPlaceholder;
  elPartPicker.appendChild(ph);
  for (const pid of PART_ORDER) {
    const info = PART_INFO[pid]?.[appState.lang];
    if (!info) continue;
    const opt = document.createElement('option');
    opt.value = pid;
    opt.textContent = info.name;
    elPartPicker.appendChild(opt);
  }
  elPartPicker.value = appState.selectedPart || '';
}

function populateGlossary() {
  const t = I18N[appState.lang];
  elGlossaryTable.innerHTML = '';
  for (const [zhT, enT, def] of t.glossaryRows) {
    const tr = document.createElement('tr');
    const c1 = document.createElement('td');
    c1.textContent = zhT;
    const c2 = document.createElement('td');
    c2.textContent = enT;
    const c3 = document.createElement('td');
    c3.textContent = def;
    tr.append(c1, c2, c3);
    elGlossaryTable.appendChild(tr);
  }
}

function formatLiveEquations(st) {
  const zh = appState.lang === 'zh';
  const cosStr = st.postureDeg > 0.5 ? `·cos${Math.round(st.postureDeg)}°` : '';
  const eqB1 = st.postureDeg >= 89
    ? (zh ? 'α = 90°（直立）：順時針力矩 = 0 ⇒ F = 0 N' : 'α = 90° (upright): CW moment = 0 ⇒ F = 0 N')
    : `${st.W}(0.30)${cosStr} + ${st.L}(0.50)${cosStr} = ${st.momentCW.toFixed(1)} N m = F(0.35)·sin${st.muscleAngleDeg}° ⇒ F = ${st.F3} N`;

  const eqB2 = st.postureDeg >= 89
    ? `R∥ = ${st.W} + ${st.L} = ${st.Ralong3} N`
    : `R_along = ${st.F3}·cos${st.muscleAngleDeg}°${st.postureDeg > 0.5 ? ` + ${(st.W + st.L)}·sin${Math.round(st.postureDeg)}°` : ''} = ${st.Ralong3} N`;

  const dirText = st.postureDeg >= 85
    ? (zh ? '垂直向上（↑）' : 'Vertically upwards (↑)')
    : st.Rperp > 0.5
    ? (zh ? `右上方 ↗（Rx = +${Math.round(st.Rx)} N, Ry = +${Math.round(st.Ry)} N）` : `To the top right ↗ (Rx = +${Math.round(st.Rx)} N, Ry = +${Math.round(st.Ry)} N)`)
    : (zh ? `右下方 ↘（Rx = +${Math.round(st.Rx)} N, Ry = ${Math.round(st.Ry)} N）` : `Down to the right ↘ (Rx = +${Math.round(st.Rx)} N, Ry = ${Math.round(st.Ry)} N)`);

  const eqB3 = zh
    ? `正常直立 = ${st.W} N；目前 = ${st.Ralong3} N（約 ${st.stressRatio.toFixed(1)} 倍）`
    : `Normal upright = ${st.W} N; now = ${st.Ralong3} N (~${st.stressRatio.toFixed(1)}× normal)`;

  document.getElementById('liveEqB1').textContent = eqB1;
  document.getElementById('liveEqB2').textContent = eqB2;
  document.getElementById('liveEqA').textContent = appState.showR ? dirText : (zh ? '（已隱藏 R — 請先引導學生判斷象限！）' : '(Hidden — prompt students first!)');
  document.getElementById('liveEqB3').textContent = eqB3;

  // Duplicate into Tab 2 Marking Scheme container
  const list = document.getElementById('diagramSchemeList');
  const t = I18N[appState.lang];
  list.innerHTML = `
    <div class="formula-step"><span class="lbl">${t.formulaA}</span><span class="eq">${dirText}</span></div>
    <div class="formula-step"><span class="lbl">${t.formulaB1}</span><span class="eq">${eqB1}</span></div>
    <div class="formula-step"><span class="lbl">${t.formulaB2}</span><span class="eq">${eqB2}</span></div>
    <div class="formula-step"><span class="lbl">${t.formulaB3}</span><span class="eq">${eqB3}</span></div>
  `;
}

function syncScene() {
  const st = computeSpineState({
    W: appState.W,
    L: appState.L,
    muscleAngleDeg: appState.muscleAngleDeg,
    postureDeg: appState.postureDeg,
  });
  lastState = st;

  if (webglAvailable && biomech) {
    biomech.applyState(st, {
      xrayMix: appState.xrayMix,
      showForces: true,
      showR: appState.showR,
      showMomentArm: appState.showMomentArm,
      showComponents: appState.showComponents,
      showDimensions: appState.showDimensions,
      pulsePhase: appState.pulsePhase,
    });
  }

  // HUD telemetry & slider labels
  document.getElementById('valPosture').textContent = `${Math.round(appState.postureDeg)}°`;
  document.getElementById('valF').textContent = `${st.F3} N`;
  document.getElementById('valRalong').textContent = `${st.Ralong3} N`;
  const ratioEl = document.getElementById('valRatio');
  ratioEl.textContent = `${st.stressRatio.toFixed(1)}×`;
  ratioEl.style.color = st.riskLevel === 'safe' ? '#34d399' : st.riskLevel === 'warn' ? '#fbbf24' : '#f87171';

  document.getElementById('sliderPosture').value = String(Math.round(appState.postureDeg));
  document.getElementById('numPosture').textContent = `${Math.round(appState.postureDeg)}°`;
  document.getElementById('sliderL').value = String(appState.L);
  document.getElementById('numL').textContent = `${appState.L} N`;
  document.getElementById('sliderW').value = String(appState.W);
  document.getElementById('numW').textContent = `${appState.W} N`;
  document.getElementById('sliderTheta').value = String(appState.muscleAngleDeg);
  document.getElementById('numTheta').textContent = `${appState.muscleAngleDeg}°`;

  const t = I18N[appState.lang];
  if (!appState.showR) {
    elStatusBox.className = 'status-banner status-prompt';
    elStatusBox.textContent = t.statusGuessR;
  } else if (st.riskLevel === 'safe') {
    elStatusBox.className = 'status-banner status-safe';
    elStatusBox.textContent = t.statusSafe.replace('{r}', String(st.Ralong3)).replace('{ratio}', st.stressRatio.toFixed(1));
  } else if (st.riskLevel === 'warn') {
    elStatusBox.className = 'status-banner status-warn';
    elStatusBox.textContent = t.statusWarn.replace('{r}', String(st.Ralong3)).replace('{ratio}', st.stressRatio.toFixed(1));
  } else {
    elStatusBox.className = 'status-banner status-danger';
    elStatusBox.textContent = t.statusDanger.replace('{r}', String(st.Ralong3)).replace('{ratio}', st.stressRatio.toFixed(1));
  }

  formatLiveEquations(st);

  drawSpineDiagramAndGauge(elDiagramCanvas, st, {
    showR: appState.showR,
    showMomentArm: appState.showMomentArm,
    showComponents: appState.showComponents,
    lang: appState.lang,
  });

  markDirty();
}

// ============================================================================
// 5. TRANSLATIONS & TABS
// ============================================================================
function setBtnState(id, active) {
  const el = document.getElementById(id);
  if (!el) return;
  el.classList.toggle('active', active);
  el.setAttribute('aria-pressed', String(active));
}

function syncToggleUI() {
  document.querySelectorAll('[data-xray]').forEach((b) => {
    const active = Math.abs(Number(b.dataset.xray) - appState.xrayMix) < 0.08;
    b.classList.toggle('active', active);
    b.setAttribute('aria-pressed', String(active));
  });
  setBtnState('btnToggleR', appState.showR);
  setBtnState('btnToggleArm', appState.showMomentArm);
  setBtnState('btnToggleComp', appState.showComponents);
  setBtnState('btnToggleDims', appState.showDimensions);
  setBtnState('btnEcoMode', appState.ecoMode);
}

function applyTranslations() {
  const t = I18N[appState.lang];
  document.documentElement.lang = appState.lang === 'zh' ? 'zh-HK' : 'en';
  document.title = t.pageTitle;
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (t[key] !== undefined) el.textContent = t[key];
  });

  const zhBtn = document.getElementById('btnLangZh');
  const enBtn = document.getElementById('btnLangEn');
  zhBtn.classList.toggle('active', appState.lang === 'zh');
  zhBtn.setAttribute('aria-pressed', String(appState.lang === 'zh'));
  enBtn.classList.toggle('active', appState.lang === 'en');
  enBtn.setAttribute('aria-pressed', String(appState.lang === 'en'));

  const playBtn = document.getElementById('btnPlayPosture');
  playBtn.textContent = appState.playingPosture ? t.pausePosture : t.playPosture;
  playBtn.setAttribute('aria-pressed', String(appState.playingPosture));

  populatePartPicker();
  populateGlossary();
  if (appState.selectedPart) showPartInspector(appState.selectedPart);
  renderQuiz();
  syncScene();
}

function setLanguage(lang) {
  appState.lang = lang === 'en' ? 'en' : 'zh';
  try {
    localStorage.setItem(STORAGE_LANG_KEY, appState.lang);
  } catch {
    // ignore
  }
  applyTranslations();
}

function switchTab(tabName) {
  appState.activeTab = tabName;
  document.querySelectorAll('.tab-btn').forEach((b) => {
    const active = b.dataset.tab === tabName;
    b.classList.toggle('active', active);
    b.setAttribute('aria-selected', String(active));
  });
  document.querySelectorAll('.tab-panel').forEach((p) => {
    p.classList.toggle('hidden', p.id !== `panel-${tabName}`);
  });
  if (tabName === 'quiz' && appState.quizAutoSync && !appState.quizShowSummary) {
    applyCurrentQuizDemo();
  }
}

// ============================================================================
// 6. EVENT WIRING
// ============================================================================
document.getElementById('btnLangZh').addEventListener('click', () => setLanguage('zh'));
document.getElementById('btnLangEn').addEventListener('click', () => setLanguage('en'));

document.getElementById('btnView3d').addEventListener('click', () => flyToCamera(VIEW_PRESETS['3d'].pos, VIEW_PRESETS['3d'].target, '3d'));
document.getElementById('btnViewSide').addEventListener('click', () => flyToCamera(VIEW_PRESETS.side.pos, VIEW_PRESETS.side.target, 'side'));
document.getElementById('btnViewPivot').addEventListener('click', () => flyToCamera(VIEW_PRESETS.pivot.pos, VIEW_PRESETS.pivot.target, 'pivot'));
document.getElementById('btnResetView').addEventListener('click', () => flyToCamera(VIEW_PRESETS['3d'].pos, VIEW_PRESETS['3d'].target, '3d'));

document.getElementById('btnDismissTip').addEventListener('click', () => {
  appState.tipDismissed = true;
  elClickTipBox.classList.add('hidden');
});
document.getElementById('btnCloseInspector').addEventListener('click', () => {
  appState.selectedPart = null;
  elInspector.classList.add('hidden');
  elPartPicker.value = '';
});
elPartPicker.addEventListener('change', (e) => {
  if (!e.target.value) {
    appState.selectedPart = null;
    elInspector.classList.add('hidden');
  } else {
    showPartInspector(e.target.value);
  }
});

const tabBtns = Array.from(document.querySelectorAll('.tab-btn'));
tabBtns.forEach((btn, idx) => {
  btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  btn.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const ni = e.key === 'ArrowRight' ? (idx + 1) % tabBtns.length : (idx - 1 + tabBtns.length) % tabBtns.length;
    tabBtns[ni].focus();
    switchTab(tabBtns[ni].dataset.tab);
  });
});

// 4 Exam Presets
const PRESETS = {
  q32: { postureDeg: 0, W: 500, L: 100, muscleAngleDeg: 10, xrayMix: 0.45, showR: true, showMomentArm: true, showComponents: false, showDimensions: true },
  guessR: { postureDeg: 0, W: 500, L: 100, muscleAngleDeg: 10, xrayMix: 0.96, showR: false, showMomentArm: false, showComponents: true, showDimensions: true },
  upright: { postureDeg: 90, W: 500, L: 0, muscleAngleDeg: 10, xrayMix: 0.25, showR: true, showMomentArm: false, showComponents: false, showDimensions: false },
  heavy: { postureDeg: 0, W: 500, L: 200, muscleAngleDeg: 10, xrayMix: 0.45, showR: true, showMomentArm: true, showComponents: false, showDimensions: true },
};

document.querySelectorAll('[data-preset]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const key = btn.dataset.preset;
    appState.playingPosture = false;
    Object.assign(appState, PRESETS[key]);
    document.querySelectorAll('[data-preset]').forEach((b) => b.classList.toggle('active', b === btn));
    syncToggleUI();
    applyTranslations();
  });
});

document.getElementById('btnPlayPosture').addEventListener('click', () => {
  appState.playingPosture = !appState.playingPosture;
  if (appState.playingPosture) {
    appState.postureAnimT = (appState.postureDeg / 90) * Math.PI * 0.5;
  }
  applyTranslations();
});

document.getElementById('sliderPosture').addEventListener('input', (e) => {
  appState.playingPosture = false;
  appState.postureDeg = Number(e.target.value);
  applyTranslations();
});
document.getElementById('sliderL').addEventListener('input', (e) => {
  appState.L = Number(e.target.value);
  syncScene();
});
document.getElementById('sliderW').addEventListener('input', (e) => {
  appState.W = Number(e.target.value);
  syncScene();
});
document.getElementById('sliderTheta').addEventListener('input', (e) => {
  appState.muscleAngleDeg = Number(e.target.value);
  syncScene();
});

document.querySelectorAll('[data-xray]').forEach((btn) => {
  btn.addEventListener('click', () => {
    appState.xrayMix = Number(btn.dataset.xray);
    syncToggleUI();
    syncScene();
  });
});

document.getElementById('btnToggleR').addEventListener('click', () => {
  appState.showR = !appState.showR;
  syncToggleUI();
  syncScene();
});
document.getElementById('btnToggleArm').addEventListener('click', () => {
  appState.showMomentArm = !appState.showMomentArm;
  syncToggleUI();
  syncScene();
});
document.getElementById('btnToggleComp').addEventListener('click', () => {
  appState.showComponents = !appState.showComponents;
  syncToggleUI();
  syncScene();
});
document.getElementById('btnToggleDims').addEventListener('click', () => {
  appState.showDimensions = !appState.showDimensions;
  syncToggleUI();
  syncScene();
});
document.getElementById('btnEcoMode').addEventListener('click', () => {
  appState.ecoMode = !appState.ecoMode;
  if (webglAvailable && renderer && keyLight) {
    renderer.shadowMap.enabled = !appState.ecoMode;
    keyLight.castShadow = !appState.ecoMode;
    renderer.setPixelRatio(appState.ecoMode ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    handleResize();
  }
  syncToggleUI();
  markDirty();
});

document.getElementById('btnResetSim').addEventListener('click', () => {
  const keepLang = appState.lang;
  Object.assign(appState, {
    ...DEFAULT_STATE,
    lang: keepLang,
    activeTab: webglAvailable ? 'controls' : 'diagram',
    quizQueue: QUIZ_QUESTIONS.map((_, i) => i),
    quizCursor: 0,
    quizAnswers: {},
    quizShowSummary: false,
    quizAutoSync: appState.quizAutoSync,
  });
  saveQuizState();
  elInspector.classList.add('hidden');
  elPartPicker.value = '';
  flyToCamera(VIEW_PRESETS['3d'].pos, VIEW_PRESETS['3d'].target, '3d');
  switchTab(appState.activeTab);
  syncToggleUI();
  applyTranslations();
});

// ============================================================================
// 7. QUIZ ENGINE
// ============================================================================
const chkQuizAutoSync = document.getElementById('chkQuizAutoSync');
const quizSummaryEl = document.getElementById('quizSummary');
const quizActiveCard = document.getElementById('quizActiveCard');

chkQuizAutoSync.checked = appState.quizAutoSync;
chkQuizAutoSync.addEventListener('change', (e) => {
  appState.quizAutoSync = e.target.checked;
  saveQuizState();
  if (appState.quizAutoSync && appState.activeTab === 'quiz' && !appState.quizShowSummary) applyCurrentQuizDemo();
});

function computeQuizStats() {
  let score = 0;
  const missedIndices = [];
  QUIZ_QUESTIONS.forEach((item, idx) => {
    if (appState.quizAnswers[item.id] === item.ans) score++;
    else missedIndices.push(idx);
  });
  return { score, total: QUIZ_QUESTIONS.length, missedIndices };
}

function applyCurrentQuizDemo() {
  const qIdx = appState.quizQueue[appState.quizCursor] ?? 0;
  const item = QUIZ_QUESTIONS[qIdx];
  if (!item?.demo) return;
  appState.playingPosture = false;
  Object.assign(appState, item.demo);
  syncToggleUI();
  syncScene();
}

function renderQuizSummary() {
  const t = I18N[appState.lang];
  const { score, total, missedIndices } = computeQuizStats();
  quizActiveCard.classList.add('hidden');
  quizSummaryEl.classList.remove('hidden');
  quizSummaryEl.innerHTML = '';

  const h4 = document.createElement('h4');
  h4.textContent = `${t.quizSummaryTitle} — ${score} / ${total}`;
  const p = document.createElement('p');
  p.textContent = missedIndices.length === 0 ? t.quizAllCorrect : t.quizNeedsReview;
  const btnWrap = document.createElement('div');
  btnWrap.className = 'btn-grid-2';

  if (missedIndices.length > 0) {
    const retryBtn = document.createElement('button');
    retryBtn.textContent = `${t.quizRetryWrong} (${missedIndices.length})`;
    retryBtn.className = 'active';
    retryBtn.addEventListener('click', () => {
      missedIndices.forEach((qi) => delete appState.quizAnswers[QUIZ_QUESTIONS[qi].id]);
      appState.quizQueue = missedIndices;
      appState.quizCursor = 0;
      appState.quizShowSummary = false;
      saveQuizState();
      if (appState.quizAutoSync) applyCurrentQuizDemo();
      renderQuiz();
    });
    btnWrap.appendChild(retryBtn);
  }
  const restartBtn = document.createElement('button');
  restartBtn.textContent = t.quizRestart;
  restartBtn.addEventListener('click', () => {
    appState.quizQueue = QUIZ_QUESTIONS.map((_, i) => i);
    appState.quizCursor = 0;
    appState.quizAnswers = {};
    appState.quizShowSummary = false;
    saveQuizState();
    if (appState.quizAutoSync) applyCurrentQuizDemo();
    renderQuiz();
  });
  btnWrap.appendChild(restartBtn);
  quizSummaryEl.append(h4, p, btnWrap);
}

function renderQuiz() {
  const t = I18N[appState.lang];
  if (appState.quizShowSummary) {
    renderQuizSummary();
    return;
  }
  quizSummaryEl.classList.add('hidden');
  quizActiveCard.classList.remove('hidden');

  if (appState.quizCursor >= appState.quizQueue.length) appState.quizCursor = 0;
  const qIdx = appState.quizQueue[appState.quizCursor] ?? 0;
  const item = QUIZ_QUESTIONS[qIdx];
  const qData = item[appState.lang];
  const chosen = appState.quizAnswers[item.id];
  const answered = chosen !== undefined;
  const { score, total } = computeQuizStats();

  document.getElementById('quizMeta').textContent =
    `${t.quizProgress} ${appState.quizCursor + 1} / ${appState.quizQueue.length} · ${t.quizScore}: ${score} / ${total}`;
  document.getElementById('quizQuestion').textContent = qData.q;

  const optsEl = document.getElementById('quizOptions');
  const fbEl = document.getElementById('quizFeedback');
  optsEl.innerHTML = '';

  if (answered) {
    const ok = chosen === item.ans;
    fbEl.classList.remove('hidden', 'ok', 'bad');
    fbEl.classList.add(ok ? 'ok' : 'bad');
    fbEl.textContent = `${ok ? t.quizCorrect : t.quizWrong} ${qData.exp}`;
  } else {
    fbEl.classList.add('hidden');
  }

  qData.opts.forEach((optText, idx) => {
    const btn = document.createElement('button');
    btn.className = 'quiz-opt';
    btn.textContent = optText;
    if (answered) {
      btn.disabled = true;
      if (idx === item.ans) btn.classList.add('correct');
      else if (idx === chosen) btn.classList.add('wrong');
    } else {
      btn.addEventListener('click', () => {
        appState.quizAnswers[item.id] = idx;
        saveQuizState();
        renderQuiz();
      });
    }
    optsEl.appendChild(btn);
  });

  document.getElementById('btnQuizPrev').disabled = appState.quizCursor === 0;
  document.getElementById('btnQuizNext').textContent =
    appState.quizCursor >= appState.quizQueue.length - 1 ? t.quizFinish : t.quizNext;
}

document.getElementById('btnQuizDemo').addEventListener('click', applyCurrentQuizDemo);
document.getElementById('btnQuizPrev').addEventListener('click', () => {
  if (appState.quizCursor > 0) {
    appState.quizCursor--;
    saveQuizState();
    if (appState.quizAutoSync) applyCurrentQuizDemo();
    renderQuiz();
  }
});
document.getElementById('btnQuizNext').addEventListener('click', () => {
  if (appState.quizCursor < appState.quizQueue.length - 1) {
    appState.quizCursor++;
    saveQuizState();
    if (appState.quizAutoSync) applyCurrentQuizDemo();
    renderQuiz();
  } else {
    appState.quizShowSummary = true;
    saveQuizState();
    renderQuiz();
  }
});

// ============================================================================
// 8. DEMAND-DRIVEN RENDER LOOP
// ============================================================================
function handleResize() {
  if (!webglAvailable || !renderer || !camera) return;
  const w = viewport.clientWidth || 800;
  const h = viewport.clientHeight || 600;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  markDirty();
}
window.addEventListener('resize', handleResize);
document.addEventListener('visibilitychange', () => {
  tabHidden = document.hidden;
  if (!tabHidden) {
    lastTime = performance.now();
    markDirty();
  }
});

let lastTime = performance.now();
function animate(now) {
  requestAnimationFrame(animate);
  if (tabHidden || !webglAvailable) return;
  const dt = Math.min((now - lastTime) / 1000, 0.05);
  lastTime = now;

  if (camAnim.active && camera && controls) {
    camAnim.t = Math.min(1, camAnim.t + dt * 2.8);
    const u = 1 - Math.pow(1 - camAnim.t, 3);
    camera.position.lerpVectors(camAnim.startPos, camAnim.endPos, u);
    controls.target.lerpVectors(camAnim.startTarget, camAnim.endTarget, u);
    if (camAnim.t >= 1) camAnim.active = false;
    markDirty();
  }

  if (appState.playingPosture) {
    appState.postureAnimT += dt * 0.9;
    appState.postureDeg = 45 - 45 * Math.cos(appState.postureAnimT);
    syncScene();
  } else if (!prefersReducedMotion && lastState?.riskLevel === 'danger') {
    // Subtle pulse on lumbar stress ring only when danger is active
    appState.pulsePhase = (appState.pulsePhase + dt * 0.85) % 1;
    if (biomech) {
      biomech.applyState(lastState, {
        xrayMix: appState.xrayMix,
        showForces: true,
        showR: appState.showR,
        showMomentArm: appState.showMomentArm,
        showComponents: appState.showComponents,
        showDimensions: appState.showDimensions,
        pulsePhase: appState.pulsePhase,
      });
    }
    needsRender = true;
  }

  if (controls && controls.update()) needsRender = true;
  if (needsRender && renderer && scene && camera) {
    renderer.render(scene, camera);
    needsRender = false;
  }
}

// ============================================================================
// 9. BOOTSTRAP
// ============================================================================
handleResize();
syncToggleUI();
switchTab(appState.activeTab);
applyTranslations();
window.__interactiveReady = true;
requestAnimationFrame(animate);

window.__spineDebug = {
  getState: () => ({ ...appState, lastPhysics: lastState }),
  setPosture: (deg) => {
    appState.playingPosture = false;
    appState.postureDeg = deg;
    syncScene();
  },
};
