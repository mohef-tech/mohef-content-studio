import React, { useMemo } from 'react';
import * as THREE from 'three';
import { interpolate } from 'remotion';
import { COUNTER_TOP_Y, PALETTE } from './constants';
import { makeBadgeTexture, makeReceiptTexture } from './textures';
import {
  makeCalendarTexture,
  makeCostBlockTexture,
  makePcSummaryScreenTexture,
  makeTabletSummaryScreenTexture,
} from './scene4Textures';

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

export const BackgroundQueue3D: React.FC<{
  visible: number;
  frame: number;
}> = ({ visible, frame }) => {
  if (visible <= 0.02) return null;

  const people = [
    { offset: 0, color: PALETTE.slateDeep, head: PALETTE.aluminumLight },
    { offset: 0.58, color: PALETTE.accent, head: PALETTE.paper },
    { offset: 1.16, color: PALETTE.slateMid, head: PALETTE.aluminumLight },
    { offset: 1.74, color: PALETTE.slateDeep, head: PALETTE.paper },
    { offset: 2.32, color: PALETTE.slateMid, head: PALETTE.aluminumLight },
    { offset: 2.9, color: PALETTE.accent, head: PALETTE.paper },
  ];

  const loopSpan = 3.5;
  const travel = (frame * 0.016) % loopSpan;

  return (
    <group position={[0, (1 - visible) * -0.25, -1.32]}>
      <mesh position={[0, 0.26, 0]} receiveShadow>
        <boxGeometry args={[4.4, 0.52, 0.68]} />
        <meshStandardMaterial color={PALETTE.concreteWall} roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.53, 0.33]} receiveShadow>
        <boxGeometry args={[4.4, 0.04, 0.04]} />
        <meshStandardMaterial color={PALETTE.slateMid} roughness={0.48} metalness={0.45} />
      </mesh>
      <mesh position={[0, 0.86, 0.28]} castShadow>
        <boxGeometry args={[3.8, 0.026, 0.026]} />
        <meshStandardMaterial color={PALETTE.aluminum} roughness={0.35} metalness={0.75} />
      </mesh>
      {[-1.6, -0.8, 0, 0.8, 1.6].map((px) => (
        <mesh key={px} position={[px, 0.69, 0.28]} castShadow>
          <cylinderGeometry args={[0.018, 0.022, 0.34, 12]} />
          <meshStandardMaterial color={PALETTE.slateDeep} roughness={0.45} metalness={0.55} />
        </mesh>
      ))}

      {people.map((p, idx) => {
        const rawX = ((p.offset + travel) % loopSpan) - loopSpan / 2;
        const bob = Math.abs(Math.sin(frame * 0.26 + idx * 1.3)) * 0.024;
        const edgeFade = interpolate(Math.abs(rawX), [1.35, 1.72], [1, 0.01], clamp);
        return (
          <group key={idx} position={[rawX, 0.52 + bob, 0]} scale={visible * edgeFade}>
            <mesh position={[0, 0.15, 0]} castShadow>
              <cylinderGeometry args={[0.068, 0.082, 0.3, 14]} />
              <meshStandardMaterial color={PALETTE.slateDark} roughness={0.62} />
            </mesh>
            <mesh position={[0, 0.54, 0]} castShadow>
              <cylinderGeometry args={[0.088, 0.074, 0.48, 16]} />
              <meshStandardMaterial color={p.color} roughness={0.48} />
            </mesh>
            <mesh position={[0, 0.88, 0]} castShadow>
              <sphereGeometry args={[0.076, 16, 12]} />
              <meshStandardMaterial color={p.head} roughness={0.42} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

export const CostScale3D: React.FC<{
  deploy: number;
  tiltAngle: number;
  year: number;
  tabletDrops: number;
  pcDrops: number;
  yearFlipPulse: number;
  leftDropProgress: number[];
  rightDropProgress: number[];
}> = ({
  deploy,
  tiltAngle,
  year,
  tabletDrops,
  pcDrops,
  yearFlipPulse,
  leftDropProgress,
  rightDropProgress,
}) => {
  const calTex = useMemo(() => makeCalendarTexture(year), [year]);
  const pcInitTex = useMemo(() => makeCostBlockTexture('PC AWAL', 'MODAL', false), []);
  const pcPartTex = useMemo(() => makeCostBlockTexture('+PART', 'RINGAN', false), []);
  const tabInitTex = useMemo(() => makeCostBlockTexture('UNIT 1', 'MURAH', false), []);
  const tabRepTex = useMemo(() => makeCostBlockTexture('+GANTI', 'UNIT', true), []);

  if (deploy <= 0.01) return null;

  const armLen = 0.37;
  const rodLen = 0.15;
  const scaleY = COUNTER_TOP_Y - (1 - deploy) * 0.42;

  return (
    <group position={[0, scaleY, 0.22]} scale={[deploy, deploy, deploy]}>
      <mesh position={[0, 0.015, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.3, 0.03, 0.2]} />
        <meshStandardMaterial color={PALETTE.slateDeep} roughness={0.42} metalness={0.58} />
      </mesh>
      <mesh position={[0, 0.19, -0.02]} castShadow receiveShadow>
        <cylinderGeometry args={[0.022, 0.03, 0.34, 18]} />
        <meshStandardMaterial color={PALETTE.aluminum} roughness={0.32} metalness={0.78} />
      </mesh>
      <mesh position={[0, 0.355, -0.02]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.034, 0.034, 0.044, 18]} />
        <meshStandardMaterial color={PALETTE.accent} roughness={0.35} metalness={0.3} />
      </mesh>

      <group position={[0, 0.355, -0.02]} rotation={[0, 0, tiltAngle]}>
        <mesh castShadow>
          <boxGeometry args={[0.8, 0.024, 0.032]} />
          <meshStandardMaterial color={PALETTE.aluminumLight} roughness={0.28} metalness={0.82} />
        </mesh>

        <group position={[-armLen, 0, 0]} rotation={[0, 0, -tiltAngle]}>
          <mesh position={[0, -rodLen / 2, 0]}>
            <cylinderGeometry args={[0.008, 0.008, rodLen, 10]} />
            <meshStandardMaterial color={PALETTE.slateMid} metalness={0.65} roughness={0.35} />
          </mesh>
          <mesh position={[0, -rodLen, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.25, 0.02, 0.2]} />
            <meshStandardMaterial color={PALETTE.slateDeep} roughness={0.42} metalness={0.55} />
          </mesh>

          <group position={[0, -rodLen + 0.052, 0]}>
            <mesh castShadow>
              <boxGeometry args={[0.2, 0.084, 0.14]} />
              <meshStandardMaterial color={PALETTE.slateMid} roughness={0.42} metalness={0.35} />
            </mesh>
            <mesh position={[0, 0, 0.071]}>
              <planeGeometry args={[0.184, 0.074]} />
              <meshStandardMaterial map={pcInitTex} roughness={0.4} />
            </mesh>
          </group>

          {[0, 1].map((idx) => {
            if (idx >= pcDrops) return null;
            const prog = leftDropProgress[idx] ?? 1;
            const targetY = -rodLen + 0.11 + idx * 0.034;
            const dropY = targetY + (1 - prog) * 0.24;
            return (
              <group key={idx} position={[0, dropY, 0]} scale={0.4 + 0.6 * prog}>
                <mesh castShadow>
                  <boxGeometry args={[0.17, 0.028, 0.12]} />
                  <meshStandardMaterial color="#16A34A" roughness={0.38} metalness={0.25} />
                </mesh>
                <mesh position={[0, 0, 0.061]}>
                  <planeGeometry args={[0.156, 0.024]} />
                  <meshStandardMaterial map={pcPartTex} roughness={0.4} />
                </mesh>
              </group>
            );
          })}
        </group>

        <group position={[armLen, 0, 0]} rotation={[0, 0, -tiltAngle]}>
          <mesh position={[0, -rodLen / 2, 0]}>
            <cylinderGeometry args={[0.008, 0.008, rodLen, 10]} />
            <meshStandardMaterial color={PALETTE.slateMid} metalness={0.65} roughness={0.35} />
          </mesh>
          <mesh position={[0, -rodLen, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.25, 0.02, 0.2]} />
            <meshStandardMaterial color={PALETTE.slateDeep} roughness={0.42} metalness={0.55} />
          </mesh>

          <group position={[0, -rodLen + 0.036, 0]}>
            <mesh castShadow>
              <boxGeometry args={[0.18, 0.052, 0.13]} />
              <meshStandardMaterial color={PALETTE.aluminum} roughness={0.38} metalness={0.5} />
            </mesh>
            <mesh position={[0, 0, 0.066]}>
              <planeGeometry args={[0.168, 0.044]} />
              <meshStandardMaterial map={tabInitTex} roughness={0.4} />
            </mesh>
          </group>

          {[0, 1, 2].map((idx) => {
            if (idx >= tabletDrops) return null;
            const prog = rightDropProgress[idx] ?? 1;
            const targetY = -rodLen + 0.095 + idx * 0.062;
            const dropY = targetY + (1 - prog) * 0.28;
            return (
              <group key={idx} position={[0, dropY, 0]} scale={0.4 + 0.6 * prog}>
                <mesh castShadow>
                  <boxGeometry args={[0.19, 0.056, 0.135]} />
                  <meshStandardMaterial color={PALETTE.accent} roughness={0.38} metalness={0.2} />
                </mesh>
                <mesh position={[0, 0, 0.069]}>
                  <planeGeometry args={[0.176, 0.048]} />
                  <meshStandardMaterial map={tabRepTex} roughness={0.4} />
                </mesh>
              </group>
            );
          })}
        </group>
      </group>

      <group
        position={[0, 0.092, 0.15]}
        rotation={[-0.36 + yearFlipPulse * 0.22, 0, 0]}
        scale={1 + yearFlipPulse * 0.08}
      >
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.21, 0.175, 0.034]} />
          <meshStandardMaterial color={PALETTE.slateDeep} roughness={0.4} metalness={0.45} />
        </mesh>
        <mesh position={[0, 0, 0.0185]}>
          <planeGeometry args={[0.192, 0.158]} />
          <meshStandardMaterial map={calTex} roughness={0.36} />
        </mesh>
      </group>
    </group>
  );
};

export const PcKasirScene4Rig3D: React.FC<{
  offsetX: number;
  phase: 'cost' | 'coexist';
  badgeText: [string, string];
  badgeLift: number;
}> = ({ offsetX, phase, badgeText, badgeLift }) => {
  const screenTex = useMemo(() => makePcSummaryScreenTexture(phase), [phase]);
  const receiptTex = useMemo(() => makeReceiptTexture(), []);
  const [bTitle, bSub] = badgeText;
  const badgeTex = useMemo(() => makeBadgeTexture(bTitle, bSub, false), [bTitle, bSub]);

  return (
    <group position={[offsetX, 0, 0]}>
      <group position={[-1.08, COUNTER_TOP_Y, -0.14]}>
        <mesh position={[0, 0.18, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.175, 0.36, 0.34]} />
          <meshStandardMaterial color={PALETTE.slateMid} roughness={0.42} metalness={0.45} />
        </mesh>
        <mesh position={[0, 0.18, 0.173]}>
          <boxGeometry args={[0.155, 0.33, 0.008]} />
          <meshStandardMaterial color={PALETTE.aluminum} roughness={0.36} metalness={0.62} />
        </mesh>
        <mesh position={[-0.045, 0.3, 0.18]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.012, 0.012, 0.008, 16]} />
          <meshStandardMaterial
            color="#4ADE80"
            emissive="#22C55E"
            emissiveIntensity={0.75}
          />
        </mesh>
      </group>

      <group position={[-0.68, COUNTER_TOP_Y, -0.08]}>
        <mesh position={[0, 0.05, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.44, 0.1, 0.4]} />
          <meshStandardMaterial color={PALETTE.slateDeep} roughness={0.46} metalness={0.5} />
        </mesh>
        <group position={[0, 0.1, -0.03]} rotation={[0, phase === 'coexist' ? 0.06 : 0.14, 0]}>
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
                emissiveIntensity={0.32}
              />
            </mesh>
          </group>
        </group>
      </group>

      <group position={[-0.71, COUNTER_TOP_Y, 0.32]} rotation={[0.07, 0.05, 0]}>
        <mesh position={[0, 0.012, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.35, 0.024, 0.128]} />
          <meshStandardMaterial color={PALETTE.slateDeep} roughness={0.48} metalness={0.4} />
        </mesh>
      </group>

      <group position={[-0.36, COUNTER_TOP_Y, -0.15]}>
        <mesh position={[0, 0.068, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.135, 0.136, 0.165]} />
          <meshStandardMaterial color={PALETTE.slateDeep} roughness={0.46} metalness={0.38} />
        </mesh>
        <mesh position={[0, 0.175, 0.032]} rotation={[0.28, 0, 0]} castShadow>
          <boxGeometry args={[0.072, 0.08, 0.003]} />
          <meshStandardMaterial map={receiptTex} roughness={0.92} />
        </mesh>
      </group>

      {badgeLift > 0.01 && (
        <group
          position={[-0.72, COUNTER_TOP_Y + 0.66 + (badgeLift - 1) * 0.06, -0.02]}
          rotation={[0, 0.08, 0]}
        >
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.48, 0.155, 0.02]} />
            <meshStandardMaterial color={PALETTE.slateDeep} roughness={0.4} metalness={0.42} />
          </mesh>
          <mesh position={[0, 0, 0.011]}>
            <planeGeometry args={[0.46, 0.144]} />
            <meshStandardMaterial map={badgeTex} roughness={0.42} />
          </mesh>
        </group>
      )}
    </group>
  );
};

