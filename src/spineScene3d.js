import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const METER_TO_UNIT = 4.4; // 0.50 m spine = 2.20 scene units

function makeBadgeSprite(text, bgHex = '#0f172a', borderHex = '#38bdf8', textHex = '#f8fafc', canvasW = 256, fontSize = 48) {
  const c = document.createElement('canvas');
  c.width = canvasW;
  c.height = 112;
  const ctx = c.getContext('2d');

  ctx.fillStyle = bgHex;
  ctx.beginPath();
  ctx.roundRect(10, 12, canvasW - 20, 88, 22);
  ctx.fill();

  ctx.strokeStyle = borderHex;
  ctx.lineWidth = 7;
  ctx.stroke();

  ctx.fillStyle = textHex;
  ctx.font = `800 ${fontSize}px "Noto Sans HK", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, canvasW / 2, 57);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
  sprite.renderOrder = 20;
  sprite.scale.set(0.56 * (canvasW / 256), 0.245, 1);
  return sprite;
}

function makeArrowMesh(colorHex, shaftR = 0.044, headR = 0.118, headLen = 0.25) {
  const group = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color: colorHex,
    roughness: 0.3,
    metalness: 0.08,
    emissive: colorHex,
    emissiveIntensity: 0.18,
  });

  const shaftGeo = new THREE.CylinderGeometry(shaftR, shaftR, 1, 16);
  shaftGeo.translate(0, 0.5, 0);
  const shaft = new THREE.Mesh(shaftGeo, mat);
  shaft.castShadow = true;

  const cap = new THREE.Mesh(new THREE.SphereGeometry(shaftR, 12, 10), mat);
  const headGeo = new THREE.ConeGeometry(headR, headLen, 18);
  headGeo.translate(0, headLen * 0.5, 0);
  const head = new THREE.Mesh(headGeo, mat);
  head.castShadow = true;

  group.add(shaft, cap, head);
  group.userData.setLength = (totalLen) => {
    const L = Math.max(0.01, totalLen);
    const hL = Math.min(headLen, L * 0.58);
    const sL = Math.max(0.005, L - hL);
    shaft.scale.set(1, sL, 1);
    head.position.set(0, sL, 0);
    head.scale.set(1, hL / headLen, 1);
    group.visible = totalLen > 0.03;
  };
  group.userData.mat = mat;
  group.userData.setLength(1.0);
  return group;
}

function tagPart(root, partId) {
  root.traverse((obj) => {
    if (obj instanceof THREE.Mesh) obj.userData.partId = partId;
  });
}

function makeHitProxy(geo, partId, pos = [0, 0, 0]) {
  const mat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false });
  const m = new THREE.Mesh(geo, mat);
  m.position.set(pos[0], pos[1], pos[2]);
  m.userData.partId = partId;
  m.userData.isHitProxy = true;
  return m;
}

function isVisibleInHierarchy(obj) {
  let cur = obj;
  while (cur) {
    if (!cur.visible) return false;
    cur = cur.parent;
  }
  return true;
}

function updateSegmentLine(lineMesh, pA, pB, thickness = 0.016) {
  const dir = new THREE.Vector3().subVectors(pB, pA);
  const len = dir.length();
  if (len < 1e-4) {
    lineMesh.visible = false;
    return;
  }
  lineMesh.visible = true;
  lineMesh.position.copy(pA).addScaledVector(dir, 0.5);
  lineMesh.scale.set(thickness, len, thickness);
  lineMesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
}

/**
 * Complete 3D Biomechanical Human Spine Lever Assembly matching Fig w, Fig x & Fig y:
 * - Grounded legs & pelvis leading to Pivot P at (0, 1.35, 0) with stress-reactive lumbar disc ring
 * - Rotating spine rod PQ (length 2.20 = 0.50 m) with 8 anatomical vertebrae + translucent torso & head
 * - Hanging counter-rotated arms holding cardboard load L at Q (hidden when L = 0)
 * - Purple muscle cable F at 35 cm pulling back at theta = muscleAngleDeg
 * - Full world-space force vectors W, L, F, R + cyan perpendicular moment-arm right triangle
 *   + orthogonal force components + floating exam labels (P, Q, W, F, L, R)
 */
export class SpineBiomech3D {
  constructor() {
    this.group = new THREE.Group();
    this.clickableMeshes = [];

    this.pivotY = 1.35;
    this.lenQ = 0.5 * METER_TO_UNIT; // 2.20
    this.lenF = 0.35 * METER_TO_UNIT; // 1.54
    this.lenW = 0.3 * METER_TO_UNIT; // 1.32

    this._buildLowerBody();
    this._buildUpperBodyAndSpine();
    this._buildForceVectorsAndGuides();

    this.group.traverse((obj) => {
      if (obj instanceof THREE.Mesh && obj.userData.partId) {
        this.clickableMeshes.push(obj);
      }
    });
  }

  getVisibleClickableMeshes() {
    return this.clickableMeshes.filter(isVisibleInHierarchy);
  }

  _buildLowerBody() {
    this.lowerGroup = new THREE.Group();
    this.group.add(this.lowerGroup);

    this.pantsMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      roughness: 0.72,
      metalness: 0.06,
      transparent: true,
      opacity: 0.9,
    });
    this.shoeMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.65,
      metalness: 0.1,
      transparent: true,
      opacity: 0.92,
    });

    const legGeo = new THREE.CapsuleGeometry(0.115, 1.02, 8, 16);
    const footGeo = new RoundedBoxGeometry(0.32, 0.1, 0.17, 2, 0.03);
    [-0.17, 0.17].forEach((zOff) => {
      const leg = new THREE.Mesh(legGeo, this.pantsMat);
      leg.position.set(0, 0.66, zOff);
      leg.rotation.z = -0.05;
      leg.castShadow = true;
      leg.receiveShadow = true;

      const foot = new THREE.Mesh(footGeo, this.shoeMat);
      foot.position.set(0.08, 0.05, zOff);
      foot.castShadow = true;
      foot.receiveShadow = true;
      this.lowerGroup.add(leg, foot);
    });

    // Pelvis / hip anchor around Pivot P
    this.pelvisMesh = new THREE.Mesh(
      new RoundedBoxGeometry(0.34, 0.24, 0.56, 3, 0.08),
      this.pantsMat
    );
    this.pelvisMesh.position.set(0, this.pivotY - 0.08, 0);
    this.pelvisMesh.castShadow = true;
    this.lowerGroup.add(this.pelvisMesh);

    // Pivot P sphere + glowing Lumbar Disc Stress Ring
    this.pivotPin = new THREE.Mesh(
      new THREE.SphereGeometry(0.105, 22, 16),
      new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x059669, emissiveIntensity: 0.35, roughness: 0.3 })
    );
    this.pivotPin.position.set(0, this.pivotY, 0);
    this.pivotPin.userData.partId = 'pivotP';

    this.discMat = new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0xef4444,
      emissiveIntensity: 0.55,
      roughness: 0.28,
      transparent: true,
      opacity: 0.9,
    });
    this.discRing = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.042, 14, 34), this.discMat);
    this.discRing.position.set(0, this.pivotY, 0);
    this.discRing.userData.partId = 'pivotP';

    this.pivotHit = makeHitProxy(new THREE.SphereGeometry(0.32, 12, 10), 'pivotP', [0, this.pivotY, 0]);
    this.group.add(this.pivotPin, this.discRing, this.pivotHit);
  }

  _buildUpperBodyAndSpine() {
    this.spineGroup = new THREE.Group();
    this.spineGroup.position.set(0, this.pivotY, 0);
    this.group.add(this.spineGroup);

    // Core schematic rod PQ (Fig x reference bar)
    const rodMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.36, metalness: 0.55 });
    this.spineRod = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, this.lenQ, 18), rodMat);
    this.spineRod.rotation.z = -Math.PI / 2;
    this.spineRod.position.set(this.lenQ * 0.5, 0, 0);
    this.spineRod.castShadow = true;
    this.spineRod.userData.partId = 'spineRod';
    this.spineGroup.add(this.spineRod);

    // 8 anatomical ivory vertebrae along PQ
    const vertMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.42, metalness: 0.05 });
    const discPadMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.35, emissive: 0x0284c7, emissiveIntensity: 0.18 });
    this.vertebraGroup = new THREE.Group();
    const count = 8;
    for (let i = 0; i < count; i++) {
      const x = 0.14 + (i / (count - 1)) * (this.lenQ - 0.26);
      const v = new THREE.Mesh(new RoundedBoxGeometry(0.16, 0.16, 0.18, 2, 0.04), vertMat);
      v.position.set(x, 0, 0);
      v.userData.partId = 'spineRod';
      this.vertebraGroup.add(v);
      if (i < count - 1) {
        const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.045, 14), discPadMat);
        pad.rotation.z = Math.PI / 2;
        pad.position.set(x + 0.135, 0, 0);
        pad.userData.partId = 'spineRod';
        this.vertebraGroup.add(pad);
      }
    }
    this.spineGroup.add(this.vertebraGroup);

    // Anchor joints at W (30 cm), F (35 cm), and Q (50 cm)
    const dotGeo = new THREE.SphereGeometry(0.068, 16, 12);
    const dotW = new THREE.Mesh(dotGeo, new THREE.MeshStandardMaterial({ color: 0xef4444 }));
    dotW.position.set(this.lenW, 0, 0);
    dotW.userData.partId = 'weightW';
    const dotF = new THREE.Mesh(dotGeo, new THREE.MeshStandardMaterial({ color: 0x8b3dff }));
    dotF.position.set(this.lenF, 0, 0);
    dotF.userData.partId = 'muscleF';
    const dotQ = new THREE.Mesh(dotGeo, new THREE.MeshStandardMaterial({ color: 0xf97316 }));
    dotQ.position.set(this.lenQ, 0, 0);
    dotQ.userData.partId = 'loadL';
    this.spineGroup.add(dotW, dotF, dotQ);

    // Anatomical Back Muscle Fiber Cable F (from xF back toward dorsal pelvis crest)
    this.muscleMat = new THREE.MeshStandardMaterial({
      color: 0x8b3dff,
      emissive: 0x7c3aed,
      emissiveIntensity: 0.25,
      roughness: 0.35,
    });
    this.muscleCable = new THREE.Mesh(new THREE.BufferGeometry(), this.muscleMat);
    this.muscleCable.userData.partId = 'muscleF';
    this.spineGroup.add(this.muscleCable);
    this._lastMuscleDeg = NaN;

    // Translucent X-Ray Body Shell (Torso + Neck + Head)
    this.bodyShellGroup = new THREE.Group();
    this.torsoMat = new THREE.MeshStandardMaterial({
      color: 0x3b9b9a,
      roughness: 0.62,
      metalness: 0.04,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    });
    this.skinMat = new THREE.MeshStandardMaterial({
      color: 0xf3c6a5,
      roughness: 0.58,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
    });
    this.hairMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.65,
      transparent: true,
      opacity: 0.88,
      depthWrite: false,
    });

    const torso = new THREE.Mesh(new RoundedBoxGeometry(2.12, 0.54, 0.68, 4, 0.20), this.torsoMat);
    torso.position.set(1.12, 0.04, 0);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.26, 16), this.skinMat);
    neck.rotation.z = -Math.PI / 2;
    neck.position.set(this.lenQ + 0.14, 0.02, 0);

    // Head faces upright relative to neck (slight downward gaze when bent)
    this.headGroup = new THREE.Group();
    this.headGroup.position.set(this.lenQ + 0.42, 0.02, 0);
    const headSphere = new THREE.Mesh(new THREE.SphereGeometry(0.23, 22, 18), this.skinMat);
    const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.24, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.56), this.hairMat);
    hairCap.rotation.z = -0.35;
    hairCap.position.y = 0.02;
    this.headGroup.add(headSphere, hairCap);
    this.bodyShellGroup.add(torso, neck, this.headGroup);
    this.spineGroup.add(this.bodyShellGroup);

    // Counter-rotated Arms & Cardboard Box Load L at Q (always hang vertically down!)
    this.armsGroup = new THREE.Group();
    this.armsGroup.position.set(this.lenQ, 0, 0);
    this.spineGroup.add(this.armsGroup);

    const armGeo = new THREE.CapsuleGeometry(0.075, 0.82, 8, 12);
    [-0.36, 0.36].forEach((zOff) => {
      const arm = new THREE.Mesh(armGeo, this.skinMat);
      arm.position.set(0, -0.48, zOff);
      arm.castShadow = true;
      this.armsGroup.add(arm);
    });

    this.boxGroup = new THREE.Group();
    this.boxGroup.position.set(0, -1.06, 0);
    const boxMesh = new THREE.Mesh(
      new RoundedBoxGeometry(0.56, 0.44, 0.62, 2, 0.03),
      new THREE.MeshStandardMaterial({ color: 0xc8955c, roughness: 0.72, metalness: 0.04 })
    );
    boxMesh.castShadow = true;
    boxMesh.receiveShadow = true;
    boxMesh.userData.partId = 'loadL';
    const tapeStrip = new THREE.Mesh(
      new THREE.BoxGeometry(0.57, 0.06, 0.14),
      new THREE.MeshStandardMaterial({ color: 0x926239, roughness: 0.6 })
    );
    tapeStrip.position.y = 0.14;
    tapeStrip.userData.partId = 'loadL';
    this.boxGroup.add(boxMesh, tapeStrip, makeHitProxy(new THREE.BoxGeometry(0.72, 0.60, 0.76), 'loadL'));
    this.armsGroup.add(this.boxGroup);
  }

  _buildForceVectorsAndGuides() {
    this.arrowW = makeArrowMesh(0xef4444, 0.044, 0.118, 0.24);
    this.arrowL = makeArrowMesh(0xf97316, 0.044, 0.118, 0.24);
    this.arrowF = makeArrowMesh(0x8b3dff, 0.048, 0.132, 0.27);
    this.arrowR = makeArrowMesh(0x10b981, 0.048, 0.132, 0.27);
    tagPart(this.arrowW, 'weightW');
    tagPart(this.arrowL, 'loadL');
    tagPart(this.arrowF, 'muscleF');
    tagPart(this.arrowR, 'reactionR');
    this.arrowF.add(makeHitProxy(new THREE.CylinderGeometry(0.14, 0.14, 1.5, 8), 'muscleF', [0, 0.75, 0]));
    this.arrowR.add(makeHitProxy(new THREE.CylinderGeometry(0.14, 0.14, 1.5, 8), 'reactionR', [0, 0.75, 0]));
    this.group.add(this.arrowW, this.arrowL, this.arrowF, this.arrowR);

    // Floating Exam Label Sprites
    this.labelP = makeBadgeSprite('P', '#0f172a', '#10b981', '#a7f3d0');
    this.labelQ = makeBadgeSprite('Q', '#0f172a', '#94a3b8', '#f8fafc');
    this.labelW = makeBadgeSprite('W', '#450a0a', '#ef4444', '#fecaca');
    this.labelL = makeBadgeSprite('L', '#431407', '#f97316', '#fed7aa');
    this.labelF = makeBadgeSprite('F', '#2e1065', '#8b3dff', '#e9d5ff');
    this.labelR = makeBadgeSprite('R', '#022c22', '#10b981', '#a7f3d0');
    [this.labelP, this.labelQ, this.labelW, this.labelL, this.labelF, this.labelR].forEach((s) => {
      s.scale.set(0.38, 0.2, 1);
      this.group.add(s);
    });

    // Cyan Perpendicular Moment Arm Guide (line of action extension + drop + right-angle square)
    this.momentArmGroup = new THREE.Group();
    const cyanMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    const unitCyl = new THREE.CylinderGeometry(1, 1, 1, 10);
    this.lineExt = new THREE.Mesh(unitCyl, new THREE.MeshBasicMaterial({ color: 0xa855f7, transparent: true, opacity: 0.55 }));
    this.linePerp = new THREE.Mesh(unitCyl, cyanMat);
    this.rightAngleA = new THREE.Mesh(unitCyl, cyanMat);
    this.rightAngleB = new THREE.Mesh(unitCyl, cyanMat);
    this.momentArmLabel = makeBadgeSprite('d⊥ = 0.35 sin 10°', '#082f49', '#38bdf8', '#bae6fd', 420, 38);
    this.momentArmLabel.scale.set(0.88, 0.21, 1);
    this.momentArmGroup.add(this.lineExt, this.linePerp, this.rightAngleA, this.rightAngleB, this.momentArmLabel);
    this.group.add(this.momentArmGroup);

    // Orthogonal Component Decomposition (F cos, F sin, R_along, R_perp)
    this.compGroup = new THREE.Group();
    this.compFalong = makeArrowMesh(0xc084fc, 0.025, 0.075, 0.16);
    this.compFperp = makeArrowMesh(0xc084fc, 0.025, 0.075, 0.16);
    this.compRalong = makeArrowMesh(0x34d399, 0.025, 0.075, 0.16);
    this.compGroup.add(this.compFalong, this.compFperp, this.compRalong);
    this.group.add(this.compGroup);

    // Dimension Markers along spine (30 cm, 35 cm, 50 cm)
    this.dimGroup = new THREE.Group();
    this.dim30 = makeBadgeSprite('30 cm', '#0f172a', '#64748b', '#e2e8f0');
    this.dim35 = makeBadgeSprite('35 cm', '#0f172a', '#64748b', '#e2e8f0');
    this.dim50 = makeBadgeSprite('50 cm', '#0f172a', '#64748b', '#e2e8f0');
    [this.dim30, this.dim35, this.dim50].forEach((s) => {
      s.scale.set(0.56, 0.21, 1);
      this.dimGroup.add(s);
    });
    this.group.add(this.dimGroup);
  }

  _updateMuscleCable(muscleAngleDeg) {
    const theta = (muscleAngleDeg * Math.PI) / 180;
    const len = 1.56;
    const endX = this.lenF - len * Math.cos(theta);
    const endY = len * Math.sin(theta) + 0.05;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(this.lenF, 0.02, 0),
      new THREE.Vector3(this.lenF - len * 0.45 * Math.cos(theta), len * 0.45 * Math.sin(theta) + 0.04, 0),
      new THREE.Vector3(endX, endY, 0),
    ]);
    this.muscleCable.geometry.dispose();
    this.muscleCable.geometry = new THREE.TubeGeometry(curve, 20, 0.034, 10, false);
    this._lastMuscleDeg = muscleAngleDeg;
  }

  /**
   * Synchronizes all 3D anatomy, vectors, lumbar disc color, moment-arm triangle & overlays.
   */
  applyState(state, opts = {}) {
    const {
      xrayMix = 0.45,
      showForces = true,
      showR = true,
      showMomentArm = false,
      showComponents = false,
      showDimensions = true,
      pulsePhase = 0,
    } = opts;

    const { alpha, theta } = state;
    const cosA = Math.cos(alpha);
    const sinA = Math.sin(alpha);

    // 1. Spine posture & counter-rotated arms + box
    this.spineGroup.rotation.z = alpha;
    this.armsGroup.rotation.z = -alpha;
    this.boxGroup.visible = state.L > 1;
    // Keep head looking smoothly forward/down
    this.headGroup.rotation.z = -alpha * 0.55;

    // 2. X-ray transparency blend (0 = solid person, 0.5 = anatomical X-ray, 1.0 = pure Fig x rod)
    const bodyAlpha = Math.max(0, 1 - xrayMix * 1.15);
    this.bodyShellGroup.visible = bodyAlpha > 0.05;
    this.lowerGroup.visible = bodyAlpha > 0.05;
    this.torsoMat.opacity = bodyAlpha * 0.85;
    this.skinMat.opacity = bodyAlpha * 0.92;
    this.hairMat.opacity = bodyAlpha * 0.95;
    this.pantsMat.opacity = bodyAlpha * 0.92;
    this.shoeMat.opacity = bodyAlpha * 0.94;
    this.vertebraGroup.visible = xrayMix > 0.12 && xrayMix < 0.98;

    // 3. Muscle cable angle
    if (state.muscleAngleDeg !== this._lastMuscleDeg) {
      this._updateMuscleCable(state.muscleAngleDeg);
    }

    // 4. Stress-reactive Lumbar Disc Ring at Pivot P
    if (state.riskLevel === 'safe') {
      this.discMat.color.setHex(0x10b981);
      this.discMat.emissive.setHex(0x059669);
      this.discMat.emissiveIntensity = 0.45;
      this.discRing.scale.setScalar(1.0);
    } else if (state.riskLevel === 'warn') {
      this.discMat.color.setHex(0xf59e0b);
      this.discMat.emissive.setHex(0xd97706);
      this.discMat.emissiveIntensity = 0.65;
      this.discRing.scale.setScalar(1.06);
    } else {
      const pulse = 1 + 0.14 * Math.sin(pulsePhase * Math.PI * 2);
      this.discMat.color.setHex(0xef4444);
      this.discMat.emissive.setHex(0xdc2626);
      this.discMat.emissiveIntensity = 0.7 + 0.4 * Math.sin(pulsePhase * Math.PI * 2);
      this.discRing.scale.setScalar(pulse);
    }

    // 5. World positions along spine PQ
    const posP = new THREE.Vector3(0, this.pivotY, 0);
    const posW = new THREE.Vector3(this.lenW * cosA, this.pivotY + this.lenW * sinA, 0);
    const posF = new THREE.Vector3(this.lenF * cosA, this.pivotY + this.lenF * sinA, 0);
    const posQ = new THREE.Vector3(this.lenQ * cosA, this.pivotY + this.lenQ * sinA, 0);

    const upY = new THREE.Vector3(0, 1, 0);
    const dirDown = new THREE.Vector3(0, -1, 0);

    // W arrow (down)
    const wLen = clampLen(0.55 + (state.W / 500) * 0.35, 0.45, 1.15);
    this.arrowW.visible = showForces && state.W > 0;
    this.arrowW.position.copy(posW).add(new THREE.Vector3(0, 0, 0.04));
    this.arrowW.quaternion.setFromUnitVectors(upY, dirDown);
    this.arrowW.userData.setLength(wLen);

    // L arrow (down at Q)
    const lLen = state.L > 0 ? clampLen(0.38 + (state.L / 100) * 0.25, 0.35, 0.95) : 0;
    this.arrowL.visible = showForces && state.L > 0;
    this.arrowL.position.copy(posQ).add(new THREE.Vector3(0, 0, 0.04));
    this.arrowL.quaternion.setFromUnitVectors(upY, dirDown);
    this.arrowL.userData.setLength(lLen);

    // F arrow (along muscle pull vector Fx, Fy)
    const fLen = state.F > 1 ? clampLen(0.65 + Math.log10(1 + state.F / 500) * 1.1, 0.55, 1.85) : 0;
    const fDir = new THREE.Vector3(state.Fx, state.Fy, 0);
    if (showForces && fDir.lengthSq() > 1e-4 && fLen > 0.05) {
      fDir.normalize();
      this.arrowF.visible = true;
      this.arrowF.position.copy(posF).add(new THREE.Vector3(0, 0, 0.05));
      this.arrowF.quaternion.setFromUnitVectors(upY, fDir);
      this.arrowF.userData.setLength(fLen);
    } else {
      this.arrowF.visible = false;
    }

    // R arrow at Pivot P (ensure gentle min 9° upward tilt when Rperp > 1 N so "top right" is crystal clear!)
    const rLen = state.R > 1 ? clampLen(0.65 + Math.log10(1 + state.R / 500) * 1.05, 0.55, 1.8) : 0;
    let rVisDir = new THREE.Vector3(state.Rx, state.Ry, 0);
    if (showForces && showR && rVisDir.lengthSq() > 1e-4 && rLen > 0.05) {
      rVisDir.normalize();
      if (state.postureDeg < 80 && state.Rperp > 0.5) {
        const minUpAngle = (10 * Math.PI) / 180;
        const curAng = Math.atan2(rVisDir.y, rVisDir.x);
        if (curAng < minUpAngle && curAng > -0.2) {
          rVisDir.set(Math.cos(minUpAngle), Math.sin(minUpAngle), 0);
        }
      }
      this.arrowR.visible = true;
      this.arrowR.position.copy(posP).add(new THREE.Vector3(0, 0, 0.06));
      this.arrowR.quaternion.setFromUnitVectors(upY, rVisDir);
      this.arrowR.userData.setLength(rLen);
    } else {
      this.arrowR.visible = false;
    }

    // 6. Floating Exam Badges
    this.labelP.position.set(posP.x - 0.24, posP.y - 0.24, 0.22);
    this.labelQ.position.set(posQ.x + 0.22, posQ.y + 0.22, 0.22);
    this.labelW.visible = showForces && state.W > 0;
    this.labelW.position.set(posW.x + 0.20, posW.y - wLen * 0.65, 0.22);
    this.labelL.visible = showForces && state.L > 0;
    this.labelL.position.set(posQ.x + 0.20, posQ.y - lLen * 0.72, 0.22);
    this.labelF.visible = this.arrowF.visible;
    if (this.labelF.visible) {
      this.labelF.position.copy(posF).addScaledVector(fDir, fLen * 0.62).add(new THREE.Vector3(0.24, -0.02, 0.22));
    }
    this.labelR.visible = this.arrowR.visible;
    if (this.labelR.visible) {
      this.labelR.position.copy(posP).addScaledVector(rVisDir, rLen + 0.18).add(new THREE.Vector3(0, 0.1, 0.22));
    }

    // 7. Perpendicular Moment Arm Triangle (0.35 sin theta)
    if (showMomentArm && state.F > 1 && state.postureDeg < 88) {
      this.momentArmGroup.visible = true;
      const uF = fDir.clone().normalize();
      const footOffset = this.lenF * Math.cos(theta);
      const posFoot = posF.clone().addScaledVector(uF, footOffset);

      updateSegmentLine(this.lineExt, posF, posFoot, 0.015);
      updateSegmentLine(this.linePerp, posP, posFoot, 0.022);

      // Crisp 90° right-angle corner at posFoot
      const uPerp = new THREE.Vector3().subVectors(posP, posFoot).normalize();
      const uBack = uF.clone().negate();
      const cornerLen = 0.11;
      const c1 = posFoot.clone().addScaledVector(uBack, cornerLen);
      const cMid = c1.clone().addScaledVector(uPerp, cornerLen);
      const c2 = posFoot.clone().addScaledVector(uPerp, cornerLen);
      updateSegmentLine(this.rightAngleA, c1, cMid, 0.012);
      updateSegmentLine(this.rightAngleB, cMid, c2, 0.012);

      this.momentArmLabel.position.copy(posFoot).add(new THREE.Vector3(0.28, 0.34, 0.24));
    } else {
      this.momentArmGroup.visible = false;
    }

    // 8. Orthogonal Components Overlay (F_along, F_perp, R_along)
    if (showComponents && showForces && state.F > 1) {
      this.compGroup.visible = true;
      const ePar = new THREE.Vector3(cosA, sinA, 0);
      const ePerp = new THREE.Vector3(-sinA, cosA, 0);
      const falLen = fLen * Math.cos(theta);
      const fpeLen = fLen * Math.sin(theta);

      this.compFalong.position.copy(posF).add(new THREE.Vector3(0, 0, 0.08));
      this.compFalong.quaternion.setFromUnitVectors(upY, ePar.clone().negate());
      this.compFalong.userData.setLength(falLen);

      this.compFperp.position.copy(posF).addScaledVector(ePar, -falLen).add(new THREE.Vector3(0, 0, 0.08));
      this.compFperp.quaternion.setFromUnitVectors(upY, ePerp);
      this.compFperp.userData.setLength(Math.max(0.18, fpeLen));

      this.compRalong.visible = showR;
      this.compRalong.position.copy(posP).add(new THREE.Vector3(0, -0.06, 0.08));
      this.compRalong.quaternion.setFromUnitVectors(upY, ePar);
      this.compRalong.userData.setLength(rLen * 0.96);
    } else {
      this.compGroup.visible = false;
    }

    // 9. Dimension badges
    this.dimGroup.visible = showDimensions && state.postureDeg < 35;
    if (this.dimGroup.visible) {
      this.dim30.position.set(posW.x * 0.55, posP.y - 0.42, 0.2);
      this.dim35.position.set(posF.x * 0.52, posP.y - 0.68, 0.2);
      this.dim50.position.set(posQ.x * 0.52, posP.y - 0.94, 0.2);
    }
  }
}

function clampLen(x, lo, hi) {
  return x < lo ? lo : x > hi ? hi : x;
}
