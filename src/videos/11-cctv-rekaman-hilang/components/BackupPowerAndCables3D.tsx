import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import {
  makeBrushedMetalMaps,
  makeMicroPolymerMaps,
  makeRadialAoTexture,
  makeRubberCableMaps,
} from '../../10-cctv-kabel-vs-tanpa-kabel/pbrTextures';
import { CCTV_PALETTE as P } from '../timeline';

const FONT_HEAD = '"Poppins", "Avenir Next", -apple-system, BlinkMacSystemFont, sans-serif';

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function makeBackupFaceplateTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 384;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#0A1324';
  ctx.fillRect(0, 0, 512, 384);

  ctx.strokeStyle = 'rgba(52, 211, 153, 0.55)';
  ctx.lineWidth = 6;
  roundRect(ctx, 10, 10, 492, 364, 24);
  ctx.stroke();

  ctx.fillStyle = 'rgba(16, 185, 129, 0.16)';
  roundRect(ctx, 28, 28, 456, 72, 16);
  ctx.fill();

  ctx.fillStyle = P.emeraldBright;
  ctx.font = `800 32px ${FONT_HEAD}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('CADANGAN LISTRIK', 256, 65);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = `800 44px ${FONT_HEAD}`;
  ctx.fillText('SIAGA • PENUH', 256, 166);

  ctx.fillStyle = '#A7F3D0';
  ctx.font = `600 26px ${FONT_HEAD}`;
  ctx.fillText('Alat tetap menyala', 256, 224);

  const barW = 90;
  const gap = 16;
  const startX = (512 - (barW * 4 + gap * 3)) / 2;
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = P.emeraldBright;
    roundRect(ctx, startX + i * (barW + gap), 278, barW, 46, 10);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function makeRecorderLedLabelsTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 96;
  const ctx = c.getContext('2d')!;

  ctx.clearRect(0, 0, 512, 96);
  ctx.fillStyle = '#E2E8F0';
  ctx.font = `700 30px ${FONT_HEAD}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('DAYA', 86, 48);
  ctx.fillText('REKAM', 256, 48);
  ctx.fillText('SIMPAN', 426, 48);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

const CableClipMesh: React.FC<{
  position: [number, number, number];
  rotY: number;
  metalRoughMap: THREE.CanvasTexture;
  polymerRoughMap: THREE.CanvasTexture;
}> = ({ position, rotY, metalRoughMap, polymerRoughMap }) => (
  <group position={position} rotation={[0, rotY, 0]}>
    <mesh position={[0, 0.0022, 0]} castShadow receiveShadow>
      <boxGeometry args={[0.022, 0.0044, 0.015]} />
      <meshStandardMaterial
        color="#334155"
        roughness={0.34}
        metalness={0.76}
        roughnessMap={metalRoughMap}
      />
    </mesh>
    <mesh position={[0, 0.0085, 0]} rotation={[0, Math.PI / 2, 0]} castShadow>
      <cylinderGeometry args={[0.0072, 0.0072, 0.013, 14, 1, false, 0, Math.PI]} />
      <meshPhysicalMaterial
        color="#1E293B"
        roughness={0.42}
        metalness={0.22}
        clearcoat={0.25}
        roughnessMap={polymerRoughMap}
      />
    </mesh>
    {[-0.0082, 0.0082].map((sx) => (
      <mesh key={sx} position={[sx, 0.0048, 0]}>
        <cylinderGeometry args={[0.0018, 0.0018, 0.0014, 8]} />
        <meshStandardMaterial color="#CBD5E1" roughness={0.24} metalness={0.9} />
      </mesh>
    ))}
  </group>
);

export interface BackupPowerAndCables3DProps {
  checkPulse01: number;
}

