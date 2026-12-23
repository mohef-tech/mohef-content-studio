import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import type { CamPose, V3 } from './camera';
import { CozyPerson, FigurePose } from './LowPolyFigures';
import {
  createArchedFrame,
  createArchedPanel,
  createCurvedTube,
  createFloorGradientTexture,
  createLightBeamTexture,
  createSmoothLathe,
  createSoftRadialTexture,
  createWallGradientTexture,
} from './lowPolyGeo';
import { SHOP_PALETTE as P } from './palette';
import {
  CeramicVessel,
  RoundedLeafPlant,
  RoundedMesh,
  SoftFloorShadow,
  SoftMat,
} from './ShopFurniture';
import { Label3D, PhoneProp } from './ShopLife';
import { canvasTexture, roundRectPath } from './ShopShell';

const FONT = '"Avenir Next", "Helvetica Neue", Arial, sans-serif';

export interface HomeCatalogScreenState {
  origin: V3;
  pos: V3;
  scale: number;
  tether: number;
  scroll: number;
  priceHighlight: number;
  stockHighlight: number;
  selectedIndex: number;
  tap: number;
}

export interface HomeWorldState {
  frame: number;
  cam: CamPose;
  person: { pos: V3; rotY: number; pose: FigurePose; phoneGlow: number };
  screen: HomeCatalogScreenState;
  label: { text: string; pos: V3; show: number };
}

const CameraDriver: React.FC<{ cam: CamPose }> = ({ cam }) => {
  const { camera } = useThree();
  const apply = () => {
    camera.position.set(...cam.pos);
    camera.lookAt(...cam.target);
    camera.zoom = cam.zoom;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  };
  useEffect(apply);
  apply();
  return null;
};