export const TabletPosScene4Rig3D: React.FC<{
  offsetX: number;
  phase: 'cost' | 'coexist';
  badgeText: [string, string];
  badgeLift: number;
  accentBadge: boolean;
}> = ({ offsetX, phase, badgeText, badgeLift, accentBadge }) => {
  const tabletBodyGeo = useMemo(() => makeRoundedBoxGeo(0.38, 0.265, 0.016, 0.022), []);
  const screenTex = useMemo(() => makeTabletSummaryScreenTexture(phase), [phase]);
  const [bTitle, bSub] = badgeText;
  const badgeTex = useMemo(
    () => makeBadgeTexture(bTitle, bSub, accentBadge),
    [bTitle, bSub, accentBadge]
  );

  return (
    <group position={[offsetX, 0, 0]}>
      <group position={[0.64, COUNTER_TOP_Y, 0.02]}>
        <mesh position={[0, 0.01, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.2, 0.02, 0.18]} />
          <meshStandardMaterial color={PALETTE.aluminumLight} roughness={0.32} metalness={0.78} />
        </mesh>
        <mesh position={[0, 0.11, -0.055]} rotation={[0.34, 0, 0]} castShadow>
          <boxGeometry args={[0.06, 0.22, 0.018]} />
          <meshStandardMaterial color={PALETTE.aluminum} roughness={0.34} metalness={0.75} />
        </mesh>
        <group
          position={[0, 0.245, -0.01]}
          rotation={[-0.24, phase === 'coexist' ? -0.06 : -0.14, 0]}
        >
          <mesh geometry={tabletBodyGeo} castShadow receiveShadow>
            <meshStandardMaterial color={PALETTE.slateDeep} roughness={0.32} metalness={0.74} />
          </mesh>
          <mesh position={[0, 0, 0.0125]}>
            <planeGeometry args={[0.345, 0.236]} />
            <meshStandardMaterial
              map={screenTex}
              roughness={0.22}
              metalness={0.05}
              emissive={PALETTE.screenLight}
              emissiveMap={screenTex}
              emissiveIntensity={0.32}
            />
          </mesh>
        </group>
      </group>

      <group position={[0.96, COUNTER_TOP_Y, 0.08]}>
        <mesh position={[0, 0.036, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.105, 0.072, 0.115]} />
          <meshStandardMaterial color={PALETTE.paper} roughness={0.42} metalness={0.1} />
        </mesh>
        <mesh position={[0.032, 0.055, 0.059]}>
          <sphereGeometry args={[0.007, 10, 10]} />
          <meshStandardMaterial color="#4ADE80" emissive="#22C55E" emissiveIntensity={0.8} />
        </mesh>
      </group>

      {badgeLift > 0.01 && (
        <group
          position={[0.66, COUNTER_TOP_Y + 0.66 + (badgeLift - 1) * 0.06, -0.02]}
          rotation={[0, -0.08, 0]}
        >
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.48, 0.155, 0.02]} />
            <meshStandardMaterial
              color={accentBadge ? PALETTE.accent : PALETTE.slateDeep}
              roughness={0.42}
              metalness={0.18}
            />
          </mesh>
          <mesh position={[0, 0, 0.011]}>
            <planeGeometry args={[0.46, 0.144]} />
            <meshStandardMaterial map={badgeTex} roughness={0.42} />
          </mesh>
        </group>
      )}
    </group>
  );
};
