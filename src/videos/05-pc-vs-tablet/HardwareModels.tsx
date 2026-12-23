import React, { useMemo } from 'react';
import * as THREE from 'three';
import { Easing, interpolate } from 'remotion';
import { COUNTER_TOP_Y, PALETTE, Vec3 } from './constants';
import {
  makeBadgeTexture,
  makeBenchtopTexture,
  makeConcreteTexture,
  makePcMonitorTexture,
  makeReceiptTexture,
  makeScoreboardTexture,
  makeTabletScreenTexture,
  makeVsPlaqueTexture,
} from './textures';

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

function makeQuestionMarkGeo(): THREE.ExtrudeGeometry {
  const g = new THREE.ExtrudeGeometry(
    (() => {
      const s = new THREE.Shape();
      s.moveTo(-0.14, 0.16);
      s.bezierCurveTo(-0.14, 0.34, 0.18, 0.34, 0.18, 0.15);
      s.bezierCurveTo(0.18, 0.04, 0.06, -0.01, 0.06, -0.10);
      s.lineTo(0.06, -0.14);
      s.lineTo(-0.04, -0.14);
      s.lineTo(-0.04, -0.06);
      s.bezierCurveTo(-0.04, 0.03, 0.07, 0.06, 0.07, 0.14);
      s.bezierCurveTo(0.07, 0.22, -0.04, 0.23, -0.04, 0.15);
      s.closePath();
      return s;
    })(),
    {
      depth: 0.075,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: 0.01,
      bevelSegments: 2,
    }
  );
  g.translate(0, 0, -0.0375);
  return g;
}

function makeCableGeo(points: Vec3[], radius = 0.008): THREE.TubeGeometry {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
  return new THREE.TubeGeometry(curve, 18, radius, 6, false);
}

export const DeskArena3D: React.FC = () => {
  const floorTex = useMemo(() => makeConcreteTexture(PALETTE.concreteMid, 4, 4), []);
  const wallTex = useMemo(() => makeConcreteTexture(PALETTE.concreteWall, 3, 2), []);
  const topTex = useMemo(() => makeBenchtopTexture(), []);

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[14, 14]} />
        <meshStandardMaterial map={floorTex} roughness={0.92} metalness={0.04} />
      </mesh>

      <mesh position={[0, 0.006, 0.62]} receiveShadow>
        <boxGeometry args={[3.4, 0.012, 0.035]} />
        <meshStandardMaterial color={PALETTE.slateDeep} roughness={0.5} metalness={0.5} />
      </mesh>

      <mesh position={[0, 2.5, -2.1]} receiveShadow>
        <planeGeometry args={[10, 6]} />
        <meshStandardMaterial map={wallTex} roughness={0.9} metalness={0.02} />
      </mesh>

      {[-1.55, -0.78, 0, 0.78, 1.55].map((x) => (
        <mesh key={x} position={[x, 2.2, -2.06]} receiveShadow>
          <boxGeometry args={[0.02, 4.4, 0.04]} />
          <meshStandardMaterial color={PALETTE.aluminum} roughness={0.75} metalness={0.18} />
        </mesh>
      ))}

      <mesh position={[0, 0.04, 0]} receiveShadow castShadow>
        <boxGeometry args={[2.38, 0.08, 0.84]} />
        <meshStandardMaterial color={PALETTE.aluminum} roughness={0.45} metalness={0.62} />
      </mesh>

      <mesh position={[0, 0.45, -0.02]} receiveShadow castShadow>
        <boxGeometry args={[2.42, 0.76, 0.88]} />
        <meshStandardMaterial color={PALETTE.slateDeep} roughness={0.56} metalness={0.22} />
      </mesh>

      {[-0.96, -0.48, 0, 0.48, 0.96].map((x) => (
        <mesh key={x} position={[x, 0.45, 0.426]} receiveShadow>
          <boxGeometry args={[0.024, 0.7, 0.02]} />
          <meshStandardMaterial color={PALETTE.aluminum} roughness={0.48} metalness={0.48} />
        </mesh>
      ))}

      <mesh position={[0, 0.81, 0.435]} receiveShadow>
        <boxGeometry args={[2.42, 0.022, 0.025]} />
        <meshStandardMaterial color={PALETTE.aluminumLight} roughness={0.35} metalness={0.72} />
      </mesh>

      <mesh position={[0, COUNTER_TOP_Y - 0.035, 0.02]} receiveShadow castShadow>
        <boxGeometry args={[2.5, 0.07, 0.96]} />
        <meshStandardMaterial color={PALETTE.slateMid} roughness={0.42} metalness={0.45} />
      </mesh>

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, COUNTER_TOP_Y + 0.001, 0.02]} receiveShadow>
        <planeGeometry args={[2.48, 0.94]} />
        <meshStandardMaterial map={topTex} roughness={0.48} metalness={0.35} />
      </mesh>

      <mesh position={[-0.72, COUNTER_TOP_Y + 0.005, -0.35]}>
        <cylinderGeometry args={[0.032, 0.032, 0.01, 18]} />
        <meshStandardMaterial color={PALETTE.slateDeep} roughness={0.6} metalness={0.4} />
      </mesh>
    </group>
  );
};

