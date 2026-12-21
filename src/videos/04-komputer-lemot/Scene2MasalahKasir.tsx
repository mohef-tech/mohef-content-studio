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

// Set true setelah public/audio/vo/voiceover-scene2.mp3 & word-timing-scene2.json tersedia.
const VO_AUDIO_READY = true;
const VO_FILE_PATH = 'audio/vo/voiceover-scene2.mp3';

export const KOMPUTER_LEMOT_S2_FPS = 30;
export const KOMPUTER_LEMOT_S2_WIDTH = 1080;
export const KOMPUTER_LEMOT_S2_HEIGHT = 1920;
export const KOMPUTER_LEMOT_S2_DURATION = Math.round((5.376 + 0.5) * KOMPUTER_LEMOT_S2_FPS);

const PALETTE = {
  putty: '#E6DDD0',
  puttyDeep: '#CFC3B0',
  walnut: '#8E623B',
  walnutDark: '#694526',
  espresso: '#26211C',
  graphite: '#3A3530',
  paper: '#F4EFE6',
  terracotta: '#C84B31',
  terracottaBright: '#E46346',
  lcdBg: '#5C6B57',
  queueA: '#6D665C',
  queueB: '#B8AD9D',
  queueC: '#494641',
} as const;

const FONTS = {
  heading: "Inter, 'SF Pro Display', -apple-system, BlinkMacSystemFont, sans-serif",
  body: "Inter, 'SF Pro Text', -apple-system, BlinkMacSystemFont, sans-serif",
  mono: "'JetBrains Mono', 'SF Mono', Menlo, monospace",
} as const;

