import React, { useMemo } from 'react';
import * as THREE from 'three';
import { CCTV_PALETTE as P, Vec3 } from '../timeline';
import {
  makeAsphaltTexture,
  makeDoorBadgeTexture,
  makeDoorClosedBadgeTexture,
  makeInteriorFloorTexture,
  makeNavyPanelTexture,
  makeNightSkyGradientTexture,
  makePlasterTexture,
  makePosMonitorTexture,
  makeSidewalkTexture,
  makeStorefrontSignTexture,
  makeWallPosterTexture,
  makeWoodTexture,
} from '../textures';

export const SHOP_DIM = {
  outerWidth: 5.8,
  innerWidth: 5.44,
  depth: 6.2,
  ceilingY: 3.55,
  fasciaBottomY: 3.6,
  fasciaTopY: 4.42,
  roofY: 6.0,
  doorWidth: 1.24,
  doorHeight: 2.72,
  sidewalkY: -0.06,
  roadY: -0.2,
  curbZ: 4.6,
} as const;

function makeSkyGradientTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0.0, '#7FB7E5');
  grad.addColorStop(0.32, '#A7D0EE');
  grad.addColorStop(0.52, '#DCEBF8');
  grad.addColorStop(0.62, '#EDF4FA');
  grad.addColorStop(1.0, '#D7E0E9');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 512);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const ProductItem: React.FC<{
  position: Vec3;
  size: Vec3;
  color: string;
  accent?: string;
  cylinder?: boolean;
}> = ({ position, size, color, accent, cylinder = false }) => (
  <group position={position}>
    {cylinder ? (
      <>
        <mesh position={[0, size[1] / 2, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[size[0] * 0.48, size[0] * 0.5, size[1], 16]} />
          <meshStandardMaterial color={color} roughness={0.48} metalness={0.12} />
        </mesh>
        <mesh position={[0, size[1] + 0.014, 0]} castShadow>
          <cylinderGeometry args={[size[0] * 0.26, size[0] * 0.28, 0.028, 14]} />
          <meshStandardMaterial color={accent ?? P.charcoal} roughness={0.42} metalness={0.22} />
        </mesh>
      </>
    ) : (
      <>
        <mesh position={[0, size[1] / 2, 0]} castShadow receiveShadow>
          <boxGeometry args={size} />
          <meshStandardMaterial color={color} roughness={0.56} metalness={0.08} />
        </mesh>
        {accent && (
          <mesh position={[0, size[1] * 0.64, size[2] / 2 + 0.002]}>
            <planeGeometry args={[size[0] * 0.78, size[1] * 0.22]} />
            <meshStandardMaterial color={accent} roughness={0.5} />
          </mesh>
        )}
      </>
    )}
  </group>
);

function lerpColorHex(hexA: string, hexB: string, t: number): string {
  const c = new THREE.Color(hexA);
  c.lerp(new THREE.Color(hexB), Math.max(0, Math.min(1, t)));
  return `#${c.getHexString()}`;
}

const DisplayShelfBay: React.FC<{
  position: Vec3;
  rotationY?: number;
  woodTex: THREE.CanvasTexture;
  ledIntensity?: number;
}> = ({
  position,
  rotationY = 0,
  woodTex,
  ledIntensity = 1,
}) => {
  const shelfYs = [0.44, 0.96, 1.48, 2.0];
  const palette = [P.navyMid, P.creamLight, P.slateDark, P.white, P.orange, P.cyan, P.slateLight];
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 1.24, -0.19]} castShadow receiveShadow>
        <boxGeometry args={[1.38, 2.48, 0.03]} />
        <meshStandardMaterial color={P.navy} roughness={0.68} metalness={0.14} />
      </mesh>
      {[-0.67, 0.67].map((x) => (
        <mesh key={x} position={[x, 1.24, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.045, 2.48, 0.42]} />
          <meshStandardMaterial color={P.charcoal} roughness={0.48} metalness={0.45} />
        </mesh>
      ))}
      <mesh position={[0, 0.14, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.34, 0.28, 0.42]} />
        <meshStandardMaterial color={P.navyDeep} roughness={0.62} metalness={0.18} />
      </mesh>
      <mesh position={[0, 2.46, 0]} castShadow>
        <boxGeometry args={[1.38, 0.05, 0.44]} />
        <meshStandardMaterial color={P.charcoal} roughness={0.45} metalness={0.42} />
      </mesh>
      {shelfYs.map((sy, rIdx) => (
        <group key={sy}>
          <mesh position={[0, sy, 0.01]} castShadow receiveShadow>
            <boxGeometry args={[1.3, 0.032, 0.38]} />
            <meshStandardMaterial map={woodTex} roughness={0.58} metalness={0.05} />
          </mesh>
          <mesh position={[0, sy - 0.02, 0.16]}>
            <boxGeometry args={[1.22, 0.008, 0.014]} />
            <meshStandardMaterial
              color={ledIntensity > 0.05 ? '#FFF9EE' : '#3A4454'}
              emissive="#FFEBD2"
              emissiveIntensity={0.65 * ledIntensity}
              roughness={0.3}
            />
          </mesh>
          {[-0.48, -0.24, 0.0, 0.24, 0.48].map((px, cIdx) => {
            const idx = (rIdx * 5 + cIdx) % palette.length;
            const isCyl = (rIdx + cIdx) % 3 === 0;
            const h = 0.22 + ((rIdx + cIdx * 2) % 3) * 0.05;
            const w = isCyl ? 0.11 : 0.16;
            const d = isCyl ? 0.11 : 0.15;
            return (
              <ProductItem
                key={`${rIdx}-${cIdx}`}
                position={[px, sy + 0.016, 0.02]}
                size={[w, h, d]}
                color={palette[idx]}
                accent={idx % 2 === 0 ? P.cyan : P.orange}
                cylinder={isCyl}
              />
            );
          })}
        </group>
      ))}
    </group>
  );
};

