import React, { useMemo } from 'react';
import * as THREE from 'three';
import {
  createArchedFrame,
  createArchedPanel,
  createFloorGradientTexture,
  createLightBeamTexture,
  createSmoothLathe,
  createSoftRadialTexture,
  createWallGradientTexture,
} from './lowPolyGeo';
import { SHOP_PALETTE as P } from './palette';
import {
  CashierCounter,
  CeramicVessel,
  MerchandiseShelf,
  RoundedLeafPlant,
  RoundedMesh,
  SoftFloorShadow,
  SoftMat,
} from './ShopFurniture';
import { COUNTER_OFFSET, CURB_Z, SHELF_OFFSET, SHOP } from './layout';

type V3 = [number, number, number];

export function canvasTexture(
  w: number,
  h: number,
  draw: (ctx: CanvasRenderingContext2D) => void
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d')!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

export function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

const Ground: React.FC = () => {
  const paving = useMemo(
    () =>
      canvasTexture(512, 512, (ctx) => {
        ctx.fillStyle = '#E4D8C3';
        ctx.fillRect(0, 0, 512, 512);
        for (let gx = 0; gx < 4; gx++) {
          for (let gy = 0; gy < 4; gy++) {
            const alt = (gx + gy) % 2 === 0;
            ctx.fillStyle = alt ? 'rgba(255,250,240,0.35)' : 'rgba(180,156,124,0.16)';
            roundRectPath(ctx, gx * 128 + 5, gy * 128 + 5, 118, 118, 16);
            ctx.fill();
          }
        }
      }),
    []
  );
  paving.wrapS = paving.wrapT = THREE.RepeatWrapping;
  paving.repeat.set(16, 16);

  const vignette = useMemo(
    () =>
      createSoftRadialTexture(
        'rgba(255, 238, 205, 0.32)',
        'rgba(255, 230, 190, 0.10)',
        'rgba(255, 230, 190, 0)'
      ),
    []
  );

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[64, 64]} />
        <meshStandardMaterial map={paving} roughness={0.9} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, CURB_Z + 4.2]} receiveShadow>
        <planeGeometry args={[64, 8]} />
        <meshStandardMaterial color={P.creamShadow} roughness={0.92} />
      </mesh>
      <RoundedMesh
        size={[64, 0.12, 0.34]}
        radius={0.05}
        position={[0, 0.06, CURB_Z]}
        color={P.oakLight}
        castShadow={false}
      />
      {[-6, -3.5, -1, 1.5, 4, 6.5].map((x) => (
        <RoundedMesh
          key={x}
          size={[1.4, 0.012, 0.12]}
          radius={0.04}
          position={[x, 0.012, CURB_Z + 2.4]}
          color={P.creamLight}
          castShadow={false}
          receiveShadow={false}
        />
      ))}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.6, 0.008, 1.4]} scale={[11, 8, 1]}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial
          map={vignette}
          transparent
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
};

const WallSconce: React.FC<{ position: V3; rotationY: number; intensity?: number }> = ({
  position,
  rotationY,
  intensity = 1.6,
}) => {
  const shade = useMemo(
    () =>
      createSmoothLathe(
        [
          [0.03, 0.16],
          [0.1, 0.1],
          [0.15, 0.0],
          [0.13, -0.01],
          [0.085, 0.08],
          [0.02, 0.14],
        ],
        18
      ),
    []
  );
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <RoundedMesh size={[0.16, 0.22, 0.05]} radius={0.02} position={[0, 0.12, 0]} color={P.oakDark} />
      <mesh position={[0, 0.2, 0.14]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <capsuleGeometry args={[0.014, 0.24, 4, 8]} />
        <SoftMat color={P.slatePine} />
      </mesh>
      <group position={[0, 0.12, 0.28]}>
        <mesh geometry={shade} castShadow>
          <SoftMat color={P.slatePine} roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.03, 0]}>
          <sphereGeometry args={[0.055, 14, 12]} />
          <SoftMat color={P.creamLight} emissive={P.lampWarm} emissiveIntensity={1.8} roughness={0.2} />
        </mesh>
        <pointLight position={[0, -0.1, 0.05]} color="#FFC877" intensity={intensity} distance={3.6} decay={1.7} />
      </group>
    </group>
  );
};