const SCENE2_STYLE_PRESET: MotionStylePreset = {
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

// Timing sementara 0..5380ms; ganti persis dari word-timing-scene2.json saat file tersedia.
export const SCENE2_WORDS: WordItem[] = [
  { text: 'Buka', startMs: 112, endMs: 362 },
  { text: 'aplikasi', startMs: 362, endMs: 812, role: 'keyword' },
  { text: 'lemot', startMs: 812, endMs: 1074, role: 'keyword' },
  { text: 'muter', startMs: 1075, endMs: 1300, role: 'keyword' },
  { text: 'terus,', startMs: 1300, endMs: 1750 },
  { text: 'antrean', startMs: 2012, endMs: 2362, role: 'keyword' },
  { text: 'menunggu,', startMs: 2362, endMs: 2950, role: 'keyword' },
  { text: 'yang', startMs: 3200, endMs: 3388 },
  { text: 'disalahkan', startMs: 3388, endMs: 3876, role: 'keyword' },
  { text: 'kasirnya.', startMs: 3875, endMs: 4525, role: 'keyword' },
];

type V3 = [number, number, number];
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const COUNTER_TOP_Y = 0.9;
const CLICK_FRAMES = [16, 34, 52, 66] as const;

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
    const x = rand() * 512;
    const y = rand() * 512;
    const r = 1 + rand() * 2.2;
    ctx.fillStyle = i % 3 === 0 ? '#BFB29E' : i % 3 === 1 ? '#E3DACB' : '#9B8F7E';
    ctx.globalAlpha = 0.45;
    ctx.fillRect(x, y, r, r);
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

function createReceiptTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = PALETTE.paper;
  ctx.fillRect(0, 0, 256, 512);
  ctx.fillStyle = PALETTE.espresso;
  ctx.font = 'bold 20px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('TOKO BERKAH', 128, 44);
  ctx.font = '13px monospace';
  ctx.fillText('KASIR 01  •  14:32', 128, 68);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#554E46';
  ctx.fillText('------------------------', 16, 94);
  const rows = [
    ['Beras 5kg', '74.000'],
    ['Minyak 2L', '38.500'],
    ['Gula Pasir', '18.000'],
    ['Telur 1kg', '29.000'],
  ];
  rows.forEach(([name, price], i) => {
    const y = 132 + i * 34;
    ctx.fillStyle = PALETTE.espresso;
    ctx.font = '14px monospace';
    ctx.fillText(name, 20, y);
    ctx.textAlign = 'right';
    ctx.fillText(price, 236, y);
    ctx.textAlign = 'left';
  });
  ctx.fillStyle = PALETTE.terracotta;
  ctx.font = '13px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('MENUNGGU RESPON...', 128, 320);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createCalculatorLcdTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 96;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = PALETTE.lcdBg;
  ctx.fillRect(0, 0, 256, 96);
  ctx.strokeStyle = '#3C4738';
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, 250, 90);
  ctx.fillStyle = '#1B241A';
  ctx.font = 'bold 48px monospace';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  ctx.fillText('184500', 234, 52);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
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
  ctx.beginPath();
  ctx.arc(134, 55, 5, 0, Math.PI * 2);
  ctx.fillStyle = '#151210';
  ctx.fill();
  for (let y = 132; y < 448; y += 16) {
    ctx.fillStyle = '#191613';
    ctx.fillRect(28, y, 200, 7);
    ctx.fillStyle = '#524A42';
    ctx.fillRect(28, y + 7, 200, 2);
  }
  ctx.fillStyle = '#7A7065';
  ctx.fillRect(92, 472, 72, 5);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createClockFaceTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = PALETTE.paper;
  ctx.beginPath();
  ctx.arc(256, 256, 248, 0, Math.PI * 2);
  ctx.fill();
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2 - Math.PI / 2;
    const isHour = i % 5 === 0;
    const r0 = isHour ? 192 : 216;
    const r1 = 232;
    ctx.strokeStyle = PALETTE.espresso;
    ctx.lineWidth = isHour ? 12 : 4;
    ctx.beginPath();
    ctx.moveTo(256 + Math.cos(a) * r0, 256 + Math.sin(a) * r0);
    ctx.lineTo(256 + Math.cos(a) * r1, 256 + Math.sin(a) * r1);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function drawPosSpinScreen(canvas: HTMLCanvasElement, frame: number) {
  const ctx = canvas.getContext('2d')!;
  const w = canvas.width;
  const h = canvas.height;
  const stutterStep = Math.floor(frame / 4);
  const pctSeq = [12, 14, 14, 15, 15, 16, 15, 17, 17, 17, 18, 18, 19, 19, 19, 19];
  const pct = pctSeq[stutterStep % pctSeq.length];
  const spinnerAngle = frame * 0.24;
  const activeClick = CLICK_FRAMES.find((cf) => frame >= cf && frame < cf + 10);
  const clickFlash = activeClick !== undefined;

  ctx.fillStyle = '#EFE9DE';
  ctx.fillRect(0, 0, w, h);

  // Header bar aplikasi yang belum responsif
  ctx.fillStyle = clickFlash ? '#4A241B' : PALETTE.espresso;
  ctx.fillRect(0, 0, w, 58);
  ctx.fillStyle = PALETTE.paper;
  ctx.font = 'bold 24px Inter, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(
    clickFlash ? 'KASIR POS v2.4  —  (Tidak Merespons)' : 'KASIR POS v2.4  —  Membuka Aplikasi...',
    26,
    29
  );
  ctx.fillStyle = '#575047';
  ctx.fillRect(w - 116, 22, 16, 14);
  ctx.fillRect(w - 86, 22, 16, 14);
  ctx.fillStyle = PALETTE.terracotta;
  ctx.fillRect(w - 56, 22, 26, 14);

  // Skeleton baris tabel kosong karena aplikasi masih loading
  ctx.fillStyle = '#FAF6EE';
  ctx.fillRect(28, 86, w - 56, h - 114);
  ctx.strokeStyle = '#D5CBBA';
  ctx.lineWidth = 3;
  ctx.strokeRect(28, 86, w - 56, h - 114);

  ctx.fillStyle = '#E6DDD0';
  ctx.fillRect(28, 86, w - 56, 52);
  ctx.fillStyle = '#8F8476';
  ctx.fillRect(54, 102, 180, 20);
  ctx.fillRect(264, 102, 110, 20);
  ctx.fillRect(820, 102, 140, 20);

  for (let i = 0; i < 6; i++) {
    const ry = 172 + i * 64;
    ctx.fillStyle = i % 2 === 0 ? '#EAE2D5' : '#F2ECE2';
    ctx.fillRect(54, ry, 520, 28);
    ctx.fillRect(610, ry, 140, 28);
    ctx.fillRect(800, ry, 156, 28);
  }

  // Wash redup & panel spinner utama
  ctx.fillStyle = 'rgba(38, 33, 28, 0.34)';
  ctx.fillRect(0, 58, w, h - 58);

  const mw = 560;
  const mh = 290;
  const mx = (w - mw) / 2;
  const my = (h - mh) / 2 + 22;

  ctx.fillStyle = 'rgba(20, 16, 12, 0.30)';
  ctx.fillRect(mx + 10, my + 12, mw, mh);
  ctx.fillStyle = '#FAF6EE';
  ctx.fillRect(mx, my, mw, mh);
  ctx.strokeStyle = clickFlash ? PALETTE.terracotta : PALETTE.espresso;
  ctx.lineWidth = clickFlash ? 7 : 5;
  ctx.strokeRect(mx, my, mw, mh);

  // Spinner besar berputar terus tanpa selesai
  const cx = w / 2;
  const cy = my + 104;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(spinnerAngle);
  ctx.lineWidth = 14;
  ctx.strokeStyle = '#DDD3C4';
  ctx.beginPath();
  ctx.arc(0, 0, 52, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = PALETTE.terracotta;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(0, 0, 52, 0, Math.PI * 1.15);
  ctx.stroke();
  ctx.restore();

  ctx.fillStyle = PALETTE.espresso;
  ctx.font = 'bold 30px Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`Membuka kasir${'.'.repeat((stutterStep % 3) + 1)}`, cx, my + 190);

  // Progress bar nyaris diam
  const bx = mx + 64;
  const by = my + 224;
  const bw = mw - 128;
  const bh = 28;
  ctx.fillStyle = '#DFD5C6';
  ctx.fillRect(bx, by, bw, bh);
  ctx.fillStyle = PALETTE.terracotta;
  ctx.fillRect(bx, by, Math.round((bw * pct) / 100), bh);
  ctx.strokeStyle = PALETTE.espresso;
  ctx.lineWidth = 3;
  ctx.strokeRect(bx, by, bw, bh);

  // Kursor klik berulang di sekitar modal / tombol
  const curX = interpolate(frame, [0, 14, 32, 50, 64, 90], [660, 560, 490, 540, 470, 540], clamp);
  const curY = interpolate(frame, [0, 14, 32, 50, 64, 90], [420, 390, 290, 415, 295, 380], clamp);

  if (activeClick !== undefined) {
    const rt = (frame - activeClick) / 10;
    ctx.strokeStyle = PALETTE.terracotta;
    ctx.lineWidth = 5 * (1 - rt);
    ctx.globalAlpha = 1 - rt;
    ctx.beginPath();
    ctx.arc(curX, curY, 12 + rt * 44, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  ctx.save();
  ctx.translate(curX, curY);
  const curScale = clickFlash ? 0.88 : 1;
  ctx.scale(curScale, curScale);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 42);
  ctx.lineTo(11, 32);
  ctx.lineTo(20, 50);
  ctx.lineTo(27, 46);
  ctx.lineTo(18, 28);
  ctx.lineTo(32, 28);
  ctx.closePath();
  ctx.fillStyle = PALETTE.espresso;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = PALETTE.paper;
  ctx.stroke();
  ctx.restore();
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
  radius = 0.011,
  color = PALETTE.espresso,
}) => {
  const geometry = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
    return new THREE.TubeGeometry(curve, 24, radius, 8, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [radius]);

  return (
    <mesh geometry={geometry} castShadow={false}>
      <meshStandardMaterial color={color} roughness={0.62} />
    </mesh>
  );
};

