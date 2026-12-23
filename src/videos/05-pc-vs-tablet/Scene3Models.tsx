import React, { useMemo } from 'react';
import * as THREE from 'three';
import { COUNTER_TOP_Y, PALETTE, Vec3 } from './constants';
import { makeBadgeTexture, makeReceiptTexture } from './textures';
import {
  makeMotherboardTexture,
  makePcPortMonitorTexture,
  makeTabletAdapterTexture,
  makeTabletCrackedTexture,
  makeTabletNewTexture,
} from './scene3Textures';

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

function makeCableGeo(points: Vec3[], radius = 0.009): THREE.TubeGeometry {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
  return new THREE.TubeGeometry(curve, 24, radius, 8, false);
}

export const PcKasirScene3Rig3D: React.FC<{
  mode: 'ports' | 'service';
  cablePulse: number;
  receiptOut: number;
  drawerOpen: number;
  panelOpen: number;
  faultyOut: number;
  newPartIn: number;
  powerOk: boolean;
  badgeText: [string, string];
  badgeLift: number;
  frame: number;
}> = ({
  mode,
  cablePulse,
  receiptOut,
  drawerOpen,
  panelOpen,
  faultyOut,
  newPartIn,
  powerOk,
  badgeText,
  badgeLift,
  frame,
}) => {
  const screenTex = useMemo(() => makePcPortMonitorTexture(mode, powerOk), [mode, powerOk]);
  const receiptTex = useMemo(() => makeReceiptTexture(), []);
  const moboTex = useMemo(() => makeMotherboardTexture(), []);
  const [bTitle, bSub] = badgeText;
  const badgeTex = useMemo(() => makeBadgeTexture(bTitle, bSub, false), [bTitle, bSub]);

  const cables = useMemo(
    () => [
      makeCableGeo([
        [-0.99, COUNTER_TOP_Y + 0.09, -0.2],
        [-0.86, COUNTER_TOP_Y + 0.04, -0.31],
        [-0.58, COUNTER_TOP_Y + 0.04, -0.32],
        [-0.36, COUNTER_TOP_Y + 0.06, -0.22],
      ]),
      makeCableGeo([
        [-0.99, COUNTER_TOP_Y + 0.05, -0.18],
        [-0.84, COUNTER_TOP_Y + 0.02, -0.26],
        [-0.68, COUNTER_TOP_Y + 0.03, -0.25],
      ]),
      makeCableGeo([
        [-0.71, COUNTER_TOP_Y + 0.01, 0.21],
        [-0.5, COUNTER_TOP_Y + 0.01, 0.19],
        [-0.44, COUNTER_TOP_Y + 0.01, -0.18],
        [-0.69, COUNTER_TOP_Y + 0.01, -0.34],
      ]),
    ],
    []
  );

  const cableGlow = mode === 'ports' ? cablePulse : 0;

  return (
    <group>
      {cables.map((geo, i) => (
        <mesh key={i} geometry={geo} castShadow>
          <meshStandardMaterial
            color={i < 2 && cableGlow > 0.2 ? '#22C55E' : PALETTE.slateDark}
            emissive={i < 2 && cableGlow > 0.2 ? '#16A34A' : '#000000'}
            emissiveIntensity={i < 2 ? cableGlow * 0.7 : 0}
            roughness={0.62}
            metalness={0.25}
          />
        </mesh>
      ))}

      <group position={[-1.08, COUNTER_TOP_Y, -0.14]}>
        <mesh position={[0, 0.18, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.175, 0.36, 0.34]} />
          <meshStandardMaterial color={PALETTE.slateMid} roughness={0.42} metalness={0.45} />
        </mesh>

        <mesh position={[0.088, 0.18, 0]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[0.31, 0.32]} />
          <meshStandardMaterial map={moboTex} roughness={0.6} metalness={0.25} />
        </mesh>

        <mesh position={[0.095, 0.24, 0.02]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.048, 0.048, 0.022, 18]} />
          <meshStandardMaterial color={PALETTE.slateDark} roughness={0.42} metalness={0.5} />
        </mesh>
        <mesh
          position={[0.107, 0.24, 0.02]}
          rotation={[powerOk ? frame * 0.32 : 0, 0, Math.PI / 2]}
        >
          <boxGeometry args={[0.072, 0.008, 0.018]} />
          <meshStandardMaterial color={PALETTE.aluminumLight} roughness={0.35} />
        </mesh>

        <mesh position={[0.095, 0.07, -0.05]}>
          <boxGeometry args={[0.04, 0.085, 0.14]} />
          <meshStandardMaterial color={PALETTE.slateDark} roughness={0.5} />
        </mesh>

        {faultyOut < 0.99 && (
          <mesh
            position={[0.102 + faultyOut * 0.14, 0.16 + faultyOut * 0.2, 0.09]}
            rotation={[0, 0, faultyOut * 0.45]}
            castShadow
          >
            <boxGeometry args={[0.018, 0.12, 0.032]} />
            <meshStandardMaterial
              color={PALETTE.accent}
              emissive={PALETTE.accentBright}
              emissiveIntensity={0.45}
              roughness={0.35}
            />
          </mesh>
        )}

        {newPartIn > 0.02 && (
          <mesh
            position={[0.102 + (1 - newPartIn) * 0.12, 0.16 + (1 - newPartIn) * 0.22, 0.09]}
            castShadow
          >
            <boxGeometry args={[0.018, 0.12, 0.032]} />
            <meshStandardMaterial
              color="#22C55E"
              emissive="#16A34A"
              emissiveIntensity={0.5}
              roughness={0.32}
              metalness={0.35}
            />
          </mesh>
        )}

        <group position={[0.091 + panelOpen * 0.04, 0.18 + panelOpen * 0.01, -panelOpen * 0.34]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.012, 0.35, 0.33]} />
            <meshStandardMaterial color={PALETTE.slateDeep} roughness={0.4} metalness={0.55} />
          </mesh>
          <mesh position={[0.008, 0, 0.12]}>
            <boxGeometry args={[0.006, 0.18, 0.016]} />
            <meshStandardMaterial color={PALETTE.aluminumLight} roughness={0.35} metalness={0.7} />
          </mesh>
        </group>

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
            color={powerOk ? '#4ADE80' : PALETTE.accent}
            emissive={powerOk ? '#22C55E' : PALETTE.accentBright}
            emissiveIntensity={0.85}
            roughness={0.25}
          />
        </mesh>
      </group>

      <group position={[-0.68, COUNTER_TOP_Y, -0.08]}>
        <mesh position={[0, 0.05, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.44, 0.1, 0.4]} />
          <meshStandardMaterial color={PALETTE.slateDeep} roughness={0.46} metalness={0.5} />
        </mesh>

        <group position={[0, 0.044, drawerOpen * 0.22]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.4, 0.068, 0.34]} />
            <meshStandardMaterial color={PALETTE.slateDark} roughness={0.52} metalness={0.35} />
          </mesh>
          <mesh position={[0, 0.004, 0.174]}>
            <boxGeometry args={[0.41, 0.072, 0.012]} />
            <meshStandardMaterial color={PALETTE.slateMid} roughness={0.42} metalness={0.58} />
          </mesh>
          <mesh position={[0, 0, 0.186]}>
            <boxGeometry args={[0.12, 0.016, 0.014]} />
            <meshStandardMaterial color={PALETTE.aluminumLight} roughness={0.35} metalness={0.7} />
          </mesh>
          {[-0.12, 0, 0.12].map((bx, idx) => (
            <mesh key={bx} position={[bx, 0.038, 0.04]}>
              <boxGeometry args={[0.095, 0.014, 0.14]} />
              <meshStandardMaterial
                color={idx === 1 ? '#22C55E' : idx === 0 ? '#60A5FA' : '#F59E0B'}
                roughness={0.78}
              />
            </mesh>
          ))}
        </group>

        <group position={[0, 0.1, -0.03]} rotation={[0, 0.12, 0]}>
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
                emissiveIntensity={0.3}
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
        {[0, 1, 2, 3].map((row) => (
          <mesh key={row} position={[0, 0.026, -0.036 + row * 0.024]} castShadow>
            <boxGeometry args={[0.325, 0.01, 0.018]} />
            <meshStandardMaterial
              color={row === 3 ? PALETTE.aluminum : PALETTE.slateMid}
              roughness={0.5}
            />
          </mesh>
        ))}
      </group>

      <group position={[-0.36, COUNTER_TOP_Y, -0.15]}>
        <mesh position={[0, 0.068, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.135, 0.136, 0.165]} />
          <meshStandardMaterial color={PALETTE.slateDeep} roughness={0.46} metalness={0.38} />
        </mesh>
        <mesh position={[0.042, 0.095, 0.084]}>
          <sphereGeometry args={[0.008, 10, 10]} />
          <meshStandardMaterial
            color={cablePulse > 0.2 ? '#4ADE80' : PALETTE.aluminum}
            emissive={cablePulse > 0.2 ? '#22C55E' : '#000000'}
            emissiveIntensity={0.9}
          />
        </mesh>
        <mesh position={[0, 0.137, 0.02]}>
          <boxGeometry args={[0.095, 0.008, 0.012]} />
          <meshStandardMaterial color={PALETTE.slateDark} roughness={0.85} />
        </mesh>
        <mesh
          position={[0, 0.16 + receiptOut * 0.085, 0.032]}
          rotation={[0.28, 0, 0]}
          castShadow
        >
          <boxGeometry args={[0.072, 0.05 + receiptOut * 0.16, 0.003]} />
          <meshStandardMaterial map={receiptTex} roughness={0.92} />
        </mesh>
      </group>

      {badgeLift > 0.01 && (
        <group
          position={
            mode === 'service'
              ? [-0.94, COUNTER_TOP_Y + 0.56 + (badgeLift - 1) * 0.06, -0.08]
              : [-0.78, COUNTER_TOP_Y + 0.66 + (badgeLift - 1) * 0.06, -0.04]
          }
          rotation={mode === 'service' ? [0, 0.52, 0] : [0, 0.06, 0]}
        >
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.46, 0.155, 0.02]} />
            <meshStandardMaterial color={PALETTE.slateDeep} roughness={0.4} metalness={0.42} />
          </mesh>
          <mesh position={[0, 0, 0.011]}>
            <planeGeometry args={[0.44, 0.144]} />
            <meshStandardMaterial map={badgeTex} roughness={0.42} />
          </mesh>
        </group>
      )}
    </group>
  );
};

