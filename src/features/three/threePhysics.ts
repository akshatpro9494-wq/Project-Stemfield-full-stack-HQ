export interface RoboticsInput {
  measuredDist: number;
  targetClearance: number;
  kp: number;
  baseYawDeg?: number;
  shoulderPitchDeg?: number;
  elbowPitchDeg?: number;
}

export interface RoboticsResult {
  errorCm: number;
  rawEffort: number;
  clampedEffort: number;
  regime: string;
  baseYawRad: number;
  shoulderPitchRad: number;
  elbowPitchRad: number;
  effectorReachNorm: number;
}

export function computeRoboticsKinematics(input: RoboticsInput): RoboticsResult {
  const errorCm = Math.round((input.measuredDist - input.targetClearance) * 10) / 10;
  const rawEffort = Math.round(errorCm * input.kp);
  const clampedEffort = Math.max(-100, Math.min(100, rawEffort));

  let regime = 'Settled at Target Clearance';
  if (Math.abs(errorCm) > 3) {
    regime = clampedEffort > 0 ? 'Advancing Toward Target' : 'Reversing to Restore Clearance';
  }

  const baseYawDeg = input.baseYawDeg ?? (clampedEffort * 0.42);
  const shoulderPitchDeg = input.shoulderPitchDeg ?? (-18 + Math.min(45, Math.max(-20, (input.measuredDist - 40) * 0.35)));
  const elbowPitchDeg = input.elbowPitchDeg ?? (44 - Math.min(30, Math.max(-20, (input.measuredDist - 40) * 0.25)));

  const degToRad = Math.PI / 180;
  return {
    errorCm,
    rawEffort,
    clampedEffort,
    regime,
    baseYawRad: baseYawDeg * degToRad,
    shoulderPitchRad: shoulderPitchDeg * degToRad,
    elbowPitchRad: elbowPitchDeg * degToRad,
    effectorReachNorm: Math.min(1, Math.max(0.15, input.measuredDist / 110)),
  };
}

export interface AeroInput {
  aoa: number;
  airspeed: number;
}

export interface AeroResult {
  stalled: boolean;
  cl: number;
  dynamicPressure: number;
  liftN: number;
  dragN: number;
  liftToDrag: number;
}

export function computeAerodynamics(input: AeroInput): AeroResult {
  const clampedAoa = Math.max(-5, Math.min(28, input.aoa));
  const clampedSpeed = Math.max(5, Math.min(100, input.airspeed));
  const stalled = clampedAoa > 15;
  const cl = stalled
    ? Math.max(0.25, 1.55 - (clampedAoa - 15) * 0.18)
    : Math.max(0.05, 0.2 + clampedAoa * 0.09);

  const dynamicPressure = 0.5 * 1.225 * clampedSpeed * clampedSpeed;
  const wingArea = 0.45;
  const liftN = Math.round(dynamicPressure * cl * wingArea);
  const cd = 0.04 + cl * cl * 0.08 + (stalled ? 0.35 : 0);
  const dragN = Math.max(1, Math.round(dynamicPressure * cd * wingArea));
  const liftToDrag = Math.round((liftN / dragN) * 10) / 10;

  return {
    stalled,
    cl: Math.round(cl * 100) / 100,
    dynamicPressure: Math.round(dynamicPressure * 10) / 10,
    liftN,
    dragN,
    liftToDrag,
  };
}

export interface CircuitInput {
  voltage: number;
  r1: number;
  parallelBranch: boolean;
  r2?: number;
}

export interface CircuitResult {
  rEq: number;
  currentMa: number;
  powerMw: number;
  highCurrent: boolean;
  ledLuminance: number;
}

export function computeCircuitOhmsLaw(input: CircuitInput): CircuitResult {
  const r2 = input.r2 ?? 330;
  const safeR1 = Math.max(10, input.r1);
  const rEq = input.parallelBranch ? (safeR1 * r2) / (safeR1 + r2) : safeR1;
  const currentMa = (Math.max(0, input.voltage) / rEq) * 1000;
  const powerMw = input.voltage * currentMa;
  const highCurrent = currentMa > 35;
  const ledLuminance = Math.min(1, Math.max(0.08, currentMa / 28));

  return {
    rEq: Math.round(rEq * 10) / 10,
    currentMa: Math.round(currentMa * 10) / 10,
    powerMw: Math.round(powerMw),
    highCurrent,
    ledLuminance: Math.round(ledLuminance * 100) / 100,
  };
}

export interface AiPerceptionInput {
  stageIndex: number;
  threshold: number;
  sampleConfidence?: number;
}

export interface AiPerceptionResult {
  stageIndex: number;
  threshold: number;
  sampleConfidence: number;
  accepted: boolean;
  decisionLabel: string;
}

export function evaluateAiPerception(input: AiPerceptionInput): AiPerceptionResult {
  const sampleConfidence = input.sampleConfidence ?? 0.72;
  const stageIndex = Math.max(0, Math.min(3, Math.round(input.stageIndex)));
  const threshold = Math.max(0.1, Math.min(0.99, input.threshold));
  const accepted = sampleConfidence >= threshold;

  return {
    stageIndex,
    threshold,
    sampleConfidence,
    accepted,
    decisionLabel: accepted
      ? 'Classified Automatically (Higher False-Positive Risk)'
      : 'Abstained — Escalated to Human Review',
  };
}

export interface LissajousInput {
  freqA: number;
  freqB: number;
  phaseDeg: number;
  steps?: number;
}

export function computeLissajous3DPoints(input: LissajousInput): Array<[number, number, number]> {
  const steps = Math.max(32, Math.min(480, input.steps ?? 220));
  const phaseRad = (input.phaseDeg * Math.PI) / 180;
  const points: Array<[number, number, number]> = [];

  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * Math.PI * 2;
    const x = 1.45 * Math.sin(input.freqA * t + phaseRad);
    const y = 0.92 * Math.sin(input.freqB * t);
    const z = 0.85 * Math.cos((input.freqA + input.freqB) * 0.5 * t - phaseRad * 0.5);
    points.push([x, y, z]);
  }
  return points;
}

export type ThreeQualityTier = 'static' | 'low' | 'medium' | 'high';

export function selectQualityTier(params: {
  hardwareConcurrency?: number;
  isSoftwareGl: boolean;
  reducedMotion: boolean;
  webglSupported: boolean;
}): ThreeQualityTier {
  if (params.reducedMotion || !params.webglSupported) return 'static';
  if (params.isSoftwareGl) return 'low';
  const cores = params.hardwareConcurrency ?? 4;
  if (cores <= 4) return 'medium';
  return 'high';
}
