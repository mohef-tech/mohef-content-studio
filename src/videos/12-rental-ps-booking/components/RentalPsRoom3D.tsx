import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import {
  makeInteriorFloorTexture,
  makePlasterTexture,
  makeWoodTexture,
} from '../../09-cctv/textures';
import { CCTV_PALETTE as P } from '../../09-cctv/timeline';
import {
  makeBrushedMetalMaps,
  makeCornerAoTexture,
  makeMicroPolymerMaps,
  makeRadialAoTexture,
} from '../../10-cctv-kabel-vs-tanpa-kabel/pbrTextures';
import { PsGamingUnit3D } from './PsGamingUnit3D';
import {
  drawGameplayScreen,
  drawGamePosterCanvas,
  drawUnitPlaqueCanvas,
  drawWallSignCanvas,
  GAME_SCREEN_H,
  GAME_SCREEN_W,
} from './RentalScreensCanvas';

export const ROOM_DIM = {
  width: 6.7,
  halfW: 3.35,
  backZ: -4.4,
  frontZ: 4.5,
  depth: 8.9,
  centerZ: 0.05,
  ceilingY: 3.25,
} as const;

// Schedule calendar display mounted on the wall behind the ONE-SIDE cashier counter (right side)
export const SCHEDULE_TV_CENTER: [number, number, number] = [1.05, 1.9, -4.25];

interface UnitPlacement {
  unitNumber: number;
  side: 'left' | 'right';
  zPos: number;
  seatingType: 'sofa' | 'chairs';
  gameVariant: number;
  frameShift: number;
  accentColor: string;
}

const UNITS_CONFIG: UnitPlacement[] = [
  // Left Row (Units 1–4, front to back, facing +X)
  { unitNumber: 1, side: 'left', zPos: 2.65, seatingType: 'sofa', gameVariant: 0, frameShift: 0, accentColor: '#22D3EE' },
  { unitNumber: 2, side: 'left', zPos: 0.95, seatingType: 'chairs', gameVariant: 1, frameShift: 22, accentColor: '#FB923C' },
  { unitNumber: 3, side: 'left', zPos: -0.75, seatingType: 'sofa', gameVariant: 2, frameShift: 45, accentColor: '#34D399' },
  { unitNumber: 4, side: 'left', zPos: -2.45, seatingType: 'chairs', gameVariant: 3, frameShift: 15, accentColor: '#22D3EE' },
  // Right Row (Units 5–8, front to back, facing -X)
  { unitNumber: 5, side: 'right', zPos: 2.65, seatingType: 'chairs', gameVariant: 1, frameShift: 60, accentColor: '#FB923C' },
  { unitNumber: 6, side: 'right', zPos: 0.95, seatingType: 'sofa', gameVariant: 0, frameShift: 35, accentColor: '#34D399' },
  { unitNumber: 7, side: 'right', zPos: -0.75, seatingType: 'chairs', gameVariant: 3, frameShift: 52, accentColor: '#22D3EE' },
  { unitNumber: 8, side: 'right', zPos: -2.45, seatingType: 'sofa', gameVariant: 2, frameShift: 12, accentColor: '#FB923C' },
];

export interface RentalPsRoom3DProps {
  frame: number;
  scheduleTexture: THREE.Texture;
  cashierTabletTexture?: THREE.Texture;
  unitTvOverrides?: Partial<Record<number, THREE.Texture>>;
}

