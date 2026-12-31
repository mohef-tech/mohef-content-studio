import React, { useMemo } from 'react';
import * as THREE from 'three';
import { Easing, interpolate } from 'remotion';
import { CCTV_PALETTE as P, CCTV_S1_BEATS as B } from '../timeline';
import { makePhoneDashboardTexture, PhoneDashboardState } from '../textures';
import {
  computeThumbScrubState,
  computeThumbTapPress,
  DEFAULT_TAP_TARGET,
  PhoneHand3D,
  ThumbScrubGesture,
} from './PhoneHand3D';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

export function makeRoundedBodyGeo(w: number, h: number, d: number, r: number): THREE.ExtrudeGeometry {
  const hw = w / 2;
  const hh = h / 2;
  const s = new THREE.Shape();
  s.moveTo(-hw + r, -hh);
  s.lineTo(hw - r, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + r);
  s.lineTo(hw, hh - r);
  s.quadraticCurveTo(hw, hh, hw - r, hh);
  s.lineTo(-hw + r, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - r);
  s.lineTo(-hw, -hh + r);
  s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  const g = new THREE.ExtrudeGeometry(s, {
    depth: d,
    bevelEnabled: true,
    bevelSegments: 3,
    steps: 1,
    bevelSize: 0.0018,
    bevelThickness: 0.0016,
  });
  g.translate(0, 0, -d / 2);
  return g;
}

export function makeRoundedPlaneGeo(w: number, h: number, r: number): THREE.ShapeGeometry {
  const hw = w / 2;
  const hh = h / 2;
  const s = new THREE.Shape();
  s.moveTo(-hw + r, -hh);
  s.lineTo(hw - r, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + r);
  s.lineTo(hw, hh - r);
  s.quadraticCurveTo(hw, hh, hw - r, hh);
  s.lineTo(-hw + r, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - r);
  s.lineTo(-hw, -hh + r);
  s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  const geo = new THREE.ShapeGeometry(s, 12);
  const pos = geo.attributes.position;
  const uv = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    uv[i * 2] = (pos.getX(i) + hw) / w;
    uv[i * 2 + 1] = (pos.getY(i) + hh) / h;
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return geo;
}

export interface ForegroundPhone3DProps {
  frame: number;
  screenTexture?: THREE.CanvasTexture;
  screenMaterial?: THREE.Material;
  tapFrame?: number;
  tapTarget?: [number, number];
  scrubGesture?: ThumbScrubGesture;
  enterRange?: [number, number];
  lowerRange?: [number, number] | null;
  enableShift?: boolean;
  swayFrameOffset?: number;
  poseOffset?: {
    pos?: [number, number, number];
    rot?: [number, number, number];
  };
}