const GlassVitrineCabinet: React.FC<{
  position: Vec3;
  width: number;
  height: number;
  depth: number;
  baseHeight: number;
  rotationY?: number;
}> = ({ position, width, height, depth, baseHeight, rotationY = 0 }) => {
  const glassH = height - baseHeight;
  const hw = width / 2;
  const hd = depth / 2;
  const shelfCount = glassH > 0.7 ? 2 : 1;

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, baseHeight / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[width, baseHeight, depth]} />
        <meshStandardMaterial color={P.navy} roughness={0.56} metalness={0.22} />
      </mesh>
      <mesh position={[0, baseHeight + 0.012, 0]} receiveShadow>
        <boxGeometry args={[width + 0.02, 0.024, depth + 0.02]} />
        <meshStandardMaterial color={P.creamLight} roughness={0.44} metalness={0.08} />
      </mesh>
      <mesh position={[0, height, 0]} castShadow>
        <boxGeometry args={[width + 0.02, 0.036, depth + 0.02]} />
        <meshStandardMaterial color={P.charcoal} roughness={0.42} metalness={0.52} />
      </mesh>
      {[
        [-hw + 0.018, -hd + 0.018],
        [hw - 0.018, -hd + 0.018],
        [-hw + 0.018, hd - 0.018],
        [hw - 0.018, hd - 0.018],
      ].map(([cx, cz], idx) => (
        <mesh key={idx} position={[cx, baseHeight + glassH / 2, cz]} castShadow>
          <boxGeometry args={[0.028, glassH, 0.028]} />
          <meshStandardMaterial color={P.charcoal} roughness={0.38} metalness={0.56} />
        </mesh>
      ))}

      {Array.from({ length: shelfCount + 1 }).map((_, level) => {
        const y = baseHeight + 0.024 + (level * glassH) / (shelfCount + 1);
        return (
          <group key={level}>
            {level > 0 && (
              <mesh position={[0, y, 0]}>
                <boxGeometry args={[width - 0.06, 0.012, depth - 0.06]} />
                <meshStandardMaterial
                  color={P.glassTint}
                  transparent
                  opacity={0.34}
                  roughness={0.14}
                  metalness={0.2}
                  depthWrite={false}
                />
              </mesh>
            )}
            {[-width * 0.28, 0, width * 0.28].map((px, i) => (
              <ProductItem
                key={i}
                position={[px, y + 0.008, 0]}
                size={[0.18, 0.16 + ((level + i) % 2) * 0.05, 0.16]}
                color={i === 1 ? P.creamLight : (level + i) % 2 === 0 ? P.navyMid : P.white}
                accent={i === 1 ? P.orange : P.cyan}
                cylinder={i === 2 && level === 0}
              />
            ))}
          </group>
        );
      })}

      <mesh position={[0, baseHeight + glassH / 2, hd - 0.004]}>
        <planeGeometry args={[width - 0.05, glassH - 0.04]} />
        <meshStandardMaterial
          color={P.glassTint}
          transparent
          opacity={0.17}
          roughness={0.12}
          metalness={0.18}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
      <mesh position={[0, baseHeight + glassH / 2, -hd + 0.004]}>
        <planeGeometry args={[width - 0.05, glassH - 0.04]} />
        <meshStandardMaterial
          color={P.glassTint}
          transparent
          opacity={0.15}
          roughness={0.12}
          metalness={0.18}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
      <mesh position={[-hw + 0.004, baseHeight + glassH / 2, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[depth - 0.05, glassH - 0.04]} />
        <meshStandardMaterial
          color={P.glassTint}
          transparent
          opacity={0.16}
          roughness={0.12}
          metalness={0.18}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
      <mesh position={[hw - 0.004, baseHeight + glassH / 2, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[depth - 0.05, glassH - 0.04]} />
        <meshStandardMaterial
          color={P.glassTint}
          transparent
          opacity={0.16}
          roughness={0.12}
          metalness={0.18}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
};

const CashierCounter3D: React.FC<{
  woodTex: THREE.CanvasTexture;
  posTex: THREE.CanvasTexture;
  powerLevel?: number;
}> = ({ woodTex, posTex, powerLevel = 1 }) => (
  <group position={[-1.58, 0, -3.7]}>
    <mesh position={[0, 0.44, 0]} castShadow receiveShadow>
      <boxGeometry args={[1.76, 0.88, 0.72]} />
      <meshStandardMaterial color={P.navy} roughness={0.58} metalness={0.2} />
    </mesh>
    {[-0.72, -0.48, -0.24, 0, 0.24, 0.48, 0.72].map((x) => (
      <mesh key={x} position={[x, 0.44, 0.365]} castShadow>
        <boxGeometry args={[0.025, 0.76, 0.018]} />
        <meshStandardMaterial color={P.navyMid} roughness={0.5} metalness={0.28} />
      </mesh>
    ))}
    <mesh position={[0, 0.84, 0.37]}>
      <boxGeometry args={[1.72, 0.016, 0.016]} />
      <meshStandardMaterial
        color={powerLevel > 0.05 ? P.cyan : P.slateDark}
        emissive={P.cyan}
        emissiveIntensity={0.65 * powerLevel}
        roughness={0.28}
      />
    </mesh>
    <mesh position={[0, 0.91, 0.02]} castShadow receiveShadow>
      <boxGeometry args={[1.84, 0.06, 0.8]} />
      <meshStandardMaterial map={woodTex} roughness={0.52} metalness={0.06} />
    </mesh>

    <group position={[-0.22, 0.94, 0.02]} rotation={[0, 0.16, 0]}>
      <mesh position={[0, 0.045, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.42, 0.09, 0.38]} />
        <meshStandardMaterial color={P.charcoal} roughness={0.44} metalness={0.48} />
      </mesh>
      <mesh position={[0, 0.098, -0.02]} castShadow>
        <boxGeometry args={[0.18, 0.018, 0.14]} />
        <meshStandardMaterial color={P.slateLight} roughness={0.36} metalness={0.65} />
      </mesh>
      <mesh position={[0, 0.22, -0.06]} rotation={[0.16, 0, 0]} castShadow>
        <boxGeometry args={[0.048, 0.24, 0.026]} />
        <meshStandardMaterial color={P.slateLight} roughness={0.36} metalness={0.65} />
      </mesh>
      <group position={[0, 0.34, -0.02]} rotation={[-0.08, 0, 0]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.48, 0.31, 0.026]} />
          <meshStandardMaterial color={P.black} roughness={0.38} metalness={0.5} />
        </mesh>
        <mesh position={[0, 0, 0.0145]}>
          <planeGeometry args={[0.445, 0.275]} />
          <meshStandardMaterial
            map={powerLevel > 0.05 ? posTex : undefined}
            color={powerLevel > 0.05 ? '#FFFFFF' : '#0A101A'}
            emissiveMap={powerLevel > 0.05 ? posTex : undefined}
            emissive="#FFFFFF"
            emissiveIntensity={0.55 * powerLevel}
            roughness={0.22}
          />
        </mesh>
      </group>
    </group>

    <group position={[0.38, 0.94, 0.08]}>
      <mesh position={[0, 0.06, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.14, 0.12, 0.17]} />
        <meshStandardMaterial color={P.charcoal} roughness={0.48} metalness={0.35} />
      </mesh>
      <mesh position={[0, 0.135, 0.03]} rotation={[0.22, 0, 0]}>
        <boxGeometry args={[0.075, 0.06, 0.004]} />
        <meshStandardMaterial color={P.white} roughness={0.82} />
      </mesh>
    </group>

    <group position={[0.66, 0.94, -0.04]}>
      <mesh position={[0, 0.11, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.24, 0.22, 0.1]} />
        <meshStandardMaterial color={P.creamLight} roughness={0.78} />
      </mesh>
      <mesh position={[0, 0.11, 0.052]}>
        <planeGeometry args={[0.14, 0.05]} />
        <meshStandardMaterial color={P.orange} roughness={0.5} />
      </mesh>
    </group>
  </group>
);

const ExteriorPlanter: React.FC<{ position: Vec3 }> = ({ position }) => (
  <group position={position}>
    <mesh position={[0, 0.24, 0]} castShadow receiveShadow>
      <boxGeometry args={[0.56, 0.48, 0.56]} />
      <meshStandardMaterial color={P.navy} roughness={0.62} metalness={0.18} />
    </mesh>
    <mesh position={[0, 0.49, 0]} castShadow receiveShadow>
      <boxGeometry args={[0.6, 0.04, 0.6]} />
      <meshStandardMaterial color={P.slateLight} roughness={0.5} metalness={0.24} />
    </mesh>
    <mesh position={[0, 0.51, 0]}>
      <boxGeometry args={[0.48, 0.03, 0.48]} />
      <meshStandardMaterial color="#3B352D" roughness={0.92} />
    </mesh>
    <mesh position={[0, 0.72, 0]} castShadow receiveShadow>
      <dodecahedronGeometry args={[0.24, 1]} />
      <meshStandardMaterial color="#3F6F54" roughness={0.82} />
    </mesh>
    <mesh position={[-0.12, 0.64, 0.08]} castShadow>
      <dodecahedronGeometry args={[0.16, 1]} />
      <meshStandardMaterial color="#4D8062" roughness={0.84} />
    </mesh>
    <mesh position={[0.13, 0.66, -0.07]} castShadow>
      <dodecahedronGeometry args={[0.17, 1]} />
      <meshStandardMaterial color="#366249" roughness={0.84} />
    </mesh>
  </group>
);

