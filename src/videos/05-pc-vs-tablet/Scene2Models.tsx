import React, { useMemo } from 'react';
import * as THREE from 'three';
import { interpolate } from 'remotion';
import { COUNTER_TOP_Y, PALETTE, Vec3 } from './constants';
import {
  makeBadgeTexture,
  makeReceiptTexture,
  makeVsPlaqueTexture,
} from './textures';
import {
  makeBarcodeBoxTexture,
  makeCompactRulerTexture,
  makePcReportMonitorTexture,
  makePcSpeedMonitorTexture,
  makeScoreboardRoundTexture,
  makeTabletCalmTexture,
  makeTabletTableTexture,
} from './scene2Textures';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

function makeRoundedBoxGeo(w: number, h: number, d: number, r: number): THREE.ExtrudeGeometry {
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
    bevelSegments: 2,
    steps: 1,
    bevelSize: 0.004,
    bevelThickness: 0.004,
  });
  g.translate(0, 0, -d / 2);
  return g;
}

function makeCableGeo(points: Vec3[], radius = 0.008): THREE.TubeGeometry {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
  return new THREE.TubeGeometry(curve, 18, radius, 6, false);
}

const CustomerToken3D: React.FC<{
  position: Vec3;
  color: string;
  headColor?: string;
  scale?: number;
  seated?: boolean;
}> = ({ position, color, headColor = PALETTE.aluminumLight, scale = 1, seated = false }) => {
  const torsoH = seated ? 0.34 : 0.44;
  const legH = seated ? 0.16 : 0.24;
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, legH / 2, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.075, 0.09, legH, 16]} />
        <meshStandardMaterial color={PALETTE.slateDark} roughness={0.62} metalness={0.18} />
      </mesh>
      <mesh position={[0, legH + torsoH / 2, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.092, 0.08, torsoH, 18]} />
        <meshStandardMaterial color={color} roughness={0.48} metalness={0.16} />
      </mesh>
      <mesh position={[0, legH + torsoH + 0.095, 0]} castShadow receiveShadow>
        <sphereGeometry args={[0.078, 18, 14]} />
        <meshStandardMaterial color={headColor} roughness={0.42} metalness={0.12} />
      </mesh>
    </group>
  );
};

export const QueueLane3D: React.FC<{
  visible: number;
  advance: number;
  frame: number;
}> = ({ visible, advance, frame }) => {
  if (visible <= 0.01) return null;

  const baseSlots: Vec3[] = [
    [-0.56, 0, 0.82],
    [-0.78, 0, 1.06],
    [-0.98, 0, 1.32],
    [-1.16, 0, 1.58],
    [-1.34, 0, 1.84],
  ];
  const tonePalette = [
    PALETTE.slateDeep,
    PALETTE.slateMid,
    PALETTE.accent,
    PALETTE.slateDeep,
    PALETTE.slateMid,
  ];

  return (
    <group position={[0, (1 - visible) * -0.15, 0]}>
      {[0, 1, 2].map((i) => {
        const sx = -0.36 - i * 0.34;
        const sz = 0.72 + i * 0.44;
        return (
          <group key={i} position={[sx, 0, sz]}>
            <mesh position={[0, 0.015, 0]} receiveShadow>
              <cylinderGeometry args={[0.065, 0.07, 0.03, 14]} />
              <meshStandardMaterial color={PALETTE.slateDark} roughness={0.45} metalness={0.6} />
            </mesh>
            <mesh position={[0, 0.34, 0]} castShadow>
              <cylinderGeometry args={[0.018, 0.018, 0.65, 12]} />
              <meshStandardMaterial color={PALETTE.aluminum} roughness={0.34} metalness={0.78} />
            </mesh>
          </group>
        );
      })}
      {[0, 1].map((i) => {
        const x1 = -0.36 - i * 0.34;
        const z1 = 0.72 + i * 0.44;
        const x2 = -0.36 - (i + 1) * 0.34;
        const z2 = 0.72 + (i + 1) * 0.44;
        const len = Math.hypot(x2 - x1, z2 - z1);
        const ang = Math.atan2(x2 - x1, z2 - z1);
        return (
          <mesh
            key={i}
            position={[(x1 + x2) / 2, 0.61, (z1 + z2) / 2]}
            rotation={[0, ang, 0]}
            castShadow
          >
            <boxGeometry args={[0.018, 0.036, len]} />
            <meshStandardMaterial color={PALETTE.accent} roughness={0.5} />
          </mesh>
        );
      })}

      {baseSlots.map((slot, idx) => {
        const shifted = idx - advance;
        if (shifted < -0.55) return null;
        const clampedSlot = Math.max(0, shifted);
        const i0 = Math.min(baseSlots.length - 1, Math.floor(clampedSlot));
        const i1 = Math.min(baseSlots.length - 1, i0 + 1);
        const frac = clampedSlot - i0;
        const px =
          shifted < 0
            ? baseSlots[0][0] + shifted * 0.45
            : baseSlots[i0][0] + (baseSlots[i1][0] - baseSlots[i0][0]) * frac;
        const pz =
          shifted < 0
            ? baseSlots[0][2] - shifted * 0.25
            : baseSlots[i0][2] + (baseSlots[i1][2] - baseSlots[i0][2]) * frac;
        const exitScale = shifted < 0 ? interpolate(shifted, [-0.55, 0], [0.05, 1], clamp) : 1;
        const bob = Math.abs(Math.sin(frame * 0.28 + idx * 1.1)) * 0.018 * (advance > 0.02 ? 1 : 0.35);
        return (
          <CustomerToken3D
            key={idx}
            position={[px, bob, pz]}
            color={tonePalette[idx]}
            headColor={idx === 2 ? PALETTE.paper : PALETTE.aluminumLight}
            scale={visible * exitScale}
          />
        );
      })}
    </group>
  );
};