const PosMonitor: React.FC<{ position: V3; rotationY: number; frame: number }> = ({
  position,
  rotationY,
  frame,
}) => {
  const { canvas, texture } = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 1024;
    c.height = 612;
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return { canvas: c, texture: t };
  }, []);

  drawPosSpinScreen(canvas, frame);
  texture.needsUpdate = true;

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <SolidBox size={[0.28, 0.018, 0.21]} position={[0, 0.009, -0.02]} color={PALETTE.graphite} roughness={0.45} metalness={0.35} />
      <SolidBox size={[0.24, 0.012, 0.17]} position={[0, 0.022, -0.02]} color={PALETTE.espresso} roughness={0.5} metalness={0.25} />
      <SolidBox size={[0.075, 0.26, 0.042]} position={[0, 0.15, -0.06]} rotation={[0.16, 0, 0]} color={PALETTE.graphite} roughness={0.42} metalness={0.4} />
      <SolidBox size={[0.14, 0.12, 0.05]} position={[0, 0.30, -0.035]} color={PALETTE.espresso} roughness={0.5} metalness={0.3} />
      <group position={[0, 0.38, 0]} rotation={[-0.08, 0, 0]}>
        <SolidBox size={[0.68, 0.43, 0.036]} position={[0, 0, -0.008]} color={PALETTE.espresso} roughness={0.48} metalness={0.18} />
        <SolidBox size={[0.48, 0.29, 0.034]} position={[0, -0.01, -0.038]} color={PALETTE.graphite} roughness={0.56} metalness={0.15} />
        <SolidBox size={[0.68, 0.036, 0.014]} position={[0, -0.197, 0.012]} color={PALETTE.espresso} roughness={0.45} />
        <mesh position={[0.29, -0.197, 0.021]}>
          <sphereGeometry args={[0.006, 10, 10]} />
          <meshStandardMaterial
            color={PALETTE.terracotta}
            emissive={PALETTE.terracotta}
            emissiveIntensity={Math.floor(frame / 5) % 2 === 0 ? 1.2 : 0.25}
          />
        </mesh>
        <mesh position={[0, 0.014, 0.0115]}>
          <planeGeometry args={[0.635, 0.38]} />
          <meshBasicMaterial map={texture} toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
};

const PcTower: React.FC<{ position: V3; rotationY: number; frame: number }> = ({
  position,
  rotationY,
  frame,
}) => {
  const frontTex = useMemo(() => createPcFrontTexture(), []);
  const hddBlink = Math.floor(frame / 3) % 2 === 0 ? 1.6 : 0.2;

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {[-0.085, 0.085].map((x) =>
        [-0.145, 0.145].map((z) => (
          <SolidBox key={`${x}_${z}`} size={[0.038, 0.016, 0.038]} position={[x, 0.008, z]} color="#161412" roughness={0.9} />
        ))
      )}
      <SolidBox size={[0.24, 0.45, 0.40]} position={[0, 0.24, 0]} color="#342F2A" roughness={0.54} metalness={0.22} />
      <SolidBox size={[0.246, 0.016, 0.406]} position={[0, 0.468, 0]} color="#4A433C" roughness={0.44} metalness={0.3} />
      <SolidBox size={[0.012, 0.28, 0.26]} position={[-0.122, 0.24, -0.02]} color="#1D1A16" roughness={0.8} />
      <SolidBox size={[0.012, 0.28, 0.26]} position={[0.122, 0.24, -0.02]} color="#1D1A16" roughness={0.8} />
      <mesh position={[0, 0.24, 0.201]}>
        <planeGeometry args={[0.228, 0.436]} />
        <meshStandardMaterial map={frontTex} roughness={0.62} metalness={0.2} />
      </mesh>
      <mesh position={[0.072, 0.402, 0.205]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.016, 0.016, 0.008, 18]} />
        <meshStandardMaterial color={PALETTE.graphite} roughness={0.4} metalness={0.5} />
      </mesh>
      <mesh position={[0.072, 0.402, 0.210]}>
        <sphereGeometry args={[0.006, 12, 12]} />
        <meshStandardMaterial color={PALETTE.terracotta} emissive={PALETTE.terracotta} emissiveIntensity={hddBlink} />
      </mesh>
      <mesh position={[0.072, 0.372, 0.208]}>
        <boxGeometry args={[0.026, 0.005, 0.006]} />
        <meshStandardMaterial color={PALETTE.terracotta} emissive={PALETTE.terracotta} emissiveIntensity={hddBlink * 0.9} />
      </mesh>
    </group>
  );
};

