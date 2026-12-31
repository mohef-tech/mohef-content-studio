import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';

const SLEEVE_COLOR = '#16263F';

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
  for (let i = 0; i < 1600; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    ctx.fillStyle = i % 2 === 0 ? '#E8BEA0' : '#B2795A';
    ctx.globalAlpha = 0.04 + rand() * 0.045;
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.globalAlpha = 0.08;
  ctx.fillStyle = '#B87B5B';
  ctx.fillRect(0, 88, 256, 7);
  ctx.fillRect(0, 158, 256, 6);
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

  for (let k = 2; k >= 1; k--) {
    const phi = (k / 2) * (Math.PI * 0.48);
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

  const last = n - 1;
  const tipLen = Math.min(rx[last], ry[last]) * 0.96;
  for (let k = 1; k <= 4; k++) {
    const phi = (k / 4) * (Math.PI * 0.495);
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

      positions.push(
        ring.center.x + ring.B.x * (cu * ring.rx) + ring.N.x * (sv * ring.ry),
        ring.center.y + ring.B.y * (cu * ring.rx) + ring.N.y * (sv * ring.ry),
        ring.center.z + ring.B.z * (cu * ring.rx) + ring.N.z * (sv * ring.ry)
      );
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
    const widthScale = Math.sin(
      Math.acos(Math.min(0.98, Math.max(-0.98, (u - 0.5) * 1.85)))
    );
    const halfArc = 0.56 * Math.max(0.28, widthScale);

    for (let j = 0; j <= arcSegs; j++) {
      const a = -halfArc + (j / arcSegs) * halfArc * 2;
      const p = center
        .clone()
        .addScaledVector(T, tOff)
        .addScaledVector(B, Math.sin(a) * radiusX * 0.92)
        .addScaledVector(N, Math.cos(a) * (radiusY + 0.00055));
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

export interface MosquePovPressHand3DProps {
  /** Local tip origin [0, 0, 0] touches the button face when positioned at button world pos. */
  pressDepth: number;
  sleeveColor?: string;
}

/**
 * Natural organic right-hand POV pointing its index finger forward (-Z) to press a wall button.
 * Origin [0, 0, 0] corresponds to the front tip of the index finger pad.
 */
export const MosquePovPressHand3D: React.FC<MosquePovPressHand3DProps> = ({
  pressDepth,
  sleeveColor = SLEEVE_COLOR,
}) => {
  const skinTex = useMemo(() => makeSkinTexture(), []);

  const handGeos = useMemo(() => {
    const dorsalUp = new THREE.Vector3(0.18, 0.96, 0.14).normalize();

    // Index finger pointing from knuckle at [+0.015, -0.022, +0.072] straight to tip [0, 0, +0.007]
    const index = buildLoftedDigit({
      pts: [
        new THREE.Vector3(0.018, -0.026, 0.088),
        new THREE.Vector3(0.013, -0.019, 0.068),
        new THREE.Vector3(0.008, -0.011, 0.048),
        new THREE.Vector3(0.003, -0.004, 0.028),
        new THREE.Vector3(0.0, 0.0, 0.008),
      ],
      rx: [0.0108, 0.0098, 0.0088, 0.008, 0.0072],
      ry: [0.0104, 0.0092, 0.0084, 0.0076, 0.0068],
      flat: [0.05, 0.08, 0.12, 0.18, 0.24],
      dorsalHint: dorsalUp,
      radialSegs: 18,
    });
    const indexNail = buildCurvedNailGeometry(
      index.tipPos.clone().addScaledVector(index.tipT, -0.004),
      index.tipT,
      index.tipN,
      index.tipB,
      0.011,
      0.0069,
      0.0066
    );

    // Middle finger softly curled underneath palm
    const middle = buildLoftedDigit({
      pts: [
        new THREE.Vector3(0.036, -0.028, 0.088),
        new THREE.Vector3(0.032, -0.027, 0.064),
        new THREE.Vector3(0.024, -0.04, 0.05),
        new THREE.Vector3(0.022, -0.056, 0.06),
        new THREE.Vector3(0.028, -0.062, 0.078),
      ],
      rx: [0.0106, 0.0096, 0.0088, 0.0082, 0.0074],
      ry: [0.01, 0.0092, 0.0084, 0.0078, 0.007],
      flat: [0.04, 0.08, 0.12, 0.16, 0.2],
      dorsalHint: new THREE.Vector3(0.4, 0.85, -0.2).normalize(),
      radialSegs: 16,
    });

    // Ring finger curled naturally next to middle finger
    const ring = buildLoftedDigit({
      pts: [
        new THREE.Vector3(0.053, -0.035, 0.094),
        new THREE.Vector3(0.05, -0.038, 0.07),
        new THREE.Vector3(0.042, -0.052, 0.058),
        new THREE.Vector3(0.038, -0.066, 0.068),
        new THREE.Vector3(0.042, -0.071, 0.086),
      ],
      rx: [0.0098, 0.009, 0.0082, 0.0076, 0.0068],
      ry: [0.0094, 0.0086, 0.0078, 0.0072, 0.0065],
      flat: [0.04, 0.08, 0.12, 0.16, 0.2],
      dorsalHint: new THREE.Vector3(0.48, 0.82, -0.2).normalize(),
      radialSegs: 16,
    });

    // Pinky curled softly on outer edge
    const pinky = buildLoftedDigit({
      pts: [
        new THREE.Vector3(0.068, -0.044, 0.102),
        new THREE.Vector3(0.065, -0.048, 0.082),
        new THREE.Vector3(0.058, -0.06, 0.074),
        new THREE.Vector3(0.054, -0.072, 0.082),
        new THREE.Vector3(0.056, -0.076, 0.096),
      ],
      rx: [0.0086, 0.0078, 0.0072, 0.0066, 0.006],
      ry: [0.0082, 0.0074, 0.0068, 0.0062, 0.0056],
      flat: [0.04, 0.08, 0.12, 0.16, 0.2],
      dorsalHint: new THREE.Vector3(0.55, 0.8, -0.2).normalize(),
      radialSegs: 14,
    });

    // Thumb resting softly on left-lower side of curled fingers
    const thumb = buildLoftedDigit({
      pts: [
        new THREE.Vector3(0.004, -0.054, 0.11),
        new THREE.Vector3(-0.004, -0.048, 0.09),
        new THREE.Vector3(-0.006, -0.043, 0.071),
        new THREE.Vector3(0.002, -0.041, 0.056),
      ],
      rx: [0.0128, 0.0114, 0.0102, 0.009],
      ry: [0.0116, 0.0104, 0.0094, 0.0082],
      flat: [0.06, 0.1, 0.16, 0.22],
      dorsalHint: new THREE.Vector3(-0.68, 0.72, 0.12).normalize(),
      radialSegs: 16,
    });

    // Smooth palm loft bridging knuckles cleanly to wrist
    const palm = buildLoftedDigit({
      pts: [
        new THREE.Vector3(0.036, -0.038, 0.088),
        new THREE.Vector3(0.042, -0.049, 0.118),
        new THREE.Vector3(0.05, -0.061, 0.148),
        new THREE.Vector3(0.06, -0.074, 0.178),
      ],
      rx: [0.036, 0.041, 0.039, 0.032],
      ry: [0.018, 0.022, 0.023, 0.025],
      flat: [0.16, 0.2, 0.14, 0.06],
      dorsalHint: new THREE.Vector3(0.28, 0.94, 0.18).normalize(),
      radialSegs: 20,
    });

    // Wrist & forearm extending naturally off bottom-right
    const forearm = buildLoftedDigit({
      pts: [
        new THREE.Vector3(0.058, -0.072, 0.172),
        new THREE.Vector3(0.078, -0.095, 0.232),
        new THREE.Vector3(0.102, -0.122, 0.302),
      ],
      rx: [0.03, 0.033, 0.037],
      ry: [0.025, 0.028, 0.032],
      flat: [0.04, 0.02, 0.0],
      dorsalHint: new THREE.Vector3(0.26, 0.94, 0.2).normalize(),
      radialSegs: 18,
    });

    const sleeve = buildLoftedDigit({
      pts: [
        new THREE.Vector3(0.082, -0.101, 0.246),
        new THREE.Vector3(0.116, -0.138, 0.342),
        new THREE.Vector3(0.158, -0.182, 0.455),
      ],
      rx: [0.041, 0.045, 0.05],
      ry: [0.036, 0.04, 0.045],
      flat: [0.0, 0.0, 0.0],
      dorsalHint: new THREE.Vector3(0.26, 0.94, 0.2).normalize(),
      radialSegs: 18,
    });

    return { index, indexNail, middle, ring, pinky, thumb, palm, forearm, sleeve };
  }, []);

  useEffect(() => {
    return () => {
      skinTex.dispose();
      handGeos.index.geometry.dispose();
      handGeos.indexNail.dispose();
      handGeos.middle.geometry.dispose();
      handGeos.ring.geometry.dispose();
      handGeos.pinky.geometry.dispose();
      handGeos.thumb.geometry.dispose();
      handGeos.palm.geometry.dispose();
      handGeos.forearm.geometry.dispose();
      handGeos.sleeve.geometry.dispose();
    };
  }, [skinTex, handGeos]);

  return (
    <group position={[0, 0, -pressDepth]}>
      <mesh geometry={handGeos.index.geometry} castShadow receiveShadow>
        <meshStandardMaterial map={skinTex} roughness={0.62} metalness={0.02} />
      </mesh>
      <mesh geometry={handGeos.indexNail}>
        <meshStandardMaterial color="#ECC9B5" roughness={0.34} metalness={0.05} />
      </mesh>
      <mesh geometry={handGeos.middle.geometry} castShadow receiveShadow>
        <meshStandardMaterial map={skinTex} roughness={0.64} metalness={0.02} />
      </mesh>
      <mesh geometry={handGeos.ring.geometry} castShadow receiveShadow>
        <meshStandardMaterial map={skinTex} roughness={0.64} metalness={0.02} />
      </mesh>
      <mesh geometry={handGeos.pinky.geometry} castShadow receiveShadow>
        <meshStandardMaterial map={skinTex} roughness={0.64} metalness={0.02} />
      </mesh>
      <mesh geometry={handGeos.thumb.geometry} castShadow receiveShadow>
        <meshStandardMaterial map={skinTex} roughness={0.62} metalness={0.02} />
      </mesh>
      <mesh geometry={handGeos.palm.geometry} castShadow receiveShadow>
        <meshStandardMaterial map={skinTex} roughness={0.64} metalness={0.02} />
      </mesh>
      <mesh geometry={handGeos.forearm.geometry} castShadow receiveShadow>
        <meshStandardMaterial map={skinTex} roughness={0.66} metalness={0.02} />
      </mesh>
      <mesh geometry={handGeos.sleeve.geometry} castShadow receiveShadow>
        <meshStandardMaterial color={sleeveColor} roughness={0.82} metalness={0.02} />
      </mesh>
    </group>
  );
};