export const TabletPosScene3Rig3D: React.FC<{
  mode: 'adapter' | 'durability';
  adapterVisible: number;
  disconnected: boolean;
  crackActive: boolean;
  oldTabOut: number;
  newTabIn: number;
  costTagLift: number;
  badgeText: [string, string];
  badgeLift: number;
  frame: number;
}> = ({
  mode,
  adapterVisible,
  disconnected,
  crackActive,
  oldTabOut,
  newTabIn,
  costTagLift,
  badgeText,
  badgeLift,
  frame,
}) => {
  const tabletBodyGeo = useMemo(() => makeRoundedBoxGeo(0.38, 0.265, 0.016, 0.022), []);
  const adapterTex = useMemo(() => makeTabletAdapterTexture(disconnected), [disconnected]);
  const crackedTex = useMemo(() => makeTabletCrackedTexture(), []);
  const newTex = useMemo(() => makeTabletNewTexture(), []);
  const receiptTex = useMemo(() => makeReceiptTexture(), []);
  const [bTitle, bSub] = badgeText;
  const badgeTex = useMemo(() => makeBadgeTexture(bTitle, bSub, true), [bTitle, bSub]);
  const costTex = useMemo(() => makeBadgeTexture('GANTI 1 UNIT', 'BIAYA TINGGI', true), []);

  const tangledCables = useMemo(
    () => [
      makeCableGeo(
        [
          [0.52, COUNTER_TOP_Y + 0.12, 0.02],
          [0.48, COUNTER_TOP_Y + 0.03, 0.16],
          [0.64, COUNTER_TOP_Y + 0.02, 0.24],
          [0.74, COUNTER_TOP_Y + 0.05, 0.12],
          [0.82, COUNTER_TOP_Y + 0.02, 0.22],
        ],
        0.008
      ),
      makeCableGeo(
        [
          [0.82, COUNTER_TOP_Y + 0.02, 0.22],
          [0.92, COUNTER_TOP_Y + 0.06, 0.19],
          [0.95, COUNTER_TOP_Y + 0.025, 0.08],
        ],
        0.008
      ),
      makeCableGeo(
        [
          [0.64, COUNTER_TOP_Y + 0.02, 0.24],
          [0.56, COUNTER_TOP_Y + 0.04, 0.31],
          [0.44, COUNTER_TOP_Y + 0.015, 0.26],
        ],
        0.007
      ),
    ],
    []
  );

  const plugJitter = mode === 'adapter' && disconnected ? Math.sin(frame * 1.4) * 0.014 : 0;
  const activeScreenTex = mode === 'adapter' ? adapterTex : crackActive ? crackedTex : newTex;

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

      {oldTabOut < 0.99 && (
        <group
          position={[0.64 - oldTabOut * 0.32, COUNTER_TOP_Y + 0.245 + oldTabOut * 0.14, 0.01 - oldTabOut * 0.24]}
          rotation={[-0.24, -0.14 - oldTabOut * 0.45, oldTabOut * 0.28]}
        >
          <mesh geometry={tabletBodyGeo} castShadow receiveShadow>
            <meshStandardMaterial color={PALETTE.slateDeep} roughness={0.34} metalness={0.72} />
          </mesh>
          <mesh position={[0, 0, 0.0125]}>
            <planeGeometry args={[0.345, 0.236]} />
            <meshStandardMaterial
              map={activeScreenTex}
              roughness={0.22}
              metalness={0.04}
              emissive={crackActive && mode === 'durability' ? '#0F172A' : PALETTE.screenLight}
              emissiveMap={activeScreenTex}
              emissiveIntensity={disconnected ? 0.18 : 0.28}
            />
          </mesh>
        </group>
      )}

      {newTabIn > 0.02 && (
        <group
          position={[0.64 + (1 - newTabIn) * 0.38, COUNTER_TOP_Y + 0.245 + (1 - newTabIn) * 0.18, 0.01]}
          rotation={[-0.24, -0.14, 0]}
        >
          <mesh geometry={tabletBodyGeo} castShadow receiveShadow>
            <meshStandardMaterial color={PALETTE.slateDeep} roughness={0.3} metalness={0.78} />
          </mesh>
          <mesh position={[0, 0, 0.0125]}>
            <planeGeometry args={[0.345, 0.236]} />
            <meshStandardMaterial
              map={newTex}
              roughness={0.2}
              metalness={0.05}
              emissive={PALETTE.screenLight}
              emissiveMap={newTex}
              emissiveIntensity={0.34}
            />
          </mesh>
        </group>
      )}

      <group position={[0.96, COUNTER_TOP_Y, 0.08]}>
        <mesh position={[0, 0.036, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.105, 0.072, 0.115]} />
          <meshStandardMaterial color={PALETTE.paper} roughness={0.42} metalness={0.1} />
        </mesh>
        <mesh position={[0.032, 0.055, 0.059]}>
          <sphereGeometry args={[0.008, 10, 10]} />
          <meshStandardMaterial
            color={mode === 'adapter' && disconnected ? PALETTE.accentBright : PALETTE.aluminum}
            emissive={mode === 'adapter' && disconnected ? PALETTE.accent : '#000000'}
            emissiveIntensity={mode === 'adapter' && disconnected ? 1.1 : 0}
          />
        </mesh>
        <mesh position={[0, 0.073, 0.015]}>
          <boxGeometry args={[0.072, 0.006, 0.01]} />
          <meshStandardMaterial color={PALETTE.slateDeep} roughness={0.85} />
        </mesh>
        {mode === 'adapter' && (
          <mesh
            position={[0, 0.088 + (disconnected ? 0 : 0.012), 0.022]}
            rotation={[0.42, 0, disconnected ? 0.08 : 0]}
          >
            <boxGeometry args={[0.062, 0.026, 0.003]} />
            <meshStandardMaterial map={receiptTex} roughness={0.92} />
          </mesh>
        )}
      </group>

      {adapterVisible > 0.02 && (
        <group scale={adapterVisible}>
          {tangledCables.map((geo, i) => (
            <mesh key={i} geometry={geo} castShadow>
              <meshStandardMaterial
                color={disconnected && i === 1 ? PALETTE.accent : PALETTE.slateDark}
                roughness={0.72}
              />
            </mesh>
          ))}
          <group position={[0.72 + plugJitter, COUNTER_TOP_Y + 0.022, 0.23]} rotation={[0, -0.35, 0]}>
            <mesh castShadow>
              <boxGeometry args={[0.14, 0.028, 0.06]} />
              <meshStandardMaterial color={PALETTE.aluminum} roughness={0.38} metalness={0.68} />
            </mesh>
            <mesh position={[0.05, 0.018, 0]}>
              <sphereGeometry args={[0.008, 10, 10]} />
              <meshStandardMaterial
                color={disconnected ? PALETTE.accentBright : '#4ADE80'}
                emissive={disconnected ? PALETTE.accent : '#22C55E'}
                emissiveIntensity={1}
              />
            </mesh>
          </group>
        </group>
      )}

      {costTagLift > 0.01 && (
        <group position={[0.72, COUNTER_TOP_Y + 0.56 + costTagLift * 0.04, 0.08]} rotation={[0, -0.12, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.42, 0.145, 0.02]} />
            <meshStandardMaterial color={PALETTE.accent} roughness={0.4} metalness={0.2} />
          </mesh>
          <mesh position={[0, 0, 0.011]}>
            <planeGeometry args={[0.4, 0.134]} />
            <meshStandardMaterial map={costTex} roughness={0.42} />
          </mesh>
        </group>
      )}

      {badgeLift > 0.01 && (
        <group position={[0.68, COUNTER_TOP_Y + 0.56 + (badgeLift - 1) * 0.06, 0.04]} rotation={[0, -0.1, 0]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.48, 0.155, 0.02]} />
            <meshStandardMaterial color={PALETTE.accent} roughness={0.42} metalness={0.18} />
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