const PosKeyboard: React.FC<{ position: V3; rotationY: number }> = ({ position, rotationY }) => {
  const rows = [
    { z: -0.048, count: 12 },
    { z: -0.022, count: 12 },
    { z: 0.004, count: 11 },
    { z: 0.030, count: 10 },
  ];
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <group rotation={[0.06, 0, 0]}>
        <SolidBox size={[0.47, 0.024, 0.165]} position={[0, 0.014, 0]} color={PALETTE.espresso} roughness={0.62} />
        {rows.map((r, ri) =>
          Array.from({ length: r.count }).map((_, ci) => {
            const x = -0.205 + ci * 0.0285;
            const isEnter = ri === 2 && ci === r.count - 1;
            return (
              <SolidBox
                key={`${ri}_${ci}`}
                size={[isEnter ? 0.040 : 0.022, 0.013, 0.020]}
                position={[isEnter ? x + 0.008 : x, 0.030, r.z]}
                color={isEnter ? PALETTE.terracotta : '#D9D0C1'}
                roughness={0.55}
                castShadow={false}
              />
            );
          })
        )}
        <SolidBox size={[0.165, 0.013, 0.020]} position={[-0.048, 0.030, 0.056]} color="#D9D0C1" roughness={0.55} castShadow={false} />
        {[0, 1, 2, 3].map((ri) =>
          [0, 1, 2].map((ci) => (
            <SolidBox
              key={`np_${ri}_${ci}`}
              size={[0.020, 0.013, 0.019]}
              position={[0.148 + ci * 0.026, 0.030, -0.046 + ri * 0.027]}
              color={ri === 3 && ci === 2 ? PALETTE.terracotta : '#5C544B'}
              roughness={0.55}
              castShadow={false}
            />
          ))
        )}
      </group>
    </group>
  );
};

const ReceiptPrinter: React.FC<{ position: V3; rotationY: number; frame: number }> = ({
  position,
  rotationY,
  frame,
}) => {
  const receiptTex = useMemo(() => createReceiptTexture(), []);
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <SolidBox size={[0.19, 0.11, 0.24]} position={[0, 0.055, 0]} color={PALETTE.espresso} roughness={0.52} metalness={0.18} />
      <SolidBox size={[0.182, 0.072, 0.18]} position={[0, 0.144, -0.024]} color={PALETTE.graphite} roughness={0.5} metalness={0.15} />
      <SolidBox size={[0.145, 0.012, 0.018]} position={[0, 0.112, 0.078]} color="#161412" />
      <SolidBox size={[0.026, 0.010, 0.026]} position={[0.062, 0.114, 0.098]} color={PALETTE.terracotta} roughness={0.4} castShadow={false} />
      <mesh position={[-0.062, 0.114, 0.104]}>
        <sphereGeometry args={[0.005, 8, 8]} />
        <meshStandardMaterial
          color={PALETTE.terracotta}
          emissive={PALETTE.terracotta}
          emissiveIntensity={Math.floor(frame / 6) % 2 === 0 ? 1.1 : 0.2}
        />
      </mesh>
      <mesh position={[0, 0.18, 0.11]} rotation={[-0.45, 0, 0]} castShadow>
        <planeGeometry args={[0.115, 0.15]} />
        <meshStandardMaterial map={receiptTex} side={THREE.DoubleSide} roughness={0.9} />
      </mesh>
    </group>
  );
};

const DeskCalculator: React.FC<{ position: V3; rotationY: number }> = ({ position, rotationY }) => {
  const lcdTex = useMemo(() => createCalculatorLcdTexture(), []);
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <SolidBox size={[0.148, 0.028, 0.20]} position={[0, 0.014, 0]} color={PALETTE.graphite} roughness={0.55} />
      <group position={[0, 0.044, -0.062]} rotation={[0.48, 0, 0]}>
        <SolidBox size={[0.146, 0.026, 0.072]} position={[0, 0, 0]} color={PALETTE.espresso} roughness={0.5} />
        <mesh position={[0, 0.014, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.118, 0.044]} />
          <meshStandardMaterial map={lcdTex} roughness={0.35} />
        </mesh>
      </group>
      {[0, 1, 2, 3].map((r) =>
        [0, 1, 2, 3].map((c) => (
          <SolidBox
            key={`k_${r}_${c}`}
            size={[0.024, 0.012, 0.020]}
            position={[-0.045 + c * 0.03, 0.032, -0.008 + r * 0.028]}
            color={r === 3 && c === 3 ? PALETTE.terracotta : '#DDD4C5'}
            roughness={0.6}
            castShadow={false}
          />
        ))
      )}
    </group>
  );
};

const BarcodeScanner: React.FC<{ position: V3; rotationY: number }> = ({ position, rotationY }) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    <SolidBox size={[0.10, 0.018, 0.12]} position={[0, 0.009, 0]} color={PALETTE.espresso} roughness={0.55} />
    <SolidBox size={[0.024, 0.16, 0.024]} position={[0, 0.088, -0.02]} rotation={[0.25, 0, 0]} color={PALETTE.graphite} />
    <group position={[0, 0.165, 0.02]} rotation={[-0.38, 0, 0]}>
      <SolidBox size={[0.046, 0.048, 0.12]} position={[0, 0, 0.02]} color={PALETTE.espresso} roughness={0.48} />
      <SolidBox size={[0.038, 0.014, 0.012]} position={[0, -0.006, 0.08]} color={PALETTE.terracotta} castShadow={false} />
    </group>
  </group>
);