export const RentalPsRoom3D: React.FC<RentalPsRoom3DProps> = ({
  frame,
  scheduleTexture,
  cashierTabletTexture,
  unitTvOverrides,
}) => {
  const floorTex = useMemo(() => makeInteriorFloorTexture(7, 9), []);
  const wallTex = useMemo(() => makePlasterTexture('#1E2F4F', 4, 2), []);
  const ceilingTex = useMemo(() => makePlasterTexture('#1A2844', 4, 6), []);
  const woodTex = useMemo(() => makeWoodTexture(2, 2), []);
  const fabricMaps = useMemo(() => makeMicroPolymerMaps(), []);
  const metalMaps = useMemo(() => makeBrushedMetalMaps(), []);
  const cornerAoTex = useMemo(() => makeCornerAoTexture(), []);
  const radialAoTex = useMemo(() => makeRadialAoTexture(), []);

  // 4 shared animated gameplay canvas textures (used across all 8 glowing TVs)
  const gameScreens = useMemo(() => {
    return [0, 1, 2, 3].map(() => {
      const canvas = document.createElement('canvas');
      canvas.width = GAME_SCREEN_W;
      canvas.height = GAME_SCREEN_H;
      const ctx = canvas.getContext('2d')!;
      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      return { canvas, ctx, tex };
    });
  }, []);

  // 4 crisp framed game posters for walls
  const gamePosters = useMemo(() => {
    return [0, 1, 2, 3].map((v) => {
      const canvas = document.createElement('canvas');
      canvas.width = 360;
      canvas.height = 512;
      const ctx = canvas.getContext('2d')!;
      drawGamePosterCanvas(ctx, 360, 512, v);
      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      return tex;
    });
  }, []);

  // 8 numbered Unit plaques
  const unitPlaques = useMemo(() => {
    return UNITS_CONFIG.map((u) => {
      const canvas = document.createElement('canvas');
      canvas.width = 320;
      canvas.height = 96;
      const ctx = canvas.getContext('2d')!;
      drawUnitPlaqueCanvas(ctx, 320, 96, u.unitNumber, u.accentColor);
      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      return tex;
    });
  }, []);

  // Header sign above schedule display
  const wallSignTex = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 128;
    const ctx = canvas.getContext('2d')!;
    drawWallSignCanvas(ctx, 1024, 128);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }, []);

  useEffect(() => {
    return () => {
      floorTex.dispose();
      wallTex.dispose();
      ceilingTex.dispose();
      woodTex.dispose();
      fabricMaps.dispose();
      metalMaps.dispose();
      cornerAoTex.dispose();
      radialAoTex.dispose();
      gameScreens.forEach((g) => g.tex.dispose());
      gamePosters.forEach((p) => p.dispose());
      unitPlaques.forEach((t) => t.dispose());
      wallSignTex.dispose();
    };
  }, [
    floorTex,
    wallTex,
    ceilingTex,
    woodTex,
    fabricMaps,
    metalMaps,
    cornerAoTex,
    radialAoTex,
    gameScreens,
    gamePosters,
    unitPlaques,
    wallSignTex,
  ]);

  useMemo(() => {
    gameScreens.forEach((g, idx) => {
      drawGameplayScreen(g.ctx, g.canvas.width, g.canvas.height, idx, frame + idx * 17);
      g.tex.needsUpdate = true;
    });
  }, [frame, gameScreens]);

  const ceilingY = ROOM_DIM.ceilingY;
  const ceilingPanelZs = [2.4, 0.3, -1.8, -3.5];

  return (
    <group>
      {/* Bright, clear, even architectural lighting (NO fog, NO bloom bleed) */}
      <hemisphereLight args={['#DCE8FA', '#334155', 1.15]} />
      <directionalLight
        position={[0.4, 3.05, 1.6]}
        intensity={0.85}
        color="#F8FAFC"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-bias={-0.0004}
      />
      <pointLight position={[-1.4, 2.9, 1.8]} intensity={1.75} distance={9} decay={1.5} color="#FFF7EA" />
      <pointLight position={[1.4, 2.9, 1.8]} intensity={1.75} distance={9} decay={1.5} color="#FFF7EA" />
      <pointLight position={[-1.4, 2.9, -1.4]} intensity={1.85} distance={9} decay={1.5} color="#F1F7FF" />
      <pointLight position={[1.4, 2.9, -1.4]} intensity={1.85} distance={9} decay={1.5} color="#F1F7FF" />
      <pointLight position={[1.05, 2.85, -3.3]} intensity={1.65} distance={7} decay={1.6} color="#FFFFFF" />

      {/* Clean Matte-Satin Ceramic Tile Floor (NO excessive wet floor reflections) */}
      <mesh position={[0, 0, ROOM_DIM.centerZ]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[ROOM_DIM.width, ROOM_DIM.depth]} />
        <meshStandardMaterial
          map={floorTex}
          color="#3A4A66"
          roughness={0.62}
          metalness={0.05}
        />
      </mesh>

      {/* Center aisle subtle dark grey runner mat */}
      <mesh position={[0, 0.002, 0.1]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[1.35, 7.6]} />
        <meshStandardMaterial color="#1E2B44" roughness={0.78} metalness={0.04} />
      </mesh>

      {/* Enclosed Bright Ceiling */}
      <mesh position={[0, ceilingY, ROOM_DIM.centerZ]} rotation={[Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[ROOM_DIM.width, ROOM_DIM.depth]} />
        <meshStandardMaterial map={ceilingTex} color="#1A2945" roughness={0.82} metalness={0.05} />
      </mesh>

      {/* Architectural Ceiling Cove + Crisp Gaming Accent Strip */}
      <mesh position={[0, ceilingY - 0.07, ROOM_DIM.centerZ]}>
        <boxGeometry args={[4.1, 0.11, 7.7]} />
        <meshStandardMaterial color="#1F3152" roughness={0.74} metalness={0.06} />
      </mesh>
      {[-2.06, 2.06].map((cx) => (
        <mesh key={cx} position={[cx, ceilingY - 0.06, ROOM_DIM.centerZ]}>
          <boxGeometry args={[0.018, 0.016, 7.6]} />
          <meshStandardMaterial
            color="#22D3EE"
            emissive="#22D3EE"
            emissiveIntensity={0.85}
            toneMapped={false}
          />
        </mesh>
      ))}

      {/* Clean Neutral-White Flush Ceiling LED Panels (no volumetric cones!) */}
      {[-1.1, 1.1].map((px) =>
        ceilingPanelZs.map((pz) => (
          <group key={`${px}-${pz}`} position={[px, ceilingY - 0.13, pz]}>
            <mesh>
              <boxGeometry args={[0.56, 0.02, 0.56]} />
              <meshStandardMaterial color="#334155" roughness={0.4} metalness={0.5} />
            </mesh>
            <mesh position={[0, -0.012, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <planeGeometry args={[0.5, 0.5]} />
              <meshStandardMaterial
                color="#FFFFFF"
                emissive="#F8FAFC"
                emissiveIntensity={0.95}
                toneMapped={false}
              />
            </mesh>
          </group>
        ))
      )}

      {/* Left & Right Enclosed Walls */}
      <mesh position={[-ROOM_DIM.halfW, ceilingY / 2, ROOM_DIM.centerZ]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[ROOM_DIM.depth, ceilingY]} />
        <meshStandardMaterial map={wallTex} color="#1E2F4F" roughness={0.78} metalness={0.05} />
      </mesh>
      <mesh position={[ROOM_DIM.halfW, ceilingY / 2, ROOM_DIM.centerZ]} rotation={[0, -Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[ROOM_DIM.depth, ceilingY]} />
        <meshStandardMaterial map={wallTex} color="#1E2F4F" roughness={0.78} metalness={0.05} />
      </mesh>

      {/* Back Wall (Z = -4.4) */}
      <mesh position={[0, ceilingY / 2, ROOM_DIM.backZ]} receiveShadow>
        <planeGeometry args={[ROOM_DIM.width, ceilingY]} />
        <meshStandardMaterial map={wallTex} color="#1A2945" roughness={0.76} metalness={0.06} />
      </mesh>

      {/* Front Glass Entrance Wall behind camera (Z = +4.5) */}
      <group position={[0, 0, ROOM_DIM.frontZ]}>
        <mesh position={[0, ceilingY / 2, 0]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[ROOM_DIM.width, ceilingY]} />
          <meshStandardMaterial color="#13213A" roughness={0.45} metalness={0.25} />
        </mesh>
        {[-2.3, -0.8, 0.8, 2.3].map((mx) => (
          <mesh key={mx} position={[mx, ceilingY / 2, -0.04]}>
            <boxGeometry args={[0.07, ceilingY, 0.08]} />
            <meshStandardMaterial color="#1E293B" roughness={0.38} metalness={0.68} />
          </mesh>
        ))}
      </group>

      {/* Architectural Baseboards & Wall AO Strips */}
      <mesh position={[-ROOM_DIM.halfW + 0.015, 0.055, ROOM_DIM.centerZ]}>
        <boxGeometry args={[0.03, 0.11, ROOM_DIM.depth]} />
        <meshStandardMaterial color="#0F172A" roughness={0.5} metalness={0.3} />
      </mesh>
      <mesh position={[ROOM_DIM.halfW - 0.015, 0.055, ROOM_DIM.centerZ]}>
        <boxGeometry args={[0.03, 0.11, ROOM_DIM.depth]} />
        <meshStandardMaterial color="#0F172A" roughness={0.5} metalness={0.3} />
      </mesh>
      <mesh position={[0, 0.055, ROOM_DIM.backZ + 0.015]}>
        <boxGeometry args={[ROOM_DIM.width, 0.11, 0.03]} />
        <meshStandardMaterial color="#0F172A" roughness={0.5} metalness={0.3} />
      </mesh>
      <mesh position={[0, ceilingY - 0.16, ROOM_DIM.backZ + 0.01]}>
        <planeGeometry args={[ROOM_DIM.width, 0.34]} />
        <meshBasicMaterial map={cornerAoTex} transparent opacity={0.5} depthWrite={false} />
      </mesh>

      {/* Split AC Unit on upper back-left wall */}
      <group position={[-1.9, 2.78, ROOM_DIM.backZ + 0.12]}>
        <mesh castShadow>
          <boxGeometry args={[0.96, 0.26, 0.22]} />
          <meshStandardMaterial color="#F1F5F9" roughness={0.34} metalness={0.08} />
        </mesh>
        <mesh position={[0, -0.07, 0.112]}>
          <boxGeometry args={[0.88, 0.04, 0.01]} />
          <meshStandardMaterial color="#0F172A" roughness={0.5} />
        </mesh>
        <mesh position={[0.34, 0.04, 0.112]}>
          <boxGeometry args={[0.06, 0.024, 0.008]} />
          <meshStandardMaterial color="#34D399" emissive="#34D399" emissiveIntensity={1.1} toneMapped={false} />
        </mesh>
      </group>

      {/* Framed Game Posters along Side Walls (between booths, visible during room sweep!) */}
      {[1.8, 0.1, -1.6].map((pz, idx) => (
        <React.Fragment key={pz}>
          {/* Left wall poster */}
          <group position={[-ROOM_DIM.halfW + 0.025, 2.48, pz]} rotation={[0, Math.PI / 2, 0]}>
            <mesh castShadow>
              <boxGeometry args={[0.42, 0.58, 0.025]} />
              <meshStandardMaterial color="#0F172A" roughness={0.4} metalness={0.4} />
            </mesh>
            <mesh position={[0, 0, 0.015]}>
              <planeGeometry args={[0.38, 0.54]} />
              <meshStandardMaterial
                map={gamePosters[idx % 4]}
                emissiveMap={gamePosters[idx % 4]}
                emissive="#FFFFFF"
                emissiveIntensity={0.35}
                roughness={0.32}
              />
            </mesh>
          </group>
          {/* Right wall poster */}
          <group position={[ROOM_DIM.halfW - 0.025, 2.48, pz]} rotation={[0, -Math.PI / 2, 0]}>
            <mesh castShadow>
              <boxGeometry args={[0.42, 0.58, 0.025]} />
              <meshStandardMaterial color="#0F172A" roughness={0.4} metalness={0.4} />
            </mesh>
            <mesh position={[0, 0, 0.015]}>
              <planeGeometry args={[0.38, 0.54]} />
              <meshStandardMaterial
                map={gamePosters[(idx + 2) % 4]}
                emissiveMap={gamePosters[(idx + 2) % 4]}
                emissive="#FFFFFF"
                emissiveIntensity={0.35}
                roughness={0.32}
              />
            </mesh>
          </group>
        </React.Fragment>
      ))}

      {/* BACK-LEFT ZONE (X = -2.95 to -0.35): Drink Chiller Fridge + Framed Game Posters */}
      <group position={[0, 0, ROOM_DIM.backZ]}>
        {/* Glass-Door Cold Drink Chiller Fridge (authentic Indonesian rental PS corner) */}
        <group position={[-2.45, 0, 0.42]}>
          <mesh position={[0, 0.92, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.74, 1.84, 0.64]} />
            <meshStandardMaterial color="#111827" roughness={0.36} metalness={0.42} />
          </mesh>
          {/* Illuminated chilled interior */}
          <mesh position={[0, 0.98, 0.322]}>
            <planeGeometry args={[0.6, 1.38]} />
            <meshStandardMaterial
              color="#CFE8FF"
              emissive="#93C5FD"
              emissiveIntensity={0.45}
              roughness={0.2}
            />
          </mesh>
          {/* Rows of colorful drink bottles inside fridge */}
          {[0.48, 0.82, 1.16, 1.48].map((sy, rIdx) => (
            <group key={sy} position={[0, sy, 0.328]}>
              <mesh position={[0, -0.06, 0]}>
                <boxGeometry args={[0.58, 0.018, 0.02]} />
                <meshStandardMaterial color="#334155" />
              </mesh>
              {[-0.2, -0.1, 0, 0.1, 0.2].map((bx, bIdx) => (
                <mesh key={bx} position={[bx, 0.03, 0]}>
                  <boxGeometry args={[0.055, 0.15, 0.02]} />
                  <meshStandardMaterial
                    color={
                      (rIdx + bIdx) % 3 === 0
                        ? '#0EA5E9'
                        : (rIdx + bIdx) % 3 === 1
                          ? '#F97316'
                          : '#10B981'
                    }
                    roughness={0.3}
                  />
                </mesh>
              ))}
            </group>
          ))}
          {/* Top fridge brand header */}
          <mesh position={[0, 1.74, 0.324]}>
            <planeGeometry args={[0.62, 0.12]} />
            <meshStandardMaterial color="#0EA5E9" emissive="#22D3EE" emissiveIntensity={0.55} />
          </mesh>
        </group>

        {/* Three Large Framed Game Posters on Back-Left Wall */}
        {[-1.55, -0.95, -0.35].map((px, idx) => (
          <group key={px} position={[px, 1.88, 0.04]}>
            <mesh castShadow>
              <boxGeometry args={[0.52, 0.74, 0.03]} />
              <meshStandardMaterial color="#0F172A" roughness={0.38} metalness={0.45} />
            </mesh>
            <mesh position={[0, 0, 0.018]}>
              <planeGeometry args={[0.47, 0.68]} />
              <meshStandardMaterial
                map={gamePosters[idx]}
                emissiveMap={gamePosters[idx]}
                emissive="#FFFFFF"
                emissiveIntensity={0.38}
                roughness={0.32}
              />
            </mesh>
          </group>
        ))}

        {/* Small Snack / Stick Rack Table under Back-Left Posters */}
        <group position={[-0.95, 0, 0.38]}>
          <mesh position={[0, 0.44, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.38, 0.88, 0.56]} />
            <meshStandardMaterial color="#182742" roughness={0.6} metalness={0.14} />
          </mesh>
          <mesh position={[0, 0.9, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.44, 0.048, 0.62]} />
            <meshStandardMaterial map={woodTex} color="#B8885C" roughness={0.48} />
          </mesh>
        </group>
      </group>

      {/* BACK-RIGHT CASHIER SIDE (X = +1.05): ONE-SIDE CASHIER DESK + SCHEDULE CALENDAR DISPLAY */}
      <group position={[1.05, 0, ROOM_DIM.backZ]}>
        {/* Acoustic wood slat panel behind ONLY the cashier & schedule display */}
        <mesh position={[0, 1.75, 0.02]} receiveShadow>
          <boxGeometry args={[2.28, 3.1, 0.02]} />
          <meshStandardMaterial color="#101B33" roughness={0.82} />
        </mesh>

        {/* Header Wall Sign above Schedule Display */}
        <group position={[0, 2.86, 0.06]}>
          <mesh castShadow>
            <boxGeometry args={[1.72, 0.22, 0.03]} />
            <meshStandardMaterial color="#0B162C" roughness={0.35} metalness={0.5} />
          </mesh>
          <mesh position={[0, 0, 0.017]}>
            <planeGeometry args={[1.68, 0.2]} />
            <meshStandardMaterial
              map={wallSignTex}
              emissiveMap={wallSignTex}
              emissive="#FFFFFF"
              emissiveIntensity={0.62}
              roughness={0.3}
              toneMapped={false}
            />
          </mesh>
        </group>

        {/* LARGE SCHEDULE CALENDAR WALL DISPLAY (1.92m x 1.28m = 3:2, razor-sharp, zero bloom/glow fog) */}
        <group position={[0, 1.9, 0.12]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[2.0, 1.35, 0.05]} />
            <meshStandardMaterial
              color="#0D1422"
              roughness={0.34}
              metalness={0.58}
              roughnessMap={metalMaps.roughnessMap}
            />
          </mesh>
          <mesh position={[0, -0.668, 0.014]}>
            <boxGeometry args={[2.0, 0.018, 0.024]} />
            <meshStandardMaterial color="#64748B" roughness={0.28} metalness={0.8} />
          </mesh>
          <mesh position={[0, 0.004, 0.028]}>
            <planeGeometry args={[1.92, 1.28]} />
            <meshStandardMaterial
              map={scheduleTexture}
              emissiveMap={scheduleTexture}
              emissive="#FFFFFF"
              emissiveIntensity={0.88}
              roughness={0.24}
              metalness={0.04}
              toneMapped={false}
            />
          </mesh>
        </group>

        {/* Compact One-Side Cashier Desk (Meja Kasir di Satu Sisi) */}
        <group position={[0.15, 0, 0.88]}>
          <mesh position={[0, 0.004, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[2.1, 1.0]} />
            <meshBasicMaterial map={radialAoTex} transparent opacity={0.52} depthWrite={false} />
          </mesh>
          <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.76, 0.9, 0.62]} />
            <meshStandardMaterial color={P.navy} roughness={0.56} metalness={0.14} />
          </mesh>
          <mesh position={[0, 0.45, 0.316]}>
            <boxGeometry args={[1.56, 0.64, 0.016]} />
            <meshStandardMaterial color="#0F1C36" roughness={0.62} />
          </mesh>
          <mesh position={[0, 0.92, 0.02]} castShadow receiveShadow>
            <boxGeometry args={[1.84, 0.05, 0.7]} />
            <meshStandardMaterial map={woodTex} color="#BE8F62" roughness={0.46} />
          </mesh>
          {/* Thin crisp LED trim under desk edge */}
          <mesh position={[0, 0.886, 0.34]}>
            <boxGeometry args={[1.7, 0.01, 0.01]} />
            <meshStandardMaterial
              color="#22D3EE"
              emissive="#22D3EE"
              emissiveIntensity={0.95}
              toneMapped={false}
            />
          </mesh>

          {/* Cashier Booking Tablet */}
          <group position={[-0.45, 0.946, 0.04]} rotation={[0, 0.22, 0]}>
            <mesh position={[0, 0.04, 0]} castShadow>
              <boxGeometry args={[0.14, 0.08, 0.12]} />
              <meshStandardMaterial color="#1E293B" roughness={0.35} metalness={0.7} />
            </mesh>
            <mesh position={[0, 0.14, 0.02]} rotation={[-0.38, 0, 0]} castShadow>
              <boxGeometry args={[0.28, 0.19, 0.016]} />
              <meshStandardMaterial color="#0F172A" roughness={0.3} metalness={0.5} />
            </mesh>
            <mesh position={[0, 0.14, 0.029]} rotation={[-0.38, 0, 0]}>
              <planeGeometry args={[0.255, 0.165]} />
              {cashierTabletTexture ? (
                <meshStandardMaterial
                  map={cashierTabletTexture}
                  emissiveMap={cashierTabletTexture}
                  emissive="#FFFFFF"
                  emissiveIntensity={0.88}
                  roughness={0.22}
                  metalness={0.04}
                  toneMapped={false}
                />
              ) : (
                <meshStandardMaterial
                  color="#0EA5E9"
                  emissive="#22D3EE"
                  emissiveIntensity={0.75}
                  toneMapped={false}
                />
              )}
            </mesh>
          </group>

          {/* DualSense Charging Dock on Cashier Desk */}
          <group position={[0.45, 0.946, 0.06]} rotation={[0, -0.18, 0]}>
            <mesh position={[0, 0.022, 0]} castShadow>
              <boxGeometry args={[0.32, 0.044, 0.14]} />
              <meshStandardMaterial color="#0F172A" roughness={0.38} metalness={0.4} />
            </mesh>
            {[-0.08, 0.08].map((dx) => (
              <group key={dx} position={[dx, 0.068, 0]} rotation={[0.32, 0, 0]}>
                <mesh castShadow>
                  <boxGeometry args={[0.12, 0.026, 0.068]} />
                  <meshStandardMaterial color="#F1F5F9" roughness={0.34} />
                </mesh>
                <mesh position={[0, 0.014, 0.02]}>
                  <boxGeometry args={[0.05, 0.006, 0.008]} />
                  <meshStandardMaterial
                    color="#FB923C"
                    emissive="#F97316"
                    emissiveIntensity={1.1}
                    toneMapped={false}
                  />
                </mesh>
              </group>
            ))}
          </group>
        </group>
      </group>

      {/* ALL 8 ILLUMINATED PLAYSTATION GAMING UNITS (4 Left + 4 Right, NO humans) */}
      {UNITS_CONFIG.map((u, idx) => (
        <PsGamingUnit3D
          key={u.unitNumber}
          unitNumber={u.unitNumber}
          side={u.side}
          zPos={u.zPos}
          seatingType={u.seatingType}
          tvTexture={unitTvOverrides?.[u.unitNumber] ?? gameScreens[u.gameVariant].tex}
          plaqueTexture={unitPlaques[idx]}
          woodTexture={woodTex}
          fabricMaps={fabricMaps}
          metalMaps={metalMaps}
          radialAoTex={radialAoTex}
          accentColor={u.accentColor}
        />
      ))}
    </group>
  );
};