export const PcKasirScene2Rig3D: React.FC<{
  mode: 'idle' | 'speed' | 'report';
  scanCount: number;
  scanSecs: number;
  scanFlash: number;
  reportStage: number;
  typingActive: boolean;
  receiptOut: number;
  badgeLift: number;
  wideFrameProgress: number;
  frame: number;
}> = ({
  mode,
  scanCount,
  scanSecs,
  scanFlash,
  reportStage,
  typingActive,
  receiptOut,
  badgeLift,
  wideFrameProgress,
  frame,
}) => {
  const speedTex = useMemo(
    () => makePcSpeedMonitorTexture(scanCount, scanSecs),
    [scanCount, scanSecs]
  );
  const reportTex = useMemo(
    () => makePcReportMonitorTexture(Math.max(0.2, reportStage / 5)),
    [reportStage]
  );
  const receiptTex = useMemo(() => makeReceiptTexture(), []);
  const badgeTex = useMemo(() => makeBadgeTexture('CEPAT', 'SCAN • KEYBOARD', false), []);
  const boxTexA = useMemo(() => makeBarcodeBoxTexture('SKU 01'), []);
  const boxTexB = useMemo(() => makeBarcodeBoxTexture('SKU 02'), []);
  const boxTexC = useMemo(() => makeBarcodeBoxTexture('SKU 03'), []);
  const boxTexes = [boxTexA, boxTexB, boxTexC];

  const cables = useMemo(
    () => [
      makeCableGeo([
        [-0.72, COUNTER_TOP_Y + 0.14, -0.22],
        [-0.72, COUNTER_TOP_Y + 0.05, -0.3],
        [-0.72, COUNTER_TOP_Y + 0.008, -0.35],
      ]),
      makeCableGeo([
        [-0.71, COUNTER_TOP_Y + 0.01, 0.21],
        [-0.5, COUNTER_TOP_Y + 0.01, 0.19],
        [-0.44, COUNTER_TOP_Y + 0.01, -0.18],
        [-0.69, COUNTER_TOP_Y + 0.01, -0.34],
      ]),
      makeCableGeo([
        [-0.98, COUNTER_TOP_Y + 0.08, -0.26],
        [-0.86, COUNTER_TOP_Y + 0.03, -0.32],
        [-0.75, COUNTER_TOP_Y + 0.008, -0.35],
      ]),
    ],
    []
  );

  const screenTex = mode === 'report' ? reportTex : speedTex;
  const badgeY = COUNTER_TOP_Y + 0.06 + (badgeLift - 1) * 0.12;
  const activeKeyRow = typingActive ? Math.floor(frame / 2) % 4 : -1;

  return (
    <group>
      {cables.map((geo, i) => (
        <mesh key={i} geometry={geo} castShadow>
          <meshStandardMaterial color={PALETTE.slateDark} roughness={0.75} metalness={0.2} />
        </mesh>
      ))}

      <group position={[-1.08, COUNTER_TOP_Y, -0.14]}>
        <mesh position={[0, 0.18, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.175, 0.36, 0.34]} />
          <meshStandardMaterial color={PALETTE.slateMid} roughness={0.42} metalness={0.45} />
        </mesh>
        <mesh position={[0, 0.18, 0.173]}>
          <boxGeometry args={[0.155, 0.33, 0.008]} />
          <meshStandardMaterial color={PALETTE.aluminum} roughness={0.36} metalness={0.62} />
        </mesh>
        {[0.08, 0.11, 0.14, 0.17, 0.2, 0.23].map((y) => (
          <mesh key={y} position={[0, y, 0.179]}>
            <boxGeometry args={[0.112, 0.012, 0.005]} />
            <meshStandardMaterial color={PALETTE.slateDark} roughness={0.75} />
          </mesh>
        ))}
        <mesh position={[-0.045, 0.3, 0.18]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.012, 0.012, 0.008, 16]} />
          <meshStandardMaterial
            color={mode !== 'idle' ? PALETTE.accentBright : PALETTE.aluminumLight}
            emissive={mode !== 'idle' ? PALETTE.accent : '#000000'}
            emissiveIntensity={mode !== 'idle' ? 0.55 : 0}
            roughness={0.3}
          />
        </mesh>
      </group>

      <group position={[-0.68, COUNTER_TOP_Y, -0.08]}>
        <mesh position={[0, 0.05, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.44, 0.1, 0.4]} />
          <meshStandardMaterial color={PALETTE.slateDeep} roughness={0.46} metalness={0.5} />
        </mesh>
        <mesh position={[0, 0.05, 0.203]}>
          <boxGeometry args={[0.41, 0.072, 0.008]} />
          <meshStandardMaterial color={PALETTE.slateMid} roughness={0.42} metalness={0.58} />
        </mesh>
        <mesh position={[0, 0.044, 0.212]}>
          <boxGeometry args={[0.12, 0.016, 0.014]} />
          <meshStandardMaterial color={PALETTE.aluminumLight} roughness={0.35} metalness={0.7} />
        </mesh>

        <group position={[0, 0.1, -0.03]} rotation={[0, mode === 'report' ? 0.05 : 0.14, 0]}>
          <mesh position={[0, 0.01, -0.02]} castShadow receiveShadow>
            <boxGeometry args={[0.19, 0.02, 0.16]} />
            <meshStandardMaterial color={PALETTE.aluminum} roughness={0.38} metalness={0.7} />
          </mesh>
          <mesh position={[0, 0.13, -0.07]} rotation={[0.18, 0, 0]} castShadow>
            <boxGeometry args={[0.052, 0.25, 0.028]} />
            <meshStandardMaterial color={PALETTE.aluminum} roughness={0.36} metalness={0.72} />
          </mesh>
          <group position={[0, 0.26, -0.02]} rotation={[-0.08, 0, 0]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[0.5, 0.32, 0.028]} />
              <meshStandardMaterial color={PALETTE.slateDeep} roughness={0.4} metalness={0.55} />
            </mesh>
            <mesh position={[0, 0, 0.0155]}>
              <planeGeometry args={[0.468, 0.285]} />
              <meshStandardMaterial
                map={screenTex}
                roughness={0.26}
                metalness={0.04}
                emissive={PALETTE.screenLight}
                emissiveMap={screenTex}
                emissiveIntensity={mode === 'report' ? 0.36 : 0.26}
              />
            </mesh>
            {wideFrameProgress > 0.02 && (
              <group scale={0.96 + 0.08 * wideFrameProgress}>
                {[
                  [-0.27, 0.175, 0],
                  [0.27, 0.175, Math.PI / 2],
                  [0.27, -0.175, Math.PI],
                  [-0.27, -0.175, -Math.PI / 2],
                ].map(([cx, cy, rz], i) => (
                  <group key={i} position={[cx, cy, 0.024]} rotation={[0, 0, rz]}>
                    <mesh position={[0.032, 0, 0]}>
                      <boxGeometry args={[0.072, 0.012, 0.012]} />
                      <meshStandardMaterial color={PALETTE.accent} roughness={0.35} />
                    </mesh>
                    <mesh position={[0, -0.032, 0]}>
                      <boxGeometry args={[0.012, 0.072, 0.012]} />
                      <meshStandardMaterial color={PALETTE.accent} roughness={0.35} />
                    </mesh>
                  </group>
                ))}
              </group>
            )}
          </group>
        </group>
      </group>

      <group position={[-0.71, COUNTER_TOP_Y, 0.28]} rotation={[0.07, 0.05, 0]}>
        <mesh position={[0, 0.012, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.35, 0.024, 0.128]} />
          <meshStandardMaterial color={PALETTE.slateDeep} roughness={0.48} metalness={0.4} />
        </mesh>
        {[0, 1, 2, 3].map((row) => {
          const pressed = row === activeKeyRow;
          return (
            <mesh
              key={row}
              position={[0, pressed ? 0.021 : 0.026, -0.036 + row * 0.024]}
              castShadow
            >
              <boxGeometry args={[0.325, 0.01, 0.018]} />
              <meshStandardMaterial
                color={pressed ? PALETTE.accentBright : row === 3 ? PALETTE.aluminum : PALETTE.slateMid}
                roughness={0.5}
              />
            </mesh>
          );
        })}
        <mesh
          position={[0.12, typingActive && frame % 6 < 2 ? 0.021 : 0.027, 0.012]}
        >
          <boxGeometry args={[0.048, 0.011, 0.018]} />
          <meshStandardMaterial color={PALETTE.accent} roughness={0.42} />
        </mesh>
      </group>

      <group position={[-0.45, COUNTER_TOP_Y, 0.27]}>
        <mesh position={[0, 0.016, 0]} scale={[1, 0.55, 1.55]} castShadow receiveShadow>
          <sphereGeometry args={[0.032, 18, 12]} />
          <meshStandardMaterial color={PALETTE.slateDeep} roughness={0.4} metalness={0.45} />
        </mesh>
      </group>

      <group position={[-0.36, COUNTER_TOP_Y, -0.15]}>
        <mesh position={[0, 0.068, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.135, 0.136, 0.165]} />
          <meshStandardMaterial color={PALETTE.slateDeep} roughness={0.46} metalness={0.38} />
        </mesh>
        <mesh position={[0, 0.137, 0.02]}>
          <boxGeometry args={[0.095, 0.008, 0.012]} />
          <meshStandardMaterial color={PALETTE.slateDark} roughness={0.85} />
        </mesh>
        <mesh
          position={[0, 0.158 + receiptOut * 0.055, 0.032]}
          rotation={[0.32, 0, 0]}
          castShadow
        >
          <boxGeometry args={[0.072, 0.05 + receiptOut * 0.11, 0.003]} />
          <meshStandardMaterial map={receiptTex} roughness={0.92} />
        </mesh>
      </group>

      <group position={[-1.02, COUNTER_TOP_Y, 0.23]} rotation={[0, 0.35, 0]}>
        <mesh position={[0, 0.01, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.09, 0.02, 0.11]} />
          <meshStandardMaterial color={PALETTE.aluminum} roughness={0.45} metalness={0.62} />
        </mesh>
        <mesh position={[0, 0.07, -0.025]} rotation={[-0.28, 0, 0]} castShadow>
          <boxGeometry args={[0.024, 0.13, 0.018]} />
          <meshStandardMaterial color={PALETTE.slateDeep} roughness={0.48} metalness={0.45} />
        </mesh>
        <group position={[0, 0.135, 0.018]} rotation={[0.45 + scanFlash * 0.14, 0, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.048, 0.056, 0.095]} />
            <meshStandardMaterial color={PALETTE.slateDeep} roughness={0.42} metalness={0.4} />
          </mesh>
          <mesh position={[0, -0.017, 0.048]}>
            <boxGeometry args={[0.038, 0.016, 0.008]} />
            <meshStandardMaterial
              color={scanFlash > 0.1 ? PALETTE.accentBright : PALETTE.accent}
              emissive={PALETTE.accentBright}
              emissiveIntensity={scanFlash * 1.4}
              roughness={0.3}
            />
          </mesh>
          {scanFlash > 0.08 && (
            <mesh position={[0, -0.017, 0.13]} rotation={[Math.PI / 2, 0, 0]}>
              <planeGeometry args={[0.068, 0.16]} />
              <meshBasicMaterial
                color={PALETTE.accentBright}
                transparent
                opacity={0.72 * scanFlash}
                side={THREE.DoubleSide}
              />
            </mesh>
          )}
        </group>
      </group>

      {mode === 'speed' &&
        [0, 1, 2].map((i) => {
          const t = ((scanCount + i * 0.34) % 3) / 3;
          const bx = interpolate(t, [0, 1], [-1.18, -0.94], clamp);
          const bz = 0.39;
          const popY = COUNTER_TOP_Y + 0.042 + Math.sin(t * Math.PI) * 0.012;
          return (
            <mesh
              key={i}
              position={[bx, popY, bz]}
              rotation={[0, 0.12 - i * 0.06, 0]}
              castShadow
              receiveShadow
            >
              <boxGeometry args={[0.084, 0.084, 0.084]} />
              <meshStandardMaterial map={boxTexes[i]} roughness={0.55} />
            </mesh>
          );
        })}

      {badgeLift > 0.01 && (
        <group position={[-0.7, badgeY + 0.02, 0.42]} rotation={[-0.36, 0, 0]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.42, 0.15, 0.02]} />
            <meshStandardMaterial color={PALETTE.slateDeep} roughness={0.4} metalness={0.42} />
          </mesh>
          <mesh position={[0, 0, 0.011]}>
            <planeGeometry args={[0.4, 0.138]} />
            <meshStandardMaterial map={badgeTex} roughness={0.42} />
          </mesh>
        </group>
      )}
    </group>
  );
};