const BackWindow: React.FC = () => {
  const { frame, glass, beam } = useMemo(
    () => ({
      frame: createArchedFrame(1.3, 1.5, 0.12, 0.15),
      glass: createArchedPanel(1.14, 1.36, 0.04, 0.01),
      beam: createLightBeamTexture(),
    }),
    []
  );
  return (
    <group position={[-0.9, SHOP.slabH + 1.15, SHOP.minZ + 0.1]}>
      <mesh geometry={glass} position={[0, 0.06, -0.02]}>
        <SoftMat color={P.creamLight} emissive={P.sunGlow} emissiveIntensity={0.7} roughness={0.3} />
      </mesh>
      <mesh geometry={frame} position={[0, 0, 0.02]} castShadow receiveShadow>
        <SoftMat color={P.oakMid} roughness={0.68} />
      </mesh>
      <mesh position={[0, 0.74, 0.03]} castShadow>
        <capsuleGeometry args={[0.024, 1.22, 6, 12]} />
        <SoftMat color={P.oakLight} />
      </mesh>
      <RoundedMesh size={[1.5, 0.1, 0.24]} radius={0.04} position={[0, 0.02, 0.09]} color={P.oakLight} />
      <RoundedLeafPlant position={[-0.42, 0.07, 0.1]} scale={0.48} potColor={P.accent} trailing />
      <CeramicVessel position={[0.42, 0.07, 0.1]} height={0.2} radius={0.065} bodyColor={P.sageLight} lidColor={P.oakDark} />
      <mesh position={[0.1, -0.1, 1.2]} rotation={[0.98, 0.06, -0.1]}>
        <planeGeometry args={[1.1, 2.6]} />
        <meshBasicMaterial
          map={beam}
          color="#FFE2A8"
          transparent
          opacity={0.2}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
};

const BladeSign: React.FC = () => {
  const face = useMemo(
    () =>
      canvasTexture(256, 256, (ctx) => {
        ctx.fillStyle = P.slatePine;
        ctx.fillRect(0, 0, 256, 256);
        ctx.fillStyle = P.accent;
        ctx.beginPath();
        ctx.arc(128, 128, 92, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = P.creamLight;
        roundRectPath(ctx, 82, 104, 92, 78, 12);
        ctx.fill();
        ctx.strokeStyle = P.creamLight;
        ctx.lineWidth = 11;
        ctx.beginPath();
        ctx.arc(128, 104, 24, Math.PI, 0);
        ctx.stroke();
      }),
    []
  );
  return (
    <group position={[SHOP.minX + 0.02, SHOP.slabH + 2.35, SHOP.maxZ + 0.55]}>
      <mesh position={[0, 0.38, -0.38]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <capsuleGeometry args={[0.02, 0.62, 4, 8]} />
        <SoftMat color={P.oakDark} />
      </mesh>
      <RoundedMesh size={[0.08, 0.62, 0.62]} radius={0.05} color={P.slatePine} />
      <mesh position={[0.045, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[0.5, 0.5]} />
        <meshStandardMaterial map={face} roughness={0.6} />
      </mesh>
    </group>
  );
};

const StreetTree: React.FC<{ position: V3; scale?: number }> = ({ position, scale = 1 }) => {
  const pot = useMemo(
    () =>
      createSmoothLathe(
        [
          [0.001, 0],
          [0.32, 0],
          [0.36, 0.06],
          [0.38, 0.42],
          [0.42, 0.46],
          [0.001, 0.46],
        ],
        22
      ),
    []
  );
  return (
    <group position={position} scale={scale}>
      <SoftFloorShadow position={[0, 0, 0]} scaleX={1.6} scaleZ={1.6} opacity={0.32} />
      <mesh geometry={pot} castShadow receiveShadow>
        <SoftMat color={P.creamLight} roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.85, 0]} castShadow>
        <cylinderGeometry args={[0.05, 0.07, 0.9, 10]} />
        <SoftMat color={P.oakDark} />
      </mesh>
      {[
        [0, 1.55, 0, 0.5, P.sageMid],
        [0.26, 1.35, 0.12, 0.34, P.sageDeep],
        [-0.24, 1.4, -0.06, 0.36, P.sageLight],
        [0.05, 1.86, -0.05, 0.3, P.sageLight],
      ].map(([x, y, z, r, c], i) => (
        <mesh key={i} position={[x as number, y as number, z as number]} castShadow receiveShadow>
          <icosahedronGeometry args={[r as number, 2]} />
          <SoftMat color={c as string} roughness={0.7} />
        </mesh>
      ))}
    </group>
  );
};

const Bench: React.FC<{ position: V3; rotationY: number }> = ({ position, rotationY }) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    <SoftFloorShadow position={[0, 0, 0]} scaleX={1.5} scaleZ={0.8} opacity={0.28} />
    {[-0.5, 0.5].map((x) => (
      <RoundedMesh key={x} size={[0.08, 0.42, 0.4]} radius={0.03} position={[x, 0.21, 0]} color={P.slatePine} />
    ))}
    {[-0.12, 0.02, 0.16].map((z) => (
      <RoundedMesh key={z} size={[1.2, 0.05, 0.12]} radius={0.022} position={[0, 0.44, z]} color={P.oakLight} />
    ))}
  </group>
);

export const ShopShell: React.FC = () => {
  const { floorTex, backTex, leftTex } = useMemo(
    () => ({
      floorTex: createFloorGradientTexture(),
      backTex: createWallGradientTexture('#F8F2E6', '#ECE1CE', '#D9C9B1', 0.6),
      leftTex: createWallGradientTexture('#F5EEE1', '#E9DEC9', '#D6C6AD', 0.42),
    }),
    []
  );
  const w = SHOP.maxX - SHOP.minX;
  const d = SHOP.maxZ - SHOP.minZ;
  const cx = (SHOP.maxX + SHOP.minX) / 2;
  const cz = (SHOP.maxZ + SHOP.minZ) / 2;
  const wallY = SHOP.slabH + SHOP.wallH / 2;
  const t = 0.16;

  return (
    <group>
      <Ground />
      <SoftFloorShadow position={[cx + 0.25, 0, cz + 0.3]} scaleX={w + 1.6} scaleZ={d + 1.6} opacity={0.36} />
      <RoundedMesh size={[w + 0.3, SHOP.slabH, d + 0.3]} radius={0.06} position={[cx, SHOP.slabH / 2, cz]} color={P.oakMid} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[cx, SHOP.slabH + 0.004, cz]} receiveShadow>
        <planeGeometry args={[w, d]} />
        <meshStandardMaterial map={floorTex} roughness={0.85} />
      </mesh>
      <RoundedMesh size={[1.2, 0.1, 0.5]} radius={0.04} position={[0.35, 0.05, SHOP.maxZ + 0.38]} color={P.oakLight} />
      <RoundedMesh size={[0.9, 0.03, 0.5]} radius={0.04} position={[0.35, SHOP.slabH + 0.016, SHOP.maxZ - 0.35]} color={P.sageDeep} castShadow={false} />

      <mesh position={[cx, wallY, SHOP.minZ - t / 2]} receiveShadow castShadow>
        <boxGeometry args={[w + t * 2, SHOP.wallH, t]} />
        <meshStandardMaterial map={backTex} roughness={0.88} />
      </mesh>
      <mesh position={[SHOP.minX - t / 2, wallY, cz]} receiveShadow castShadow>
        <boxGeometry args={[t, SHOP.wallH, d]} />
        <meshStandardMaterial map={leftTex} roughness={0.88} />
      </mesh>
      <RoundedMesh size={[w + 0.44, 0.16, 0.36]} radius={0.06} position={[cx, SHOP.slabH + SHOP.wallH + 0.06, SHOP.minZ - 0.08]} color={P.oakDark} />
      <RoundedMesh size={[0.36, 0.16, d + 0.2]} radius={0.06} position={[SHOP.minX - 0.08, SHOP.slabH + SHOP.wallH + 0.06, cz + 0.1]} color={P.oakDark} />
      <RoundedMesh size={[w, 0.7, 0.05]} radius={0.02} position={[cx, SHOP.slabH + 0.35, SHOP.minZ + 0.03]} color={P.creamWarm} castShadow={false} />
      <RoundedMesh size={[w, 0.07, 0.1]} radius={0.03} position={[cx, SHOP.slabH + 0.72, SHOP.minZ + 0.04]} color={P.oakMid} castShadow={false} />
      <RoundedMesh size={[0.05, 0.7, d]} radius={0.02} position={[SHOP.minX + 0.03, SHOP.slabH + 0.35, cz]} color={P.creamWarm} castShadow={false} />
      <RoundedMesh size={[0.1, 0.07, d]} radius={0.03} position={[SHOP.minX + 0.04, SHOP.slabH + 0.72, cz]} color={P.oakMid} castShadow={false} />
      <mesh position={[SHOP.minX - 0.02, wallY + 0.08, SHOP.maxZ + 0.04]} castShadow>
        <cylinderGeometry args={[0.13, 0.13, SHOP.wallH + 0.15, 18]} />
        <SoftMat color={P.slatePine} />
      </mesh>
      <mesh position={[SHOP.maxX + 0.04, wallY + 0.08, SHOP.minZ - 0.02]} castShadow>
        <cylinderGeometry args={[0.13, 0.13, SHOP.wallH + 0.15, 18]} />
        <SoftMat color={P.slatePine} />
      </mesh>

      <BackWindow />
      <BladeSign />
      <WallSconce position={[0.85, SHOP.slabH + 2.05, SHOP.minZ + 0.02]} rotationY={0} intensity={1.9} />
      <WallSconce position={[SHOP.minX + 0.02, SHOP.slabH + 2.25, 0.55]} rotationY={Math.PI / 2} intensity={1.4} />

      <group position={SHELF_OFFSET}>
        <MerchandiseShelf />
      </group>
      <group position={COUNTER_OFFSET}>
        <CashierCounter />
      </group>

      <StreetTree position={[-2.75, 0, 1.75]} scale={1.05} />
      <Bench position={[2.55, 0, 2.55]} rotationY={-0.12} />
      <RoundedLeafPlant position={[1.55, SHOP.slabH, SHOP.maxZ - 0.25]} scale={1.1} potColor={P.creamLight} trailing />
    </group>
  );
};