const HomeWindow: React.FC = () => {
  const { frame, glass, beam } = useMemo(
    () => ({
      frame: createArchedFrame(1.36, 1.56, 0.11, 0.14),
      glass: createArchedPanel(1.2, 1.42, 0.04, 0.01),
      beam: createLightBeamTexture(),
    }),
    []
  );
  return (
    <group position={[-0.85, 1.25, -1.78]}>
      <mesh geometry={glass} position={[0, 0.06, -0.02]}>
        <SoftMat color={P.creamLight} emissive={P.sunGlow} emissiveIntensity={0.78} roughness={0.28} />
      </mesh>
      <mesh geometry={frame} position={[0, 0, 0.02]} castShadow receiveShadow>
        <SoftMat color={P.oakMid} roughness={0.68} />
      </mesh>
      <RoundedMesh size={[0.28, 1.46, 0.1]} radius={0.045} position={[-0.76, 0.72, 0.08]} color={P.sageLight} />
      <RoundedMesh size={[0.28, 1.46, 0.1]} radius={0.045} position={[0.76, 0.72, 0.08]} color={P.sageLight} />
      <RoundedMesh size={[1.76, 0.09, 0.22]} radius={0.04} position={[0, 0.02, 0.08]} color={P.oakLight} />
      <RoundedLeafPlant position={[0.38, 0.07, 0.1]} scale={0.44} potColor={P.accent} />
      <mesh position={[0.12, -0.18, 1.25]} rotation={[0.98, 0.08, -0.1]}>
        <planeGeometry args={[1.15, 2.7]} />
        <meshBasicMaterial
          map={beam}
          color="#FFE3AA"
          transparent
          opacity={0.22}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
};

const CozySofa: React.FC = () => (
  <group position={[-0.35, 0.2, -0.82]}>
    <SoftFloorShadow position={[0, 0, 0.05]} scaleX={2.35} scaleZ={1.3} opacity={0.34} />
    {[
      [-0.86, 0.07, -0.32],
      [0.86, 0.07, -0.32],
      [-0.86, 0.07, 0.32],
      [0.86, 0.07, 0.32],
    ].map(([lx, ly, lz], i) => (
      <mesh key={i} position={[lx, ly, lz]} castShadow>
        <cylinderGeometry args={[0.042, 0.032, 0.14, 12]} />
        <SoftMat color={P.oakDark} />
      </mesh>
    ))}
    <RoundedMesh size={[2.0, 0.2, 0.9]} radius={0.08} position={[0, 0.22, 0]} color={P.oakMid} />
    <RoundedMesh size={[1.92, 0.18, 0.84]} radius={0.07} position={[0, 0.38, 0.02]} color={P.sageMid} />
    <RoundedMesh size={[0.88, 0.16, 0.78]} radius={0.07} position={[-0.46, 0.44, 0.05]} color={P.creamLight} />
    <RoundedMesh size={[0.88, 0.16, 0.78]} radius={0.07} position={[0.46, 0.44, 0.05]} color={P.creamLight} />
    <RoundedMesh size={[1.96, 0.66, 0.26]} radius={0.11} position={[0, 0.68, -0.34]} rotation={[-0.08, 0, 0]} color={P.sageMid} />
    <RoundedMesh size={[0.26, 0.44, 0.88]} radius={0.1} position={[-0.9, 0.5, 0.02]} color={P.sageDeep} />
    <RoundedMesh size={[0.26, 0.44, 0.88]} radius={0.1} position={[0.9, 0.5, 0.02]} color={P.sageDeep} />
    <RoundedMesh size={[0.32, 0.32, 0.12]} radius={0.05} position={[0.62, 0.62, -0.14]} rotation={[-0.22, -0.25, -0.12]} color={P.accentSoft} />
    <RoundedMesh size={[0.28, 0.28, 0.11]} radius={0.05} position={[-0.68, 0.6, -0.14]} rotation={[-0.22, 0.28, 0.14]} color={P.oakLight} />
  </group>
);

const CoffeeTable: React.FC = () => (
  <group position={[-0.28, 0.2, 0.38]}>
    <SoftFloorShadow position={[0, 0, 0]} scaleX={1.35} scaleZ={0.9} opacity={0.28} />
    {[
      [-0.46, 0.16, -0.22],
      [0.46, 0.16, -0.22],
      [-0.46, 0.16, 0.22],
      [0.46, 0.16, 0.22],
    ].map(([lx, ly, lz], i) => (
      <mesh key={i} position={[lx, ly, lz]} castShadow>
        <cylinderGeometry args={[0.032, 0.024, 0.32, 10]} />
        <SoftMat color={P.oakDark} />
      </mesh>
    ))}
    <RoundedMesh size={[1.18, 0.07, 0.66]} radius={0.032} position={[0, 0.34, 0]} color={P.oakLight} />
    <CeramicVessel position={[-0.28, 0.37, 0.05]} height={0.14} radius={0.058} bodyColor={P.accent} lidColor={P.creamLight} kind="jar" />
    <RoundedMesh size={[0.26, 0.045, 0.2]} radius={0.015} position={[0.14, 0.39, -0.02]} rotation={[0, 0.22, 0]} color={P.creamLight} />
    <RoundedLeafPlant position={[0.38, 0.37, 0.08]} scale={0.42} potColor={P.sageMid} />
  </group>
);

const FloorLamp: React.FC = () => {
  const shade = useMemo(
    () =>
      createSmoothLathe(
        [
          [0.08, 0.34],
          [0.16, 0.24],
          [0.24, 0.0],
          [0.22, -0.01],
          [0.14, 0.22],
          [0.07, 0.32],
        ],
        20
      ),
    []
  );
  return (
    <group position={[1.18, 0.2, -1.28]}>
      <SoftFloorShadow position={[0, 0, 0]} scaleX={0.75} scaleZ={0.75} opacity={0.28} />
      <mesh position={[0, 0.03, 0]} castShadow>
        <cylinderGeometry args={[0.22, 0.24, 0.06, 18]} />
        <SoftMat color={P.slatePine} />
      </mesh>
      <mesh position={[0, 0.92, 0]} castShadow>
        <cylinderGeometry args={[0.028, 0.034, 1.76, 12]} />
        <SoftMat color={P.oakDark} />
      </mesh>
      <group position={[0, 1.68, 0]}>
        <mesh geometry={shade} castShadow>
          <SoftMat color={P.creamLight} emissive={P.lampWarm} emissiveIntensity={0.45} roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.08, 0]}>
          <sphereGeometry args={[0.075, 14, 12]} />
          <SoftMat color={P.creamLight} emissive={P.lampWarm} emissiveIntensity={1.6} />
        </mesh>
        <pointLight position={[0, -0.1, 0.1]} color="#FFD18A" intensity={2.6} distance={5.2} decay={1.65} />
      </group>
    </group>
  );
};