const StreetTree: React.FC<{ position: Vec3; scale?: number }> = ({ position, scale = 1 }) => (
  <group position={position} scale={scale}>
    <mesh position={[0, 1.3, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[0.11, 0.16, 2.6, 12]} />
      <meshStandardMaterial color="#6A5644" roughness={0.9} />
    </mesh>
    <mesh position={[0, 3.05, 0]} castShadow>
      <dodecahedronGeometry args={[1.15, 1]} />
      <meshStandardMaterial color="#4A7A5B" roughness={0.85} />
    </mesh>
    <mesh position={[0.65, 2.68, 0.32]} castShadow>
      <dodecahedronGeometry args={[0.78, 1]} />
      <meshStandardMaterial color="#598C6A" roughness={0.85} />
    </mesh>
    <mesh position={[-0.6, 2.74, -0.22]} castShadow>
      <dodecahedronGeometry args={[0.74, 1]} />
      <meshStandardMaterial color="#3F6C4F" roughness={0.86} />
    </mesh>
  </group>
);

const NeighborFacade: React.FC<{
  x: number;
  width: number;
  height: number;
  wallColor: string;
  trimColor: string;
}> = ({ x, width, height, wallColor, trimColor }) => (
  <group position={[x, 0, -3.1]}>
    <mesh position={[0, height / 2 - 0.06, 0]} castShadow receiveShadow>
      <boxGeometry args={[width, height, 6.2]} />
      <meshStandardMaterial color={wallColor} roughness={0.88} metalness={0.04} />
    </mesh>
    <mesh position={[0, height - 0.02, 3.12]} castShadow>
      <boxGeometry args={[width + 0.04, 0.16, 0.14]} />
      <meshStandardMaterial color={trimColor} roughness={0.62} metalness={0.18} />
    </mesh>
    <mesh position={[0, 3.54, 3.16]} castShadow>
      <boxGeometry args={[width - 0.06, 0.22, 0.24]} />
      <meshStandardMaterial color={trimColor} roughness={0.58} metalness={0.22} />
    </mesh>
    <mesh position={[0, 1.72, 3.11]}>
      <boxGeometry args={[width * 0.72, 2.75, 0.05]} />
      <meshStandardMaterial color={P.slateDark} roughness={0.42} metalness={0.32} />
    </mesh>
    <mesh position={[0, 1.72, 3.14]}>
      <planeGeometry args={[width * 0.66, 2.55]} />
      <meshStandardMaterial color="#9BB6C9" roughness={0.24} metalness={0.25} />
    </mesh>
    <mesh position={[0, 4.78, 3.12]}>
      <boxGeometry args={[width * 0.64, 1.12, 0.06]} />
      <meshStandardMaterial color={P.slateDark} roughness={0.45} metalness={0.3} />
    </mesh>
    <mesh position={[0, 4.78, 3.155]}>
      <planeGeometry args={[width * 0.58, 0.98]} />
      <meshStandardMaterial color="#7C98AD" roughness={0.28} metalness={0.24} />
    </mesh>
  </group>
);

const StreetLamp: React.FC<{
  position: Vec3;
  rotationY?: number;
  glow?: number;
  castLight?: boolean;
}> = ({ position, rotationY = 0, glow = 0, castLight = true }) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    <mesh position={[0, 0.16, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[0.11, 0.14, 0.32, 12]} />
      <meshStandardMaterial color={P.charcoal} roughness={0.48} metalness={0.52} />
    </mesh>
    <mesh position={[0, 2.55, 0]} castShadow>
      <cylinderGeometry args={[0.055, 0.075, 4.7, 12]} />
      <meshStandardMaterial color={P.charcoal} roughness={0.44} metalness={0.58} />
    </mesh>
    <mesh position={[0, 4.86, 0.44]} rotation={[Math.PI / 2, 0, 0]} castShadow>
      <cylinderGeometry args={[0.036, 0.042, 0.92, 10]} />
      <meshStandardMaterial color={P.charcoal} roughness={0.44} metalness={0.58} />
    </mesh>
    <mesh position={[0, 4.82, 0.86]} castShadow>
      <boxGeometry args={[0.24, 0.09, 0.44]} />
      <meshStandardMaterial color={P.navyDeep} roughness={0.42} metalness={0.5} />
    </mesh>
    <mesh position={[0, 4.77, 0.86]} rotation={[Math.PI / 2, 0, 0]}>
      <planeGeometry args={[0.18, 0.34]} />
      <meshStandardMaterial
        color={glow > 0.05 ? '#FFE5B4' : '#475569'}
        emissive="#FFB454"
        emissiveIntensity={2.6 * glow}
        roughness={0.25}
      />
    </mesh>
    {castLight && glow > 0.02 && (
      <pointLight
        position={[0, 4.5, 0.95]}
        intensity={4.2 * glow}
        distance={15}
        decay={1.55}
        color="#FFBE73"
      />
    )}
  </group>
);

export interface ShopLightState {
  frontCanopy: number;
  frontSign: number;
  interiorFront: number;
  interiorMid: number;
  interiorRear: number;
}

export interface ShopWorld3DProps {
  doorOpen?: number;
  nightProgress?: number;
  lights?: Partial<ShopLightState>;
  doorClosed?: boolean;
  showSideAndBackDetail?: boolean;
  backWallOpacity?: number;
  ceilingOpacity?: number;
  posTexture?: THREE.CanvasTexture;
  children?: React.ReactNode;
}

export const ShopWorld3D: React.FC<ShopWorld3DProps> = ({
  doorOpen = 0,
  nightProgress = 0,
  lights,
  doorClosed = false,
  showSideAndBackDetail = false,
  backWallOpacity = 1,
  ceilingOpacity = 1,
  posTexture,
  children,
}) => {
  const skyTex = useMemo(() => makeSkyGradientTexture(), []);
  const nightSkyTex = useMemo(() => makeNightSkyGradientTexture(), []);
  const floorTex = useMemo(() => makeInteriorFloorTexture(5, 6), []);
  const plasterTex = useMemo(() => makePlasterTexture(P.cream, 3, 2), []);
  const extPlasterTex = useMemo(() => makePlasterTexture('#EAE2D4', 2, 1), []);
  const navyPanelTex = useMemo(() => makeNavyPanelTexture(3, 1), []);
  const woodTex = useMemo(() => makeWoodTexture(2, 1), []);
  const sidewalkTex = useMemo(() => makeSidewalkTexture(22, 4), []);
  const alleyFloorTex = useMemo(() => makeSidewalkTexture(10, 12), []);
  const asphaltTex = useMemo(() => makeAsphaltTexture(18, 10), []);
  const rearAsphaltTex = useMemo(() => makeAsphaltTexture(14, 6), []);
  const signTex = useMemo(() => makeStorefrontSignTexture(), []);
  const posTex = useMemo(() => makePosMonitorTexture(), []);
  const doorBadgeTex = useMemo(() => makeDoorBadgeTexture(), []);
  const doorClosedBadgeTex = useMemo(() => makeDoorClosedBadgeTexture(), []);
  const posterA = useMemo(() => makeWallPosterTexture(P.cyan, 'LAYANAN', 'Rapi & Cepat'), []);
  const posterB = useMemo(() => makeWallPosterTexture(P.orange, 'USAHA', 'Sistem Modern'), []);

  const n = Math.max(0, Math.min(1, nightProgress));
  const lCanopy = lights?.frontCanopy ?? 1;
  const lSign = lights?.frontSign ?? 1;
  const lFront = lights?.interiorFront ?? 1;
  const lMid = lights?.interiorMid ?? 1;
  const lRear = lights?.interiorRear ?? 1;

  const doorAngle = doorOpen * 1.44;
  const bgColor =
    n <= 0.5
      ? lerpColorHex(P.skyHorizon, '#51627E', n * 2)
      : lerpColorHex('#51627E', '#081224', (n - 0.5) * 2);

  const hemiSky = lerpColorHex('#F5FAFF', '#284570', n);
  const hemiGround = lerpColorHex('#CFC5B6', '#0D172B', n);
  const hemiIntensity = 1.32 * (1 - n) + 0.52 * n;

  const keyColor =
    n <= 0.45
      ? lerpColorHex('#FFFDF8', '#FFD7AA', n / 0.45)
      : lerpColorHex('#FFD7AA', '#6D92C7', (n - 0.45) / 0.55);
  const keyIntensity = 1.42 * (1 - n) + 0.44 * n;
  const keyPos: Vec3 = [
    9 * (1 - n) + -7 * n,
    15 * (1 - n) + 14 * n,
    13.5 * (1 - n) + -9 * n,
  ];

  const fillColor = lerpColorHex('#E6F1FA', '#486FA3', n);
  const fillIntensity = 0.58 * (1 - n) + 0.3 * n;
  const fillPos: Vec3 = [
    -8 * (1 - n) + 9 * n,
    9 * (1 - n) + 8.5 * n,
    7 * (1 - n) + -11 * n,
  ];

  const streetGlow = Math.max(0, Math.min(1, (n - 0.38) / 0.42));
  const duskGlowOpacity = Math.sin(n * Math.PI) * 0.24;

  const bwAlpha = Math.max(0, Math.min(1, backWallOpacity));
  const bwTransparent = bwAlpha < 0.999;
  const showBackWall = bwAlpha > 0.01;

  const cAlpha = Math.max(0, Math.min(1, ceilingOpacity));
  const cTransparent = cAlpha < 0.999;
  const showCeiling = cAlpha > 0.01;

  const interiorFrontIntensity = 4.0 * (lFront * 0.65 + lMid * 0.35);
  const interiorRearIntensity = 3.0 * (lRear * 0.65 + lMid * 0.35);

  return (
    <group>
      <color attach="background" args={[bgColor]} />
      {n > 0.02 && <fog attach="fog" args={[bgColor, 26, 68]} />}

      <mesh position={[0, 4, 4]}>
        <sphereGeometry args={[72, 32, 24]} />
        <meshBasicMaterial map={skyTex} side={THREE.BackSide} depthWrite={false} />
      </mesh>

      {n > 0.005 && (
        <mesh position={[0, 4, 4]}>
          <sphereGeometry args={[70.5, 32, 24]} />
          <meshBasicMaterial
            map={nightSkyTex}
            side={THREE.BackSide}
            transparent
            opacity={n}
            depthWrite={false}
          />
        </mesh>
      )}

      {duskGlowOpacity > 0.01 && (
        <mesh position={[0, 6, -32]}>
          <planeGeometry args={[110, 26]} />
          <meshBasicMaterial
            color="#E88B5A"
            transparent
            opacity={duskGlowOpacity}
            depthWrite={false}
          />
        </mesh>
      )}

      <hemisphereLight args={[hemiSky, hemiGround, hemiIntensity]} />
      <directionalLight
        position={keyPos}
        intensity={keyIntensity}
        color={keyColor}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-12}
        shadow-camera-right={12}
        shadow-camera-top={12}
        shadow-camera-bottom={-6}
        shadow-camera-near={1}
        shadow-camera-far={44}
        shadow-bias={-0.0004}
        shadow-normalBias={0.025}
      />
      <directionalLight position={fillPos} intensity={fillIntensity} color={fillColor} />
      {interiorFrontIntensity > 0.02 && (
        <pointLight
          position={[0, 3.05, -1.1]}
          intensity={interiorFrontIntensity}
          distance={10}
          decay={1.45}
          color="#FFFBF2"
        />
      )}
      {interiorRearIntensity > 0.02 && (
        <pointLight
          position={[0, 3.1, -4.2]}
          intensity={interiorRearIntensity}
          distance={9.5}
          decay={1.45}
          color="#F2F7FF"
        />
      )}
      {n > 0.35 && (
        <pointLight
          position={[-1.4, 2.2, -3.5]}
          intensity={0.48 * n}
          distance={7.5}
          decay={1.8}
          color="#4A72A8"
        />
      )}
      {lCanopy > 0.04 && n > 0.08 && (
        <pointLight
          position={[0, 3.1, 0.8]}
          intensity={2.2 * lCanopy * n}
          distance={8}
          decay={1.6}
          color="#FFF1D6"
        />
      )}

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -3.1]} receiveShadow>
        <planeGeometry args={[5.6, 6.24]} />
        <meshStandardMaterial map={floorTex} roughness={0.78} metalness={0.04} />
      </mesh>

      <mesh position={[0, -0.03, 0.04]} receiveShadow>
        <boxGeometry args={[5.8, 0.06, 0.2]} />
        <meshStandardMaterial color={P.slateLight} roughness={0.42} metalness={0.38} />
      </mesh>

      {showCeiling && (
        <>
          <mesh position={[0, SHOP_DIM.ceilingY, -3.1]} rotation={[Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[5.6, 6.24]} />
            <meshStandardMaterial
              color="#F2F5F9"
              roughness={0.9}
              transparent={cTransparent}
              opacity={cAlpha}
              depthWrite={!cTransparent}
            />
          </mesh>

          {[-1.38, 1.38].map((tx) => (
            <group key={tx} position={[tx, SHOP_DIM.ceilingY - 0.04, -3.0]}>
              <mesh>
                <boxGeometry args={[0.06, 0.05, 5.1]} />
                <meshStandardMaterial
                  color={P.charcoal}
                  roughness={0.44}
                  metalness={0.48}
                  transparent={cTransparent}
                  opacity={cAlpha}
                  depthWrite={!cTransparent}
                />
              </mesh>
              {[-1.9, -0.65, 0.65, 1.9].map((tz) => {
                const lampLevel = tz < -1.0 ? lRear : tz < 0.2 ? lMid : lFront;
                return (
                  <group key={tz} position={[0, -0.08, tz]}>
                    <mesh castShadow>
                      <cylinderGeometry args={[0.045, 0.045, 0.12, 14]} />
                      <meshStandardMaterial
                        color={P.black}
                        roughness={0.4}
                        metalness={0.5}
                        transparent={cTransparent}
                        opacity={cAlpha}
                        depthWrite={!cTransparent}
                      />
                    </mesh>
                    <mesh position={[0, -0.062, 0]} rotation={[Math.PI / 2, 0, 0]}>
                      <circleGeometry args={[0.038, 14]} />
                      <meshStandardMaterial
                        color={lampLevel > 0.05 ? '#FFFDF8' : '#263245'}
                        emissive="#FFF5E1"
                        emissiveIntensity={1.2 * lampLevel}
                        transparent={cTransparent}
                        opacity={cAlpha}
                        depthWrite={!cTransparent}
                      />
                    </mesh>
                  </group>
                );
              })}
            </group>
          ))}
        </>
      )}

      {showBackWall && (
        <group>
          <mesh position={[0, SHOP_DIM.ceilingY / 2, -6.2]} receiveShadow>
            <boxGeometry args={[5.8, SHOP_DIM.ceilingY, 0.16]} />
            <meshStandardMaterial
              map={navyPanelTex}
              roughness={0.68}
              metalness={0.14}
              transparent={bwTransparent}
              opacity={bwAlpha}
              depthWrite={!bwTransparent}
            />
          </mesh>
          <mesh position={[0, 3.12, -6.11]}>
            <boxGeometry args={[5.3, 0.022, 0.02]} />
            <meshStandardMaterial
              color={lRear > 0.05 ? P.cyan : P.slateDark}
              emissive={P.cyan}
              emissiveIntensity={0.75 * lRear}
              roughness={0.3}
              transparent={bwTransparent}
              opacity={bwAlpha}
            />
          </mesh>

          <group position={[1.55, 0, -6.11]}>
            <mesh position={[0, 1.12, 0]} receiveShadow>
              <boxGeometry args={[1.02, 2.24, 0.05]} />
              <meshStandardMaterial
                color={P.charcoal}
                roughness={0.46}
                metalness={0.42}
                transparent={bwTransparent}
                opacity={bwAlpha}
              />
            </mesh>
            <mesh position={[0, 1.1, 0.025]} receiveShadow>
              <boxGeometry args={[0.9, 2.16, 0.04]} />
              <meshStandardMaterial
                color={P.slateDark}
                roughness={0.56}
                metalness={0.22}
                transparent={bwTransparent}
                opacity={bwAlpha}
              />
            </mesh>
            <mesh position={[-0.34, 1.04, 0.06]}>
              <boxGeometry args={[0.12, 0.025, 0.05]} />
              <meshStandardMaterial
                color={P.slatePale}
                roughness={0.3}
                metalness={0.78}
                transparent={bwTransparent}
                opacity={bwAlpha}
              />
            </mesh>
          </group>
        </group>
      )}

      <group position={[-2.74, 0, -3.1]}>
        <mesh position={[-0.08, SHOP_DIM.ceilingY / 2, 0]} receiveShadow>
          <boxGeometry args={[0.16, SHOP_DIM.ceilingY, 6.24]} />
          <meshStandardMaterial map={plasterTex} roughness={0.86} />
        </mesh>
        <mesh position={[0.01, 0.46, 0]} receiveShadow>
          <boxGeometry args={[0.03, 0.92, 6.18]} />
          <meshStandardMaterial color={P.navy} roughness={0.66} metalness={0.14} />
        </mesh>
        <mesh position={[0.02, 0.93, 0]}>
          <boxGeometry args={[0.04, 0.04, 6.18]} />
          <meshStandardMaterial color={P.warmWood} roughness={0.55} />
        </mesh>
      </group>

      {showSideAndBackDetail ? (
        <group position={[2.74, 0, 0]}>
          <mesh position={[0.08, SHOP_DIM.ceilingY / 2, -1.5]} castShadow receiveShadow>
            <boxGeometry args={[0.16, SHOP_DIM.ceilingY, 3.04]} />
            <meshStandardMaterial map={plasterTex} roughness={0.86} />
          </mesh>
          <mesh position={[-0.01, 0.46, -1.5]} receiveShadow>
            <boxGeometry args={[0.03, 0.92, 2.98]} />
            <meshStandardMaterial color={P.navy} roughness={0.66} metalness={0.14} />
          </mesh>
          <mesh position={[-0.02, 0.93, -1.5]}>
            <boxGeometry args={[0.04, 0.04, 2.98]} />
            <meshStandardMaterial color={P.warmWood} roughness={0.55} />
          </mesh>

          <mesh position={[0.08, 0.425, -4.18]} castShadow receiveShadow>
            <boxGeometry args={[0.16, 0.85, 2.38]} />
            <meshStandardMaterial map={extPlasterTex} roughness={0.84} />
          </mesh>
          <mesh position={[0.08, 3.25, -4.18]} castShadow receiveShadow>
            <boxGeometry args={[0.16, 0.6, 2.38]} />
            <meshStandardMaterial map={extPlasterTex} roughness={0.84} />
          </mesh>
          <mesh position={[0.08, 0.86, -4.18]} castShadow>
            <boxGeometry args={[0.2, 0.045, 2.36]} />
            <meshStandardMaterial color={P.slatePale} roughness={0.44} metalness={0.28} />
          </mesh>
          <mesh position={[0.08, 2.95, -4.18]} castShadow>
            <boxGeometry args={[0.14, 0.06, 2.36]} />
            <meshStandardMaterial color={P.charcoal} roughness={0.4} metalness={0.52} />
          </mesh>
          {[-3.02, -4.18, -5.34].map((wz) => (
            <mesh key={wz} position={[0.08, 1.9, wz]} castShadow>
              <boxGeometry args={[0.12, 2.1, 0.055]} />
              <meshStandardMaterial color={P.charcoal} roughness={0.4} metalness={0.52} />
            </mesh>
          ))}
          <mesh position={[0.08, 1.9, -4.18]} rotation={[0, Math.PI / 2, 0]}>
            <planeGeometry args={[2.28, 2.04]} />
            <meshStandardMaterial
              color={P.glassTint}
              transparent
              opacity={0.14}
              roughness={0.12}
              metalness={0.18}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>

          <mesh position={[0.08, SHOP_DIM.ceilingY / 2, -5.8]} castShadow receiveShadow>
            <boxGeometry args={[0.16, SHOP_DIM.ceilingY, 0.88]} />
            <meshStandardMaterial map={extPlasterTex} roughness={0.86} />
          </mesh>
          <mesh position={[0.165, 0.24, -3.1]} receiveShadow>
            <boxGeometry args={[0.03, 0.48, 6.24]} />
            <meshStandardMaterial color={P.navyDeep} roughness={0.62} metalness={0.18} />
          </mesh>
          <mesh position={[0.17, 3.55, -3.1]} castShadow>
            <boxGeometry args={[0.08, 0.14, 6.32]} />
            <meshStandardMaterial color={P.navyDeep} roughness={0.54} metalness={0.24} />
          </mesh>
          {showCeiling &&
            [-1.6, -4.2].map((uz) => (
              <group key={uz} position={[0.18, 5.18, uz]} rotation={[0, Math.PI / 2, 0]}>
                <mesh castShadow>
                  <boxGeometry args={[1.18, 1.02, 0.09]} />
                  <meshStandardMaterial
                    color={P.charcoal}
                    roughness={0.44}
                    metalness={0.45}
                    transparent={cTransparent}
                    opacity={cAlpha}
                    depthWrite={!cTransparent}
                  />
                </mesh>
                <mesh position={[0, 0, 0.05]}>
                  <planeGeometry args={[1.06, 0.9]} />
                  <meshStandardMaterial
                    color="#253852"
                    roughness={0.22}
                    metalness={0.3}
                    transparent={cTransparent}
                    opacity={cAlpha}
                    depthWrite={!cTransparent}
                  />
                </mesh>
              </group>
            ))}
        </group>
      ) : (
        <>
          <group position={[2.74, 0, -3.1]}>
            <mesh position={[0.08, SHOP_DIM.ceilingY / 2, 0]} receiveShadow>
              <boxGeometry args={[0.16, SHOP_DIM.ceilingY, 6.24]} />
              <meshStandardMaterial map={plasterTex} roughness={0.86} />
            </mesh>
            <mesh position={[-0.01, 0.46, 0]} receiveShadow>
              <boxGeometry args={[0.03, 0.92, 6.18]} />
              <meshStandardMaterial color={P.navy} roughness={0.66} metalness={0.14} />
            </mesh>
            <mesh position={[-0.02, 0.93, 0]}>
              <boxGeometry args={[0.04, 0.04, 6.18]} />
              <meshStandardMaterial color={P.warmWood} roughness={0.55} />
            </mesh>
          </group>

          <mesh position={[2.68, 1.85, -3.5]} rotation={[0, -Math.PI / 2, 0]}>
            <boxGeometry args={[0.68, 0.9, 0.035]} />
            <meshStandardMaterial color={P.charcoal} roughness={0.44} metalness={0.42} />
          </mesh>
          <mesh position={[2.658, 1.85, -3.5]} rotation={[0, -Math.PI / 2, 0]}>
            <planeGeometry args={[0.62, 0.84]} />
            <meshStandardMaterial map={posterA} roughness={0.52} />
          </mesh>

          <mesh position={[2.68, 1.85, -4.5]} rotation={[0, -Math.PI / 2, 0]}>
            <boxGeometry args={[0.68, 0.9, 0.035]} />
            <meshStandardMaterial color={P.charcoal} roughness={0.44} metalness={0.42} />
          </mesh>
          <mesh position={[2.658, 1.85, -4.5]} rotation={[0, -Math.PI / 2, 0]}>
            <planeGeometry args={[0.62, 0.84]} />
            <meshStandardMaterial map={posterB} roughness={0.52} />
          </mesh>
        </>
      )}

      <CashierCounter3D woodTex={woodTex} posTex={posTexture ?? posTex} powerLevel={lMid} />

      <DisplayShelfBay
        position={[-2.48, 0, -2.18]}
        rotationY={Math.PI / 2}
        woodTex={woodTex}
        ledIntensity={lFront}
      />
      <DisplayShelfBay
        position={[2.48, 0, -2.28]}
        rotationY={-Math.PI / 2}
        woodTex={woodTex}
        ledIntensity={lFront}
      />
      <DisplayShelfBay
        position={[-1.58, 0, -5.88]}
        rotationY={0}
        woodTex={woodTex}
        ledIntensity={lRear}
      />

      <GlassVitrineCabinet
        position={[-1.62, 0, -0.95]}
        width={1.24}
        height={1.18}
        depth={0.56}
        baseHeight={0.54}
      />
      <GlassVitrineCabinet
        position={[1.66, 0, -0.98]}
        width={1.26}
        height={1.62}
        depth={0.56}
        baseHeight={0.46}
      />

      <mesh position={[0, 0.008, -0.58]} receiveShadow>
        <boxGeometry args={[1.16, 0.014, 0.68]} />
        <meshStandardMaterial color={P.charcoal} roughness={0.92} />
      </mesh>
      <mesh position={[0, -0.05, 0.56]} receiveShadow>
        <boxGeometry args={[1.22, 0.014, 0.72]} />
        <meshStandardMaterial color={P.charcoal} roughness={0.92} />
      </mesh>

      {[-2.72, 2.72].map((px) => (
        <group key={px} position={[px, 0, 0]}>
          <mesh position={[0, SHOP_DIM.ceilingY / 2 - 0.03, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.36, SHOP_DIM.ceilingY + 0.06, 0.34]} />
            <meshStandardMaterial color={P.navy} roughness={0.58} metalness={0.22} />
          </mesh>
          {showCeiling && (
            <mesh
              position={[0, SHOP_DIM.ceilingY + (SHOP_DIM.roofY - SHOP_DIM.ceilingY) / 2, 0]}
              castShadow
              receiveShadow
            >
              <boxGeometry args={[0.36, SHOP_DIM.roofY - SHOP_DIM.ceilingY, 0.34]} />
              <meshStandardMaterial
                color={P.navy}
                roughness={0.58}
                metalness={0.22}
                transparent={cTransparent}
                opacity={cAlpha}
                depthWrite={!cTransparent}
              />
            </mesh>
          )}
          <mesh position={[0, 1.8, 0.175]}>
            <boxGeometry args={[0.04, 3.4, 0.015]} />
            <meshStandardMaterial color={P.slateLight} roughness={0.42} metalness={0.45} />
          </mesh>
        </group>
      ))}

      {[-1.58, 1.58].map((wx) => (
        <group key={wx} position={[wx, 0, 0]}>
          <mesh position={[0, 0.21, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.92, 0.42, 0.22]} />
            <meshStandardMaterial color={P.navyDeep} roughness={0.62} metalness={0.2} />
          </mesh>
          <mesh position={[0, 0.43, 0.02]} castShadow receiveShadow>
            <boxGeometry args={[1.94, 0.04, 0.26]} />
            <meshStandardMaterial color={P.slatePale} roughness={0.45} metalness={0.26} />
          </mesh>
          <mesh position={[0, 2.74, 0]} castShadow>
            <boxGeometry args={[1.92, 0.065, 0.12]} />
            <meshStandardMaterial color={P.charcoal} roughness={0.4} metalness={0.52} />
          </mesh>
          <mesh position={[0, 3.51, 0]} castShadow>
            <boxGeometry args={[1.92, 0.08, 0.14]} />
            <meshStandardMaterial color={P.charcoal} roughness={0.4} metalness={0.52} />
          </mesh>
          {[-0.93, 0.0, 0.93].map((mx) => (
            <mesh key={mx} position={[mx, 1.97, 0]} castShadow>
              <boxGeometry args={[0.055, 3.08, 0.11]} />
              <meshStandardMaterial color={P.charcoal} roughness={0.4} metalness={0.52} />
            </mesh>
          ))}
          <mesh position={[0, 1.58, 0]}>
            <planeGeometry args={[1.82, 2.26]} />
            <meshStandardMaterial
              color={P.glassTint}
              transparent
              opacity={0.18}
              roughness={0.12}
              metalness={0.18}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
          <mesh position={[0, 3.12, 0]}>
            <planeGeometry args={[1.82, 0.7]} />
            <meshStandardMaterial
              color={P.glassTint}
              transparent
              opacity={0.22}
              roughness={0.14}
              metalness={0.2}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
        </group>
      ))}

      <mesh position={[0, 2.74, 0]} castShadow>
        <boxGeometry args={[1.28, 0.07, 0.13]} />
        <meshStandardMaterial color={P.charcoal} roughness={0.4} metalness={0.52} />
      </mesh>
      <mesh position={[0, 3.51, 0]} castShadow>
        <boxGeometry args={[1.28, 0.08, 0.14]} />
        <meshStandardMaterial color={P.charcoal} roughness={0.4} metalness={0.52} />
      </mesh>
      <mesh position={[0, 3.12, 0]}>
        <planeGeometry args={[1.18, 0.7]} />
        <meshStandardMaterial
          color={P.glassTint}
          transparent
          opacity={0.22}
          roughness={0.14}
          metalness={0.2}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>

      <group position={[0.58, 0, 0.02]} rotation={[0, doorAngle, 0]}>
        <group position={[-0.58, 0, 0]}>
          <mesh position={[0, 0.09, 0]} castShadow>
            <boxGeometry args={[1.16, 0.18, 0.055]} />
            <meshStandardMaterial color={P.charcoal} roughness={0.42} metalness={0.54} />
          </mesh>
          <mesh position={[0, 2.67, 0]} castShadow>
            <boxGeometry args={[1.16, 0.065, 0.055]} />
            <meshStandardMaterial color={P.charcoal} roughness={0.42} metalness={0.54} />
          </mesh>
          {[-0.555, 0.555].map((dx) => (
            <mesh key={dx} position={[dx, 1.35, 0]} castShadow>
              <boxGeometry args={[0.052, 2.68, 0.055]} />
              <meshStandardMaterial color={P.charcoal} roughness={0.42} metalness={0.54} />
            </mesh>
          ))}
          <mesh position={[0, 1.4, 0]}>
            <planeGeometry args={[1.06, 2.46]} />
            <meshStandardMaterial
              color={P.glassTint}
              transparent
              opacity={0.17}
              roughness={0.12}
              metalness={0.18}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
          <mesh position={[0, 1.06, 0.004]}>
            <planeGeometry args={[1.06, 0.07]} />
            <meshStandardMaterial
              color={P.white}
              transparent
              opacity={0.32}
              roughness={0.5}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
          <mesh position={[0, 1.56, 0.015]}>
            <planeGeometry args={[0.26, 0.13]} />
            <meshStandardMaterial
              map={doorClosed ? doorClosedBadgeTex : doorBadgeTex}
              transparent
              roughness={0.4}
            />
          </mesh>
          {[-0.065, 0.065].map((hz) => (
            <group key={hz} position={[-0.43, 1.12, hz]}>
              <mesh castShadow>
                <cylinderGeometry args={[0.014, 0.014, 0.58, 12]} />
                <meshStandardMaterial color={P.slatePale} roughness={0.26} metalness={0.82} />
              </mesh>
              {[-0.22, 0.22].map((sy) => (
                <mesh key={sy} position={[0, sy, -Math.sign(hz) * 0.032]} rotation={[Math.PI / 2, 0, 0]}>
                  <cylinderGeometry args={[0.01, 0.01, 0.064, 10]} />
                  <meshStandardMaterial color={P.slatePale} roughness={0.28} metalness={0.82} />
                </mesh>
              ))}
            </group>
          ))}
        </group>
      </group>

      {showCeiling && (
        <>
          <mesh position={[0, 3.54, 0.34]} castShadow receiveShadow>
            <boxGeometry args={[5.86, 0.13, 0.72]} />
            <meshStandardMaterial
              color={P.navyDeep}
              roughness={0.52}
              metalness={0.28}
              transparent={cTransparent}
              opacity={cAlpha}
              depthWrite={!cTransparent}
            />
          </mesh>
          {[-1.9, -0.64, 0.64, 1.9].map((lx) => (
            <mesh key={lx} position={[lx, 3.472, 0.4]} rotation={[Math.PI / 2, 0, 0]}>
              <circleGeometry args={[0.055, 16]} />
              <meshStandardMaterial
                color={lCanopy > 0.05 ? '#FFFDF5' : '#263245'}
                emissive="#FFF4DC"
                emissiveIntensity={1.1 * lCanopy}
                transparent={cTransparent}
                opacity={cAlpha}
                depthWrite={!cTransparent}
              />
            </mesh>
          ))}

          <mesh position={[0, 4.01, 0.05]} castShadow receiveShadow>
            <boxGeometry args={[5.82, 0.84, 0.26]} />
            <meshStandardMaterial
              color={P.navyDeep}
              roughness={0.52}
              metalness={0.24}
              transparent={cTransparent}
              opacity={cAlpha}
              depthWrite={!cTransparent}
            />
          </mesh>
          <mesh position={[0, 4.01, 0.188]}>
            <planeGeometry args={[5.54, 0.76]} />
            <meshStandardMaterial
              map={signTex}
              emissiveMap={signTex}
              emissive="#FFFFFF"
              emissiveIntensity={0.42 * lSign * Math.max(0.15, n)}
              roughness={0.44}
              metalness={0.14}
              transparent={cTransparent}
              opacity={cAlpha}
              depthWrite={!cTransparent}
            />
          </mesh>

          <mesh position={[0, 5.2, -3.05]} castShadow receiveShadow>
            <boxGeometry args={[5.8, 1.56, 6.26]} />
            <meshStandardMaterial
              map={extPlasterTex}
              roughness={0.84}
              metalness={0.04}
              transparent={cTransparent}
              opacity={cAlpha}
              depthWrite={!cTransparent}
            />
          </mesh>

          {[-1.52, 0, 1.52].map((ux) => (
            <group key={ux} position={[ux, 5.18, 0.085]}>
              <mesh castShadow>
                <boxGeometry args={[1.18, 1.02, 0.1]} />
                <meshStandardMaterial
                  color={P.charcoal}
                  roughness={0.44}
                  metalness={0.45}
                  transparent={cTransparent}
                  opacity={cAlpha}
                  depthWrite={!cTransparent}
                />
              </mesh>
              <mesh position={[0, 0, 0.055]}>
                <planeGeometry args={[1.06, 0.9]} />
                <meshStandardMaterial
                  color="#5E7A93"
                  roughness={0.22}
                  metalness={0.3}
                  transparent={cTransparent}
                  opacity={cAlpha}
                  depthWrite={!cTransparent}
                />
              </mesh>
              <mesh position={[0, 0, 0.062]}>
                <boxGeometry args={[0.036, 0.92, 0.02]} />
                <meshStandardMaterial
                  color={P.charcoal}
                  roughness={0.42}
                  metalness={0.48}
                  transparent={cTransparent}
                  opacity={cAlpha}
                  depthWrite={!cTransparent}
                />
              </mesh>
            </group>
          ))}

          {[-2.42, -2.28, 2.28, 2.42].map((fx) => (
            <mesh key={fx} position={[fx, 5.18, 0.14]} castShadow>
              <boxGeometry args={[0.05, 1.38, 0.14]} />
              <meshStandardMaterial
                color={P.navy}
                roughness={0.52}
                metalness={0.28}
                transparent={cTransparent}
                opacity={cAlpha}
                depthWrite={!cTransparent}
              />
            </mesh>
          ))}

          <mesh position={[0, SHOP_DIM.roofY, -3.0]} castShadow receiveShadow>
            <boxGeometry args={[5.94, 0.18, 6.42]} />
            <meshStandardMaterial
              color={P.navyDeep}
              roughness={0.52}
              metalness={0.28}
              transparent={cTransparent}
              opacity={cAlpha}
              depthWrite={!cTransparent}
            />
          </mesh>
          <mesh position={[0, 5.9, 0.22]}>
            <boxGeometry args={[5.82, 0.035, 0.04]} />
            <meshStandardMaterial
              color={P.orange}
              roughness={0.42}
              metalness={0.18}
              transparent={cTransparent}
              opacity={cAlpha}
              depthWrite={!cTransparent}
            />
          </mesh>
        </>
      )}

      <NeighborFacade x={-6.05} width={6.3} height={6.15} wallColor="#DFE3E8" trimColor={P.slateDark} />
      <NeighborFacade x={-12.5} width={6.6} height={5.85} wallColor="#E7E0D4" trimColor={P.navyMid} />
      <NeighborFacade
        x={showSideAndBackDetail ? 10.55 : 6.05}
        width={6.3}
        height={6.1}
        wallColor="#E5DFD3"
        trimColor={P.slateDark}
      />
      <NeighborFacade
        x={showSideAndBackDetail ? 17.0 : 12.5}
        width={6.6}
        height={5.9}
        wallColor="#DCE2E8"
        trimColor={P.navyMid}
      />

      {showSideAndBackDetail && (
        <group>
          {showBackWall && (
            <group>
              <mesh position={[0, SHOP_DIM.ceilingY / 2, -6.3]} castShadow receiveShadow>
                <boxGeometry args={[5.82, SHOP_DIM.ceilingY, 0.08]} />
                <meshStandardMaterial
                  map={extPlasterTex}
                  roughness={0.88}
                  metalness={0.04}
                  transparent={bwTransparent}
                  opacity={bwAlpha}
                  depthWrite={!bwTransparent}
                />
              </mesh>
              <mesh position={[0, 0.24, -6.35]} receiveShadow>
                <boxGeometry args={[5.84, 0.48, 0.05]} />
                <meshStandardMaterial
                  color={P.navyDeep}
                  roughness={0.64}
                  metalness={0.18}
                  transparent={bwTransparent}
                  opacity={bwAlpha}
                />
              </mesh>
              <mesh position={[0, 3.55, -6.36]} castShadow>
                <boxGeometry args={[5.88, 0.14, 0.12]} />
                <meshStandardMaterial
                  color={P.navyDeep}
                  roughness={0.54}
                  metalness={0.24}
                  transparent={bwTransparent}
                  opacity={bwAlpha}
                />
              </mesh>

              <group position={[1.55, 0, -6.36]}>
                <mesh position={[0, 1.13, 0]} castShadow receiveShadow>
                  <boxGeometry args={[1.12, 2.28, 0.1]} />
                  <meshStandardMaterial
                    color={P.charcoal}
                    roughness={0.46}
                    metalness={0.48}
                    transparent={bwTransparent}
                    opacity={bwAlpha}
                  />
                </mesh>
                <mesh position={[0, 1.12, -0.04]} castShadow receiveShadow>
                  <boxGeometry args={[0.96, 2.18, 0.05]} />
                  <meshStandardMaterial
                    color="#1E293B"
                    roughness={0.58}
                    metalness={0.34}
                    transparent={bwTransparent}
                    opacity={bwAlpha}
                  />
                </mesh>
                <mesh position={[0, 1.24, -0.072]}>
                  <boxGeometry args={[0.82, 0.04, 0.015]} />
                  <meshStandardMaterial
                    color={P.slateDark}
                    roughness={0.48}
                    metalness={0.45}
                    transparent={bwTransparent}
                    opacity={bwAlpha}
                  />
                </mesh>
                <mesh position={[-0.35, 1.04, -0.085]}>
                  <boxGeometry args={[0.13, 0.028, 0.055]} />
                  <meshStandardMaterial
                    color={P.slateLight}
                    roughness={0.32}
                    metalness={0.78}
                    transparent={bwTransparent}
                    opacity={bwAlpha}
                  />
                </mesh>
                <mesh position={[-0.35, 1.15, -0.075]} rotation={[Math.PI / 2, 0, 0]}>
                  <cylinderGeometry args={[0.022, 0.022, 0.025, 12]} />
                  <meshStandardMaterial
                    color={P.slatePale}
                    roughness={0.3}
                    metalness={0.82}
                    transparent={bwTransparent}
                    opacity={bwAlpha}
                  />
                </mesh>
                <mesh position={[0, -0.01, -0.26]} receiveShadow>
                  <boxGeometry args={[1.34, 0.12, 0.52]} />
                  <meshStandardMaterial
                    color="#9BA6B4"
                    roughness={0.86}
                    transparent={bwTransparent}
                    opacity={bwAlpha}
                  />
                </mesh>
                <mesh position={[0, 2.38, -0.26]} castShadow receiveShadow>
                  <boxGeometry args={[1.38, 0.07, 0.56]} />
                  <meshStandardMaterial
                    color={P.navyDeep}
                    roughness={0.52}
                    metalness={0.34}
                    transparent={bwTransparent}
                    opacity={bwAlpha}
                  />
                </mesh>
                <group position={[0, 2.6, -0.04]}>
                  <mesh castShadow>
                    <boxGeometry args={[0.24, 0.13, 0.1]} />
                    <meshStandardMaterial
                      color={P.charcoal}
                      roughness={0.48}
                      metalness={0.5}
                      transparent={bwTransparent}
                      opacity={bwAlpha}
                    />
                  </mesh>
                  <mesh position={[0, 0, -0.054]}>
                    <planeGeometry args={[0.18, 0.08]} />
                    <meshStandardMaterial
                      color="#273244"
                      roughness={0.35}
                      transparent={bwTransparent}
                      opacity={bwAlpha}
                    />
                  </mesh>
                </group>
              </group>
            </group>
          )}

          {showCeiling && (
            <>
              <group position={[-1.45, 3.92, -6.48]}>
                <mesh castShadow receiveShadow>
                  <boxGeometry args={[0.84, 0.56, 0.34]} />
                  <meshStandardMaterial
                    color="#CBD5E1"
                    roughness={0.62}
                    metalness={0.22}
                    transparent={cTransparent}
                    opacity={cAlpha}
                    depthWrite={!cTransparent}
                  />
                </mesh>
                <mesh position={[-0.14, 0, -0.175]}>
                  <circleGeometry args={[0.2, 18]} />
                  <meshStandardMaterial
                    color={P.charcoal}
                    roughness={0.5}
                    metalness={0.4}
                    transparent={cTransparent}
                    opacity={cAlpha}
                    depthWrite={!cTransparent}
                  />
                </mesh>
              </group>

              {[-1.3, 1.3].map((rx) => (
                <group key={rx} position={[rx, 5.18, -6.2]} rotation={[0, Math.PI, 0]}>
                  <mesh castShadow>
                    <boxGeometry args={[1.18, 1.02, 0.1]} />
                    <meshStandardMaterial
                      color={P.charcoal}
                      roughness={0.44}
                      metalness={0.45}
                      transparent={cTransparent}
                      opacity={cAlpha}
                      depthWrite={!cTransparent}
                    />
                  </mesh>
                  <mesh position={[0, 0, 0.055]}>
                    <planeGeometry args={[1.06, 0.9]} />
                    <meshStandardMaterial
                      color="#22344D"
                      roughness={0.22}
                      metalness={0.3}
                      transparent={cTransparent}
                      opacity={cAlpha}
                      depthWrite={!cTransparent}
                    />
                  </mesh>
                </group>
              ))}
            </>
          )}

          <mesh position={[-2.68, 2.95, -6.38]} castShadow>
            <cylinderGeometry args={[0.045, 0.045, 5.9, 12]} />
            <meshStandardMaterial color={P.slateDark} roughness={0.5} metalness={0.42} />
          </mesh>

          <mesh position={[-0.42, 1.56, -6.39]} castShadow>
            <boxGeometry args={[0.42, 0.54, 0.14]} />
            <meshStandardMaterial color={P.slateMid} roughness={0.52} metalness={0.38} />
          </mesh>

          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[5.15, SHOP_DIM.sidewalkY, -3.175]} receiveShadow>
            <planeGeometry args={[4.6, 6.25]} />
            <meshStandardMaterial map={alleyFloorTex} roughness={0.9} metalness={0.04} />
          </mesh>

          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, SHOP_DIM.sidewalkY - 0.01, -13.4]} receiveShadow>
            <planeGeometry args={[52, 14.2]} />
            <meshStandardMaterial map={rearAsphaltTex} roughness={0.92} metalness={0.04} />
          </mesh>

          <mesh position={[0, -0.02, -6.52]} receiveShadow>
            <boxGeometry args={[6.2, 0.08, 0.45]} />
            <meshStandardMaterial color="#8F9CAA" roughness={0.84} />
          </mesh>

          <mesh position={[0, 1.35, -16.2]} receiveShadow>
            <boxGeometry args={[42, 2.9, 0.35]} />
            <meshStandardMaterial color="#3A4659" roughness={0.88} />
          </mesh>
          <mesh position={[0, 2.86, -16.2]}>
            <boxGeometry args={[42, 0.14, 0.46]} />
            <meshStandardMaterial color={P.navyDeep} roughness={0.62} />
          </mesh>

          {[-14, -7.2, 0.4, 7.6, 14.8].map((bx, idx) => (
            <mesh key={bx} position={[bx, 3.6, -21.2]} receiveShadow>
              <boxGeometry args={[6.2, 7.4 + (idx % 2) * 1.3, 5.2]} />
              <meshStandardMaterial
                color={idx % 2 === 0 ? '#27354A' : '#313F54'}
                roughness={0.88}
              />
            </mesh>
          ))}

          <StreetTree position={[-5.2, SHOP_DIM.sidewalkY, -14.8]} scale={0.95} />
          <StreetTree position={[9.4, SHOP_DIM.sidewalkY, -14.6]} scale={1.05} />

          <StreetLamp position={[-6.4, SHOP_DIM.sidewalkY, 4.15]} rotationY={0} glow={streetGlow} />
          <StreetLamp position={[6.1, SHOP_DIM.sidewalkY, 4.15]} rotationY={0} glow={streetGlow} />
          <StreetLamp
            position={[7.25, SHOP_DIM.sidewalkY, -12.6]}
            rotationY={-Math.PI / 2}
            glow={streetGlow * 0.58}
          />
        </group>
      )}

      <ExteriorPlanter position={[-2.74, SHOP_DIM.sidewalkY, 0.62]} />
      <ExteriorPlanter position={[2.74, SHOP_DIM.sidewalkY, 0.62]} />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, SHOP_DIM.sidewalkY, 2.3]} receiveShadow>
        <planeGeometry args={[56, 4.7]} />
        <meshStandardMaterial map={sidewalkTex} roughness={0.88} metalness={0.04} />
      </mesh>

      <mesh position={[0, -0.125, SHOP_DIM.curbZ]} castShadow receiveShadow>
        <boxGeometry args={[56, 0.15, 0.22]} />
        <meshStandardMaterial color="#B5C0CC" roughness={0.8} metalness={0.06} />
      </mesh>

      {[-4.2, -2.05, 2.05, 4.2].map((bx) => (
        <group key={bx} position={[bx, SHOP_DIM.sidewalkY, 4.22]}>
          <mesh position={[0, 0.36, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.052, 0.058, 0.72, 16]} />
            <meshStandardMaterial color={P.charcoal} roughness={0.42} metalness={0.55} />
          </mesh>
          <mesh position={[0, 0.62, 0]}>
            <cylinderGeometry args={[0.055, 0.055, 0.05, 16]} />
            <meshStandardMaterial color={P.orange} roughness={0.4} metalness={0.18} />
          </mesh>
        </group>
      ))}

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, SHOP_DIM.roadY, 13.5]} receiveShadow>
        <planeGeometry args={[64, 18]} />
        <meshStandardMaterial map={asphaltTex} roughness={0.92} metalness={0.04} />
      </mesh>

      {[-14, -10, -6, -2, 2, 6, 10, 14].map((lx) => (
        <mesh key={lx} rotation={[-Math.PI / 2, 0, 0]} position={[lx, SHOP_DIM.roadY + 0.006, 11.4]}>
          <planeGeometry args={[2.1, 0.14]} />
          <meshStandardMaterial color="#E2E8F0" roughness={0.82} />
        </mesh>
      ))}

      <mesh position={[0, -0.125, 18.3]} receiveShadow>
        <boxGeometry args={[64, 0.15, 0.22]} />
        <meshStandardMaterial color="#B5C0CC" roughness={0.8} metalness={0.06} />
      </mesh>

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, SHOP_DIM.sidewalkY, 21.8]} receiveShadow>
        <planeGeometry args={[64, 7]} />
        <meshStandardMaterial map={sidewalkTex} roughness={0.88} />
      </mesh>

      {[-12, -5.5, 1.5, 8.5, 15].map((ox, i) => (
        <mesh key={ox} position={[ox, 3.1, 25.5]} receiveShadow>
          <boxGeometry args={[5.8, 6.4 + (i % 2) * 1.1, 4.2]} />
          <meshStandardMaterial
            color={i % 2 === 0 ? '#D8E0E8' : '#E6DFD3'}
            roughness={0.88}
          />
        </mesh>
      ))}

      <StreetTree position={[-8.2, SHOP_DIM.sidewalkY, 20.4]} scale={1.05} />
      <StreetTree position={[3.6, SHOP_DIM.sidewalkY, 20.6]} scale={0.95} />
      <StreetTree position={[12.8, SHOP_DIM.sidewalkY, 20.2]} scale={1.1} />

      {children}
    </group>
  );
};
