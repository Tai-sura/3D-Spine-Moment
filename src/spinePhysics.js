export const FPS = 30;
export const DURATION = 35.0;
export const TOTAL_FRAMES = 1050;
export const WIDTH = 1080;
export const HEIGHT = 1920;

export function clamp(x, min, max) {
  return x < min ? min : x > max ? max : x;
}

export function clamp01(x) {
  return x < 0 ? 0 : x > 1 ? 1 : x;
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function smoothstep(edge0, edge1, x) {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

export function mapRange(x, inMin, inMax, outMin, outMax, easeFn = null) {
  const raw = clamp01((x - inMin) / (inMax - inMin));
  const t = easeFn ? easeFn(raw) : raw;
  return outMin + (outMax - outMin) * t;
}

export function easeOutCubic(t) {
  const u = 1 - clamp01(t);
  return 1 - u * u * u;
}

export function easeInOutCubic(t) {
  const u = clamp01(t);
  return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
}

export function easeOutBack(t, s = 1.55) {
  const u = clamp01(t) - 1;
  return 1 + (s + 1) * u * u * u + s * u * u;
}

export function roundSig3(n) {
  if (!Number.isFinite(n) || Math.abs(n) < 1e-9) return 0;
  return Number(n.toPrecision(3));
}

/**
 * Computes exact 2D/3D equilibrium statics of the human spine lever PQ pivoted at P:
 * - Spine axis: alpha = postureDeg (0° = horizontal bent back Fig w, 90° = upright Fig y)
 * - Upper body weight W acts downward at dW = 0.30 m from P
 * - Box load L acts downward at dL = 0.50 m (shoulder Q)
 * - Back muscle tension F attaches at dF = 0.35 m, pulling back at angle theta = muscleAngleDeg above PQ
 * - Pivot reaction R = (Rx, Ry) at P balances W, L, F
 */
export function computeSpineState({
  W = 500,
  L = 100,
  muscleAngleDeg = 10,
  postureDeg = 0,
  dW = 0.30,
  dF = 0.35,
  dL = 0.50,
} = {}) {
  const safePosture = clamp(postureDeg, 0, 90);
  const safeTheta = clamp(muscleAngleDeg, 3, 45);
  const alpha = (safePosture * Math.PI) / 180;
  const theta = (safeTheta * Math.PI) / 180;

  const cosA = Math.cos(alpha);
  const sinA = Math.sin(alpha);
  const sinT = Math.sin(theta);
  const cosT = Math.cos(theta);

  const momentW = W * dW * cosA;
  const momentL = L * dL * cosA;
  const momentCW = momentW + momentL;

  const perpArmF = dF * sinT;
  const F = perpArmF > 1e-6 ? momentCW / perpArmF : 0;

  // F pulls backward along -e_parallel and dorsally along +e_perp:
  // e_parallel = (cosA, sinA), e_perp = (-sinA, cosA)
  const Falong = -F * cosT;
  const Fperp = F * sinT;
  const Fx = Falong * cosA - Fperp * sinA; // = -F * cos(theta - alpha)
  const Fy = Falong * sinA + Fperp * cosA; // =  F * sin(theta - alpha)

  // Equilibrium: Rx + Fx = 0, Ry + Fy - W - L = 0
  const Rx = -Fx;
  const Ry = W + L - Fy;
  const R = Math.hypot(Rx, Ry);
  const Rdeg = (Math.atan2(Ry, Rx) * 180) / Math.PI;

  // Component of R along spine (+e_parallel) & perpendicular (+e_perp)
  const Ralong = F * cosT + (W + L) * sinA;
  const Rperp = (W + L) * cosA - F * sinT;

  const stressRatio = W > 0 ? Ralong / W : 0;
  const riskLevel = stressRatio < 1.8 ? 'safe' : stressRatio < 3.5 ? 'warn' : 'danger';

  return {
    W,
    L,
    dW,
    dF,
    dL,
    muscleAngleDeg: safeTheta,
    postureDeg: safePosture,
    alpha,
    theta,
    momentW,
    momentL,
    momentCW,
    perpArmF,
    F,
    F3: roundSig3(F),
    Fx,
    Fy,
    Fcos: F * cosT,
    Fsin: F * sinT,
    Rx,
    Ry,
    R,
    R3: roundSig3(R),
    Rdeg,
    Ralong,
    Ralong3: roundSig3(Ralong),
    Rperp,
    stressRatio,
    riskLevel,
  };
}

/**
 * Deterministic 1050-frame (35.000s @ 30fps) timeline choreography for the IG Reel.
 * Acts:
 *   1 (F0..119,   0-4s):   Hook — Man bends back to lift 100 N box, lumbar disc surges red to 3240 N (6.5x)
 *   2 (F120..299, 4-10s):  X-Ray transform Fig w -> Fig x (PQ rod, 30/35/50 cm, W, L, F @ 10°)
 *   3 (F300..569, 10-19s): Exam (b)(i) — Moment about P + cyan 0.35 sin 10° moment arm -> F = 3290 N
 *   4 (F570..809, 19-27s): Exam (a) & (b)(ii) — Orthogonal split -> R Top Right & R_along = 3240 N
 *   5 (F810..1049,27-35s): Exam (b)(iii) — Straighten Fig w -> Fig y (3240 N -> 500 N, 6.5x) + CTA
 */
export function buildReelTimeline() {
  const frames = new Array(TOTAL_FRAMES);

  for (let f = 0; f < TOTAL_FRAMES; f++) {
    let act = 1;
    let cameraMode = 'persp';
    let postureDeg = 0;
    let W = 500;
    let L = 100;
    let muscleAngleDeg = 10;
    let xrayMix = 0.25;
    let showR = false;
    let showMomentArm = false;
    let showComponents = false;
    let showDimensions = false;
    let showForces = true;
    let stepIndex = 0;

    if (f < 120) {
      // Act 1: 0..4s Bent lifting hook
      act = 1;
      cameraMode = 'persp';
      postureDeg = mapRange(f, 0, 52, 34, 0, easeOutCubic);
      xrayMix = mapRange(f, 36, 110, 0.14, 0.52, easeInOutCubic);
      showR = false;
      showForces = f >= 20;
    } else if (f < 300) {
      // Act 2: 4..10s X-ray reveal Fig w -> Fig x
      act = 2;
      cameraMode = 'persp';
      postureDeg = 0;
      xrayMix = mapRange(f, 120, 215, 0.52, 0.94, easeInOutCubic);
      showDimensions = f >= 185;
      showForces = true;
    } else if (f < 570) {
      // Act 3: 10..19s Orthographic (b)(i) Moment calculation
      act = 3;
      cameraMode = 'ortho';
      postureDeg = 0;
      xrayMix = 0.96;
      showDimensions = true;
      showMomentArm = f >= 380;
      const lf = f - 300;
      stepIndex = lf < 90 ? 0 : lf < 180 ? 1 : 2;
    } else if (f < 810) {
      // Act 4: 19..27s Orthographic (a) & (b)(ii) R Top Right & 3240 N
      act = 4;
      cameraMode = 'ortho';
      postureDeg = 0;
      xrayMix = 0.96;
      showDimensions = true;
      showComponents = true;
      showR = f >= 660;
      const lf = f - 570;
      stepIndex = lf < 90 ? 0 : lf < 165 ? 1 : 2;
    } else {
      // Act 5: 27..35s Fig w -> Fig y upright comparison + summary CTA
      act = 5;
      cameraMode = 'persp';
      const lf = f - 810; // 0..239
      postureDeg = mapRange(lf, 18, 108, 0, 90, easeInOutCubic);
      L = lf < 58 ? 100 : Math.round(mapRange(lf, 58, 92, 100, 0, easeOutCubic));
      xrayMix = mapRange(lf, 0, 80, 0.65, 0.22, easeOutCubic);
      showR = true;
      showForces = true;
      showDimensions = false;
      stepIndex = lf < 115 ? 0 : 1;
    }

    const state = computeSpineState({
      W,
      L,
      muscleAngleDeg,
      postureDeg,
    });

    frames[f] = {
      frame: f,
      act,
      cameraMode,
      postureDeg,
      W,
      L,
      muscleAngleDeg,
      xrayMix,
      showR,
      showMomentArm,
      showComponents,
      showDimensions,
      showForces,
      stepIndex,
      state,
    };
  }

  return frames;
}
