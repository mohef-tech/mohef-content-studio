import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import {
  makeBrushedMetalMaps,
  makeMicroPolymerMaps,
  makeRadialAoTexture,
  makeRubberCableMaps,
} from '../../10-cctv-kabel-vs-tanpa-kabel/pbrTextures';
import { CCTV_PALETTE as P } from '../timeline';

export interface RecorderDissection3DProps {
  frame: number;
  lidOpen01: number;
  newBlockIn01: number;
  push01: number;
  power01: number;
  unplug01: number;
  fanAngle: number;
  highlightBay01: number;
  storageMode?: 'jammed' | 'organized';
  arranged01?: number;
  hidePowerCord?: boolean;
  checkPulse01?: number;
  bayStatusTex?: THREE.CanvasTexture;
}

const SLOT_XS = [-0.044, -0.022, 0, 0.022, 0.044] as const;

const DataBlockMesh: React.FC<{
  position: [number, number, number];
  scale?: number;
  color: string;
  emissive: string;
  emissiveIntensity: number;
  opacity?: number;
  metalRoughMap: THREE.CanvasTexture;
}> = ({
  position,
  scale = 1,
  color,
  emissive,
  emissiveIntensity,
  opacity = 1,
  metalRoughMap,
}) => {
  if (opacity <= 0.01 || scale <= 0.02) return null;
  const transparent = opacity < 0.99;

  return (
    <group position={position} scale={scale}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[0.0175, 0.021, 0.084]} />
        <meshPhysicalMaterial
          color={color}
          emissive={emissive}
          emissiveIntensity={emissiveIntensity * 0.28}
          roughness={0.24}
          metalness={0.18}
          clearcoat={0.55}
          clearcoatRoughness={0.16}
          transparent={transparent}
          opacity={opacity}
        />
      </mesh>
      <mesh position={[0, 0.0108, 0]}>
        <boxGeometry args={[0.011, 0.0018, 0.072]} />
        <meshStandardMaterial
          color={emissive}
          emissive={emissive}
          emissiveIntensity={emissiveIntensity}
          transparent={transparent}
          opacity={opacity}
          toneMapped={false}
        />
      </mesh>
      <mesh position={[0, 0, 0.0425]}>
        <boxGeometry args={[0.013, 0.014, 0.002]} />
        <meshStandardMaterial
          color="#1E293B"
          roughness={0.34}
          metalness={0.72}
          roughnessMap={metalRoughMap}
          transparent={transparent}
          opacity={opacity}
        />
      </mesh>
      <mesh position={[0, 0.004, 0.044]}>
        <boxGeometry args={[0.009, 0.0025, 0.0015]} />
        <meshStandardMaterial
          color={emissive}
          emissive={emissive}
          emissiveIntensity={emissiveIntensity * 1.1}
          transparent={transparent}
          opacity={opacity}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
};