export const BackupPowerAndCables3D: React.FC<BackupPowerAndCables3DProps> = ({
  checkPulse01,
}) => {
  const metalMaps = useMemo(() => makeBrushedMetalMaps(), []);
  const polymerMaps = useMemo(() => makeMicroPolymerMaps(), []);
  const rubberMaps = useMemo(() => makeRubberCableMaps(), []);
  const aoTex = useMemo(() => makeRadialAoTexture(), []);
  const faceplateTex = useMemo(() => makeBackupFaceplateTexture(), []);
  const ledLabelTex = useMemo(() => makeRecorderLedLabelsTexture(), []);

  // Tidy routed DC cable from Recorder right-side plug to Backup Power left-side output jack
  const linkCordGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(0.284, 0.018, -0.1133),
        new THREE.Vector3(0.305, 0.0065, -0.116),
        new THREE.Vector3(0.335, 0.0056, -0.128),
        new THREE.Vector3(0.368, 0.0056, -0.14),
        new THREE.Vector3(0.39, 0.015, -0.147),
        new THREE.Vector3(0.399, 0.024, -0.1491),
      ],
      false,
      'centripetal'
    );
    return new THREE.TubeGeometry(curve, 36, 0.0046, 12, false);
  }, []);

  // Tidy mains cable from Backup Power rear inlet through desk clip into grommet
  const mainsCordGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(0.49, 0.022, -0.255),
        new THREE.Vector3(0.508, 0.0065, -0.282),
        new THREE.Vector3(0.53, 0.0056, -0.305),
        new THREE.Vector3(0.556, 0.0056, -0.322),
        new THREE.Vector3(0.56, -0.04, -0.325),
      ],
      false,
      'centripetal'
    );
    return new THREE.TubeGeometry(curve, 30, 0.005, 12, false);
  }, []);

  useEffect(() => {
    return () => {
      metalMaps.dispose();
      polymerMaps.dispose();
      rubberMaps.dispose();
      aoTex.dispose();
      faceplateTex.dispose();
      ledLabelTex.dispose();
      linkCordGeo.dispose();
      mainsCordGeo.dispose();
    };
  }, [
    metalMaps,
    polymerMaps,
    rubberMaps,
    aoTex,
    faceplateTex,
    ledLabelTex,
    linkCordGeo,
    mainsCordGeo,
  ]);

  const checkGlow = 1 + checkPulse01 * 0.45;

  return (
    <group position={[-1.58, 0.94, -3.7]}>
      {/* Micro-label plate below Recorder's 3 front indicator LEDs */}
      <group position={[0.14, 0, -0.15]} rotation={[0, -0.06, 0]}>
        <mesh position={[-0.068, 0.017, 0.0942]}>
          <planeGeometry args={[0.056, 0.01]} />
          <meshStandardMaterial
            map={ledLabelTex}
            emissiveMap={ledLabelTex}
            emissive="#CBD5E1"
            emissiveIntensity={0.35 + checkPulse01 * 0.35}
            transparent
            roughness={0.35}
          />
        </mesh>

        {/* Subtle emerald inspection ring around the firmly seated DC power plug */}
        {checkPulse01 > 0.02 && (
          <mesh position={[0.126, 0.018, 0.028]} rotation={[0, Math.PI / 2, 0]}>
            <ringGeometry args={[0.01, 0.0135, 24]} />
            <meshBasicMaterial
              color={P.emeraldBright}
              transparent
              opacity={checkPulse01 * 0.85}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
        )}
      </group>

      {/* Neatly Clipped Power Cables */}
      <mesh geometry={linkCordGeo} castShadow receiveShadow>
        <meshStandardMaterial
          color="#111827"
          roughness={0.72}
          metalness={0.08}
          roughnessMap={rubberMaps.roughnessMap}
          bumpMap={rubberMaps.bumpMap}
          bumpScale={0.0016}
        />
      </mesh>
      <mesh geometry={mainsCordGeo} castShadow receiveShadow>
        <meshStandardMaterial
          color="#111827"
          roughness={0.72}
          metalness={0.08}
          roughnessMap={rubberMaps.roughnessMap}
          bumpMap={rubberMaps.bumpMap}
          bumpScale={0.0016}
        />
      </mesh>

      {/* 3 Desk Cable Clips Keeping Wiring Neatly Organized */}
      <CableClipMesh
        position={[0.335, 0, -0.128]}
        rotY={-0.35}
        metalRoughMap={metalMaps.roughnessMap}
        polymerRoughMap={polymerMaps.roughnessMap}
      />
      <CableClipMesh
        position={[0.368, 0, -0.14]}
        rotY={-0.32}
        metalRoughMap={metalMaps.roughnessMap}
        polymerRoughMap={polymerMaps.roughnessMap}
      />
      <CableClipMesh
        position={[0.53, 0, -0.305]}
        rotY={0.72}
        metalRoughMap={metalMaps.roughnessMap}
        polymerRoughMap={polymerMaps.roughnessMap}
      />

      {/* Brushed Metal Desk Cable Grommet */}
      <group position={[0.56, 0.0015, -0.325]}>
        <mesh receiveShadow>
          <cylinderGeometry args={[0.022, 0.024, 0.003, 20]} />
          <meshStandardMaterial
            color="#475569"
            roughness={0.3}
            metalness={0.82}
            roughnessMap={metalMaps.roughnessMap}
          />
        </mesh>
        <mesh position={[0, 0.001, 0]}>
          <cylinderGeometry args={[0.012, 0.012, 0.0032, 16]} />
          <meshStandardMaterial color="#05080F" roughness={0.92} />
        </mesh>
      </group>

      {/* Simple Backup Power Unit ("Cadangan Listrik Sederhana") Beside Recorder */}
      <group position={[0.46, 0, -0.17]} rotation={[0, -0.12, 0]}>
        <mesh position={[0, 0.0014, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.2, 0.25]} />
          <meshBasicMaterial map={aoTex} transparent opacity={0.66} depthWrite={false} />
        </mesh>

        {/* Rubber Feet */}
        {[
          [-0.044, -0.068],
          [0.044, -0.068],
          [-0.044, 0.068],
          [0.044, 0.068],
        ].map(([fx, fz], idx) => (
          <mesh key={idx} position={[fx, 0.002, fz]}>
            <cylinderGeometry args={[0.007, 0.0075, 0.004, 12]} />
            <meshStandardMaterial
              color="#0F141D"
              roughness={0.86}
              roughnessMap={rubberMaps.roughnessMap}
            />
          </mesh>
        ))}

        {/* Main Matte Polymer Enclosure */}
        <mesh position={[0, 0.068, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.115, 0.128, 0.175]} />
          <meshPhysicalMaterial
            color="#182233"
            roughness={0.36}
            metalness={0.32}
            clearcoat={0.26}
            clearcoatRoughness={0.22}
            roughnessMap={polymerMaps.roughnessMap}
          />
        </mesh>

        {/* Top Brushed Metal Trim Cap */}
        <mesh position={[0, 0.134, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.111, 0.006, 0.171]} />
          <meshStandardMaterial
            color="#334155"
            roughness={0.3}
            metalness={0.8}
            roughnessMap={metalMaps.roughnessMap}
          />
        </mesh>

        {/* Side Ventilation Louvers */}
        {[-0.036, -0.012, 0.012, 0.036].map((vz, i) => (
          <mesh key={i} position={[0.058, 0.072, vz]}>
            <boxGeometry args={[0.002, 0.068, 0.007]} />
            <meshStandardMaterial color="#090D16" roughness={0.85} />
          </mesh>
        ))}

        {/* Front Recessed Display Bezel + Status Readout */}
        <mesh position={[0, 0.072, 0.088]}>
          <boxGeometry args={[0.098, 0.094, 0.004]} />
          <meshStandardMaterial
            color="#263244"
            roughness={0.32}
            metalness={0.72}
            roughnessMap={metalMaps.roughnessMap}
          />
        </mesh>
        <mesh position={[0, 0.081, 0.0906]}>
          <planeGeometry args={[0.088, 0.066]} />
          <meshStandardMaterial
            map={faceplateTex}
            emissiveMap={faceplateTex}
            emissive="#FFFFFF"
            emissiveIntensity={0.68 + checkPulse01 * 0.2}
            roughness={0.2}
          />
        </mesh>

        {/* Physical Glowing Green Power Indicator Button */}
        <group position={[0, 0.035, 0.0905]}>
          <mesh>
            <ringGeometry args={[0.006, 0.0088, 24]} />
            <meshStandardMaterial
              color={P.emeraldBright}
              emissive={P.emeraldBright}
              emissiveIntensity={1.65 * checkGlow}
              toneMapped={false}
            />
          </mesh>
          <mesh position={[0, 0, -0.0004]}>
            <circleGeometry args={[0.0055, 20]} />
            <meshStandardMaterial color="#0F172A" roughness={0.5} />
          </mesh>
        </group>

        {/* Left-Side Output Socket Collar (where DC cord connects to Recorder) */}
        <group position={[-0.058, 0.024, 0.028]}>
          <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.0085, 0.0085, 0.008, 14]} />
            <meshStandardMaterial
              color="#94A3B8"
              roughness={0.28}
              metalness={0.86}
              roughnessMap={metalMaps.roughnessMap}
            />
          </mesh>
          <mesh position={[-0.008, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.0072, 0.0065, 0.016, 14]} />
            <meshStandardMaterial
              color="#111827"
              roughness={0.5}
              roughnessMap={polymerMaps.roughnessMap}
            />
          </mesh>
        </group>

        {/* Rear Mains Input Plug Collar */}
        <group position={[0.02, 0.022, -0.089]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.0085, 0.0078, 0.018, 14]} />
            <meshStandardMaterial
              color="#111827"
              roughness={0.52}
              roughnessMap={polymerMaps.roughnessMap}
            />
          </mesh>
        </group>
      </group>
    </group>
  );
};