const ShoppingBasketProp: React.FC<{ position: V3; rotationY?: number }> = ({ position, rotationY = 0 }) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    <SolidBox size={[0.32, 0.02, 0.23]} position={[0, 0.01, 0]} color={PALETTE.terracotta} roughness={0.65} />
    <SolidBox size={[0.32, 0.14, 0.018]} position={[0, 0.08, 0.106]} color={PALETTE.terracotta} roughness={0.65} />
    <SolidBox size={[0.32, 0.14, 0.018]} position={[0, 0.08, -0.106]} color={PALETTE.terracotta} roughness={0.65} />
    <SolidBox size={[0.018, 0.14, 0.23]} position={[-0.151, 0.08, 0]} color={PALETTE.terracotta} roughness={0.65} />
    <SolidBox size={[0.018, 0.14, 0.23]} position={[0.151, 0.08, 0]} color={PALETTE.terracotta} roughness={0.65} />
    <SolidBox size={[0.11, 0.19, 0.08]} position={[-0.07, 0.105, -0.01]} rotation={[0, 0.18, 0]} color={PALETTE.paper} roughness={0.85} />
    <SolidBox size={[0.09, 0.14, 0.09]} position={[0.06, 0.08, 0.02]} rotation={[0, -0.25, 0]} color="#6E7866" roughness={0.78} />
    <mesh position={[0.05, 0.125, -0.05]} castShadow>
      <cylinderGeometry args={[0.036, 0.036, 0.22, 14]} />
      <meshStandardMaterial color="#B98A4E" roughness={0.4} />
    </mesh>
  </group>
);

const WallClock3D: React.FC<{ position: V3; frame: number }> = ({ position, frame }) => {
  const faceTex = useMemo(() => createClockFaceTexture(), []);
  // Jarum dipercepat di Beat 2 agar waktu terbuang terasa langsung.
  const secSpeed = interpolate(frame, [62, 118], [0.06, 0.42], clamp);
  const secAngle = -(frame * secSpeed + 0.6);
  const minAngle = -((frame * 0.018) + 0.9);
  const hourAngle = -1.25;

  return (
    <group position={position} rotation={[0, Math.PI, 0]}>
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.42, 0.44, 0.08, 36]} />
        <meshStandardMaterial color={PALETTE.espresso} roughness={0.5} metalness={0.2} />
      </mesh>
      <mesh position={[0, 0, 0.042]}>
        <circleGeometry args={[0.37, 36]} />
        <meshStandardMaterial map={faceTex} roughness={0.85} />
      </mesh>
      <group position={[0, 0, 0.050]} rotation={[0, 0, hourAngle]}>
        <SolidBox size={[0.024, 0.19, 0.008]} position={[0, 0.08, 0]} color={PALETTE.espresso} castShadow={false} />
      </group>
      <group position={[0, 0, 0.056]} rotation={[0, 0, minAngle]}>
        <SolidBox size={[0.016, 0.27, 0.008]} position={[0, 0.12, 0]} color={PALETTE.espresso} castShadow={false} />
      </group>
      <group position={[0, 0, 0.062]} rotation={[0, 0, secAngle]}>
        <SolidBox size={[0.008, 0.30, 0.008]} position={[0, 0.13, 0]} color={PALETTE.terracotta} castShadow={false} />
      </group>
      <mesh position={[0, 0, 0.068]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.022, 0.022, 0.016, 16]} />
        <meshStandardMaterial color={PALETTE.terracotta} roughness={0.4} />
      </mesh>
    </group>
  );
};