export const TabletPosScene2Rig3D: React.FC<{
  mode: 'calm' | 'portable';
  tabStep: number;
  tapPulse: number;
  narrowProgress: number;
  liftProgress: number;
  calmCustomerVisible: number;
  cafeTableVisible: number;
  badgeText: [string, string];
  badgeLift: number;
  frame: number;
}> = ({
  mode,
  tabStep,
  tapPulse,
  narrowProgress,
  liftProgress,
  calmCustomerVisible,
  cafeTableVisible,
  badgeText,
  badgeLift,
  frame,
}) => {
  const tabletBodyGeo = useMemo(() => makeRoundedBoxGeo(0.38, 0.265, 0.016, 0.022), []);
  const calmTex = useMemo(() => makeTabletCalmTexture(tabStep), [tabStep]);
  const tableTex = useMemo(() => makeTabletTableTexture(), []);
  const rulerTex = useMemo(() => makeCompactRulerTexture(), []);
  const [badgeTitle, badgeSub] = badgeText;
  const badgeTex = useMemo(
    () => makeBadgeTexture(badgeTitle, badgeSub, true),
    [badgeTitle, badgeSub]
  );

  const dockPos: Vec3 = [0.64, COUNTER_TOP_Y + 0.245, 0.01];
  const tablePos: Vec3 = [0.78, 0.90, 1.12];
  const arcY = Math.sin(liftProgress * Math.PI) * 0.34;
  const tabletPos: Vec3 = [
    dockPos[0] + (tablePos[0] - dockPos[0]) * liftProgress,
    dockPos[1] + (tablePos[1] - dockPos[1]) * liftProgress + arcY,
    dockPos[2] + (tablePos[2] - dockPos[2]) * liftProgress,
  ];
  const tabletRotX = interpolate(liftProgress, [0, 1], [-0.24, -0.52], clamp);
  const tabletRotY = interpolate(liftProgress, [0, 1], [-0.14, 0.16], clamp);
  const badgeY = COUNTER_TOP_Y + 0.068 + (badgeLift - 1) * 0.12;
  const screenTex = mode === 'portable' && liftProgress > 0.3 ? tableTex : calmTex;

  return (
    <group>
      <group position={[0.64, COUNTER_TOP_Y, 0.02]}>
        <mesh position={[0, 0.01, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.2, 0.02, 0.18]} />
          <meshStandardMaterial color={PALETTE.aluminumLight} roughness={0.32} metalness={0.78} />
        </mesh>
        <mesh position={[0, 0.11, -0.055]} rotation={[0.34, 0, 0]} castShadow>
          <boxGeometry args={[0.06, 0.22, 0.018]} />
          <meshStandardMaterial color={PALETTE.aluminum} roughness={0.34} metalness={0.75} />
        </mesh>
      </group>

      <group position={tabletPos} rotation={[tabletRotX, tabletRotY, 0]}>
        <mesh geometry={tabletBodyGeo} castShadow receiveShadow>
          <meshStandardMaterial color={PALETTE.slateDeep} roughness={0.34} metalness={0.72} />
        </mesh>
        <mesh position={[0, 0, 0.0125]}>
          <planeGeometry args={[0.345, 0.236]} />
          <meshStandardMaterial
            map={screenTex}
            roughness={0.22}
            metalness={0.04}
            emissive={PALETTE.screenLight}
            emissiveMap={screenTex}
            emissiveIntensity={0.28}
          />
        </mesh>
        {tapPulse > 0.05 && (
          <mesh position={[0.1, -0.05, 0.018]} scale={0.5 + tapPulse * 0.9}>
            <ringGeometry args={[0.032, 0.044, 24]} />
            <meshBasicMaterial
              color={PALETTE.accentBright}
              transparent
              opacity={(1 - tapPulse) * 0.9}
            />
          </mesh>
        )}
      </group>

      <group position={[0.96, COUNTER_TOP_Y, 0.08]}>
        <mesh position={[0, 0.036, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.105, 0.072, 0.115]} />
          <meshStandardMaterial color={PALETTE.paper} roughness={0.42} metalness={0.1} />
        </mesh>
        <mesh position={[0, 0.073, 0.015]}>
          <boxGeometry args={[0.072, 0.006, 0.01]} />
          <meshStandardMaterial color={PALETTE.slateDeep} roughness={0.85} />
        </mesh>
      </group>

      <group position={[0.42, COUNTER_TOP_Y, 0.21]} rotation={[-0.04, 0.18, 0]}>
        <mesh position={[0, 0.012, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.072, 0.024, 0.108]} />
          <meshStandardMaterial color={PALETTE.paper} roughness={0.38} metalness={0.15} />
        </mesh>
        <mesh position={[0, 0.026, -0.01]}>
          <boxGeometry args={[0.056, 0.005, 0.056]} />
          <meshStandardMaterial color={PALETTE.slateMid} roughness={0.5} />
        </mesh>
      </group>

      {narrowProgress > 0.02 && (
        <group>
          {[-0.38, 0.42].map((dx, i) => (
            <mesh
              key={i}
              position={[0.64 + dx, COUNTER_TOP_Y + 0.14 * narrowProgress, 0.08]}
              castShadow
            >
              <boxGeometry args={[0.026, 0.28 * narrowProgress, 0.46]} />
              <meshStandardMaterial color={PALETTE.aluminum} roughness={0.38} metalness={0.62} />
            </mesh>
          ))}
          <group
            position={[0.66, COUNTER_TOP_Y + 0.036, 0.4]}
            rotation={[-0.42, 0, 0]}
            scale={[narrowProgress, narrowProgress, 1]}
          >
            <mesh castShadow>
              <boxGeometry args={[0.62, 0.09, 0.014]} />
              <meshStandardMaterial color={PALETTE.slateDeep} roughness={0.4} />
            </mesh>
            <mesh position={[0, 0, 0.0085]}>
              <planeGeometry args={[0.6, 0.082]} />
              <meshStandardMaterial map={rulerTex} roughness={0.4} />
            </mesh>
          </group>
        </group>
      )}

      {calmCustomerVisible > 0.02 && (
        <CustomerToken3D
          position={[0.74, Math.sin(frame * 0.09) * 0.008, 0.88]}
          color={PALETTE.slateMid}
          headColor={PALETTE.paper}
          scale={calmCustomerVisible}
        />
      )}

      {cafeTableVisible > 0.02 && (
        <group
          position={[0.84, (1 - cafeTableVisible) * -0.22, 1.18]}
          scale={0.75 + 0.25 * cafeTableVisible}
        >
          <mesh position={[0, 0.018, 0]} receiveShadow>
            <cylinderGeometry args={[0.2, 0.22, 0.036, 24]} />
            <meshStandardMaterial color={PALETTE.slateDark} roughness={0.46} metalness={0.58} />
          </mesh>
          <mesh position={[0, 0.34, 0]} castShadow>
            <cylinderGeometry args={[0.028, 0.032, 0.64, 16]} />
            <meshStandardMaterial color={PALETTE.slateDeep} roughness={0.42} metalness={0.62} />
          </mesh>
          <mesh position={[0, 0.66, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.28, 0.28, 0.034, 32]} />
            <meshStandardMaterial color={PALETTE.paper} roughness={0.52} metalness={0.08} />
          </mesh>
          <mesh position={[0.11, 0.684, -0.05]} castShadow>
            <cylinderGeometry args={[0.048, 0.042, 0.012, 18]} />
            <meshStandardMaterial color={PALETTE.white} roughness={0.3} />
          </mesh>
          <mesh position={[0.11, 0.712, -0.05]} castShadow>
            <cylinderGeometry args={[0.028, 0.024, 0.048, 16]} />
            <meshStandardMaterial color={PALETTE.slateDeep} roughness={0.32} />
          </mesh>
          <group position={[0.3, 0, 0.04]}>
            <mesh position={[0, 0.22, 0]} castShadow>
              <cylinderGeometry args={[0.12, 0.12, 0.03, 20]} />
              <meshStandardMaterial color={PALETTE.slateMid} roughness={0.48} />
            </mesh>
            <mesh position={[0, 0.11, 0]} castShadow>
              <cylinderGeometry args={[0.022, 0.024, 0.22, 12]} />
              <meshStandardMaterial color={PALETTE.aluminum} roughness={0.36} metalness={0.7} />
            </mesh>
          </group>
          <CustomerToken3D
            position={[0.3, 0.22, 0.04]}
            color={PALETTE.accent}
            headColor={PALETTE.paper}
            scale={0.86}
            seated
          />
        </group>
      )}

      {badgeLift > 0.01 && (
        <group
          position={[
            mode === 'portable' ? 0.8 : 0.66,
            mode === 'portable' ? 0.56 + badgeLift * 0.08 : badgeY + 0.02,
            mode === 'portable' ? 1.48 : 0.36,
          ]}
          rotation={[-0.32, 0, 0]}
        >
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.44, 0.155, 0.02]} />
            <meshStandardMaterial color={PALETTE.accent} roughness={0.42} metalness={0.18} />
          </mesh>
          <mesh position={[0, 0, 0.011]}>
            <planeGeometry args={[0.42, 0.144]} />
            <meshStandardMaterial map={badgeTex} roughness={0.42} />
          </mesh>
        </group>
      )}
    </group>
  );
};