export const RecorderDissection3D: React.FC<RecorderDissection3DProps> = ({
  frame,
  lidOpen01,
  newBlockIn01,
  push01,
  power01,
  unplug01,
  fanAngle,
  highlightBay01,
  storageMode = 'jammed',
  arranged01 = 1,
  hidePowerCord = false,
  checkPulse01 = 0,
  bayStatusTex,
}) => {
  const isOrganized = storageMode === 'organized';
  const metalMaps = useMemo(() => makeBrushedMetalMaps(), []);
  const polymerMaps = useMemo(() => makeMicroPolymerMaps(), []);
  const rubberMaps = useMemo(() => makeRubberCableMaps(), []);
  const aoTex = useMemo(() => makeRadialAoTexture(), []);

  const sataCableGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.022, 0.014, 0.022),
      new THREE.Vector3(0.014, 0.022, 0.028),
      new THREE.Vector3(0.004, 0.022, 0.018),
      new THREE.Vector3(-0.004, 0.015, 0.008),
    ]);
    return new THREE.TubeGeometry(curve, 18, 0.0026, 8, false);
  }, []);

  const unplugQuant = Math.round(unplug01 * 40) / 40;
  const powerCordGeo = useMemo(() => {
    const plugOffsetX = unplugQuant * 0.056;
    const plugDropY = unplugQuant * 0.008;
    const startX = 0.146 + plugOffsetX;
    const startY = 0.018 - plugDropY;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(startX, startY, 0.028),
      new THREE.Vector3(startX + 0.028, startY - 0.006, 0.024),
      new THREE.Vector3(0.215, 0.007, -0.022),
      new THREE.Vector3(0.235, 0.0055, -0.105),
      new THREE.Vector3(0.242, 0.0055, -0.22),
    ]);
    return new THREE.TubeGeometry(curve, 32, 0.0052, 10, false);
  }, [unplugQuant]);

  useEffect(() => {
    return () => {
      metalMaps.dispose();
      polymerMaps.dispose();
      rubberMaps.dispose();
      aoTex.dispose();
      sataCableGeo.dispose();
    };
  }, [metalMaps, polymerMaps, rubberMaps, aoTex, sataCableGeo]);

  useEffect(() => {
    return () => {
      powerCordGeo.dispose();
    };
  }, [powerCordGeo]);

  const lidAngle = -lidOpen01 * 1.78;
  const pulse = 0.8 + 0.2 * Math.sin(frame * 0.24);
  const pwrGlow = power01;
  const fullBarPulse = 0.85 + 0.15 * Math.sin(frame * 0.26);

  const plugX = 0.128 + unplug01 * 0.056;
  const plugY = 0.018 - unplug01 * 0.008;
  const plugTilt = -unplug01 * 0.16;

  const existingBlocks = [0, 1, 2, 3, 4].map((slotIdx) => {
    if (isOrganized) {
      const targetX = SLOT_XS[slotIdx];
      const stagger = Math.max(0, Math.min(1, (arranged01 - slotIdx * 0.1) / 0.55));
      const liftY = (1 - stagger) * 0.022;
      const isReserve = slotIdx >= 3;
      const x = targetX + (1 - stagger) * 0.016;
      const y = 0.022 + liftY;
      const scale = isReserve ? 0.88 + 0.12 * stagger : 0.94 + 0.06 * stagger;
      const baseColor = isReserve ? '#065F46' : '#0E7490';
      const emissive = isReserve ? P.emeraldBright : P.cyanBright;
      const emissiveIntensity =
        (isReserve ? 0.55 + 0.45 * stagger : 0.92 + highlightBay01 * 0.35) *
        (0.35 + 0.65 * power01);

      return {
        slotIdx,
        pos: [x, y, 0.002] as [number, number, number],
        scale,
        opacity: 0.45 + 0.55 * stagger,
        color: baseColor,
        emissive,
        emissiveIntensity,
      };
    }

    const baseX = SLOT_XS[slotIdx];
    let x = baseX - push01 * 0.022;
    let y = 0.022;
    let scale = 1;
    let opacity = 1;
    let isEjecting = false;

    if (slotIdx === 0 && push01 > 0.02) {
      isEjecting = true;
      const ejectT = Math.max(0, (push01 - 0.18) / 0.82);
      x = baseX - push01 * 0.022 - ejectT * 0.036;
      y = 0.022 + Math.sin(ejectT * Math.PI) * 0.014;
      scale = Math.max(0.02, 1 - ejectT * 0.72);
      opacity = Math.max(0, 1 - ejectT * 1.15);
    }

    const baseColor = isEjecting && push01 > 0.25 ? '#991B1B' : '#0E7490';
    const emissive = isEjecting && push01 > 0.25 ? '#EF4444' : P.cyanBright;
    const emissiveIntensity =
      (isEjecting && push01 > 0.25 ? 1.55 : 0.75 + highlightBay01 * 0.45) *
      (0.25 + 0.75 * power01);

    return {
      slotIdx,
      pos: [x, y, 0.002] as [number, number, number],
      scale,
      opacity,
      color: baseColor,
      emissive,
      emissiveIntensity,
    };
  });

  const newBlockX = 0.066 - push01 * 0.022;
  const newBlockY = 0.022 + (1 - newBlockIn01) * 0.028;
  const newBlockZ = 0.002 + (1 - newBlockIn01) * 0.018;
  const newBlockOpacity = newBlockIn01;

  return (
    <group position={[-1.58, 0.94, -3.7]}>
      <group position={[0.14, 0, -0.15]} rotation={[0, -0.06, 0]}>
        <mesh position={[0, 0.0014, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.34, 0.28]} />
          <meshBasicMaterial map={aoTex} transparent opacity={0.68} depthWrite={false} />
        </mesh>

        {[
          [-0.102, -0.072],
          [0.102, -0.072],
          [-0.102, 0.072],
          [0.102, 0.072],
        ].map(([fx, fz], idx) => (
          <mesh key={idx} position={[fx, 0.002, fz]}>
            <cylinderGeometry args={[0.0085, 0.009, 0.004, 12]} />
            <meshStandardMaterial
              color="#0F141D"
              roughness={0.86}
              roughnessMap={rubberMaps.roughnessMap}
            />
          </mesh>
        ))}

        {/* Lower Open Chassis Tray */}
        <mesh position={[0, 0.0055, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.24, 0.005, 0.18]} />
          <meshPhysicalMaterial
            color="#151C28"
            roughness={0.38}
            metalness={0.44}
            clearcoat={0.2}
            roughnessMap={metalMaps.roughnessMap}
          />
        </mesh>
        <mesh position={[-0.117, 0.0245, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.006, 0.038, 0.18]} />
          <meshPhysicalMaterial
            color="#151C28"
            roughness={0.38}
            metalness={0.44}
            clearcoat={0.22}
            roughnessMap={metalMaps.roughnessMap}
          />
        </mesh>
        <mesh position={[0.117, 0.0245, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.006, 0.038, 0.18]} />
          <meshPhysicalMaterial
            color="#151C28"
            roughness={0.38}
            metalness={0.44}
            clearcoat={0.22}
            roughnessMap={metalMaps.roughnessMap}
          />
        </mesh>
        <mesh position={[0, 0.0245, -0.087]} castShadow receiveShadow>
          <boxGeometry args={[0.24, 0.038, 0.006]} />
          <meshPhysicalMaterial
            color="#151C28"
            roughness={0.38}
            metalness={0.44}
            clearcoat={0.22}
            roughnessMap={metalMaps.roughnessMap}
          />
        </mesh>
        <mesh position={[0, 0.0245, 0.087]} castShadow receiveShadow>
          <boxGeometry args={[0.24, 0.038, 0.006]} />
          <meshPhysicalMaterial
            color="#151C28"
            roughness={0.38}
            metalness={0.44}
            clearcoat={0.22}
            roughnessMap={metalMaps.roughnessMap}
          />
        </mesh>

        {/* Front Anodized Faceplate & Indicator LEDs */}
        <mesh position={[0, 0.024, 0.091]}>
          <boxGeometry args={[0.22, 0.032, 0.004]} />
          <meshStandardMaterial
            color="#263244"
            roughness={0.32}
            metalness={0.75}
            roughnessMap={metalMaps.roughnessMap}
          />
        </mesh>
        <mesh position={[0.035, 0.024, 0.0935]}>
          <boxGeometry args={[0.12, 0.007, 0.0015]} />
          <meshStandardMaterial color="#0F172A" roughness={0.65} />
        </mesh>
        <mesh position={[-0.085, 0.026, 0.094]}>
          <sphereGeometry args={[0.004, 12, 12]} />
          <meshStandardMaterial
            color={pwrGlow > 0.05 ? P.emeraldBright : '#1E293B'}
            emissive={P.emeraldBright}
            emissiveIntensity={(1.65 + checkPulse01 * 0.65) * pwrGlow}
            toneMapped={false}
          />
        </mesh>
        <mesh position={[-0.068, 0.026, 0.094]}>
          <sphereGeometry args={[0.004, 12, 12]} />
          <meshStandardMaterial
            color={pwrGlow > 0.05 ? P.cyanBright : '#1E293B'}
            emissive={P.cyanBright}
            emissiveIntensity={
              (isOrganized ? 1.55 + checkPulse01 * 0.5 : 1.45 * pulse) * pwrGlow
            }
            toneMapped={false}
          />
        </mesh>
        <mesh position={[-0.051, 0.026, 0.094]}>
          <sphereGeometry args={[0.0036, 12, 12]} />
          <meshStandardMaterial
            color={
              pwrGlow > 0.05
                ? isOrganized
                  ? P.emeraldBright
                  : P.orangeBright
                : '#1E293B'
            }
            emissive={isOrganized ? P.emeraldBright : P.orangeBright}
            emissiveIntensity={
              isOrganized
                ? (1.55 + checkPulse01 * 0.55) * pwrGlow
                : 1.3 * fullBarPulse * pwrGlow * (0.4 + 0.6 * highlightBay01)
            }
            toneMapped={false}
          />
        </mesh>

        {/* Internal Storage Bay ("Tempat Simpan Rekaman") */}
        <group position={[-0.044, 0.008, 0.002]}>
          <mesh position={[0, 0.002, 0]} receiveShadow>
            <boxGeometry args={[0.122, 0.003, 0.128]} />
            <meshStandardMaterial
              color="#334155"
              roughness={0.34}
              metalness={0.78}
              roughnessMap={metalMaps.roughnessMap}
            />
          </mesh>
          <mesh position={[0, 0.011, -0.061]} castShadow>
            <boxGeometry args={[0.122, 0.016, 0.004]} />
            <meshStandardMaterial
              color="#475569"
              roughness={0.32}
              metalness={0.82}
              roughnessMap={metalMaps.roughnessMap}
            />
          </mesh>
          <mesh position={[0, 0.011, 0.061]} castShadow>
            <boxGeometry args={[0.122, 0.016, 0.004]} />
            <meshStandardMaterial
              color="#475569"
              roughness={0.32}
              metalness={0.82}
              roughnessMap={metalMaps.roughnessMap}
            />
          </mesh>

          {[-0.055, -0.033, -0.011, 0.011, 0.033, 0.055].map((rx, idx) => (
            <mesh key={idx} position={[rx, 0.006, 0]}>
              <boxGeometry args={[0.0018, 0.006, 0.114]} />
              <meshStandardMaterial color="#64748B" roughness={0.3} metalness={0.85} />
            </mesh>
          ))}

          {/* Bay Capacity LED Strip */}
          {SLOT_XS.map((sx, idx) => {
            const ledColor = isOrganized
              ? idx < 3
                ? P.cyanBright
                : P.emeraldBright
              : P.orangeBright;
            const ledIntensity = isOrganized
              ? (idx < 3 ? 1.4 : 1.25) * pwrGlow
              : 1.55 * fullBarPulse * pwrGlow;
            return (
              <mesh key={idx} position={[sx, 0.02, 0.062]}>
                <boxGeometry args={[0.016, 0.0035, 0.0025]} />
                <meshStandardMaterial
                  color={pwrGlow > 0.05 ? ledColor : '#1E293B'}
                  emissive={ledColor}
                  emissiveIntensity={ledIntensity}
                  toneMapped={false}
                />
              </mesh>
            );
          })}

          {isOrganized && bayStatusTex && (
            <group position={[0.046, 0.044, -0.062]} rotation={[-0.22, 0, 0]}>
              <mesh castShadow>
                <boxGeometry args={[0.192, 0.046, 0.006]} />
                <meshStandardMaterial color="#0A1324" roughness={0.38} metalness={0.5} />
              </mesh>
              <mesh position={[0, 0, 0.0035]}>
                <planeGeometry args={[0.184, 0.039]} />
                <meshStandardMaterial
                  map={bayStatusTex}
                  emissiveMap={bayStatusTex}
                  emissive="#FFFFFF"
                  emissiveIntensity={0.78}
                  roughness={0.2}
                />
              </mesh>
            </group>
          )}

          {/* Existing 5 Recording Blocks */}
          {existingBlocks.map((b) => (
            <DataBlockMesh
              key={b.slotIdx}
              position={b.pos}
              scale={b.scale}
              color={b.color}
              emissive={b.emissive}
              emissiveIntensity={b.emissiveIntensity}
              opacity={b.opacity}
              metalRoughMap={metalMaps.roughnessMap}
            />
          ))}

          {/* Incoming New Orange Recording Block (cause mode only) */}
          {!isOrganized && (
            <DataBlockMesh
              position={[newBlockX, newBlockY, newBlockZ]}
              color="#EA580C"
              emissive={P.orangeBright}
              emissiveIntensity={(1.45 + 0.35 * pulse) * (0.25 + 0.75 * power01)}
              opacity={newBlockOpacity}
              metalRoughMap={metalMaps.roughnessMap}
            />
          )}
        </group>

        {/* Internal PCB, Heatsink, Capacitors, Fan & Ribbon Cable */}
        <group position={[0.064, 0.009, 0]}>
          <mesh position={[0, 0.0015, 0]} receiveShadow>
            <boxGeometry args={[0.088, 0.003, 0.148]} />
            <meshPhysicalMaterial
              color="#0D2B2A"
              roughness={0.58}
              metalness={0.14}
              clearcoat={0.22}
              roughnessMap={polymerMaps.roughnessMap}
            />
          </mesh>

          {[-0.025, -0.008, 0.012, 0.028].map((tz, i) => (
            <mesh key={i} position={[-0.015, 0.0035, tz]}>
              <boxGeometry args={[0.048, 0.0008, 0.0018]} />
              <meshStandardMaterial color="#D97706" roughness={0.32} metalness={0.85} />
            </mesh>
          ))}

          {/* Processor Heatsink with Fins */}
          <group position={[-0.008, 0.006, 0.022]}>
            <mesh position={[0, 0.002, 0]} castShadow>
              <boxGeometry args={[0.036, 0.004, 0.036]} />
              <meshStandardMaterial
                color="#1E293B"
                roughness={0.34}
                metalness={0.78}
                roughnessMap={metalMaps.roughnessMap}
              />
            </mesh>
            {[-0.014, -0.009, -0.004, 0.001, 0.006, 0.011, 0.016].map((fx, i) => (
              <mesh key={i} position={[fx, 0.008, 0]} castShadow>
                <boxGeometry args={[0.0018, 0.009, 0.034]} />
                <meshStandardMaterial color="#334155" roughness={0.32} metalness={0.82} />
              </mesh>
            ))}
          </group>

          {/* Capacitors & Diagnostic Board LEDs */}
          {[
            [-0.032, 0.052],
            [-0.02, 0.052],
            [0.025, 0.052],
            [0.025, 0.038],
          ].map(([cx, cz], i) => (
            <mesh key={i} position={[cx, 0.008, cz]} castShadow>
              <cylinderGeometry args={[0.0035, 0.0035, 0.01, 12]} />
              <meshStandardMaterial
                color="#CBD5E1"
                roughness={0.25}
                metalness={0.88}
                roughnessMap={metalMaps.roughnessMap}
              />
            </mesh>
          ))}

          <mesh position={[-0.028, 0.0045, -0.056]}>
            <boxGeometry args={[0.004, 0.0025, 0.004]} />
            <meshStandardMaterial
              color={pwrGlow > 0.05 ? P.emeraldBright : '#1E293B'}
              emissive={P.emeraldBright}
              emissiveIntensity={1.5 * pwrGlow}
              toneMapped={false}
            />
          </mesh>
          <mesh position={[-0.016, 0.0045, -0.056]}>
            <boxGeometry args={[0.004, 0.0025, 0.004]} />
            <meshStandardMaterial
              color={pwrGlow > 0.05 ? P.cyanBright : '#1E293B'}
              emissive={P.cyanBright}
              emissiveIntensity={1.4 * pulse * pwrGlow}
              toneMapped={false}
            />
          </mesh>

          {/* Spinning Cooling Fan */}
          <group position={[0.012, 0.009, -0.042]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[0.042, 0.01, 0.042]} />
              <meshPhysicalMaterial
                color="#1E293B"
                roughness={0.44}
                metalness={0.18}
                roughnessMap={polymerMaps.roughnessMap}
              />
            </mesh>
            <group rotation={[0, fanAngle, 0]}>
              <mesh position={[0, 0.002, 0]}>
                <cylinderGeometry args={[0.006, 0.006, 0.007, 14]} />
                <meshStandardMaterial color="#475569" roughness={0.35} metalness={0.65} />
              </mesh>
              {[0, 1, 2, 3, 4, 5, 6].map((idx) => (
                <group key={idx} rotation={[0, (idx * Math.PI * 2) / 7, 0]}>
                  <mesh position={[0.011, 0.002, 0]} rotation={[0.42, 0, 0]}>
                    <boxGeometry args={[0.012, 0.0014, 0.0045]} />
                    <meshStandardMaterial color="#334155" roughness={0.4} metalness={0.4} />
                  </mesh>
                </group>
              ))}
            </group>
          </group>
        </group>

        {/* SATA Ribbon Cable */}
        <mesh geometry={sataCableGeo} castShadow>
          <meshStandardMaterial
            color="#EA580C"
            roughness={0.62}
            metalness={0.08}
            roughnessMap={rubberMaps.roughnessMap}
          />
        </mesh>

        {/* Right-Side Power Jack Socket */}
        <group position={[0.12, 0.018, 0.028]}>
          <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.0085, 0.0085, 0.005, 16]} />
            <meshStandardMaterial
              color="#94A3B8"
              roughness={0.28}
              metalness={0.86}
              roughnessMap={metalMaps.roughnessMap}
            />
          </mesh>
          <mesh position={[0.002, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.0048, 0.0048, 0.004, 12]} />
            <meshStandardMaterial color="#05080F" roughness={0.9} />
          </mesh>
        </group>

        {/* Unplugging DC Power Plug & Rubber Cord */}
        <group position={[plugX, plugY, 0.028]} rotation={[0, 0, plugTilt]}>
          <mesh position={[-0.009, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.0036, 0.0036, 0.012, 12]} />
            <meshStandardMaterial
              color="#E2E8F0"
              roughness={0.2}
              metalness={0.92}
              roughnessMap={metalMaps.roughnessMap}
            />
          </mesh>
          <mesh position={[0.005, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.0085, 0.0075, 0.022, 16]} />
            <meshPhysicalMaterial
              color="#111827"
              roughness={0.48}
              metalness={0.14}
              clearcoat={0.22}
              roughnessMap={polymerMaps.roughnessMap}
            />
          </mesh>
          <mesh position={[0.02, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.006, 0.007, 0.012, 14]} />
            <meshStandardMaterial
              color="#1F2937"
              roughness={0.78}
              roughnessMap={rubberMaps.roughnessMap}
            />
          </mesh>
        </group>

        {!hidePowerCord && (
          <mesh geometry={powerCordGeo} castShadow receiveShadow>
            <meshStandardMaterial
              color="#111622"
              roughness={0.76}
              metalness={0.08}
              roughnessMap={rubberMaps.roughnessMap}
              bumpMap={rubberMaps.bumpMap}
              bumpScale={0.0018}
            />
          </mesh>
        )}

        {/* Hinged Top Dissection Lid */}
        <group position={[0, 0.045, -0.088]} rotation={[lidAngle, 0, 0]}>
          <mesh position={[0, 0.002, 0.088]} castShadow receiveShadow>
            <boxGeometry args={[0.24, 0.005, 0.18]} />
            <meshPhysicalMaterial
              color="#192334"
              roughness={0.34}
              metalness={0.48}
              clearcoat={0.28}
              roughnessMap={metalMaps.roughnessMap}
              bumpMap={metalMaps.bumpMap}
              bumpScale={0.001}
            />
          </mesh>
          <mesh position={[0, -0.0015, 0.088]}>
            <boxGeometry args={[0.14, 0.002, 0.1]} />
            <meshStandardMaterial
              color="#64748B"
              roughness={0.38}
              metalness={0.68}
              roughnessMap={metalMaps.roughnessMap}
            />
          </mesh>
          {[-0.06, -0.03, 0, 0.03, 0.06].map((vz, idx) => (
            <mesh key={idx} position={[0.04, 0.005, 0.088 + vz * 0.8]}>
              <boxGeometry args={[0.08, 0.0012, 0.006]} />
              <meshStandardMaterial color="#0A0F1A" roughness={0.85} />
            </mesh>
          ))}
          {[-0.105, 0.105].map((hx, idx) => (
            <mesh key={idx} position={[hx, 0.002, 0.004]}>
              <cylinderGeometry args={[0.004, 0.004, 0.012, 10]} />
              <meshStandardMaterial color="#94A3B8" roughness={0.28} metalness={0.86} />
            </mesh>
          ))}
        </group>
      </group>
    </group>
  );
};