export const PcKasirRig3D: React.FC<{ active: boolean; receiptOut: number; badgeLift: number }> = ({
  active,
  receiptOut,
  badgeLift,
}) => {
  const screenTex = useMemo(() => makePcMonitorTexture(active), [active]);
  const receiptTex = useMemo(() => makeReceiptTexture(), []);
  const badgeTex = useMemo(() => makeBadgeTexture('LENGKAP', 'LAN • USB • CEPAT', false), []);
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

  const badgeY = COUNTER_TOP_Y + 0.06 + (badgeLift - 1) * 0.12;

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
            color={active ? PALETTE.accentBright : PALETTE.aluminumLight}
            emissive={active ? PALETTE.accent : '#000000'}
            emissiveIntensity={active ? 0.55 : 0}
            roughness={0.3}
          />
        </mesh>
        {[0.01, 0.032, 0.054].map((x) => (
          <mesh key={x} position={[x, 0.3, 0.18]}>
            <boxGeometry args={[0.014, 0.007, 0.004]} />
            <meshStandardMaterial color={PALETTE.slateDark} roughness={0.5} metalness={0.7} />
          </mesh>
        ))}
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
        <mesh position={[0.15, 0.054, 0.21]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.012, 0.012, 0.012, 16]} />
          <meshStandardMaterial color={PALETTE.aluminumLight} roughness={0.28} metalness={0.85} />
        </mesh>

        <group position={[0, 0.1, -0.03]} rotation={[0, 0.14, 0]}>
          <mesh position={[0, 0.01, -0.02]} castShadow receiveShadow>
            <boxGeometry args={[0.19, 0.02, 0.16]} />
            <meshStandardMaterial color={PALETTE.aluminum} roughness={0.38} metalness={0.7} />
          </mesh>
          <mesh position={[0, 0.13, -0.07]} rotation={[0.18, 0, 0]} castShadow>
            <boxGeometry args={[0.052, 0.25, 0.028]} />
            <meshStandardMaterial color={PALETTE.aluminum} roughness={0.36} metalness={0.72} />
          </mesh>
          <group position={[0, 0.26, -0.02]} rotation={[-0.1, 0, 0]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[0.5, 0.32, 0.028]} />
              <meshStandardMaterial color={PALETTE.slateDeep} roughness={0.4} metalness={0.55} />
            </mesh>
            <mesh position={[0, 0, 0.0155]}>
              <planeGeometry args={[0.468, 0.285]} />
              <meshStandardMaterial
                map={screenTex}
                roughness={0.28}
                metalness={0.05}
                emissive={PALETTE.screenLight}
                emissiveMap={screenTex}
                emissiveIntensity={active ? 0.28 : 0.18}
              />
            </mesh>
          </group>
        </group>
      </group>

      <group position={[-0.71, COUNTER_TOP_Y, 0.28]} rotation={[0.07, 0.05, 0]}>
        <mesh position={[0, 0.012, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.35, 0.024, 0.128]} />
          <meshStandardMaterial color={PALETTE.slateDeep} roughness={0.48} metalness={0.4} />
        </mesh>
        {[0, 1, 2, 3].map((row) => (
          <mesh key={row} position={[0, 0.026, -0.036 + row * 0.024]} castShadow>
            <boxGeometry args={[0.325, 0.01, 0.018]} />
            <meshStandardMaterial
              color={row === 3 ? PALETTE.aluminum : PALETTE.slateMid}
              roughness={0.55}
            />
          </mesh>
        ))}
        <mesh position={[0.12, 0.027, 0.012]}>
          <boxGeometry args={[0.048, 0.011, 0.018]} />
          <meshStandardMaterial color={PALETTE.accent} roughness={0.45} />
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
          position={[0, 0.16 + receiptOut * 0.04, 0.032]}
          rotation={[0.32, 0, 0]}
          castShadow
        >
          <boxGeometry args={[0.072, 0.06 + receiptOut * 0.08, 0.003]} />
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
        <mesh position={[0, 0.135, 0.018]} rotation={[0.45, 0, 0]} castShadow>
          <boxGeometry args={[0.048, 0.056, 0.095]} />
          <meshStandardMaterial color={PALETTE.slateDeep} roughness={0.42} metalness={0.4} />
        </mesh>
        <mesh position={[0, 0.118, 0.058]} rotation={[0.45, 0, 0]}>
          <boxGeometry args={[0.038, 0.016, 0.008]} />
          <meshStandardMaterial color={PALETTE.accent} roughness={0.35} />
        </mesh>
      </group>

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

