import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import {
  makeInteriorFloorTexture,
  makePlasterTexture,
  makeWoodTexture,
} from '../../09-cctv/textures';
import {
  makeBrushedMetalMaps,
  makeCornerAoTexture,
  makeMicroPolymerMaps,
  makeTileWetRoughnessMap,
} from '../pbrTextures';
import { CCTV_PALETTE as P, Vec3 } from '../timeline';
import { DetailedCctvUnit3D, VolumetricLightCone } from './DetailedCctvUnit3D';
import { createWetFloorReflector } from './ShopInteriorEnhancements3D';

const FONT_HEAD = '"Poppins", "Avenir Next", -apple-system, BlinkMacSystemFont, sans-serif';

function makeNightWindowBackdropTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 640;
  const ctx = c.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, 640);
  grad.addColorStop(0.0, '#040915');
  grad.addColorStop(0.48, '#09152B');
  grad.addColorStop(0.84, '#102242');
  grad.addColorStop(1.0, '#162D52');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 640);

  const moonGlow = ctx.createRadialGradient(350, 125, 8, 350, 125, 130);
  moonGlow.addColorStop(0, 'rgba(186, 230, 253, 0.5)');
  moonGlow.addColorStop(0.45, 'rgba(96, 165, 250, 0.14)');
  moonGlow.addColorStop(1, 'rgba(9, 21, 43, 0)');
  ctx.fillStyle = moonGlow;
  ctx.fillRect(190, 0, 322, 290);

  ctx.fillStyle = '#E0F2FE';
  ctx.beginPath();
  ctx.arc(350, 125, 20, 0, Math.PI * 2);
  ctx.fill();

  let s = 517;
  const rand = () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
  ctx.fillStyle = '#E2E8F0';
  for (let i = 0; i < 36; i++) {
    ctx.globalAlpha = 0.22 + rand() * 0.5;
    ctx.fillRect(rand() * 512, rand() * 380, 2.5, 2.5);
  }
  ctx.globalAlpha = 1;

  ctx.fillStyle = '#071020';
  ctx.beginPath();
  ctx.moveTo(0, 640);
  ctx.lineTo(0, 485);
  ctx.lineTo(110, 455);
  ctx.lineTo(205, 492);
  ctx.lineTo(310, 442);
  ctx.lineTo(420, 480);
  ctx.lineTo(512, 456);
  ctx.lineTo(512, 640);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = 'rgba(253, 211, 132, 0.42)';
  ctx.fillRect(68, 520, 16, 22);
  ctx.fillRect(284, 502, 14, 18);
  ctx.fillRect(435, 528, 18, 22);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeLivingRoomRugTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#2B364B';
  ctx.fillRect(0, 0, 512, 512);

  ctx.strokeStyle = '#9BA6B6';
  ctx.lineWidth = 14;
  ctx.strokeRect(24, 24, 464, 464);

  ctx.strokeStyle = 'rgba(221, 210, 190, 0.25)';
  ctx.lineWidth = 4;
  ctx.strokeRect(46, 46, 420, 420);

  let s = 307;
  const rand = () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
  for (let i = 0; i < 4200; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#FFFFFF' : '#0F172A';
    ctx.globalAlpha = 0.03 + rand() * 0.04;
    ctx.fillRect(rand() * 512, rand() * 512, 3, 2);
  }
  ctx.globalAlpha = 1;

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function makeTvScreenTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 640;
  c.height = 360;
  const ctx = c.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 640, 360);
  grad.addColorStop(0.0, '#0D1C38');
  grad.addColorStop(0.55, '#19325C');
  grad.addColorStop(1.0, '#122240');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 640, 360);

  const glow = ctx.createRadialGradient(440, 160, 20, 440, 160, 240);
  glow.addColorStop(0, 'rgba(251, 146, 60, 0.28)');
  glow.addColorStop(1, 'rgba(13, 28, 56, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 640, 360);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
  ctx.font = `700 44px ${FONT_HEAD}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('21:14', 44, 72);

  ctx.fillStyle = 'rgba(186, 230, 253, 0.72)';
  ctx.font = `600 20px ${FONT_HEAD}`;
  ctx.fillText('Malam Hari • Ruang Tamu', 46, 112);

  for (let i = 0; i < 3; i++) {
    const x = 44 + i * 188;
    ctx.fillStyle = 'rgba(11, 22, 44, 0.62)';
    ctx.fillRect(x, 186, 168, 112);
    ctx.fillStyle = i === 0 ? 'rgba(34, 211, 238, 0.35)' : 'rgba(251, 146, 60, 0.28)';
    ctx.fillRect(x, 186, 168, 12);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export interface HouseLivingRoomNight3DProps {
  frame: number;
  showDefaultCctv?: boolean;
  tvTexture?: THREE.Texture;
  enableReflector?: boolean;
  children?: React.ReactNode;
}

export const HouseLivingRoomNight3D: React.FC<HouseLivingRoomNight3DProps> = ({
  frame,
  showDefaultCctv = true,
  tvTexture,
  enableReflector = true,
  children,
}) => {
  const floorTex = useMemo(() => makeInteriorFloorTexture(5, 7), []);
  const plasterTex = useMemo(() => makePlasterTexture('#E8DFCF', 3, 2), []);
  const woodTex = useMemo(() => makeWoodTexture(2, 2), []);
  const windowTex = useMemo(() => makeNightWindowBackdropTexture(), []);
  const rugTex = useMemo(() => makeLivingRoomRugTexture(), []);
  const tvTex = useMemo(() => makeTvScreenTexture(), []);
  const wetRoughMap = useMemo(() => makeTileWetRoughnessMap(5, 7), []);
  const cornerAoTex = useMemo(() => makeCornerAoTexture(), []);
  const polymerMaps = useMemo(() => makeMicroPolymerMaps(), []);
  const metalMaps = useMemo(() => makeBrushedMetalMaps(), []);

  const floorReflector = useMemo(
    () =>
      enableReflector
        ? createWetFloorReflector(
            wetRoughMap,
            4.4,
            6.4,
            [0, 0.0028, -2.0],
            0.24,
            [5.0, 7.0]
          )
        : null,
    [wetRoughMap, enableReflector]
  );

  useEffect(() => {
    return () => {
      floorTex.dispose();
      plasterTex.dispose();
      woodTex.dispose();
      windowTex.dispose();
      rugTex.dispose();
      tvTex.dispose();
      floorReflector?.geometry.dispose();
      floorReflector?.dispose();
      wetRoughMap.dispose();
      cornerAoTex.dispose();
      polymerMaps.dispose();
      metalMaps.dispose();
    };
  }, [
    floorTex,
    plasterTex,
    woodTex,
    windowTex,
    rugTex,
    tvTex,
    floorReflector,
    wetRoughMap,
    cornerAoTex,
    polymerMaps,
    metalMaps,
  ]);

  const roomW = 4.4;
  const roomD = 6.4;
  const ceilingY = 3.15;
  const frontWallZ = -5.2;
  const backWallZ = 1.2;
  const cctvPos: Vec3 = [1.96, 2.74, -5.04];

  return (
    <group>
      <color attach="background" args={['#0B1324']} />

      {/* Global Illumination & Warm Evening Interior Lighting */}
      <hemisphereLight args={['#FFDDB3', '#151E30', 0.62]} />
      <directionalLight
        position={[-2.4, 3.8, -4.2]}
        intensity={0.35}
        color="#7EA6DE"
      />

      {/* Warm Ceiling Chandelier / Cove Key Light */}
      <pointLight
        position={[0, 2.86, -2.35]}
        intensity={4.2}
        distance={9.5}
        decay={1.45}
        color="#FFD8A3"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0004}
      />

      {/* Warm Sofa Corner Table Lamp Light */}
      <pointLight
        position={[-1.78, 1.18, -3.88]}
        intensity={2.6}
        distance={5.5}
        decay={1.6}
        color="#FFC278"
      />

      {/* Soft Front Doorway / Entrance Warm Wash */}
      <pointLight
        position={[0.64, 2.55, -4.4]}
        intensity={1.55}
        distance={5.2}
        decay={1.65}
        color="#FFE1B5"
      />

      {/* Soft TV & Display Cabinet Warm Bounce */}
      <pointLight
        position={[1.45, 1.45, -2.5]}
        intensity={1.15}
        distance={4.8}
        decay={1.7}
        color="#C2DCFF"
      />

      {/* Living Room Porcelain Tile Floor + Subtle Wet/Polished Reflection */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -2.0]} receiveShadow>
        <planeGeometry args={[roomW, roomD]} />
        <meshPhysicalMaterial
          map={floorTex}
          roughness={0.32}
          metalness={0.05}
          clearcoat={0.28}
          clearcoatRoughness={0.32}
          roughnessMap={wetRoughMap}
        />
      </mesh>
      {floorReflector && <primitive object={floorReflector} />}

      {/* Enclosed Ceiling + Drop Tray + Cornice Molding */}
      <mesh position={[0, ceilingY, -2.0]} rotation={[Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[roomW, roomD]} />
        <meshStandardMaterial color="#EFECE6" roughness={0.88} />
      </mesh>
      <mesh position={[0, ceilingY - 0.08, -2.35]} receiveShadow>
        <boxGeometry args={[3.15, 0.14, 4.3]} />
        <meshStandardMaterial color="#F4F0E8" roughness={0.86} />
      </mesh>
      {/* Indirect Warm Cove Light Rim */}
      <mesh position={[0, ceilingY - 0.025, -2.35]}>
        <boxGeometry args={[3.22, 0.025, 4.36]} />
        <meshStandardMaterial
          color="#FFF2D6"
          emissive="#FFCF8C"
          emissiveIntensity={1.12}
          toneMapped={false}
        />
      </mesh>

      {/* Center Warm Ceiling Fixture + Subtle Volumetric Cone */}
      <group position={[0, ceilingY - 0.15, -2.35]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.26, 0.28, 0.06, 28]} />
          <meshStandardMaterial
            color={P.charcoal}
            roughness={0.36}
            metalness={0.62}
            roughnessMap={metalMaps.roughnessMap}
          />
        </mesh>
        <mesh position={[0, -0.032, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.22, 28]} />
          <meshStandardMaterial
            color="#FFF8E8"
            emissive="#FFD699"
            emissiveIntensity={1.45}
            toneMapped={false}
          />
        </mesh>
        <VolumetricLightCone
          length={2.65}
          topRadius={0.2}
          bottomRadius={1.25}
          color="#FFE1B0"
          opacity={0.048}
          position={[0, -1.36, 0]}
          edgePower={2.05}
          axialPower={1.75}
        />
      </group>

      {/* Two Front Recessed Accent Downlights */}
      {[-0.95, 0.64].map((dx) => (
        <group key={dx} position={[dx, ceilingY - 0.01, -4.45]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.048, 0.072, 20]} />
            <meshStandardMaterial color={P.charcoal} roughness={0.4} metalness={0.55} />
          </mesh>
          <mesh position={[0, -0.004, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.048, 18]} />
            <meshStandardMaterial
              color="#FFF8E8"
              emissive="#FFD799"
              emissiveIntensity={1.38}
              toneMapped={false}
            />
          </mesh>
          <VolumetricLightCone
            length={2.45}
            topRadius={0.048}
            bottomRadius={0.82}
            color="#FFE0AE"
            opacity={0.038}
            position={[0, -1.25, 0]}
            edgePower={2.1}
            axialPower={1.85}
          />
        </group>
      ))}

      {/* Four Enclosed Room Walls with Wainscot & Baseboards */}
      {/* Front Entrance Wall (z = -5.2) */}
      <group position={[0, 0, frontWallZ]}>
        <mesh position={[0, ceilingY / 2, 0]} receiveShadow>
          <boxGeometry args={[roomW + 0.2, ceilingY, 0.14]} />
          <meshStandardMaterial map={plasterTex} roughness={0.84} />
        </mesh>
        <mesh position={[0, 0.42, 0.08]} receiveShadow>
          <boxGeometry args={[roomW, 0.84, 0.03]} />
          <meshStandardMaterial color="#18253C" roughness={0.72} />
        </mesh>
        <mesh position={[0, 0.855, 0.092]}>
          <boxGeometry args={[roomW, 0.045, 0.045]} />
          <meshStandardMaterial map={woodTex} roughness={0.54} />
        </mesh>
        <mesh position={[0, 0.06, 0.095]}>
          <boxGeometry args={[roomW, 0.12, 0.03]} />
          <meshStandardMaterial color={P.charcoal} roughness={0.62} />
        </mesh>
        <mesh position={[0, ceilingY - 0.14, 0.075]}>
          <planeGeometry args={[roomW, 0.28]} />
          <meshBasicMaterial map={cornerAoTex} transparent opacity={0.58} depthWrite={false} />
        </mesh>
      </group>

      {/* Left Wall (x = -2.2) */}
      <group position={[-2.2, 0, -2.0]} rotation={[0, Math.PI / 2, 0]}>
        <mesh position={[0, ceilingY / 2, 0]} receiveShadow>
          <boxGeometry args={[roomD + 0.2, ceilingY, 0.14]} />
          <meshStandardMaterial map={plasterTex} roughness={0.86} />
        </mesh>
        <mesh position={[0, 0.42, 0.08]} receiveShadow>
          <boxGeometry args={[roomD, 0.84, 0.03]} />
          <meshStandardMaterial color="#18253C" roughness={0.72} />
        </mesh>
        <mesh position={[0, 0.855, 0.092]}>
          <boxGeometry args={[roomD, 0.045, 0.045]} />
          <meshStandardMaterial map={woodTex} roughness={0.54} />
        </mesh>
        <mesh position={[0, ceilingY - 0.14, 0.075]}>
          <planeGeometry args={[roomD, 0.28]} />
          <meshBasicMaterial map={cornerAoTex} transparent opacity={0.55} depthWrite={false} />
        </mesh>
      </group>

      {/* Right Wall (x = +2.2) */}
      <group position={[2.2, 0, -2.0]} rotation={[0, -Math.PI / 2, 0]}>
        <mesh position={[0, ceilingY / 2, 0]} receiveShadow>
          <boxGeometry args={[roomD + 0.2, ceilingY, 0.14]} />
          <meshStandardMaterial map={plasterTex} roughness={0.86} />
        </mesh>
        <mesh position={[0, 0.42, 0.08]} receiveShadow>
          <boxGeometry args={[roomD, 0.84, 0.03]} />
          <meshStandardMaterial color="#18253C" roughness={0.72} />
        </mesh>
        <mesh position={[0, 0.855, 0.092]}>
          <boxGeometry args={[roomD, 0.045, 0.045]} />
          <meshStandardMaterial map={woodTex} roughness={0.54} />
        </mesh>
        <mesh position={[0, ceilingY - 0.14, 0.075]}>
          <planeGeometry args={[roomD, 0.28]} />
          <meshBasicMaterial map={cornerAoTex} transparent opacity={0.55} depthWrite={false} />
        </mesh>
      </group>

      {/* Back Wall Behind Camera (z = +1.2) */}
      <mesh position={[0, ceilingY / 2, backWallZ]} receiveShadow>
        <boxGeometry args={[roomW + 0.2, ceilingY, 0.14]} />
        <meshStandardMaterial map={plasterTex} roughness={0.88} />
      </mesh>

      {/* Living Room Window + Curtains (Jendela dengan Gorden) at x = -0.92 */}
      <group position={[-0.92, 1.56, frontWallZ + 0.09]}>
        <mesh castShadow>
          <boxGeometry args={[1.38, 1.66, 0.07]} />
          <meshStandardMaterial color={P.charcoal} roughness={0.44} metalness={0.42} />
        </mesh>
        <mesh position={[0, 0, 0.038]}>
          <planeGeometry args={[1.24, 1.52]} />
          <meshStandardMaterial
            map={windowTex}
            emissiveMap={windowTex}
            emissive="#FFFFFF"
            emissiveIntensity={0.52}
            roughness={0.22}
          />
        </mesh>
        {/* Window Mullions */}
        <mesh position={[0, 0, 0.046]}>
          <boxGeometry args={[0.04, 1.54, 0.024]} />
          <meshStandardMaterial color={P.charcoal} roughness={0.44} metalness={0.44} />
        </mesh>
        <mesh position={[0, 0.12, 0.046]}>
          <boxGeometry args={[1.26, 0.04, 0.024]} />
          <meshStandardMaterial color={P.charcoal} roughness={0.44} metalness={0.44} />
        </mesh>

        {/* Sheer inner voile (vitrase) */}
        <mesh position={[0, -0.22, 0.068]}>
          <planeGeometry args={[1.22, 2.08]} />
          <meshStandardMaterial
            color="#E8EDF5"
            transparent
            opacity={0.24}
            roughness={0.9}
          />
        </mesh>

        {/* Curtain Rod + Finials */}
        <mesh position={[0, 0.94, 0.11]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.015, 0.015, 1.92, 14]} />
          <meshStandardMaterial
            color="#CBD5E1"
            roughness={0.28}
            metalness={0.84}
            roughnessMap={metalMaps.roughnessMap}
          />
        </mesh>
        {[-0.97, 0.97].map((fx) => (
          <mesh key={fx} position={[fx, 0.94, 0.11]}>
            <sphereGeometry args={[0.026, 12, 12]} />
            <meshStandardMaterial color="#CBD5E1" roughness={0.26} metalness={0.86} />
          </mesh>
        ))}

        {/* Layered Pleated Curtain Drapes Left & Right */}
        {[-1, 1].map((side) =>
          [0, 1, 2, 3, 4].map((fold) => (
            <mesh
              key={`${side}-${fold}`}
              position={[side * (0.56 + fold * 0.072), -0.26, 0.105 + (fold % 2) * 0.018]}
              castShadow
              receiveShadow
            >
              <cylinderGeometry args={[0.042, 0.052, 2.38, 12]} />
              <meshStandardMaterial
                color={fold % 2 === 0 ? '#323E54' : '#3C4A63'}
                roughness={0.92}
                roughnessMap={polymerMaps.roughnessMap}
              />
            </mesh>
          ))
        )}
      </group>

      {/* Wooden Front Door (Pintu Depan Rumah) at x = +0.64 */}
      <group position={[0.64, 0, frontWallZ + 0.095]}>
        {/* Outer Jamb */}
        <mesh position={[0, 1.13, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.06, 2.26, 0.08]} />
          <meshStandardMaterial color={P.charcoal} roughness={0.46} metalness={0.38} />
        </mesh>
        {/* Solid Wood Door Leaf */}
        <mesh position={[-0.08, 1.11, 0.025]} castShadow receiveShadow>
          <boxGeometry args={[0.78, 2.18, 0.05]} />
          <meshPhysicalMaterial
            map={woodTex}
            roughness={0.48}
            metalness={0.05}
            clearcoat={0.24}
          />
        </mesh>
        {/* Door Architectural Trim Grooves */}
        {[0.58, 1.12, 1.66].map((gy) => (
          <mesh key={gy} position={[-0.08, gy, 0.054]}>
            <boxGeometry args={[0.64, 0.018, 0.008]} />
            <meshStandardMaterial color="#5E4026" roughness={0.58} />
          </mesh>
        ))}
        {/* Brushed Stainless Lever Handle + Lockset */}
        <group position={[-0.36, 1.04, 0.068]}>
          <mesh>
            <boxGeometry args={[0.045, 0.16, 0.012]} />
            <meshStandardMaterial
              color="#CBD5E1"
              roughness={0.24}
              metalness={0.88}
              roughnessMap={metalMaps.roughnessMap}
            />
          </mesh>
          <mesh position={[0.05, 0.03, 0.025]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.01, 0.01, 0.12, 12]} />
            <meshStandardMaterial color="#E2E8F0" roughness={0.22} metalness={0.9} />
          </mesh>
        </group>
        {/* Warm Frosted Glass Sidelight Strip */}
        <mesh position={[0.4, 1.12, 0.032]}>
          <planeGeometry args={[0.14, 2.04]} />
          <meshStandardMaterial
            color="#FFE2B3"
            emissive="#FFB86C"
            emissiveIntensity={0.78}
            roughness={0.22}
          />
        </mesh>
        {/* Welcome Mat (Keset Pintu Depan) */}
        <mesh position={[0, 0.008, 0.38]} receiveShadow>
          <boxGeometry args={[0.88, 0.014, 0.48]} />
          <meshStandardMaterial color="#253042" roughness={0.95} />
        </mesh>
      </group>

      {/* Woven Living Room Carpet (Karpet Ruang Tamu) */}
      <mesh position={[-0.22, 0.008, -2.35]} receiveShadow>
        <boxGeometry args={[2.16, 0.014, 2.52]} />
        <meshStandardMaterial map={rugTex} roughness={0.95} />
      </mesh>

      {/* Living Room 3-Seater Sofa (Sofa) along Left Wall */}
      <group position={[-1.52, 0, -2.35]}>
        {/* Walnut Legs */}
        {[
          [-0.34, -0.96],
          [0.34, -0.96],
          [-0.34, 0.96],
          [0.34, 0.96],
        ].map(([lx, lz], i) => (
          <mesh key={i} position={[lx, 0.07, lz]} castShadow>
            <cylinderGeometry args={[0.025, 0.018, 0.14, 10]} />
            <meshStandardMaterial color="#5E4026" roughness={0.58} />
          </mesh>
        ))}
        {/* Upholstered Base Frame */}
        <mesh position={[0, 0.21, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.84, 0.16, 2.12]} />
          <meshStandardMaterial
            color="#26334A"
            roughness={0.88}
            roughnessMap={polymerMaps.roughnessMap}
          />
        </mesh>
        {/* 3 Plush Seat Cushions */}
        {[-0.64, 0, 0.64].map((cz, i) => (
          <mesh key={i} position={[0.04, 0.35, cz]} castShadow receiveShadow>
            <boxGeometry args={[0.74, 0.14, 0.61]} />
            <meshStandardMaterial
              color="#31415E"
              roughness={0.88}
              roughnessMap={polymerMaps.roughnessMap}
            />
          </mesh>
        ))}
        {/* Backrest Structure + 3 Cushions */}
        <mesh position={[-0.34, 0.56, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.18, 0.56, 2.12]} />
          <meshStandardMaterial color="#232F44" roughness={0.9} />
        </mesh>
        {[-0.64, 0, 0.64].map((cz, i) => (
          <mesh
            key={i}
            position={[-0.2, 0.62, cz]}
            rotation={[0, 0, -0.14]}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[0.15, 0.44, 0.6]} />
            <meshStandardMaterial
              color="#344564"
              roughness={0.9}
              roughnessMap={polymerMaps.roughnessMap}
            />
          </mesh>
        ))}
        {/* Left & Right Armrests */}
        {[-0.99, 0.99].map((az) => (
          <mesh key={az} position={[0, 0.42, az]} castShadow receiveShadow>
            <boxGeometry args={[0.84, 0.34, 0.15]} />
            <meshStandardMaterial color="#28364E" roughness={0.88} />
          </mesh>
        ))}
        {/* Accent Throw Pillows */}
        <mesh position={[-0.08, 0.54, -0.76]} rotation={[0.25, 0.4, -0.2]} castShadow>
          <boxGeometry args={[0.14, 0.32, 0.32]} />
          <meshStandardMaterial color="#C8754E" roughness={0.92} />
        </mesh>
        <mesh position={[-0.08, 0.54, 0.76]} rotation={[-0.25, -0.35, -0.2]} castShadow>
          <boxGeometry args={[0.14, 0.32, 0.32]} />
          <meshStandardMaterial color="#E6DEC8" roughness={0.92} />
        </mesh>
        <mesh position={[-0.1, 0.52, 0.12]} rotation={[0.12, 0.15, -0.18]} castShadow>
          <boxGeometry args={[0.12, 0.28, 0.28]} />
          <meshStandardMaterial color="#C8754E" roughness={0.92} />
        </mesh>
      </group>

      {/* Framed Wall Art above Sofa */}
      {[-2.85, -1.9].map((az, idx) => (
        <group key={az} position={[-2.11, 1.66, az]} rotation={[0, Math.PI / 2, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.56, 0.72, 0.032]} />
            <meshStandardMaterial color="#4A3525" roughness={0.58} />
          </mesh>
          <mesh position={[0, 0, 0.018]}>
            <planeGeometry args={[0.48, 0.64]} />
            <meshStandardMaterial color="#EFE7D8" roughness={0.86} />
          </mesh>
          <mesh position={[0, idx === 0 ? 0.04 : -0.04, 0.021]}>
            <circleGeometry args={[0.12, 24]} />
            <meshStandardMaterial color={idx === 0 ? '#C8754E' : P.navyMid} roughness={0.78} />
          </mesh>
        </group>
      ))}

      {/* Side Table + Warm Table Lamp (Lampu Meja Hangat) */}
      <group position={[-1.78, 0, -3.88]}>
        <mesh position={[0, 0.56, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.26, 0.26, 0.038, 24]} />
          <meshPhysicalMaterial map={woodTex} roughness={0.48} clearcoat={0.2} />
        </mesh>
        <mesh position={[0, 0.28, 0]} castShadow>
          <cylinderGeometry args={[0.038, 0.052, 0.56, 14]} />
          <meshStandardMaterial color="#25211D" roughness={0.48} metalness={0.35} />
        </mesh>
        <mesh position={[0, 0.02, 0]} receiveShadow>
          <cylinderGeometry args={[0.17, 0.19, 0.04, 20]} />
          <meshStandardMaterial color="#25211D" roughness={0.48} metalness={0.35} />
        </mesh>
        {/* Table Lamp Base + Glowing Warm Shade */}
        <mesh position={[0, 0.68, 0]} castShadow>
          <cylinderGeometry args={[0.045, 0.065, 0.2, 16]} />
          <meshStandardMaterial color="#C89B6E" roughness={0.36} metalness={0.55} />
        </mesh>
        <mesh position={[0, 0.9, 0]}>
          <cylinderGeometry args={[0.12, 0.19, 0.24, 24]} />
          <meshStandardMaterial
            color="#FFF2D6"
            emissive="#FFB96A"
            emissiveIntensity={1.52}
            roughness={0.58}
            toneMapped={false}
          />
        </mesh>
        <VolumetricLightCone
          length={0.75}
          topRadius={0.14}
          bottomRadius={0.44}
          color="#FFD396"
          opacity={0.042}
          position={[0, 0.48, 0]}
          edgePower={2.0}
          axialPower={1.7}
        />
      </group>

      {/* Coffee Table (Meja Tamu) + Tray, Mugs, Book & Vase */}
      <group position={[-0.25, 0, -2.35]}>
        <mesh position={[0, 0.41, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.64, 0.044, 1.08]} />
          <meshPhysicalMaterial map={woodTex} roughness={0.42} clearcoat={0.28} />
        </mesh>
        <mesh position={[0, 0.15, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.56, 0.024, 0.98]} />
          <meshStandardMaterial color="#1E293B" roughness={0.54} metalness={0.38} />
        </mesh>
        {[
          [-0.27, -0.48],
          [0.27, -0.48],
          [-0.27, 0.48],
          [0.27, 0.48],
        ].map(([lx, lz], i) => (
          <mesh key={i} position={[lx, 0.2, lz]} castShadow>
            <boxGeometry args={[0.032, 0.4, 0.032]} />
            <meshStandardMaterial color={P.charcoal} roughness={0.38} metalness={0.58} />
          </mesh>
        ))}

        {/* Serving Tray + Ceramic Mugs */}
        <mesh position={[0.04, 0.44, -0.18]} castShadow receiveShadow>
          <boxGeometry args={[0.3, 0.018, 0.36]} />
          <meshStandardMaterial color="#273244" roughness={0.48} metalness={0.24} />
        </mesh>
        {[
          [-0.02, -0.24],
          [0.09, -0.12],
        ].map(([mx, mz], i) => (
          <mesh key={i} position={[mx, 0.495, mz]} castShadow>
            <cylinderGeometry args={[0.036, 0.032, 0.082, 14]} />
            <meshPhysicalMaterial
              color={i === 0 ? P.creamLight : '#C8754E'}
              roughness={0.32}
              clearcoat={0.4}
            />
          </mesh>
        ))}

        {/* Stacked Coffee Table Book */}
        <mesh position={[-0.06, 0.448, 0.22]} rotation={[0, 0.14, 0]} castShadow>
          <boxGeometry args={[0.22, 0.032, 0.28]} />
          <meshStandardMaterial color={P.navy} roughness={0.62} />
        </mesh>

        {/* Ceramic Vase */}
        <mesh position={[0.12, 0.51, 0.26]} castShadow>
          <cylinderGeometry args={[0.032, 0.052, 0.16, 16]} />
          <meshPhysicalMaterial color="#EFE7D8" roughness={0.34} clearcoat={0.35} />
        </mesh>
      </group>

      {/* TV Media Console + 55" Smart TV on Right Wall */}
      <group position={[1.92, 0, -2.25]}>
        <mesh position={[0, 0.25, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.46, 0.44, 1.82]} />
          <meshStandardMaterial color={P.navyDeep} roughness={0.56} metalness={0.18} />
        </mesh>
        <mesh position={[0, 0.485, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.48, 0.036, 1.86]} />
          <meshPhysicalMaterial map={woodTex} roughness={0.46} clearcoat={0.22} />
        </mesh>
        {[-0.58, 0, 0.58].map((dz) => (
          <group key={dz} position={[-0.235, 0.25, dz]}>
            <mesh>
              <boxGeometry args={[0.012, 0.34, 0.54]} />
              <meshStandardMaterial color="#182B4B" roughness={0.52} />
            </mesh>
            <mesh position={[-0.012, 0.06, 0]}>
              <boxGeometry args={[0.014, 0.016, 0.12]} />
              <meshStandardMaterial color="#D4A66A" roughness={0.28} metalness={0.8} />
            </mesh>
          </group>
        ))}

        {/* Wall-Mounted Flat-Screen Televisi */}
        <group position={[0.2, 1.18, 0]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.045, 0.76, 1.32]} />
            <meshStandardMaterial color="#0A0E17" roughness={0.36} metalness={0.48} />
          </mesh>
          <mesh position={[-0.024, 0, 0]} rotation={[0, -Math.PI / 2, 0]}>
            <planeGeometry args={[1.26, 0.7]} />
            <meshStandardMaterial
              map={tvTexture ?? tvTex}
              emissiveMap={tvTexture ?? tvTex}
              emissive="#FFFFFF"
              emissiveIntensity={0.62}
              roughness={0.16}
            />
          </mesh>
        </group>
      </group>

      {/* Tall Illuminated Lemari Pajang (Display Shelf Cabinet) */}
      <group position={[1.95, 0, -3.72]}>
        <mesh position={[0.16, 1.0, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.04, 2.0, 0.74]} />
          <meshStandardMaterial color={P.navyDeep} roughness={0.6} />
        </mesh>
        {[-0.36, 0.36].map((sz) => (
          <mesh key={sz} position={[0, 1.0, sz]} castShadow receiveShadow>
            <boxGeometry args={[0.36, 2.0, 0.036]} />
            <meshStandardMaterial color={P.charcoal} roughness={0.48} metalness={0.36} />
          </mesh>
        ))}
        <mesh position={[0, 0.24, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.36, 0.48, 0.74]} />
          <meshStandardMaterial color={P.navy} roughness={0.58} />
        </mesh>
        {[0.5, 0.96, 1.44, 1.98].map((sy, rIdx) => (
          <group key={sy}>
            <mesh position={[0, sy, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.34, 0.028, 0.7]} />
              <meshPhysicalMaterial map={woodTex} roughness={0.5} clearcoat={0.18} />
            </mesh>
            {rIdx < 3 && (
              <mesh position={[-0.14, sy + 0.43, 0]}>
                <boxGeometry args={[0.014, 0.012, 0.62]} />
                <meshStandardMaterial
                  color="#FFF2D6"
                  emissive="#FFCF8C"
                  emissiveIntensity={1.15}
                  toneMapped={false}
                />
              </mesh>
            )}
            {rIdx < 3 && (
              <>
                <mesh position={[-0.02, sy + 0.11, -0.18]} castShadow>
                  <boxGeometry args={[0.14, 0.19, 0.12]} />
                  <meshStandardMaterial color={rIdx % 2 === 0 ? '#E8DFCF' : P.navyMid} roughness={0.62} />
                </mesh>
                <mesh position={[0.02, sy + 0.09, 0.14]} castShadow>
                  <cylinderGeometry args={[0.048, 0.056, 0.15, 14]} />
                  <meshStandardMaterial color={rIdx === 1 ? P.orange : '#CBD5E1'} roughness={0.42} />
                </mesh>
              </>
            )}
          </group>
        ))}
      </group>

      {/* Indoor Potted Plant near Display Cabinet & Entrance */}
      <group position={[1.82, 0, -4.42]}>
        <mesh position={[0, 0.19, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.15, 0.12, 0.38, 16]} />
          <meshStandardMaterial color="#D6CFC4" roughness={0.78} />
        </mesh>
        <mesh position={[0, 0.56, 0]} castShadow>
          <dodecahedronGeometry args={[0.24, 1]} />
          <meshStandardMaterial color="#2D5941" roughness={0.85} />
        </mesh>
        <mesh position={[-0.1, 0.72, 0.08]} castShadow>
          <dodecahedronGeometry args={[0.17, 1]} />
          <meshStandardMaterial color="#3B6D50" roughness={0.85} />
        </mesh>
      </group>

      {/* Single Living Room CCTV Unit in Upper-Right Corner facing Front Door & Living Room */}
      {showDefaultCctv && (
        <>
          <DetailedCctvUnit3D
            variant="wired"
            mountPos={cctvPos}
            baseTarget={[-0.38, 0.72, -2.45]}
            wallZ={frontWallZ + 0.08}
            ceilingY={ceilingY}
            frame={frame}
            sweepAngleRad={0.11}
            sweepSpeed={0.036}
            sweepPhase={0.4}
            beamOpacity={0.068}
            coneLength={3.85}
            coneRadius={1.25}
            zoneLightIntensity={0.85}
          />

          {/* Horizontal Cornice Conduit Tucked Cleanly from CCTV Riser into Corner */}
          <mesh position={[1.98, ceilingY - 0.035, frontWallZ + 0.115]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.0105, 0.0105, 0.38, 14]} />
            <meshPhysicalMaterial
              color="#E5ECF4"
              roughness={0.34}
              metalness={0.06}
              clearcoat={0.22}
              roughnessMap={polymerMaps.roughnessMap}
            />
          </mesh>
        </>
      )}

      {children}
    </group>
  );
};