const StylizedPerson: React.FC<{
  position: V3;
  rotationY: number;
  shirtColor: string;
  withApron?: boolean;
  holdingBasket?: boolean;
  swayOffset?: number;
  swayAmp?: number;
  frame: number;
  leanForward?: number;
  headYaw?: number;
  headPitch?: number;
  checkWatch?: number;
  armRaise?: number;
  scale?: number;
}> = ({
  position,
  rotationY,
  shirtColor,
  withApron = false,
  holdingBasket = false,
  swayOffset = 0,
  swayAmp = 0.018,
  frame,
  leanForward = 0,
  headYaw = 0,
  headPitch = 0,
  checkWatch = 0,
  armRaise = 0,
  scale = 1,
}) => {
  const sway = Math.sin(frame * 0.17 + swayOffset) * swayAmp;
  const footTap = Math.max(0, Math.sin(frame * 0.35 + swayOffset)) * 0.03 * (swayAmp > 0.02 ? 1 : 0);

  return (
    <group position={[position[0] + sway, position[1], position[2]]} rotation={[0, rotationY, 0]} scale={scale}>
      <mesh position={[-0.088, 0.42, 0]} castShadow>
        <cylinderGeometry args={[0.058, 0.048, 0.84, 14]} />
        <meshStandardMaterial color={PALETTE.espresso} roughness={0.88} />
      </mesh>
      <mesh position={[0.088, 0.42, 0]} castShadow>
        <cylinderGeometry args={[0.058, 0.048, 0.84, 14]} />
        <meshStandardMaterial color={PALETTE.espresso} roughness={0.88} />
      </mesh>
      <SolidBox size={[0.095, 0.056, 0.17]} position={[-0.088, 0.028, 0.032]} color="#1B1815" roughness={0.82} />
      <SolidBox size={[0.095, 0.056, 0.17]} position={[0.088, 0.028 + footTap, 0.032]} color="#1B1815" roughness={0.82} />

      <group position={[0, 0.82, 0]} rotation={[leanForward, 0, 0]}>
        <mesh position={[0, 0.27, 0]} castShadow>
          <cylinderGeometry args={[0.165, 0.15, 0.48, 20]} />
          <meshStandardMaterial color={shirtColor} roughness={0.86} />
        </mesh>
        <mesh position={[0, 0.49, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <capsuleGeometry args={[0.115, 0.20, 10, 18]} />
          <meshStandardMaterial color={shirtColor} roughness={0.86} />
        </mesh>
        {withApron && (
          <SolidBox size={[0.28, 0.54, 0.038]} position={[0, 0.18, 0.145]} color={PALETTE.espresso} roughness={0.9} />
        )}
        <group
          position={[-0.19, 0.47, 0]}
          rotation={[
            holdingBasket ? -0.68 : -0.1 - armRaise * 0.9 - checkWatch * 0.85,
            0,
            0.08 + checkWatch * 0.28,
          ]}
        >
          <mesh position={[0, -0.18, 0]} castShadow>
            <capsuleGeometry args={[0.052, 0.26, 8, 14]} />
            <meshStandardMaterial color={shirtColor} roughness={0.86} />
          </mesh>
          <mesh position={[0, -0.34, 0]} castShadow>
            <sphereGeometry args={[0.044, 12, 12]} />
            <meshStandardMaterial color="#D8BC9E" roughness={0.72} />
          </mesh>
        </group>
        <group
          position={[0.19, 0.47, 0]}
          rotation={[holdingBasket ? -0.68 : -0.1 - armRaise * 0.9, 0, -0.08]}
        >
          <mesh position={[0, -0.18, 0]} castShadow>
            <capsuleGeometry args={[0.052, 0.26, 8, 14]} />
            <meshStandardMaterial color={shirtColor} roughness={0.86} />
          </mesh>
          <mesh position={[0, -0.34, 0]} castShadow>
            <sphereGeometry args={[0.044, 12, 12]} />
            <meshStandardMaterial color="#D8BC9E" roughness={0.72} />
          </mesh>
        </group>
        {holdingBasket && (
          <group position={[0, 0.14, 0.30]} scale={0.78}>
            <ShoppingBasketProp position={[0, 0, 0]} />
          </group>
        )}
        <mesh position={[0, 0.59, 0]} castShadow>
          <cylinderGeometry args={[0.050, 0.056, 0.10, 14]} />
          <meshStandardMaterial color="#CFAF8F" roughness={0.74} />
        </mesh>
        <group position={[0, 0.72, 0]} rotation={[headPitch, headYaw, 0]}>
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
  );
};

const CameraRig3D: React.FC<{ frame: number }> = ({ frame }) => {
  const { camera } = useThree();

  const openT = interpolate(frame, [66, 98], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
  const blameT = interpolate(frame, [114, 148], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
  const linkT = interpolate(frame, [148, KOMPUTER_LEMOT_S2_DURATION - 8], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });

  const baseCx = interpolate(openT, [0, 1], [0.02, -0.14]) + interpolate(blameT, [0, 1], [0, -0.78]);
  const baseCy = interpolate(openT, [0, 1], [1.34, 2.08]) + interpolate(blameT, [0, 1], [0, -0.26]);
  const baseCz = interpolate(openT, [0, 1], [-1.52, -3.76]) + interpolate(blameT, [0, 1], [0, 1.32]);

  const baseTx = interpolate(openT, [0, 1], [0.04, 0.08]) + interpolate(blameT, [0, 1], [0, 0.56]);
  const baseTy = interpolate(openT, [0, 1], [1.24, 1.32]) + interpolate(blameT, [0, 1], [0, -0.08]);
  const baseTz = interpolate(openT, [0, 1], [0.08, 0.52]) + interpolate(blameT, [0, 1], [0, -0.20]);

  camera.position.set(
    interpolate(linkT, [0, 1], [baseCx, 0.24]),
    interpolate(linkT, [0, 1], [baseCy, 1.46]),
    interpolate(linkT, [0, 1], [baseCz, -1.78])
  );
  camera.lookAt(
    interpolate(linkT, [0, 1], [baseTx, 0.58]),
    interpolate(linkT, [0, 1], [baseTy, 1.14]),
    interpolate(linkT, [0, 1], [baseTz, 0.06])
  );
  return null;
};

const CashierWorld3D: React.FC<{ frame: number }> = ({ frame }) => {
  const woodTex = useMemo(() => createWoodTexture(), []);
  const floorTex = useMemo(() => createFloorTileTexture(), []);

  // Reaksi antrean & kasir mengikuti beat 2 (gelisah) dan beat 3 (tatapan ke kasir).
  const impatient = interpolate(frame, [70, 96], [0, 1], clamp);
  const blame = interpolate(frame, [112, 134], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const shakeHead = Math.sin(frame * 0.22) * 0.14 * impatient * (1 - blame * 0.6);
  const watchLift = interpolate(frame, [76, 92, 108, 122], [0, 1, 1, 0], clamp);
  const mousePress = CLICK_FRAMES.some((cf) => frame >= cf && frame < cf + 4) ? -0.004 : 0;

  return (
    <>
      <color attach="background" args={[PALETTE.putty]} />
      <fog attach="fog" args={[PALETTE.putty, 9.5, 19]} />

      <hemisphereLight args={['#FAF5EB', '#A89882', 1.22]} />
      <directionalLight
        position={[-2.8, 5.6, -2.6]}
        intensity={1.55}
        color="#FFF4E4"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-4.5}
        shadow-camera-right={4.5}
        shadow-camera-top={4.5}
        shadow-camera-bottom={-4.5}
        shadow-bias={-0.0005}
      />
      <directionalLight position={[4.2, 2.8, 3.0]} intensity={0.45} color="#EAE0D1" />
      <directionalLight position={[1.8, 2.6, -4.5]} intensity={0.52} color="#F7EFE2" />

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

      <WallClock3D position={[-0.95, 2.48, 4.78]} frame={frame} />

      {[-2.45, 2.55].map((rx, idx) => (
        <group key={rx} position={[rx, 0, 4.50]}>
          <SolidBox size={[1.65, 1.48, 0.05]} position={[0, 0.74, 0.18]} color={PALETTE.walnutDark} castShadow={false} />
          <SolidBox size={[0.05, 1.48, 0.36]} position={[-0.80, 0.74, 0]} color={PALETTE.espresso} castShadow={false} />
          <SolidBox size={[0.05, 1.48, 0.36]} position={[0.80, 0.74, 0]} color={PALETTE.espresso} castShadow={false} />
          {[0.38, 0.88, 1.38].map((sy, sIdx) => (
            <group key={sy}>
              <SolidBox size={[1.60, 0.036, 0.38]} position={[0, sy, 0]} color={PALETTE.walnut} castShadow={false} />
              {[-0.52, -0.18, 0.18, 0.52].map((bx, bIdx) => (
                <SolidBox
                  key={bx}
                  size={[0.21, 0.22 + ((idx + bIdx) % 2) * 0.06, 0.16]}
                  position={[bx, sy + 0.13, -0.02]}
                  color={
                    (idx + sIdx + bIdx) % 5 === 0
                      ? PALETTE.terracotta
                      : (bIdx + sIdx) % 2 === 0
                      ? PALETTE.paper
                      : '#B7AA96'
                  }
                  roughness={0.85}
                  castShadow={false}
                />
              ))}
            </group>
          ))}
        </group>
      ))}

      <SolidBox size={[0.055, 0.004, 2.3]} position={[0.10, 0.002, 1.98]} color={PALETTE.terracotta} castShadow={false} />
      {[1.32, 3.05].map((pz) => (
        <group key={pz} position={[-1.18, 0, pz]}>
          <mesh position={[0, 0.018, 0]} castShadow>
            <cylinderGeometry args={[0.14, 0.15, 0.036, 20]} />
            <meshStandardMaterial color={PALETTE.espresso} roughness={0.45} metalness={0.4} />
          </mesh>
          <mesh position={[0, 0.40, 0]} castShadow>
            <cylinderGeometry args={[0.022, 0.022, 0.76, 14]} />
            <meshStandardMaterial color={PALETTE.graphite} roughness={0.35} metalness={0.5} />
          </mesh>
        </group>
      ))}
      <SolidBox size={[0.018, 0.042, 1.73]} position={[-1.18, 0.70, 2.185]} color={PALETTE.espresso} />

      <group position={[0, 0, 0]}>
        <mesh position={[0, COUNTER_TOP_Y - 0.028, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.56, 0.056, 0.86]} />
          <meshStandardMaterial map={woodTex} roughness={0.62} />
        </mesh>
        <SolidBox size={[2.50, 0.034, 0.80]} position={[0, COUNTER_TOP_Y - 0.068, 0]} color={PALETTE.walnutDark} />
        <SolidBox size={[2.46, 0.12, 0.76]} position={[0, 0.06, 0]} color={PALETTE.espresso} />
        <SolidBox size={[2.48, 0.70, 0.74]} position={[0, 0.47, 0.02]} color="#423A32" roughness={0.85} />
        <SolidBox size={[2.28, 0.46, 0.022]} position={[0, 0.44, -0.36]} color="#534940" roughness={0.82} castShadow={false} />
        <SolidBox size={[2.28, 0.032, 0.038]} position={[0, 0.67, -0.36]} color={PALETTE.walnut} castShadow={false} />
        <SolidBox size={[2.28, 0.032, 0.038]} position={[0, 0.21, -0.36]} color={PALETTE.walnut} castShadow={false} />
        <SolidBox size={[0.028, 0.46, 0.034]} position={[-0.76, 0.44, -0.36]} color={PALETTE.walnut} castShadow={false} />
        <SolidBox size={[0.028, 0.46, 0.034]} position={[0.0, 0.44, -0.36]} color={PALETTE.walnut} castShadow={false} />
        <SolidBox size={[0.028, 0.46, 0.034]} position={[0.76, 0.44, -0.36]} color={PALETTE.walnut} castShadow={false} />

        <SolidBox size={[0.52, 0.105, 0.42]} position={[0.04, 0.785, -0.18]} color={PALETTE.espresso} roughness={0.48} metalness={0.35} />
        <SolidBox size={[0.18, 0.014, 0.020]} position={[0.04, 0.765, -0.395]} color="#9E958A" metalness={0.5} roughness={0.35} />
        <mesh position={[0.20, 0.788, -0.395]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.011, 0.011, 0.014, 14]} />
          <meshStandardMaterial color="#B5ABA0" metalness={0.65} roughness={0.3} />
        </mesh>

        <PcTower position={[0.70, COUNTER_TOP_Y, 0.06]} rotationY={Math.PI - 0.30} frame={frame} />
        <DeskCalculator position={[0.42, COUNTER_TOP_Y, -0.18]} rotationY={Math.PI - 0.22} />
        <PosMonitor position={[0.04, COUNTER_TOP_Y, 0.08]} rotationY={Math.PI - 0.10} frame={frame} />
        <PosKeyboard position={[0.04, COUNTER_TOP_Y, -0.22]} rotationY={Math.PI - 0.08} />

        <SolidBox size={[0.18, 0.005, 0.17]} position={[-0.29, COUNTER_TOP_Y + 0.0025, -0.22]} color={PALETTE.espresso} roughness={0.95} castShadow={false} />
        <group position={[-0.29, COUNTER_TOP_Y + 0.016 + mousePress, -0.22]} rotation={[0, Math.PI - 0.08, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} scale={[1, 1, 0.52]} castShadow>
            <capsuleGeometry args={[0.028, 0.046, 8, 14]} />
            <meshStandardMaterial color={PALETTE.graphite} roughness={0.42} />
          </mesh>
          <SolidBox size={[0.007, 0.008, 0.022]} position={[0, 0.015, 0.024]} color={PALETTE.terracotta} castShadow={false} />
        </group>

        <ReceiptPrinter position={[-0.64, COUNTER_TOP_Y, 0.06]} rotationY={Math.PI + 0.16} frame={frame} />
        <BarcodeScanner position={[-0.46, COUNTER_TOP_Y, -0.22]} rotationY={Math.PI + 0.24} />
        <ShoppingBasketProp position={[-0.90, COUNTER_TOP_Y, 0.24]} rotationY={-0.32} />

        <CableTube
          points={[
            [0.08, COUNTER_TOP_Y + 0.24, 0.15],
            [0.26, COUNTER_TOP_Y + 0.08, 0.28],
            [0.52, COUNTER_TOP_Y + 0.03, 0.30],
            [0.68, COUNTER_TOP_Y + 0.16, 0.26],
          ]}
        />
        <CableTube
          points={[
            [-0.31, COUNTER_TOP_Y + 0.012, -0.14],
            [-0.22, COUNTER_TOP_Y + 0.012, 0.30],
            [0.36, COUNTER_TOP_Y + 0.012, 0.33],
            [0.68, COUNTER_TOP_Y + 0.10, 0.27],
          ]}
          radius={0.008}
        />
        <CableTube
          points={[
            [-0.56, COUNTER_TOP_Y + 0.04, 0.10],
            [-0.42, COUNTER_TOP_Y + 0.012, 0.31],
            [0.38, COUNTER_TOP_Y + 0.012, 0.35],
            [0.68, COUNTER_TOP_Y + 0.07, 0.28],
          ]}
          radius={0.008}
        />
      </group>

      {/* Kasir di sisi kiri meja: bahu turun dan menunduk saat antrean menatapnya. */}
      <StylizedPerson
        position={[1.14, 0, -0.22]}
        rotationY={-0.42 - blame * 0.18}
        shirtColor={PALETTE.paper}
        withApron
        leanForward={0.06 + blame * 0.18}
        headYaw={-0.25 + blame * 0.15}
        headPitch={blame * 0.28}
        armRaise={blame * 0.38}
        swayAmp={0.006}
        frame={frame}
        scale={0.96}
      />

      {/* 3 pelanggan antre: gelisah (Beat 2) lalu serempak menoleh ke kasir (Beat 3). */}
      <StylizedPerson
        position={[0.64, 0, 1.48]}
        rotationY={Math.PI - 0.18 + blame * 0.16}
        shirtColor={PALETTE.queueA}
        holdingBasket
        swayOffset={0.0}
        swayAmp={0.016 + impatient * 0.026}
        headYaw={shakeHead * 0.8 + blame * 0.28}
        headPitch={blame * 0.06}
        frame={frame}
        scale={0.94}
      />
      <StylizedPerson
        position={[0.08, 0, 2.26]}
        rotationY={Math.PI - 0.06 + blame * 0.24}
        shirtColor={PALETTE.queueB}
        swayOffset={1.9}
        swayAmp={0.018 + impatient * 0.028}
        checkWatch={watchLift}
        headYaw={shakeHead + blame * 0.34}
        headPitch={watchLift * 0.25}
        frame={frame}
        scale={0.94}
      />
      <StylizedPerson
        position={[-0.48, 0, 3.04]}
        rotationY={Math.PI + 0.10 + blame * 0.26}
        shirtColor={PALETTE.queueC}
        holdingBasket
        swayOffset={3.3}
        swayAmp={0.015 + impatient * 0.024}
        headYaw={shakeHead * 0.6 + blame * 0.36}
        frame={frame}
        scale={0.94}
      />
    </>
  );
};

export const Scene2MasalahKasir: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{ backgroundColor: PALETTE.putty }}>
      {VO_AUDIO_READY && <Audio src={staticFile(VO_FILE_PATH)} volume={1.0} />}

      <SfxCue frame={16} sfx="click-soft" volume={0.28} />
      <SfxCue frame={34} sfx="click-soft" volume={0.28} />
      <SfxCue frame={52} sfx="click-soft" volume={0.28} />
      <SfxCue frame={66} sfx="click-soft" volume={0.24} />
      <SfxCue frame={70} sfx="transition-whoosh-soft" volume={0.24} />
      <SfxCue frame={80} sfx="tick" volume={0.16} />
      <SfxCue frame={90} sfx="tick" volume={0.16} />
      <SfxCue frame={100} sfx="tick" volume={0.16} />
      <SfxCue frame={108} sfx="tick" volume={0.16} />
      <SfxCue frame={126} sfx="impact-soft" volume={0.28} />
      <SfxCue frame={152} sfx="riser-short" volume={0.16} durationInFrames={24} />

      <ThreeCanvas
        width={KOMPUTER_LEMOT_S2_WIDTH}
        height={KOMPUTER_LEMOT_S2_HEIGHT}
        shadows
        camera={{ fov: 50, near: 0.1, far: 45, position: [0.02, 1.34, -1.52] }}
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
        words={SCENE2_WORDS}
        stylePreset={SCENE2_STYLE_PRESET}
        fontSize={40}
        bottomOffset={320}
        maxWordsPerLine={6}
      />
    </AbsoluteFill>
  );
};