export const TabletPosRig3D: React.FC<{
  highlight: boolean;
  badgeLift: number;
  tiltPulse: number;
}> = ({ highlight, badgeLift, tiltPulse }) => {
  const tabletBodyGeo = useMemo(() => makeRoundedBoxGeo(0.38, 0.265, 0.016, 0.022), []);
  const screenTex = useMemo(() => makeTabletScreenTexture(highlight), [highlight]);
  const badgeTex = useMemo(() => makeBadgeTexture('RINGKAS', 'HEMAT RUANG & MODAL', true), []);

  const badgeY = COUNTER_TOP_Y + 0.068 + (badgeLift - 1) * 0.12;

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

        <group
          position={[0, 0.245, -0.01]}
          rotation={[-0.24 + tiltPulse * 0.07, -0.14, 0]}
        >
          <mesh geometry={tabletBodyGeo} castShadow receiveShadow>
            <meshStandardMaterial color={PALETTE.slateDeep} roughness={0.34} metalness={0.72} />
          </mesh>
          <mesh position={[0, 0, 0.0125]}>
            <planeGeometry args={[0.345, 0.236]} />
            <meshStandardMaterial
              map={screenTex}
              roughness={0.22}
              metalness={0.05}
              emissive={PALETTE.screenLight}
              emissiveMap={screenTex}
              emissiveIntensity={highlight ? 0.34 : 0.2}
            />
          </mesh>
          <mesh position={[0, 0.126, 0.013]}>
            <circleGeometry args={[0.004, 12]} />
            <meshStandardMaterial color={PALETTE.aluminumLight} />
          </mesh>
        </group>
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
        <mesh position={[0.032, 0.055, 0.059]}>
          <sphereGeometry args={[0.005, 10, 10]} />
          <meshStandardMaterial
            color={highlight ? PALETTE.accentBright : PALETTE.aluminum}
            roughness={0.3}
          />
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

      {badgeLift > 0.01 && (
        <group position={[0.66, badgeY + 0.02, 0.36]} rotation={[-0.36, 0, 0]}>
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

export const VsScoreboardGantry3D: React.FC<{
  vsScale: number;
  questionProgress: number;
  litRounds: number;
  subLabel: string;
  frame: number;
}> = ({ vsScale, questionProgress, litRounds, subLabel, frame }) => {
  const vsTex = useMemo(() => makeVsPlaqueTexture(), []);
  const qGeo = useMemo(() => makeQuestionMarkGeo(), []);
  const scoreTex = useMemo(
    () => makeScoreboardTexture(0, 0, litRounds, subLabel),
    [litRounds, subLabel]
  );

  const qLift = interpolate(questionProgress, [0, 1], [1.96, 2.34], {
    ...clamp,
    easing: Easing.out(Easing.back(1.15)),
  });
  const qScale = interpolate(questionProgress, [0, 0.25, 1], [0.01, 0.5, 0.56], clamp);
  const qBob = questionProgress > 0.5 ? Math.sin(frame * 0.18) * 0.014 : 0;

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

      <group position={[0, COUNTER_TOP_Y + 0.46, 0.04]} scale={[vsScale, vsScale, 1]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.52, 0.46, 0.072]} />
          <meshStandardMaterial color={PALETTE.slateDeep} roughness={0.38} metalness={0.5} />
        </mesh>
        <mesh position={[0, 0, 0.0375]}>
          <planeGeometry args={[0.48, 0.42]} />
          <meshStandardMaterial map={vsTex} roughness={0.42} metalness={0.12} />
        </mesh>
      </group>

      {questionProgress > 0.02 && (
        <group position={[0, qLift + qBob, 0.03]} scale={qScale}>
          <mesh geometry={qGeo} castShadow>
            <meshStandardMaterial color={PALETTE.accent} roughness={0.35} metalness={0.22} />
          </mesh>
          <mesh position={[0.01, -0.23, 0]} castShadow>
            <boxGeometry args={[0.105, 0.1, 0.095]} />
            <meshStandardMaterial color={PALETTE.accent} roughness={0.35} metalness={0.22} />
          </mesh>
        </group>
      )}

      <group position={[0, COUNTER_TOP_Y + 1.02, 0.05]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[1.16, 0.4, 0.09]} />
          <meshStandardMaterial color={PALETTE.slateDeep} roughness={0.38} metalness={0.48} />
        </mesh>
        <mesh position={[0, 0, 0.0465]}>
          <planeGeometry args={[1.12, 0.372]} />
          <meshStandardMaterial map={scoreTex} roughness={0.38} metalness={0.08} />
        </mesh>
      </group>
    </group>
  );
};