export const ForegroundPhone3D: React.FC<ForegroundPhone3DProps> = ({
  frame,
  screenTexture,
  screenMaterial,
  tapFrame = B.thumbTap,
  tapTarget = DEFAULT_TAP_TARGET,
  scrubGesture,
  enterRange = [0, 20],
  lowerRange = [B.phoneLowerStart, B.phoneLowerEnd],
  enableShift = true,
  swayFrameOffset = 0,
  poseOffset,
}) => {
  const bodyGeo = useMemo(() => makeRoundedBodyGeo(0.084, 0.168, 0.0085, 0.011), []);
  const bezelGeo = useMemo(() => makeRoundedPlaneGeo(0.081, 0.164, 0.0095), []);
  const screenGeo = useMemo(() => makeRoundedPlaneGeo(0.0765, 0.159, 0.0082), []);

  const texApp = useMemo(
    () => (screenTexture || screenMaterial ? null : makePhoneDashboardTexture({ phase: 'app' })),
    [screenTexture, screenMaterial]
  );
  const texAkun = useMemo(
    () => (screenTexture || screenMaterial ? null : makePhoneDashboardTexture({ phase: 'akun' })),
    [screenTexture, screenMaterial]
  );
  const texData = useMemo(
    () => (screenTexture || screenMaterial ? null : makePhoneDashboardTexture({ phase: 'data' })),
    [screenTexture, screenMaterial]
  );
  const texSistem = useMemo(
    () => (screenTexture || screenMaterial ? null : makePhoneDashboardTexture({ phase: 'sistem' })),
    [screenTexture, screenMaterial]
  );

  if (lowerRange && frame > lowerRange[1] + 4) return null;

  const phase: PhoneDashboardState['phase'] =
    frame >= B.sistemFocus
      ? 'sistem'
      : frame >= B.dataFocus
      ? 'data'
      : frame >= B.akunFocus
      ? 'akun'
      : 'app';

  const screenTex =
    screenTexture ??
    (phase === 'sistem'
      ? texSistem
      : phase === 'data'
      ? texData
      : phase === 'akun'
      ? texAkun
      : texApp)!;

  const enterT = interpolate(frame, enterRange, [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });

  const shiftT = enableShift
    ? interpolate(frame, [B.angleBStart, B.angleBSettle], [0, 1], {
        ...clamp,
        easing: Easing.inOut(Easing.cubic),
      })
    : 0;

  const lowerT = lowerRange
    ? interpolate(frame, lowerRange, [0, 1], {
        ...clamp,
        easing: Easing.in(Easing.cubic),
      })
    : 0;

  const swayWeight = (1 - lowerT) * enterT;
  const swayFrame = frame + swayFrameOffset;
  const swayX = Math.sin(swayFrame / 34) * 0.0022 * swayWeight;
  const swayY = Math.cos(swayFrame / 26) * 0.0025 * swayWeight;
  const swayRotZ = Math.sin(swayFrame / 42) * 0.012 * swayWeight;

  const tapPress = computeThumbTapPress(frame, tapFrame);
  const scrubVisual = computeThumbScrubState(frame, scrubGesture);
  const rippleT = interpolate(frame, [tapFrame, tapFrame + 14], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });

  const posX = interpolate(shiftT, [0, 1], [0.006, -0.004]) + swayX + (poseOffset?.pos?.[0] ?? 0);
  const posY =
    interpolate(enterT, [0, 1], [-0.07, -0.002]) +
    interpolate(shiftT, [0, 1], [0, 0.006]) -
    lowerT * 0.34 +
    swayY +
    (poseOffset?.pos?.[1] ?? 0);
  const posZ =
    interpolate(shiftT, [0, 1], [-0.315, -0.295]) +
    lowerT * 0.06 -
    tapPress * 0.0012 +
    (poseOffset?.pos?.[2] ?? 0);

  const rotX =
    interpolate(enterT, [0, 1], [0.18, -0.04]) +
    interpolate(shiftT, [0, 1], [0, -0.015]) +
    lowerT * 0.65 +
    tapPress * 0.011 +
    (poseOffset?.rot?.[0] ?? 0);
  const rotY = interpolate(shiftT, [0, 1], [-0.14, 0.11]) - tapPress * 0.008 + (poseOffset?.rot?.[1] ?? 0);
  const rotZ = interpolate(shiftT, [0, 1], [0.014, -0.01]) + swayRotZ + (poseOffset?.rot?.[2] ?? 0);

  return (
    <group position={[posX, posY, posZ]} rotation={[rotX, rotY, rotZ]}>
      <mesh geometry={bodyGeo} castShadow receiveShadow>
        <meshStandardMaterial color="#1E2532" roughness={0.34} metalness={0.74} />
      </mesh>

      <mesh position={[0.0435, 0.022, 0]}>
        <boxGeometry args={[0.0022, 0.019, 0.0032]} />
        <meshStandardMaterial color={P.slateLight} roughness={0.3} metalness={0.82} />
      </mesh>
      <mesh position={[-0.0435, 0.032, 0]}>
        <boxGeometry args={[0.0022, 0.014, 0.0032]} />
        <meshStandardMaterial color={P.slateLight} roughness={0.3} metalness={0.82} />
      </mesh>
      <mesh position={[-0.0435, 0.012, 0]}>
        <boxGeometry args={[0.0022, 0.014, 0.0032]} />
        <meshStandardMaterial color={P.slateLight} roughness={0.3} metalness={0.82} />
      </mesh>

      <mesh geometry={bezelGeo} position={[0, 0, 0.0061]}>
        <meshStandardMaterial color="#090C12" roughness={0.22} metalness={0.2} />
      </mesh>

      {screenMaterial ? (
        <mesh geometry={screenGeo} position={[0, 0, 0.0065]} material={screenMaterial} />
      ) : (
        <mesh geometry={screenGeo} position={[0, 0, 0.0065]}>
          <meshStandardMaterial
            map={screenTex}
            emissiveMap={screenTex}
            emissive="#FFFFFF"
            emissiveIntensity={0.88}
            roughness={0.18}
            metalness={0.06}
          />
        </mesh>
      )}

      {rippleT > 0.01 && rippleT < 0.99 && (
        <mesh position={[tapTarget[0], tapTarget[1], 0.0069]}>
          <ringGeometry
            args={[
              0.0025 + rippleT * 0.009,
              0.0042 + rippleT * 0.011,
              28,
            ]}
          />
          <meshBasicMaterial
            color={P.cyanBright}
            transparent
            opacity={(1 - rippleT) * 0.65}
            depthWrite={false}
          />
        </mesh>
      )}

      {scrubVisual.pressing && (
        <mesh position={[scrubVisual.pos[0], scrubVisual.pos[1], 0.0069]}>
          <ringGeometry args={[0.0038, 0.0056, 24]} />
          <meshBasicMaterial
            color={P.emeraldBright}
            transparent
            opacity={0.7}
            depthWrite={false}
          />
        </mesh>
      )}

      <PhoneHand3D
        frame={frame}
        tapFrame={tapFrame}
        tapTarget={tapTarget}
        idleFrameOffset={swayFrameOffset}
        scrubGesture={scrubGesture}
      />
    </group>
  );
};
