import type { FigurePose } from './LowPolyFigures';

export function walkPose(phase: number, speed: number): FigurePose {
  const s = Math.sin(phase) * speed;
  return {
    bobY: Math.abs(Math.sin(phase)) * 0.045 * speed,
    leftHipX: s * 0.46,
    rightHipX: -s * 0.46,
    leftKneeX: Math.max(0, -s) * 0.5,
    rightKneeX: Math.max(0, s) * 0.5,
    leftShoulderX: -s * 0.36,
    leftShoulderZ: 0.14,
    leftElbowX: -0.18 - Math.max(0, s) * 0.16,
    rightShoulderX: s * 0.2 - 0.08,
    rightShoulderZ: -0.16,
    rightElbowX: -0.24,
    torsoTwistY: -s * 0.08,
    torsoLeanX: 0.05 * speed,
    headTiltX: -0.04,
  };
}

export function blendPose(a: FigurePose, b: FigurePose, t: number): FigurePose {
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]) as Set<keyof FigurePose>;
  const out: FigurePose = {};
  keys.forEach((k) => {
    const va = a[k] ?? 0;
    const vb = b[k] ?? 0;
    out[k] = va + (vb - va) * t;
  });
  return out;
}

export function idlePose(frame: number): FigurePose {
  return {
    bobY: Math.sin((frame / 30) * Math.PI * 1.1) * 0.01,
    leftShoulderZ: 0.14,
    rightShoulderZ: -0.16,
    leftElbowX: -0.16,
    rightElbowX: -0.24,
  };
}

export function keeperBusyPose(frame: number, busy: number): FigurePose {
  const cycle = (frame % 64) / 64;
  const reach = Math.max(0, Math.sin(cycle * Math.PI * 2)) * busy;
  const tap = Math.sin(frame * 0.9) * 0.05 * busy;
  const nod = Math.sin(frame / 7) * 0.04;
  return {
    bobY: Math.sin((frame / 30) * Math.PI * 1.4) * 0.012,
    torsoLeanX: 0.08 + reach * 0.06,
    torsoTwistY: reach * 0.45,
    headTiltX: 0.32 - reach * 0.18 + nod,
    headTiltY: reach * 0.5,
    leftShoulderX: -0.78,
    leftShoulderZ: 0.22,
    leftElbowX: -1.2 + tap,
    leftElbowZ: -0.35,
    rightShoulderX: -0.35 - reach * 0.75,
    rightShoulderZ: -0.18 + reach * 0.45,
    rightElbowX: -0.7 + reach * 0.35,
  };
}
