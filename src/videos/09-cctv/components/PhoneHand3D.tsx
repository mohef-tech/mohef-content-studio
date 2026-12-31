import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { Easing, interpolate } from 'remotion';
import { CCTV_PALETTE as P } from '../timeline';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

export const DEFAULT_TAP_TARGET: [number, number] = [0.02, 0.029];

export function computeThumbTapPress(frame: number, tapFrame?: number): number {
  if (tapFrame === undefined) return 0;
  return interpolate(
    frame,
    [tapFrame - 4, tapFrame, tapFrame + 5],
    [0, 1, 0],
    { ...clamp, easing: Easing.inOut(Easing.quad) }
  );
}

function makeSkinTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0.0, '#D49E7C');
  grad.addColorStop(0.42, '#DBA786');
  grad.addColorStop(0.75, '#D29B79');
  grad.addColorStop(1.0, '#C88F6D');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  let s = 733;
  const rand = () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
  for (let i = 0; i < 1800; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    ctx.fillStyle = i % 2 === 0 ? '#E8BEA0' : '#B2795A';
    ctx.globalAlpha = 0.04 + rand() * 0.045;
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.globalAlpha = 0.09;
  ctx.fillStyle = '#B87B5B';
  ctx.fillRect(0, 88, 256, 8);
  ctx.fillRect(0, 158, 256, 7);
  ctx.globalAlpha = 1;

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

interface LoftProfile {
  pts: THREE.Vector3[];
  rx: number[];
  ry: number[];
  flat: number[];
  dorsalHint: THREE.Vector3;
  radialSegs?: number;
}

interface LoftResult {
  geometry: THREE.BufferGeometry;
  tipPos: THREE.Vector3;
  tipT: THREE.Vector3;
  tipN: THREE.Vector3;
  tipB: THREE.Vector3;
}

function buildLoftedDigit(profile: LoftProfile): LoftResult {
  const { pts, rx, ry, flat, dorsalHint, radialSegs = 16 } = profile;
  const n = pts.length;

  const tangents: THREE.Vector3[] = [];
  const normals: THREE.Vector3[] = [];
  const binormals: THREE.Vector3[] = [];

  for (let i = 0; i < n; i++) {
    const prev = pts[Math.max(0, i - 1)];
    const next = pts[Math.min(n - 1, i + 1)];
    tangents.push(next.clone().sub(prev).normalize());
  }

  const n0 = dorsalHint
    .clone()
    .addScaledVector(tangents[0], -dorsalHint.dot(tangents[0]))
    .normalize();
  normals.push(n0);
  binormals.push(new THREE.Vector3().crossVectors(tangents[0], n0).normalize());

  for (let i = 1; i < n; i++) {
    const prevN = normals[i - 1];
    const t = tangents[i];
    const proj = prevN.clone().addScaledVector(t, -prevN.dot(t));
    const ni = proj.lengthSq() > 1e-6 ? proj.normalize() : prevN.clone();
    normals.push(ni);
    binormals.push(new THREE.Vector3().crossVectors(t, ni).normalize());
  }

  interface RingSpec {
    center: THREE.Vector3;
    N: THREE.Vector3;
    B: THREE.Vector3;
    rx: number;
    ry: number;
    flat: number;
    v: number;
  }

  const rings: RingSpec[] = [];

  const baseCapSteps = 2;
  for (let k = baseCapSteps; k >= 1; k--) {
    const phi = (k / baseCapSteps) * (Math.PI * 0.48);
    const scale = Math.cos(phi);
    const offset = -Math.sin(phi) * Math.min(rx[0], ry[0]) * 0.7;
    rings.push({
      center: pts[0].clone().addScaledVector(tangents[0], offset),
      N: normals[0],
      B: binormals[0],
      rx: Math.max(0.0004, rx[0] * scale),
      ry: Math.max(0.0004, ry[0] * scale),
      flat: flat[0] * scale,
      v: 0,
    });
  }

  for (let i = 0; i < n; i++) {
    rings.push({
      center: pts[i],
      N: normals[i],
      B: binormals[i],
      rx: rx[i],
      ry: ry[i],
      flat: flat[i],
      v: i / Math.max(1, n - 1),
    });
  }

  const tipCapSteps = 4;
  const last = n - 1;
  const tipLen = Math.min(rx[last], ry[last]) * 0.95;
  for (let k = 1; k <= tipCapSteps; k++) {
    const phi = (k / tipCapSteps) * (Math.PI * 0.495);
    const scale = Math.cos(phi);
    const offset = Math.sin(phi) * tipLen;
    rings.push({
      center: pts[last].clone().addScaledVector(tangents[last], offset),
      N: normals[last],
      B: binormals[last],
      rx: Math.max(0.0002, rx[last] * scale),
      ry: Math.max(0.0002, ry[last] * scale),
      flat: flat[last] * scale,
      v: 1,
    });
  }

  const ringStride = radialSegs + 1;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let r = 0; r < rings.length; r++) {
    const ring = rings[r];
    for (let j = 0; j <= radialSegs; j++) {
      const u = j / radialSegs;
      const theta = u * Math.PI * 2;
      const cu = Math.cos(theta);
      let sv = Math.sin(theta);
      if (sv < 0) sv *= 1 - ring.flat;

      const vx = ring.center.x + ring.B.x * (cu * ring.rx) + ring.N.x * (sv * ring.ry);
      const vy = ring.center.y + ring.B.y * (cu * ring.rx) + ring.N.y * (sv * ring.ry);
      const vz = ring.center.z + ring.B.z * (cu * ring.rx) + ring.N.z * (sv * ring.ry);

      positions.push(vx, vy, vz);
      uvs.push(u, ring.v);
    }
  }

  for (let r = 0; r < rings.length - 1; r++) {
    for (let j = 0; j < radialSegs; j++) {
      const a = r * ringStride + j;
      const b = a + 1;
      const c = (r + 1) * ringStride + j;
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();

  return {
    geometry,
    tipPos: pts[last].clone(),
    tipT: tangents[last].clone(),
    tipN: normals[last].clone(),
    tipB: binormals[last].clone(),
  };
}

function buildCurvedNailGeometry(
  center: THREE.Vector3,
  T: THREE.Vector3,
  N: THREE.Vector3,
  B: THREE.Vector3,
  length: number,
  radiusX: number,
  radiusY: number
): THREE.BufferGeometry {
  const lenSegs = 6;
  const arcSegs = 8;
  const positions: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= lenSegs; i++) {
    const u = i / lenSegs;
    const tOff = (u - 0.52) * length;
    const widthScale = Math.sin(Math.acos(Math.min(0.98, Math.max(-0.98, (u - 0.5) * 1.85))));
    const halfArc = 0.56 * Math.max(0.28, widthScale);

    for (let j = 0; j <= arcSegs; j++) {
      const a = -halfArc + (j / arcSegs) * halfArc * 2;
      const bx = Math.sin(a) * radiusX * 0.92;
      const ny = Math.cos(a) * (radiusY + 0.00055);
      const p = center
        .clone()
        .addScaledVector(T, tOff)
        .addScaledVector(B, bx)
        .addScaledVector(N, ny);
      positions.push(p.x, p.y, p.z);
    }
  }

  const stride = arcSegs + 1;
  for (let i = 0; i < lenSegs; i++) {
    for (let j = 0; j < arcSegs; j++) {
      const a = i * stride + j;
      const b = a + 1;
      const c = (i + 1) * stride + j;
      const d = c + 1;
      indices.push(a, b, c, b, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function buildWrapFinger(
  yTip: number,
  yMcp: number,
  xTip: number,
  rBase: number,
  rTip: number
): { skin: THREE.BufferGeometry; nail: THREE.BufferGeometry } {
  const control = [
    new THREE.Vector3(0.032, yMcp, -0.017),
    new THREE.Vector3(-0.004, (yMcp + yTip) * 0.5, -0.0155),
    new THREE.Vector3(-0.043, yTip + 0.001, -0.013),
    new THREE.Vector3(-0.0522, yTip + 0.0015, -0.0015),
    new THREE.Vector3(-0.0508, yTip + 0.001, 0.008),
    new THREE.Vector3(xTip, yTip, 0.0103),
  ];
  const curve = new THREE.CatmullRomCurve3(control, false, 'centripetal');
  const samples = 22;
  const pts: THREE.Vector3[] = [];
  const rx: number[] = [];
  const ry: number[] = [];
  const flat: number[] = [];

  for (let i = 0; i <= samples; i++) {
    const t = i / samples;
    pts.push(curve.getPoint(t));
    const knuckleA = Math.exp(-Math.pow((t - 0.56) / 0.09, 2)) * 0.0005;
    const knuckleB = Math.exp(-Math.pow((t - 0.8) / 0.08, 2)) * 0.0004;
    const r = THREE.MathUtils.lerp(rBase, rTip, Math.pow(t, 0.85)) + knuckleA + knuckleB;
    rx.push(r * 1.08);
    ry.push(r * 0.94);
    flat.push(t > 0.72 ? 0.24 : 0.08);
  }

  const res = buildLoftedDigit({
    pts,
    rx,
    ry,
    flat,
    dorsalHint: new THREE.Vector3(0, 0, -1),
    radialSegs: 16,
  });

  const nailCenter = res.tipPos.clone().addScaledVector(res.tipT, -0.0022);
  const nail = buildCurvedNailGeometry(
    nailCenter,
    res.tipT,
    res.tipN,
    res.tipB,
    0.0082,
    rTip * 1.06,
    rTip * 0.92
  );

  return { skin: res.geometry, nail };
}

function solveTwoBoneIK(
  root: THREE.Vector3,
  target: THREE.Vector3,
  l1: number,
  l2: number,
  poleHint: THREE.Vector3
): THREE.Vector3 {
  const toTarget = target.clone().sub(root);
  const rawDist = toTarget.length();
  const minDist = Math.abs(l1 - l2) + 0.002;
  const maxDist = l1 + l2 - 0.0015;
  const d = Math.min(maxDist, Math.max(minDist, rawDist));
  const dir = toTarget.clone().normalize();

  const cosA = (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d);
  const clampedCos = Math.min(1, Math.max(-1, cosA));
  const along = l1 * clampedCos;
  const perp = l1 * Math.sqrt(Math.max(0, 1 - clampedCos * clampedCos));

  const pole = poleHint.clone().addScaledVector(dir, -poleHint.dot(dir)).normalize();
  return root.clone().addScaledVector(dir, along).addScaledVector(pole, perp);
}

function buildThumbMesh(
  cmc: THREE.Vector3,
  mcp: THREE.Vector3,
  ip: THREE.Vector3,
  tip: THREE.Vector3
): { skin: THREE.BufferGeometry; nail: THREE.BufferGeometry } {
  const curve = new THREE.CatmullRomCurve3(
    [
      cmc,
      cmc.clone().lerp(mcp, 0.52).add(new THREE.Vector3(0.004, -0.002, 0.002)),
      mcp,
      mcp.clone().lerp(ip, 0.5),
      ip,
      ip.clone().lerp(tip, 0.55),
      tip,
    ],
    false,
    'centripetal'
  );

  const samples = 22;
  const pts: THREE.Vector3[] = [];
  const rx: number[] = [];
  const ry: number[] = [];
  const flat: number[] = [];

  for (let i = 0; i <= samples; i++) {
    const t = i / samples;
    pts.push(curve.getPoint(t));
    const thenarSwell = Math.exp(-Math.pow((t - 0.14) / 0.14, 2)) * 0.0028;
    const mcpSwell = Math.exp(-Math.pow((t - 0.42) / 0.09, 2)) * 0.0008;
    const ipSwell = Math.exp(-Math.pow((t - 0.72) / 0.08, 2)) * 0.0007;
    const baseR = THREE.MathUtils.lerp(0.0112, 0.0068, Math.pow(t, 0.8));
    rx.push((baseR + thenarSwell + mcpSwell + ipSwell) * 1.12);
    ry.push((baseR + thenarSwell * 0.72 + mcpSwell + ipSwell) * 0.9);
    flat.push(t > 0.68 ? 0.24 : 0.1);
  }

  const res = buildLoftedDigit({
    pts,
    rx,
    ry,
    flat,
    dorsalHint: new THREE.Vector3(0.32, 0.12, 0.94),
    radialSegs: 18,
  });

  const nailCenter = res.tipPos.clone().addScaledVector(res.tipT, -0.003);
  const nail = buildCurvedNailGeometry(
    nailCenter,
    res.tipT,
    res.tipN,
    res.tipB,
    0.0105,
    0.0076,
    0.0062
  );

  return { skin: res.geometry, nail };
}

function buildPalmAndWristGeometry(): THREE.BufferGeometry {
  const control = [
    new THREE.Vector3(0.068, -0.22, -0.042),
    new THREE.Vector3(0.056, -0.145, -0.028),
    new THREE.Vector3(0.046, -0.095, -0.02),
    new THREE.Vector3(0.038, -0.052, -0.0185),
    new THREE.Vector3(0.028, -0.014, -0.018),
    new THREE.Vector3(0.024, 0.018, -0.0175),
  ];
  const curve = new THREE.CatmullRomCurve3(control, false, 'centripetal');
  const samples = 20;
  const pts: THREE.Vector3[] = [];
  const rx: number[] = [];
  const ry: number[] = [];
  const flat: number[] = [];

  for (let i = 0; i <= samples; i++) {
    const t = i / samples;
    pts.push(curve.getPoint(t));
    const palmWidth =
      t < 0.35
        ? THREE.MathUtils.lerp(0.026, 0.028, t / 0.35)
        : t < 0.8
        ? THREE.MathUtils.lerp(0.028, 0.033, (t - 0.35) / 0.45)
        : THREE.MathUtils.lerp(0.033, 0.024, (t - 0.8) / 0.2);
    const palmDepth =
      t < 0.35
        ? THREE.MathUtils.lerp(0.021, 0.016, t / 0.35)
        : THREE.MathUtils.lerp(0.016, 0.0105, (t - 0.35) / 0.65);
    rx.push(palmWidth);
    ry.push(palmDepth);
    flat.push(t > 0.35 ? 0.16 : 0.06);
  }

  return buildLoftedDigit({
    pts,
    rx,
    ry,
    flat,
    dorsalHint: new THREE.Vector3(0.12, 0, -0.99),
    radialSegs: 20,
  }).geometry;
}

export interface ThumbScrubGesture {
  startFrame: number;
  endFrame: number;
  from: [number, number];
  to: [number, number];
}

export interface ThumbScrubVisualState {
  active: boolean;
  pressing: boolean;
  pos: [number, number];
  progress: number;
}

export function computeThumbScrubState(
  frame: number,
  gesture?: ThumbScrubGesture
): ThumbScrubVisualState {
  if (!gesture) {
    return { active: false, pressing: false, pos: [0, 0], progress: 0 };
  }
  const progress = interpolate(frame, [gesture.startFrame, gesture.endFrame], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
  const pressing = frame >= gesture.startFrame - 2 && frame <= gesture.endFrame + 2;
  const active = frame >= gesture.startFrame - 10 && frame <= gesture.endFrame + 10;
  return {
    active,
    pressing,
    pos: [
      THREE.MathUtils.lerp(gesture.from[0], gesture.to[0], progress),
      THREE.MathUtils.lerp(gesture.from[1], gesture.to[1], progress),
    ],
    progress,
  };
}

export interface PhoneHand3DProps {
  frame: number;
  tapFrame?: number;
  tapTarget?: [number, number];
  idleFrameOffset?: number;
  scrubGesture?: ThumbScrubGesture;
  restThumbTip?: [number, number, number];
  sleeveColor?: string;
}

export const PhoneHand3D: React.FC<PhoneHand3DProps> = ({
  frame,
  tapFrame,
  tapTarget = DEFAULT_TAP_TARGET,
  idleFrameOffset = 0,
  scrubGesture,
  restThumbTip = [0.0385, 0.021, 0.0148],
  sleeveColor = P.navy,
}) => {
  const skinTex = useMemo(() => makeSkinTexture(), []);

  const staticParts = useMemo(() => {
    const palmGeo = buildPalmAndWristGeometry();
    const index = buildWrapFinger(0.028, 0.019, -0.0412, 0.0078, 0.0056);
    const middle = buildWrapFinger(0.0105, 0.0015, -0.0398, 0.008, 0.0058);
    const ring = buildWrapFinger(-0.007, -0.016, -0.041, 0.0075, 0.0054);
    const pinky = buildWrapFinger(-0.0235, -0.032, -0.0428, 0.0067, 0.0047);
    return { palmGeo, fingers: [index, middle, ring, pinky] };
  }, []);

  const reachIn =
    tapFrame !== undefined
      ? interpolate(frame, [tapFrame - 16, tapFrame - 3], [0, 1], {
          ...clamp,
          easing: Easing.inOut(Easing.cubic),
        })
      : 0;
  const reachOut =
    tapFrame !== undefined
      ? scrubGesture
        ? interpolate(
            frame,
            [scrubGesture.endFrame + 4, scrubGesture.endFrame + 18],
            [1, 0],
            {
              ...clamp,
              easing: Easing.inOut(Easing.cubic),
            }
          )
        : interpolate(frame, [tapFrame + 7, tapFrame + 22], [1, 0], {
            ...clamp,
            easing: Easing.inOut(Easing.cubic),
          })
      : 0;
  const reach = reachIn * reachOut;

  const tapPress = computeThumbTapPress(frame, tapFrame);
  const scrubGlideT = scrubGesture
    ? interpolate(frame, [(tapFrame ?? 0) + 4, scrubGesture.startFrame - 3], [0, 1], {
        ...clamp,
        easing: Easing.inOut(Easing.cubic),
      })
    : 0;
  const scrubSlideT = scrubGesture
    ? interpolate(frame, [scrubGesture.startFrame, scrubGesture.endFrame], [0, 1], {
        ...clamp,
        easing: Easing.inOut(Easing.cubic),
      })
    : 0;
  const scrubPressIn = scrubGesture
    ? interpolate(frame, [scrubGesture.startFrame - 4, scrubGesture.startFrame], [0, 1], clamp)
    : 0;
  const scrubPressOut = scrubGesture
    ? interpolate(frame, [scrubGesture.endFrame, scrubGesture.endFrame + 5], [1, 0], clamp)
    : 0;
  const scrubPress = scrubPressIn * scrubPressOut;
  const press = Math.max(tapPress, scrubPress * 0.85);
  const idleBreath = Math.sin((frame + idleFrameOffset) / 28) * 0.0008 * (1 - reach);

  const cmc = useMemo(() => new THREE.Vector3(0.059, -0.052, -0.004), []);

  const thumb = useMemo(() => {
    const mcp = new THREE.Vector3(
      THREE.MathUtils.lerp(0.0545, 0.049, reach),
      THREE.MathUtils.lerp(-0.025, -0.015 - scrubGlideT * 0.009, reach),
      THREE.MathUtils.lerp(0.0105, 0.012, reach)
    );

    const restTip = new THREE.Vector3(
      restThumbTip[0],
      restThumbTip[1] + idleBreath,
      restThumbTip[2]
    );
    let hoverTip = new THREE.Vector3(tapTarget[0], tapTarget[1], 0.0195);
    if (scrubGesture && scrubGlideT > 0.001) {
      const scrubX = THREE.MathUtils.lerp(
        scrubGesture.from[0],
        scrubGesture.to[0],
        scrubSlideT
      );
      const scrubY = THREE.MathUtils.lerp(
        scrubGesture.from[1],
        scrubGesture.to[1],
        scrubSlideT
      );
      const scrubHover = new THREE.Vector3(scrubX, scrubY, 0.0175);
      hoverTip = hoverTip.lerp(scrubHover, scrubGlideT);
    }

    const tapArcLift =
      Math.sin(reach * Math.PI) * 0.0035 * (1 - press) * (1 - scrubGlideT * 0.6);

    const tip = restTip.clone().lerp(hoverTip, reach);
    tip.z += tapArcLift;
    tip.z = THREE.MathUtils.lerp(tip.z, 0.0114, press);

    const ip = solveTwoBoneIK(
      mcp,
      tip,
      0.03,
      0.025,
      new THREE.Vector3(0.38, 0.08, 0.92)
    );

    return buildThumbMesh(cmc, mcp, ip, tip);
  }, [
    cmc,
    idleBreath,
    press,
    reach,
    restThumbTip,
    scrubGesture,
    scrubGlideT,
    scrubSlideT,
    tapTarget,
  ]);

  useEffect(() => {
    return () => {
      thumb.skin.dispose();
      thumb.nail.dispose();
    };
  }, [thumb]);

  const skinMat = (
    <meshStandardMaterial
      map={skinTex}
      color="#E4B89B"
      emissive="#4A2212"
      emissiveIntensity={0.07}
      roughness={0.64}
      metalness={0.02}
    />
  );

  const nailMat = (
    <meshStandardMaterial
      color="#EED4C5"
      roughness={0.34}
      metalness={0.04}
    />
  );

  return (
    <group>
      <mesh geometry={staticParts.palmGeo} castShadow receiveShadow>
        {skinMat}
      </mesh>

      <mesh position={[0.057, -0.048, -0.006]} scale={[0.78, 1.32, 0.68]} castShadow receiveShadow>
        <sphereGeometry args={[0.0165, 18, 16]} />
        {skinMat}
      </mesh>

      <mesh position={[0.064, -0.178, -0.035]} rotation={[0.16, 0, -0.14]} castShadow receiveShadow>
        <cylinderGeometry args={[0.031, 0.035, 0.095, 22]} />
        <meshStandardMaterial color={sleeveColor} roughness={0.78} metalness={0.06} />
      </mesh>

      {staticParts.fingers.map((f, idx) => (
        <group key={idx}>
          <mesh geometry={f.skin} castShadow receiveShadow>
            {skinMat}
          </mesh>
          <mesh geometry={f.nail}>
            {nailMat}
          </mesh>
        </group>
      ))}

      <mesh geometry={thumb.skin} castShadow receiveShadow>
        {skinMat}
      </mesh>
      <mesh geometry={thumb.nail}>
        {nailMat}
      </mesh>
    </group>
  );
};
