import React, { useMemo } from 'react';
import * as THREE from 'three';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import {
  AbsoluteFill,
  Audio,
  Easing,
  interpolate,
  staticFile,
  useCurrentFrame,
} from 'remotion';
import {
  BottomSubtitleBar,
  MotionStylePreset,
  SfxCue,
  STYLES_CATALOG,
  WordItem,
} from '../../lib/motion-craft';

export const KOMPUTER_LEMOT_S3_FPS = 30;
export const KOMPUTER_LEMOT_S3_WIDTH = 1080;
export const KOMPUTER_LEMOT_S3_HEIGHT = 1920;
export const KOMPUTER_LEMOT_S3_DURATION = Math.round((5.616 + 0.5) * KOMPUTER_LEMOT_S3_FPS);

const PALETTE = {
  putty: '#E6DDD0',
  walnut: '#8E623B',
  walnutDark: '#694526',
  espresso: '#26211C',
  graphite: '#3A3530',
  paper: '#F4EFE6',
  terracotta: '#C84B31',
  terracottaBright: '#E46346',
  pcb: '#3B463D',
  metal: '#8F8A80',
  dust: '#B2A38C',
  dustDark: '#8F816B',
  queueA: '#6D665C',
  queueB: '#B8AD9D',
} as const;

const FONTS = {
  heading: "Inter, 'SF Pro Display', -apple-system, BlinkMacSystemFont, sans-serif",
  body: "Inter, 'SF Pro Text', -apple-system, BlinkMacSystemFont, sans-serif",
  mono: "'JetBrains Mono', 'SF Mono', Menlo, monospace",
} as const;

const SCENE3_STYLE_PRESET: MotionStylePreset = {
  ...STYLES_CATALOG[27],
  palette: {
    bg: PALETTE.putty,
    surface: PALETTE.espresso,
    ink: PALETTE.espresso,
    muted: '#6C6257',
    accent: PALETTE.terracottaBright,
    accentSecondary: PALETTE.walnut,
  },
  typography: {
    heading: FONTS.heading,
    body: FONTS.body,
    mono: FONTS.mono,
    headingWeight: 800,
    uppercaseHeading: false,
  },
};

export const SCENE3_WORDS: WordItem[] = [
  { text: 'Padahal', startMs: 100, endMs: 550 },
  { text: 'seringnya', startMs: 550, endMs: 950 },
  { text: 'bukan', startMs: 950, endMs: 1188, role: 'keyword' },
  { text: 'perangkatnya', startMs: 1188, endMs: 1650, role: 'keyword' },
  { text: 'yang', startMs: 1650, endMs: 1812 },
  { text: 'lemot.', startMs: 1812, endMs: 2324, role: 'keyword' },
  { text: 'Dia', startMs: 3162, endMs: 3424 },
  { text: 'cuma', startMs: 3425, endMs: 3650 },
  { text: 'tidak', startMs: 3650, endMs: 3875, role: 'keyword' },
  { text: 'pernah', startMs: 3875, endMs: 4137 },
  { text: 'dirawat.', startMs: 4138, endMs: 4763, role: 'keyword' },
];

type V3 = [number, number, number];
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const COUNTER_TOP_Y = 0.9;

function createWoodTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#92653E';
  ctx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 2) {
    const wave = Math.sin(y * 0.045) * 10 + Math.sin(y * 0.17) * 4;
    const tone = 132 + Math.round(Math.sin((y + wave) * 0.08) * 14);
    ctx.fillStyle = `rgb(${tone + 18}, ${tone - 28}, ${tone - 66})`;
    ctx.globalAlpha = 0.42;
    ctx.fillRect(0, y, 512, 2);
  }
  ctx.globalAlpha = 0.12;
  ctx.fillStyle = '#422914';
  for (let i = 0; i < 42; i++) {
    ctx.fillRect(0, (i * 19) % 512, 512, 1);
  }
  ctx.globalAlpha = 1;
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1);
  return tex;
}

function createFloorTileTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#D5CAB8';
  ctx.fillRect(0, 0, 512, 512);
  let seed = 42;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < 900; i++) {
    ctx.fillStyle = i % 3 === 0 ? '#BFB29E' : i % 3 === 1 ? '#E3DACB' : '#9B8F7E';
    ctx.globalAlpha = 0.45;
    ctx.fillRect(rand() * 512, rand() * 512, 1 + rand() * 2.2, 1 + rand() * 2.2);
  }
  ctx.globalAlpha = 1;
  ctx.strokeStyle = '#B8AB96';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, 508, 508);
  ctx.beginPath();
  ctx.moveTo(256, 0);
  ctx.lineTo(256, 512);
  ctx.moveTo(0, 256);
  ctx.lineTo(512, 256);
  ctx.stroke();
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(9, 9);
  return tex;
}

function createPcFrontTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#332E29';
  ctx.fillRect(0, 0, 256, 512);
  ctx.fillStyle = '#403A33';
  ctx.fillRect(20, 26, 216, 62);
  ctx.strokeStyle = '#201C18';
  ctx.lineWidth = 3;
  ctx.strokeRect(20, 26, 216, 62);
  ctx.fillStyle = '#151311';
  ctx.fillRect(42, 48, 30, 14);
  ctx.fillRect(82, 48, 30, 14);
  ctx.fillStyle = '#9E9386';
  ctx.fillRect(46, 51, 22, 6);
  ctx.fillRect(86, 51, 22, 6);
  for (let y = 132; y < 448; y += 16) {
    ctx.fillStyle = '#191613';
    ctx.fillRect(28, y, 200, 7);
    ctx.fillStyle = '#524A42';
    ctx.fillRect(28, y + 7, 200, 2);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createMoboTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = PALETTE.pcb;
  ctx.fillRect(0, 0, 512, 512);
  ctx.strokeStyle = '#5B695D';
  ctx.lineWidth = 3;
  for (let i = 0; i < 18; i++) {
    const y = 32 + i * 26;
    ctx.beginPath();
    ctx.moveTo(40, y);
    ctx.lineTo(190 + (i % 3) * 45, y);
    ctx.lineTo(220 + (i % 3) * 45, y + 18);
    ctx.lineTo(470, y + 18);
    ctx.stroke();
  }
  ctx.fillStyle = '#2B342D';
  ctx.fillRect(26, 26, 130, 160);
  ctx.fillStyle = '#A8A095';
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.arc(380, 90 + i * 32, 9, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPosIdleTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 306;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#EFE9DE';
  ctx.fillRect(0, 0, 512, 306);
  ctx.fillStyle = PALETTE.espresso;
  ctx.fillRect(0, 0, 512, 32);
  ctx.fillStyle = PALETTE.paper;
  ctx.font = 'bold 14px monospace';
  ctx.fillText('KASIR POS v2.4', 16, 21);
  ctx.fillStyle = '#DFD5C6';
  ctx.fillRect(20, 52, 472, 22);
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = '#E5DCD0';
    ctx.fillRect(20, 90 + i * 38, 300, 18);
    ctx.fillRect(350, 90 + i * 38, 142, 18);
  }
  ctx.fillStyle = PALETTE.terracotta;
  ctx.fillRect(350, 246, 142, 36);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const SolidBox: React.FC<{
  size: V3;
  position?: V3;
  rotation?: V3;
  color: string;
  roughness?: number;
  metalness?: number;
  castShadow?: boolean;
  receiveShadow?: boolean;
}> = ({
  size,
  position,
  rotation,
  color,
  roughness = 0.72,
  metalness = 0.05,
  castShadow = true,
  receiveShadow = true,
}) => (
  <mesh position={position} rotation={rotation} castShadow={castShadow} receiveShadow={receiveShadow}>
    <boxGeometry args={size} />
    <meshStandardMaterial color={color} roughness={roughness} metalness={metalness} />
  </mesh>
);

const CableTube: React.FC<{ points: V3[]; radius?: number; color?: string }> = ({
  points,
  radius = 0.009,
  color = PALETTE.espresso,
}) => {
  const geometry = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
    return new THREE.TubeGeometry(curve, 20, radius, 8, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [radius]);

  return (
    <mesh geometry={geometry} castShadow={false}>
      <meshStandardMaterial color={color} roughness={0.62} />
    </mesh>
  );
};

const DustClump: React.FC<{ pos: V3; scale: V3; opacity: number; dark?: boolean }> = ({
  pos,
  scale,
  opacity,
  dark = false,
}) => {
  if (opacity <= 0.02) return null;
  return (
    <mesh position={pos} scale={scale}>
      <dodecahedronGeometry args={[0.04, 1]} />
      <meshStandardMaterial
        color={dark ? PALETTE.dustDark : PALETTE.dust}
        roughness={0.98}
        transparent
        opacity={opacity}
      />
    </mesh>
  );
};

const BrushTool3D: React.FC<{ frame: number }> = ({ frame }) => {
  const enter = interpolate(frame, [142, 158], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  if (enter <= 0.01) return null;
  const sweep = Math.sin((frame - 150) * 0.42) * 0.06 * interpolate(frame, [152, 162], [0, 1], clamp);
  const bx = interpolate(enter, [0, 1], [-0.42, -0.145]);
  const by = 0.30 + sweep * 0.35;
  const bz = 0.04 + sweep;

  return (
    <group position={[bx, by, bz]} rotation={[0.18, 0.28, -1.28]}>
      <mesh position={[0, 0.14, 0]} castShadow>
        <cylinderGeometry args={[0.014, 0.018, 0.20, 14]} />
        <meshStandardMaterial color={PALETTE.walnut} roughness={0.68} />
      </mesh>
      <SolidBox size={[0.056, 0.032, 0.018]} position={[0, 0.026, 0]} color={PALETTE.metal} metalness={0.6} roughness={0.35} />
      <SolidBox size={[0.062, 0.072, 0.020]} position={[0, -0.026, 0]} color={PALETTE.paper} roughness={0.96} />
    </group>
  );
};

const OpenablePcTower: React.FC<{ position: V3; rotationY: number; frame: number }> = ({
  position,
  rotationY,
  frame,
}) => {
  const frontTex = useMemo(() => createPcFrontTexture(), []);
  const moboTex = useMemo(() => createMoboTexture(), []);

  // Panel samping terbuka di jeda f70..96, debu mulai tersapu di f150..182.
  const openT = interpolate(frame, [68, 96], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const cleanT = interpolate(frame, [150, 180], [0, 1], { ...clamp, easing: Easing.out(Easing.quad) });
  const dustOpacity = 1 - cleanT * 0.62;
  const fanSpeed = interpolate(cleanT, [0, 1], [0.07, 0.42]);
  const fanAngle = frame * fanSpeed;
  const ledPulse =
    cleanT > 0.25 ? 0.85 : Math.floor(frame / 4) % 2 === 0 ? 1.5 : 0.2;

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {[-0.085, 0.085].map((x) =>
        [-0.145, 0.145].map((z) => (
          <SolidBox key={`${x}_${z}`} size={[0.038, 0.016, 0.038]} position={[x, 0.008, z]} color="#161412" roughness={0.9} />
        ))
      )}

      {/* Rangka casing terbuka di sisi -X menghadap kamera */}
      <SolidBox size={[0.24, 0.018, 0.40]} position={[0, 0.024, 0]} color={PALETTE.espresso} roughness={0.6} metalness={0.25} />
      <SolidBox size={[0.246, 0.018, 0.406]} position={[0, 0.468, 0]} color="#4A433C" roughness={0.44} metalness={0.3} />
      <SolidBox size={[0.018, 0.44, 0.40]} position={[0.111, 0.246, 0]} color={PALETTE.espresso} roughness={0.58} metalness={0.25} />
      <SolidBox size={[0.24, 0.44, 0.018]} position={[0, 0.246, -0.191]} color={PALETTE.graphite} roughness={0.55} metalness={0.3} />
      <SolidBox size={[0.24, 0.44, 0.024]} position={[0, 0.246, 0.192]} color="#342F2A" roughness={0.54} metalness={0.22} />

      {/* Panel depan berventilasi & LED */}
      <mesh position={[0, 0.246, 0.205]}>
        <planeGeometry args={[0.228, 0.432]} />
        <meshStandardMaterial map={frontTex} roughness={0.62} metalness={0.2} />
      </mesh>
      <mesh position={[0.072, 0.402, 0.211]}>
        <sphereGeometry args={[0.006, 12, 12]} />
        <meshStandardMaterial color={PALETTE.terracotta} emissive={PALETTE.terracotta} emissiveIntensity={ledPulse} />
      </mesh>

      {/* Motherboard di dinding kanan dalam (+X) */}
      <mesh position={[0.095, 0.275, -0.025]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[0.29, 0.29]} />
        <meshStandardMaterial map={moboTex} roughness={0.68} />
      </mesh>

      {/* Heatsink CPU bersirip aluminium */}
      <group position={[0.048, 0.305, -0.045]}>
        <SolidBox size={[0.068, 0.105, 0.105]} position={[0.008, 0, 0]} color={PALETTE.metal} roughness={0.38} metalness={0.6} />
        {[-0.042, -0.021, 0, 0.021, 0.042].map((fz) => (
          <SolidBox key={fz} size={[0.072, 0.108, 0.006]} position={[0.006, 0, fz]} color="#A9A399" roughness={0.35} metalness={0.65} castShadow={false} />
        ))}
        {/* Kipas CPU berbilah: lambat tersumbat -> mulai lancar */}
        <group position={[-0.032, 0, 0]}>
          <SolidBox size={[0.018, 0.108, 0.108]} position={[0, 0, 0]} color={PALETTE.espresso} roughness={0.6} />
          <group position={[-0.009, 0, 0]} rotation={[fanAngle, 0, 0]}>
            <mesh rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.018, 0.018, 0.016, 16]} />
              <meshStandardMaterial color={PALETTE.graphite} roughness={0.4} metalness={0.3} />
            </mesh>
            {[0, 1, 2, 3, 4, 5].map((bi) => (
              <group key={bi} rotation={[(bi / 6) * Math.PI * 2, 0, 0]}>
                <SolidBox size={[0.008, 0.042, 0.014]} position={[0, 0.028, 0]} rotation={[0, 0.35, 0]} color={PALETTE.terracotta} roughness={0.5} castShadow={false} />
              </group>
            ))}
          </group>
        </group>
      </group>

      {/* 2 keping RAM vertikal */}
      <SolidBox size={[0.028, 0.115, 0.010]} position={[0.076, 0.305, 0.048]} color={PALETTE.espresso} roughness={0.5} />
      <SolidBox size={[0.028, 0.115, 0.010]} position={[0.076, 0.305, 0.068]} color={PALETTE.espresso} roughness={0.5} />

      {/* GPU / expansion card */}
      <SolidBox size={[0.10, 0.018, 0.22]} position={[0.046, 0.195, -0.04]} color={PALETTE.graphite} roughness={0.52} metalness={0.3} />

      {/* PSU bawah belakang + drive bay depan */}
      <SolidBox size={[0.16, 0.088, 0.15]} position={[0.02, 0.076, -0.10]} color="#2E2A25" roughness={0.58} metalness={0.28} />
      <SolidBox size={[0.16, 0.11, 0.10]} position={[0.02, 0.09, 0.12]} color={PALETTE.metal} roughness={0.48} metalness={0.45} />

      {/* Kabel internal PSU -> Mobo & HDD */}
      <CableTube points={[[0.02, 0.12, -0.02], [-0.03, 0.20, 0.06], [0.06, 0.27, 0.09]]} radius={0.008} />
      <CableTube points={[[0.04, 0.11, 0.02], [-0.01, 0.14, 0.09], [0.02, 0.14, 0.12]]} radius={0.007} color={PALETTE.terracotta} />

      {/* Tumpukan debu tebal di kipas CPU, heatsink, dasar casing, dan intake depan */}
      <DustClump pos={[-0.042, 0.30, -0.04]} scale={[0.45, 1.35, 1.45]} opacity={dustOpacity} />
      <DustClump pos={[-0.028, 0.34, -0.01]} scale={[0.55, 0.85, 0.95]} opacity={dustOpacity} dark />
      <DustClump pos={[0.03, 0.25, -0.08]} scale={[1.1, 0.7, 1.2]} opacity={dustOpacity} />
      <DustClump pos={[0.01, 0.048, 0.02]} scale={[2.1, 0.48, 1.65]} opacity={dustOpacity} dark />
      <DustClump pos={[-0.01, 0.22, 0.155]} scale={[1.3, 1.8, 0.6]} opacity={dustOpacity} />
      <DustClump pos={[0.04, 0.215, 0.01]} scale={[1.5, 0.45, 1.9]} opacity={dustOpacity} />

      {/* Kuas pembersih pertama masuk di Beat 3 */}
      <BrushTool3D frame={frame} />

      {/* Panel samping yang lepas menggeser ke belakang (+Z) menjauhi kamera saat Beat 2 */}
      <group
        position={[-0.121 - openT * 0.12, 0.246 - openT * 0.04, openT * 0.56]}
        rotation={[0, openT * 0.42, openT * 0.06]}
      >
        <SolidBox size={[0.014, 0.436, 0.394]} position={[0, 0, 0]} color="#342F2A" roughness={0.54} metalness={0.22} />
        <SolidBox size={[0.008, 0.24, 0.24]} position={[-0.008, 0, -0.02]} color="#23201C" roughness={0.82} castShadow={false} />
        {[0.17, -0.17].map((sy) => (
          <mesh key={sy} position={[-0.010, sy, -0.175]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.010, 0.010, 0.012, 12]} />
            <meshStandardMaterial color={PALETTE.metal} metalness={0.6} roughness={0.35} />
          </mesh>
        ))}
      </group>
    </group>
  );
};