const HomeRoomShell: React.FC = () => {
  const { floorTex, backTex, leftTex, paving } = useMemo(
    () => ({
      floorTex: createFloorGradientTexture(),
      backTex: createWallGradientTexture('#F9F3E8', '#EEE3D0', '#DECDB5', 0.52),
      leftTex: createWallGradientTexture('#F6EFE2', '#EAE0CB', '#D8C8AE', 0.4),
      paving: createFloorGradientTexture(),
    }),
    []
  );

  const w = 4.0;
  const d = 3.2;
  const slabH = 0.2;
  const wallH = 3.0;
  const wallY = slabH + wallH / 2;

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[64, 64]} />
        <meshStandardMaterial map={paving} color="#EAE0CE" roughness={0.92} />
      </mesh>
      <SoftFloorShadow position={[0.15, 0, -0.1]} scaleX={w + 1.8} scaleZ={d + 1.8} opacity={0.36} />
      <RoundedMesh size={[w + 0.3, slabH, d + 0.3]} radius={0.06} position={[0, slabH / 2, -0.25]} color={P.oakMid} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, slabH + 0.004, -0.25]} receiveShadow>
        <planeGeometry args={[w, d]} />
        <meshStandardMaterial map={floorTex} roughness={0.84} />
      </mesh>

      <RoundedMesh size={[2.7, 0.024, 1.95]} radius={0.04} position={[-0.2, slabH + 0.014, -0.05]} color={P.creamWarm} castShadow={false} />
      <RoundedMesh size={[2.46, 0.028, 1.72]} radius={0.03} position={[-0.2, slabH + 0.016, -0.05]} color={P.creamLight} castShadow={false} />

      <mesh position={[0, wallY, -1.93]} receiveShadow castShadow>
        <boxGeometry args={[w + 0.32, wallH, 0.16]} />
        <meshStandardMaterial map={backTex} roughness={0.88} />
      </mesh>
      <mesh position={[-2.08, wallY, -0.25]} receiveShadow castShadow>
        <boxGeometry args={[0.16, wallH, d]} />
        <meshStandardMaterial map={leftTex} roughness={0.88} />
      </mesh>
      <RoundedMesh size={[w + 0.44, 0.16, 0.36]} radius={0.06} position={[0, slabH + wallH + 0.06, -1.93]} color={P.oakDark} />
      <RoundedMesh size={[0.36, 0.16, d + 0.2]} radius={0.06} position={[-2.08, slabH + wallH + 0.06, -0.15]} color={P.oakDark} />
      <RoundedMesh size={[w, 0.14, 0.04]} radius={0.02} position={[0, slabH + 0.07, -1.83]} color={P.oakMid} castShadow={false} />
      <RoundedMesh size={[0.04, 0.14, d]} radius={0.02} position={[-1.98, slabH + 0.07, -0.25]} color={P.oakMid} castShadow={false} />

      <mesh position={[-2.02, wallY + 0.08, 1.38]} castShadow>
        <cylinderGeometry args={[0.13, 0.13, wallH + 0.15, 18]} />
        <SoftMat color={P.slatePine} />
      </mesh>
      <mesh position={[2.04, wallY + 0.08, -1.87]} castShadow>
        <cylinderGeometry args={[0.13, 0.13, wallH + 0.15, 18]} />
        <SoftMat color={P.slatePine} />
      </mesh>

      <HomeWindow />
      <RoundedMesh size={[0.62, 0.74, 0.06]} radius={0.025} position={[0.7, 2.02, -1.82]} color={P.oakMid} />
      <RoundedMesh size={[0.48, 0.58, 0.03]} radius={0.015} position={[0.7, 2.02, -1.79]} color={P.creamLight} castShadow={false} />
      <RoundedMesh size={[0.24, 0.24, 0.02]} radius={0.08} position={[0.7, 2.06, -1.77]} color={P.accentSoft} castShadow={false} />

      <CozySofa />
      <CoffeeTable />
      <FloorLamp />
      <RoundedLeafPlant position={[-1.58, slabH, 0.85]} scale={1.08} potColor={P.creamLight} trailing />
    </group>
  );
};

const CATALOG_PRODUCTS = [
  { name: 'Kopi Arabika', price: 'Rp 45.000', stock: 'Stok: 15', col: P.oakDark },
  { name: 'Tanaman Pot', price: 'Rp 65.000', stock: 'Stok: 12', col: P.sageMid },
  { name: 'Toples Keramik', price: 'Rp 85.000', stock: 'Stok: 8', col: P.accentSoft },
  { name: 'Paket Hadiah', price: 'Rp 120.000', stock: 'Stok: 6', col: P.accent },
  { name: 'Madu Hutan', price: 'Rp 55.000', stock: 'Stok: 9', col: P.oakMid },
  { name: 'Vas Lengkung', price: 'Rp 75.000', stock: 'Stok: 14', col: P.sageLight },
] as const;