export const VsScoreboardScene2Gantry3D: React.FC<{
  pcScore: number;
  tabScore: number;
  activeRound: number;
  doneRounds: number;
  subLabel: string;
  flashSide: 'none' | 'pc' | 'tab';
  flashStrength: number;
}> = ({ pcScore, tabScore, activeRound, doneRounds, subLabel, flashSide, flashStrength }) => {
  const vsTex = useMemo(() => makeVsPlaqueTexture(), []);
  const flashOn = flashStrength > 0.2 ? 1 : 0;
  const scoreTex = useMemo(
    () =>
      makeScoreboardRoundTexture(
        pcScore,
        tabScore,
        activeRound,
        doneRounds,
        subLabel,
        flashSide,
        flashOn
      ),
    [pcScore, tabScore, activeRound, doneRounds, subLabel, flashSide, flashOn]
  );

  const boardScale = 1 + flashStrength * 0.05;

  return (
    <group position={[0, 0, -0.18]}>
      <mesh position={[0, COUNTER_TOP_Y + 0.02, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.44, 0.04, 0.26]} />
        <meshStandardMaterial color={PALETTE.slateDeep} roughness={0.42} metalness={0.58} />
      </mesh>

      {[-0.165, 0.165].map((x) => (
        <mesh key={x} position={[x, COUNTER_TOP_Y + 0.54, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.048, 1.04, 0.056]} />
          <meshStandardMaterial color={PALETTE.aluminum} roughness={0.34} metalness={0.78} />
        </mesh>
      ))}

      <group position={[0, COUNTER_TOP_Y + 0.46, 0.04]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.52, 0.46, 0.072]} />
          <meshStandardMaterial color={PALETTE.slateDeep} roughness={0.38} metalness={0.5} />
        </mesh>
        <mesh position={[0, 0, 0.0375]}>
          <planeGeometry args={[0.48, 0.42]} />
          <meshStandardMaterial map={vsTex} roughness={0.42} metalness={0.12} />
        </mesh>
      </group>

      <group position={[0, COUNTER_TOP_Y + 1.02, 0.05]} scale={[boardScale, boardScale, 1]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[1.16, 0.4, 0.09]} />
          <meshStandardMaterial color={PALETTE.slateDeep} roughness={0.38} metalness={0.48} />
        </mesh>
        <mesh position={[0, 0, 0.0465]}>
          <planeGeometry args={[1.12, 0.372]} />
          <meshStandardMaterial map={scoreTex} roughness={0.36} metalness={0.08} />
        </mesh>
      </group>
    </group>
  );
};