const CameraRig3D: React.FC<{ frame: number }> = ({ frame }) => {
  const { camera } = useThree();

  const revealT = interpolate(frame, [64, 108], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const closeT = interpolate(frame, [108, 146], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const careT = interpolate(frame, [146, KOMPUTER_LEMOT_S3_DURATION - 8], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });

  const cx =
    interpolate(revealT, [0, 1], [0.24, 1.58]) +
    interpolate(closeT, [0, 1], [0, -0.20]) +
    interpolate(careT, [0, 1], [0, 0.16]);
  const cy =
    interpolate(revealT, [0, 1], [1.46, 1.32]) +
    interpolate(closeT, [0, 1], [0, -0.04]) +
    interpolate(careT, [0, 1], [0, 0.03]);
  const cz =
    interpolate(revealT, [0, 1], [-1.78, 0.16]) +
    interpolate(closeT, [0, 1], [0, -0.02]) +
    interpolate(careT, [0, 1], [0, 0.0]);

  const tx =
    interpolate(revealT, [0, 1], [0.58, 0.68]);
  const ty =
    interpolate(revealT, [0, 1], [1.14, 1.16]);
  const tz =
    interpolate(revealT, [0, 1], [0.06, 0.06]);

  camera.position.set(cx, cy, cz);
  camera.lookAt(tx, ty, tz);
  return null;
};

const CashierWorld3D: React.FC<{ frame: number }> = ({ frame }) => {
  const woodTex = useMemo(() => createWoodTexture(), []);
  const floorTex = useMemo(() => createFloorTileTexture(), []);
  const posTex = useMemo(() => createPosIdleTexture(), []);

  return (
    <>
      <color attach="background" args={[PALETTE.putty]} />
      <fog attach="fog" args={[PALETTE.putty, 9.5, 19]} />

      <hemisphereLight args={['#FAF5EB', '#A89882', 1.25]} />
      <directionalLight
        position={[-2.8, 5.2, -2.8]}
        intensity={1.65}
        color="#FFF4E4"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-4.5}
        shadow-camera-right={4.5}
        shadow-camera-top={4.5}
        shadow-camera-bottom={-4.5}
        shadow-bias={-0.0005}
      />
      <directionalLight position={[2.4, 2.2, -1.2]} intensity={0.78} color="#F7EFE2" />

      <CameraRig3D frame={frame} />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[16, 16]} />
        <meshStandardMaterial map={floorTex} roughness={0.85} />
      </mesh>

      <SolidBox size={[14, 6.2, 0.16]} position={[0, 3.1, 4.9]} color={PALETTE.putty} castShadow={false} />
      <SolidBox size={[14, 0.90, 0.20]} position={[0, 0.45, 4.85]} color="#D8CDBB" castShadow={false} />
      <SolidBox size={[14, 0.045, 0.23]} position={[0, 0.91, 4.84]} color={PALETTE.walnutDark} castShadow={false} />
      <SolidBox size={[0.16, 6.2, 14]} position={[4.8, 3.1, 0]} color="#DED4C4" castShadow={false} />
      <SolidBox size={[0.16, 6.2, 14]} position={[-4.8, 3.1, 0]} color="#DED4C4" castShadow={false} />

      {[-2.45, 2.55].map((rx, idx) => (
        <group key={rx} position={[rx, 0, 4.5]}>
          <SolidBox size={[1.65, 1.48, 0.05]} position={[0, 0.74, 0.18]} color={PALETTE.walnutDark} castShadow={false} />
          <SolidBox size={[0.05, 1.48, 0.36]} position={[-0.8, 0.74, 0]} color={PALETTE.espresso} castShadow={false} />
          <SolidBox size={[0.05, 1.48, 0.36]} position={[0.8, 0.74, 0]} color={PALETTE.espresso} castShadow={false} />
          {[0.38, 0.88, 1.38].map((sy, si) => (
            <group key={sy}>
              <SolidBox size={[1.6, 0.036, 0.38]} position={[0, sy, 0]} color={PALETTE.walnut} castShadow={false} />
              {[-0.52, -0.18, 0.18, 0.52].map((bx, bi) => (
                <SolidBox
                  key={bx}
                  size={[0.21, 0.22 + ((idx + bi) % 2) * 0.06, 0.16]}
                  position={[bx, sy + 0.13, -0.02]}
                  color={(idx + si + bi) % 5 === 0 ? PALETTE.terracotta : (bi + si) % 2 === 0 ? PALETTE.paper : '#B7AA96'}
                  castShadow={false}
                />
              ))}
            </group>
          ))}
        </group>
      ))}

      <group position={[0, 0, 0]}>
        <mesh position={[0, COUNTER_TOP_Y - 0.028, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.56, 0.056, 0.86]} />
          <meshStandardMaterial map={woodTex} roughness={0.62} />
        </mesh>
        <SolidBox size={[2.50, 0.034, 0.80]} position={[0, COUNTER_TOP_Y - 0.068, 0]} color={PALETTE.walnutDark} />
        <SolidBox size={[2.46, 0.12, 0.76]} position={[0, 0.06, 0]} color={PALETTE.espresso} />
        <SolidBox size={[2.48, 0.70, 0.74]} position={[0, 0.47, 0.02]} color="#423A32" roughness={0.85} />

        {/* PC Tower utama dengan orientasi konsisten dengan Scene 1-2 */}
        <OpenablePcTower position={[0.70, COUNTER_TOP_Y, 0.06]} rotationY={Math.PI - 0.30} frame={frame} />

        {/* Konteks meja kasir: monitor, keyboard, kalkulator */}
        <group position={[0.04, COUNTER_TOP_Y, 0.08]} rotation={[0, Math.PI - 0.10, 0]}>
          <SolidBox size={[0.28, 0.018, 0.21]} position={[0, 0.009, -0.02]} color={PALETTE.graphite} />
          <SolidBox size={[0.075, 0.26, 0.042]} position={[0, 0.15, -0.06]} rotation={[0.16, 0, 0]} color={PALETTE.graphite} />
          <group position={[0, 0.38, 0]} rotation={[-0.08, 0, 0]}>
            <SolidBox size={[0.68, 0.43, 0.036]} position={[0, 0, -0.008]} color={PALETTE.espresso} />
            <mesh position={[0, 0.014, 0.012]}>
              <planeGeometry args={[0.635, 0.38]} />
              <meshBasicMaterial map={posTex} toneMapped={false} />
            </mesh>
          </group>
        </group>

        <group position={[0.04, COUNTER_TOP_Y, -0.22]} rotation={[0, Math.PI - 0.08, 0]}>
          <group rotation={[0.06, 0, 0]}>
            <SolidBox size={[0.47, 0.024, 0.165]} position={[0, 0.014, 0]} color={PALETTE.espresso} />
            {[-0.048, -0.022, 0.004, 0.030].map((z, ri) =>
              Array.from({ length: 11 }).map((_, ci) => (
                <SolidBox
                  key={`${ri}_${ci}`}
                  size={[0.022, 0.013, 0.020]}
                  position={[-0.205 + ci * 0.0285, 0.030, z]}
                  color={ri === 2 && ci === 10 ? PALETTE.terracotta : '#D9D0C1'}
                  castShadow={false}
                />
              ))
            )}
          </group>
        </group>
        <SolidBox size={[0.148, 0.028, 0.20]} position={[0.42, COUNTER_TOP_Y + 0.014, -0.18]} rotation={[0, Math.PI - 0.22, 0]} color={PALETTE.graphite} />
      </group>

      {/* Figur lengkap di antrean latar agar nyambung utuh dengan Scene 2 & 4 (tanpa kepala melayang) */}
      {[
        { pos: [0.64, 0, 1.48] as V3, ry: Math.PI - 0.18, shirt: PALETTE.queueA },
        { pos: [0.08, 0, 2.26] as V3, ry: Math.PI - 0.06, shirt: PALETTE.queueB },
      ].map(({ pos, ry, shirt }) => (
        <group key={pos[0]} position={pos} rotation={[0, ry, 0]} scale={0.94}>
          {[-0.088, 0.088].map((x) => (
            <group key={x} position={[x, 0.84, 0]}>
              <mesh position={[0, -0.42, 0]} castShadow>
                <cylinderGeometry args={[0.058, 0.048, 0.84, 14]} />
                <meshStandardMaterial color={PALETTE.espresso} roughness={0.88} />
              </mesh>
              <SolidBox size={[0.095, 0.056, 0.17]} position={[0, -0.812, 0.032]} color="#1B1815" roughness={0.82} />
            </group>
          ))}
          <group position={[0, 0.82, 0]}>
            <mesh position={[0, 0.27, 0]} castShadow>
              <cylinderGeometry args={[0.165, 0.15, 0.48, 20]} />
              <meshStandardMaterial color={shirt} roughness={0.86} />
            </mesh>
            <mesh position={[0, 0.49, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
              <capsuleGeometry args={[0.115, 0.20, 10, 18]} />
              <meshStandardMaterial color={shirt} roughness={0.86} />
            </mesh>
            {[-0.19, 0.19].map((x) => (
              <group key={x} position={[x, 0.47, 0]} rotation={[-0.10, 0, x < 0 ? 0.08 : -0.08]}>
                <mesh position={[0, -0.18, 0]} castShadow>
                  <capsuleGeometry args={[0.052, 0.26, 8, 14]} />
                  <meshStandardMaterial color={shirt} roughness={0.86} />
                </mesh>
                <mesh position={[0, -0.34, 0]}>
                  <sphereGeometry args={[0.044, 12, 12]} />
                  <meshStandardMaterial color="#D8BC9E" roughness={0.72} />
                </mesh>
              </group>
            ))}
            <mesh position={[0, 0.59, 0]} castShadow>
              <cylinderGeometry args={[0.050, 0.056, 0.10, 14]} />
              <meshStandardMaterial color="#CFAF8F" roughness={0.74} />
            </mesh>
            <group position={[0, 0.72, 0]}>
              <mesh castShadow>
                <sphereGeometry args={[0.112, 22, 22]} />
                <meshStandardMaterial color="#D8BC9E" roughness={0.72} />
              </mesh>
              <mesh position={[0, 0.025, -0.02]} castShadow>
                <sphereGeometry args={[0.115, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
                <meshStandardMaterial color={PALETTE.espresso} roughness={0.92} />
              </mesh>
            </group>
          </group>
        </group>
      ))}
    </>
  );
};

export const Scene3AkarMasalah: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{ backgroundColor: PALETTE.putty }}>
      <Audio src={staticFile('audio/vo/voiceover-scene3.mp3')} volume={1.0} />

      <SfxCue frame={68} sfx="transition-whoosh-soft" volume={0.24} />
      <SfxCue frame={86} sfx="k2" volume={0.30} />
      <SfxCue frame={126} sfx="impact-soft" volume={0.24} />
      <SfxCue frame={148} sfx="transition-swipe" volume={0.26} />
      <SfxCue frame={168} sfx="confirm-chime" volume={0.18} />

      <ThreeCanvas
        width={KOMPUTER_LEMOT_S3_WIDTH}
        height={KOMPUTER_LEMOT_S3_HEIGHT}
        shadows
        camera={{ fov: 50, near: 0.1, far: 45, position: [0.24, 1.46, -1.78] }}
        style={{ width: '100%', height: '100%' }}
      >
        <CashierWorld3D frame={frame} />
      </ThreeCanvas>

      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: 560,
          background:
            'linear-gradient(to top, rgba(28, 24, 20, 0.72) 0%, rgba(28, 24, 20, 0.34) 55%, rgba(28, 24, 20, 0) 100%)',
          pointerEvents: 'none',
        }}
      />

      <BottomSubtitleBar
        words={SCENE3_WORDS}
        stylePreset={SCENE3_STYLE_PRESET}
        fontSize={40}
        bottomOffset={320}
        maxWordsPerLine={6}
      />
    </AbsoluteFill>
  );
};