function drawCatalogScreen(
  ctx: CanvasRenderingContext2D,
  scroll: number,
  priceHighlight: number,
  stockHighlight: number,
  selectedIndex: number,
  tap: number
) {
  const W = 720;
  const H = 1400;
  ctx.clearRect(0, 0, W, H);
  ctx.save();
  roundRectPath(ctx, 0, 0, W, H, 78);
  ctx.clip();

  ctx.fillStyle = '#FBF7F0';
  ctx.fillRect(0, 0, W, H);

  ctx.save();
  ctx.translate(0, -scroll * 210);

  ctx.fillStyle = '#EFE4D2';
  roundRectPath(ctx, 32, 272, W - 64, 108, 22);
  ctx.fill();
  ctx.fillStyle = P.sageDeep;
  ctx.font = `700 22px ${FONT}`;
  ctx.textBaseline = 'middle';
  ctx.fillText('KATALOG LENGKAP · HARGA & STOK REALTIME', 58, 310);
  ctx.fillStyle = P.slatePine;
  ctx.font = `700 28px ${FONT}`;
  ctx.fillText('Pilih produk, langsung lihat harga', 58, 348);

  const cats = ['Semua', 'Kopi', 'Keramik', 'Tanaman'];
  let cx = 36;
  cats.forEach((cat, i) => {
    ctx.font = `700 24px ${FONT}`;
    const tw = ctx.measureText(cat).width;
    const pw = tw + 44;
    ctx.fillStyle = i === 0 ? P.slatePine : '#EFE6D8';
    roundRectPath(ctx, cx, 404, pw, 52, 26);
    ctx.fill();
    ctx.fillStyle = i === 0 ? P.creamLight : P.slatePine;
    ctx.fillText(cat, cx + 22, 431);
    cx += pw + 14;
  });

  CATALOG_PRODUCTS.forEach((item, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const x = 32 + col * 336;
    const y = 482 + row * 418;
    const isSelected = idx === selectedIndex && tap > 0.35;

    ctx.fillStyle = isSelected ? '#FFFDF8' : '#FFFFFF';
    roundRectPath(ctx, x, y, 320, 396, 26);
    ctx.fill();
    ctx.strokeStyle = isSelected ? P.accent : 'rgba(49, 65, 64, 0.12)';
    ctx.lineWidth = isSelected ? 6 : 3;
    ctx.stroke();

    ctx.fillStyle = '#F3EAD9';
    roundRectPath(ctx, x + 16, y + 16, 288, 176, 20);
    ctx.fill();
    ctx.fillStyle = item.col;
    ctx.beginPath();
    ctx.arc(x + 160, y + 104, 52, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = P.creamLight;
    ctx.beginPath();
    ctx.arc(x + 144, y + 88, 14, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = P.slatePine;
    ctx.font = `700 28px ${FONT}`;
    ctx.fillText(item.name, x + 20, y + 224);

    if (priceHighlight > 0.05) {
      ctx.fillStyle = 'rgba(217, 100, 67, 0.14)';
      roundRectPath(ctx, x + 16, y + 244, 178, 42, 12);
      ctx.fill();
    }
    ctx.fillStyle = P.accent;
    ctx.font = `800 32px ${FONT}`;
    ctx.fillText(item.price, x + 22, y + 266);

    ctx.fillStyle = stockHighlight > 0.05 ? P.sageDeep : '#E6EFEA';
    roundRectPath(ctx, x + 20, y + 298, 142, 36, 18);
    ctx.fill();
    ctx.fillStyle = stockHighlight > 0.05 ? P.creamLight : P.sageDeep;
    ctx.font = `700 22px ${FONT}`;
    ctx.fillText(item.stock, x + 38, y + 317);

    ctx.fillStyle = isSelected ? P.accent : P.slatePine;
    roundRectPath(ctx, x + 178, y + 296, 122, 42, 21);
    ctx.fill();
    ctx.fillStyle = P.creamLight;
    ctx.font = `700 22px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText(isSelected ? '✓ Dipilih' : '+ Pilih', x + 239, y + 318);
    ctx.textAlign = 'left';

    if (idx === selectedIndex && tap > 0.01 && tap < 0.99) {
      const tr = 20 + tap * 70;
      ctx.save();
      ctx.strokeStyle = P.accent;
      ctx.lineWidth = 6 * (1 - tap * 0.4);
      ctx.globalAlpha = Math.max(0, (1 - tap) * 0.9);
      ctx.beginPath();
      ctx.arc(x + 160, y + 240, tr, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  });

  ctx.restore();

  ctx.fillStyle = P.slatePine;
  ctx.fillRect(0, 0, W, 248);
  ctx.fillStyle = P.creamLight;
  ctx.font = `700 26px ${FONT}`;
  ctx.textBaseline = 'middle';
  ctx.fillText('9:41', 50, 56);
  ctx.fillStyle = '#1E2929';
  roundRectPath(ctx, W / 2 - 86, 30, 172, 48, 24);
  ctx.fill();

  ctx.fillStyle = P.accent;
  ctx.beginPath();
  ctx.arc(76, 168, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = P.creamLight;
  roundRectPath(ctx, 60, 158, 32, 26, 5);
  ctx.fill();

  ctx.fillStyle = P.creamLight;
  ctx.font = `800 36px ${FONT}`;
  ctx.fillText('Toko Kamu', 124, 154);
  ctx.fillStyle = P.sageLight;
  ctx.font = `600 24px ${FONT}`;
  ctx.fillText('Katalog Produk Resmi', 124, 188);

  const hasSelected = tap > 0.35;
  ctx.fillStyle = hasSelected ? P.accent : '#465A58';
  roundRectPath(ctx, W - 210, 140, 174, 56, 28);
  ctx.fill();
  ctx.fillStyle = P.creamLight;
  ctx.font = `700 24px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText(hasSelected ? 'Keranjang (1)' : 'Keranjang (0)', W - 123, 169);
  ctx.textAlign = 'left';

  ctx.fillStyle = '#EFE6D8';
  ctx.fillRect(0, H - 122, W, 122);
  ctx.fillStyle = '#FFFFFF';
  roundRectPath(ctx, 44, H - 104, W - 88, 56, 28);
  ctx.fill();
  ctx.fillStyle = P.sageDeep;
  ctx.font = `600 25px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('tokokamu.id/katalog', W / 2, H - 75);
  ctx.textAlign = 'left';

  ctx.fillStyle = 'rgba(49, 65, 64, 0.35)';
  roundRectPath(ctx, W / 2 - 115, H - 26, 230, 10, 5);
  ctx.fill();
  ctx.restore();
}

function createPhoneBody(w: number, h: number, d: number, cornerR: number, bevel: number) {
  const hw = w / 2 - bevel;
  const hh = h / 2 - bevel;
  const cr = Math.min(cornerR - bevel, hw * 0.9, hh * 0.9);
  const s = new THREE.Shape();
  s.moveTo(-hw + cr, -hh);
  s.lineTo(hw - cr, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + cr);
  s.lineTo(hw, hh - cr);
  s.quadraticCurveTo(hw, hh, hw - cr, hh);
  s.lineTo(-hw + cr, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - cr);
  s.lineTo(-hw, -hh + cr);
  s.quadraticCurveTo(-hw, -hh, -hw + cr, -hh);
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: Math.max(0.01, d - bevel * 2),
    bevelEnabled: true,
    bevelSegments: 4,
    bevelSize: bevel,
    bevelThickness: bevel,
    curveSegments: 12,
  });
  geo.center();
  geo.computeVertexNormals();
  return geo;
}

const HomeCatalogScreen3D: React.FC<{
  state: HomeCatalogScreenState;
  camQuat: THREE.Quaternion;
  frame: number;
}> = ({ state, camQuat, frame }) => {
  const { origin, pos, scale, tether, scroll, priceHighlight, stockHighlight, selectedIndex, tap } = state;
  const scStep = Math.round(scroll * 36) / 36;
  const pStep = Math.round(priceHighlight * 6) / 6;
  const stStep = Math.round(stockHighlight * 6) / 6;
  const tStep = Math.round(tap * 12) / 12;

  const { outerGeo, bezelGeo } = useMemo(
    () => ({
      outerGeo: createPhoneBody(1.94, 3.6, 0.14, 0.26, 0.032),
      bezelGeo: createPhoneBody(1.84, 3.5, 0.144, 0.22, 0.018),
    }),
    []
  );
  useEffect(
    () => () => {
      outerGeo.dispose();
      bezelGeo.dispose();
    },
    [outerGeo, bezelGeo]
  );

  const screenTex = useMemo(
    () => canvasTexture(720, 1400, (ctx) => drawCatalogScreen(ctx, scStep, pStep, stStep, selectedIndex, tStep)),
    [scStep, pStep, stStep, selectedIndex, tStep]
  );
  useEffect(() => () => screenTex.dispose(), [screenTex]);

  const shadowTex = useMemo(
    () =>
      createSoftRadialTexture(
        'rgba(36, 46, 44, 0.5)',
        'rgba(36, 46, 44, 0.16)',
        'rgba(36, 46, 44, 0)'
      ),
    []
  );
  useEffect(() => () => shadowTex.dispose(), [shadowTex]);

  const [ox, oy, oz] = origin;
  const [px, py, pz] = pos;
  const showTether = tether > 0.01;
  const tetherGeo = useMemo(() => {
    if (!showTether) return null;
    const mid: V3 = [(ox + px) * 0.5, (oy + py) * 0.5 - 0.28, (oz + pz) * 0.5 + 0.22];
    return createCurvedTube([[ox, oy, oz], mid, [px, py, pz]], 0.022, 18, 8);
  }, [showTether, ox, oy, oz, px, py, pz]);
  useEffect(() => () => tetherGeo?.dispose(), [tetherGeo]);

  if (scale <= 0.005) return null;
  const bob = Math.sin(frame * 0.08) * 0.03 * scale;

  return (
    <group>
      {tetherGeo && (
        <mesh geometry={tetherGeo}>
          <meshBasicMaterial color={P.sunGlow} transparent opacity={0.44 * tether} depthWrite={false} />
        </mesh>
      )}
      <group position={[px, py + bob, pz]} quaternion={camQuat} scale={scale}>
        <mesh position={[0.14, -0.16, -0.22]} scale={[2.75, 4.5, 1]}>
          <planeGeometry args={[1, 1]} />
          <meshBasicMaterial map={shadowTex} transparent opacity={0.46} depthWrite={false} />
        </mesh>
        <group rotation={[0.04, -0.14, 0.01]}>
          <mesh geometry={outerGeo}>
            <SoftMat color={P.slatePine} roughness={0.34} metalness={0.22} />
          </mesh>
          <mesh geometry={bezelGeo}>
            <SoftMat color="#1E2929" roughness={0.42} metalness={0.08} />
          </mesh>
          <mesh position={[0.98, 0.42, 0]}>
            <capsuleGeometry args={[0.018, 0.34, 4, 8]} />
            <SoftMat color={P.oakMid} roughness={0.45} />
          </mesh>
          <mesh position={[0, 0, 0.075]}>
            <planeGeometry args={[1.74, 3.38]} />
            <meshBasicMaterial map={screenTex} transparent toneMapped={false} />
          </mesh>
        </group>
      </group>
    </group>
  );
};

export const HomeWorldScene2: React.FC<{ state: HomeWorldState }> = ({ state }) => {
  const { cam } = state;
  const camQuat = useMemo(() => {
    const m = new THREE.Matrix4().lookAt(
      new THREE.Vector3(...cam.pos),
      new THREE.Vector3(...cam.target),
      new THREE.Vector3(0, 1, 0)
    );
    return new THREE.Quaternion().setFromRotationMatrix(m);
  }, [cam.pos, cam.target]);

  return (
    <>
      <color attach="background" args={[P.creamWall]} />
      <hemisphereLight args={['#FFF4E2', '#8B745F', 0.65]} />
      <directionalLight
        position={[6.5, 10, 4.2]}
        intensity={1.55}
        color="#FFE9CC"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-7}
        shadow-camera-right={7}
        shadow-camera-top={7}
        shadow-camera-bottom={-7}
        shadow-camera-near={1}
        shadow-camera-far={30}
        shadow-radius={5}
        shadow-bias={-0.0004}
        shadow-normalBias={0.025}
      />
      <directionalLight position={[1.5, 3.5, -6]} intensity={0.5} color="#FFDDA8" />
      <directionalLight position={[-6, 4, 6]} intensity={0.32} color="#EADFD0" />

      <CameraDriver cam={cam} />
      <HomeRoomShell />

      <CozyPerson
        position={state.person.pos}
        rotationY={state.person.rotY}
        shirtColor={P.sageMid}
        pantsColor={P.slatePine}
        hairColor={P.slatePine}
        variant="customer"
        pose={state.person.pose}
        leftHand={<PhoneProp glow={state.person.phoneGlow} />}
        hideTote
      />

      <HomeCatalogScreen3D state={state.screen} camQuat={camQuat} frame={state.frame} />

      <Label3D
        text={state.label.text}
        position={state.label.pos}
        show={state.label.show}
        camQuat={camQuat}
      />
    </>
  );
};
