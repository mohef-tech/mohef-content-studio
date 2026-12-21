import React, { useMemo } from 'react';
import * as THREE from 'three';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import {
  AbsoluteFill,
  Audio,
  Easing,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {
  BottomSubtitleBar,
  MotionStylePreset,
  SfxCue,
  STYLES_CATALOG,
  WordItem,
} from '../../lib/motion-craft';

// ============================================================================
// KONFIGURASI SCENE 1 — "Komputer kasir lemot itu bukan takdir."
// VO target: voiceover-scene1.mp3 (ArdiNeural, 3.02s) + napas 0.50s = 3.52s
// CATATAN: File public/audio/vo/voiceover-scene1.mp3 & JSON word-timing belum
// ditemukan di repo ini. Set VO_AUDIO_READY = true setelah file ditempatkan
// dan ganti angka startMs/endMs di SCENE1_WORDS dari JSON ArdiNeural asli.
// ============================================================================
const VO_AUDIO_READY = true;
const VO_FILE_PATH = 'audio/vo/voiceover-scene1.mp3';

export const KOMPUTER_LEMOT_FPS = 30;
export const KOMPUTER_LEMOT_WIDTH = 1080;
export const KOMPUTER_LEMOT_HEIGHT = 1920;
export const KOMPUTER_LEMOT_S1_DURATION = Math.round((3.024 + 0.5) * KOMPUTER_LEMOT_FPS); // 106 frame

// Palet baru: Warm Daylight Toko / Kasir Modern (3 warna utama + 1 aksen)
const PALETTE = {
  putty: '#E6DDD0', // dinding hangat / latar toko
  puttyDeep: '#CFC3B0', // lantai terrazzo & panel bawah
  walnut: '#8E623B', // kayu meja kasir
  walnutDark: '#694526', // trim & rangka rak
  espresso: '#26211C', // hardware PC, monitor, keyboard, tipografi
  graphite: '#3A3530', // variasi matte bodi logam
  paper: '#F4EFE6', // struk thermal & keranjang krem
  terracotta: '#C84B31', // 1 aksen tunggal: macet/loading & highlight
  terracottaBright: '#E46346', // versi terang untuk kontras teks di atas scrim gelap
  lcdBg: '#5C6B57', // layar kalkulator klasik
  queueA: '#6D665C', // baju antrean 1
  queueB: '#B8AD9D', // baju antrean 2
  queueC: '#494641', // baju antrean 3
} as const;

const FONTS = {
  heading: "Inter, 'SF Pro Display', -apple-system, BlinkMacSystemFont, sans-serif",
  body: "Inter, 'SF Pro Text', -apple-system, BlinkMacSystemFont, sans-serif",
  mono: "'JetBrains Mono', 'SF Mono', Menlo, monospace",
} as const;

const SCENE1_STYLE_PRESET: MotionStylePreset = {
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

// Timing kata sementara (merentang 0..3020ms — ganti dengan output WordBoundary ArdiNeural)
export const SCENE1_WORDS: WordItem[] = [
  { text: 'Komputer', startMs: 100, endMs: 538, role: 'keyword' },
  { text: 'kasir', startMs: 538, endMs: 826 },
  { text: 'lemot', startMs: 825, endMs: 1063, role: 'keyword' },
  { text: 'itu', startMs: 1062, endMs: 1324 },
  { text: 'bukan', startMs: 1325, endMs: 1600, role: 'keyword' },
  { text: 'takdir.', startMs: 1600, endMs: 2188, role: 'keyword' },
];

type V3 = [number, number, number];
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const COUNTER_TOP_Y = 0.9;

// ============================================================================
// TEKSTUR PROSEDURAL (CanvasTexture — bebas file gambar eksternal)
// ============================================================================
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
    const y = (i * 19) % 512;
    ctx.fillRect(0, y, 512, 1);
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

  // Subtle terrazzo speckles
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

  // Tile grout lines (2x2 per repeat)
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
  ctx.fillText('KASIR 01  •  14:28', 128, 68);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#554E46';
  ctx.fillText('------------------------', 16, 94);
  const rows = [
    ['Beras 5kg', '74.000'],
    ['Minyak 2L', '38.500'],
    ['Gula Pasir', '18.000'],
    ['Telur 1kg', '29.000'],
    ['Teh Celup', '25.000'],
  ];
  rows.forEach(([name, price], i) => {
    const y = 128 + i * 32;
    ctx.fillStyle = PALETTE.espresso;
    ctx.font = '14px monospace';
    ctx.fillText(name, 20, y);
    ctx.textAlign = 'right';
    ctx.fillText(price, 236, y);
    ctx.textAlign = 'left';
  });

  ctx.fillStyle = '#554E46';
  ctx.fillText('------------------------', 16, 300);
  ctx.fillStyle = PALETTE.espresso;
  ctx.font = 'bold 17px monospace';
  ctx.fillText('TOTAL', 20, 336);
  ctx.textAlign = 'right';
  ctx.fillText('184.500', 236, 336);

  // Barcode block
  ctx.textAlign = 'center';
  for (let x = 44; x < 212; x += 6) {
    const w = (x * 7) % 5 === 0 ? 4 : 2;
    ctx.fillRect(x, 386, w, 62);
  }
  ctx.font = '12px monospace';
  ctx.fillStyle = PALETTE.terracotta;
  ctx.fillText('CETAK TERTUNDA...', 128, 476);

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

  // Brushed top panel & drive bay seam
  ctx.fillStyle = '#403A33';
  ctx.fillRect(20, 26, 216, 62);
  ctx.strokeStyle = '#201C18';
  ctx.lineWidth = 3;
  ctx.strokeRect(20, 26, 216, 62);

  // USB & Audio ports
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

  // Horizontal intake louver grille
  for (let y = 132; y < 448; y += 16) {
    ctx.fillStyle = '#191613';
    ctx.fillRect(28, y, 200, 7);
    ctx.fillStyle = '#524A42';
    ctx.fillRect(28, y + 7, 200, 2);
  }

  // Subtle badge line
  ctx.fillStyle = '#7A7065';
  ctx.fillRect(92, 472, 72, 5);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Draw layar aplikasi kasir yang sedang hang / loading tersendat */
function drawPosScreen(canvas: HTMLCanvasElement, frame: number) {
  const ctx = canvas.getContext('2d')!;
  const w = canvas.width;
  const h = canvas.height;

  // Stepped stutter: update UI hanya setiap 6–9 frame agar terasa benar-benar patah/lemot
  const stutterStep = Math.floor(frame / 7);
  const progressSeq = [36, 38, 38, 41, 41, 41, 42, 41, 43, 43, 43, 44, 44, 44, 45, 45];
  const pct = progressSeq[stutterStep % progressSeq.length];
  const dotCount = (stutterStep % 3) + 1;
  const dots = '.'.repeat(dotCount);
  const spinnerAngle = stutterStep * 0.72; // patah-patah, bukan spin mulus
  const hangFlash = stutterStep % 4 === 0;

  // Background window (warm cream UI aplikasi kasir nyata, bukan dark sci-fi)
  ctx.fillStyle = '#F2EDE4';
  ctx.fillRect(0, 0, w, h);

  // Title bar OS + App
  ctx.fillStyle = PALETTE.espresso;
  ctx.fillRect(0, 0, w, 58);
  ctx.fillStyle = '#F4EFE6';
  ctx.font = 'bold 24px Inter, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('KASIR POS v2.4  —  (Not Responding)', 26, 29);

  // Window control dots muted
  ctx.fillStyle = '#575047';
  ctx.fillRect(w - 116, 22, 16, 14);
  ctx.fillRect(w - 86, 22, 16, 14);
  ctx.fillStyle = PALETTE.terracotta;
  ctx.fillRect(w - 56, 22, 26, 14);

  // Left table panel: Daftar Transaksi
  ctx.fillStyle = '#FAF6EE';
  ctx.fillRect(24, 82, 598, h - 108);
  ctx.strokeStyle = '#D1C7B7';
  ctx.lineWidth = 3;
  ctx.strokeRect(24, 82, 598, h - 108);

  ctx.fillStyle = '#E6DDD0';
  ctx.fillRect(24, 82, 598, 48);
  ctx.fillStyle = PALETTE.espresso;
  ctx.font = 'bold 20px monospace';
  ctx.fillText('BARANG', 44, 107);
  ctx.fillText('QTY', 405, 107);
  ctx.textAlign = 'right';
  ctx.fillText('SUBTOTAL', 600, 107);
  ctx.textAlign = 'left';

  const items = [
    ['Beras Ramos 5kg', '1', '74.000'],
    ['Minyak Goreng 2L', '1', '38.500'],
    ['Gula Pasir 1kg', '1', '18.000'],
    ['Telur Ayam 1kg', '1', '29.000'],
    ['Teh Celup Box', '1', '25.000'],
  ];
  items.forEach(([name, qty, price], i) => {
    const ry = 160 + i * 56;
    ctx.fillStyle = i % 2 === 1 ? '#F2ECE2' : '#FAF6EE';
    ctx.fillRect(26, ry - 26, 594, 52);
    ctx.fillStyle = '#332E28';
    ctx.font = '22px Inter, sans-serif';
    ctx.fillText(name, 44, ry);
    ctx.font = '21px monospace';
    ctx.fillText(qty, 420, ry);
    ctx.textAlign = 'right';
    ctx.fillText(price, 600, ry);
    ctx.textAlign = 'left';
  });

  // Right panel: Total Tagihan
  ctx.fillStyle = '#FAF6EE';
  ctx.fillRect(646, 82, w - 670, h - 108);
  ctx.strokeStyle = '#D1C7B7';
  ctx.lineWidth = 3;
  ctx.strokeRect(646, 82, w - 670, h - 108);

  ctx.fillStyle = '#6B6257';
  ctx.font = 'bold 18px monospace';
  ctx.fillText('TOTAL TAGIHAN', 674, 128);
  ctx.fillStyle = PALETTE.espresso;
  ctx.font = 'bold 54px monospace';
  ctx.fillText('184.500', 674, 190);
  ctx.fillStyle = '#8B7F71';
  ctx.font = '20px monospace';
  ctx.fillText('TUNAI   : 200.000', 674, 256);
  ctx.fillText('KEMBALI :  15.500', 674, 290);

  // Button CETAK STRUK (greyed / disabled stuck state)
  ctx.fillStyle = '#8C8175';
  ctx.fillRect(674, 410, w - 726, 82);
  ctx.fillStyle = '#F2EDE4';
  ctx.font = 'bold 26px Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('MENUNGGU...', 674 + (w - 726) / 2, 452);

  // Subtle wash dim so modal reads unmistakably as frozen/lagging
  ctx.fillStyle = 'rgba(38, 33, 28, 0.44)';
  ctx.fillRect(0, 58, w, h - 58);

  // Centered Hang / Loading Dialog
  const mw = 650;
  const mh = 258;
  const mx = (w - mw) / 2;
  const my = (h - mh) / 2 + 24;

  // Hard tactile drop shadow
  ctx.fillStyle = 'rgba(20, 16, 12, 0.35)';
  ctx.fillRect(mx + 10, my + 12, mw, mh);

  ctx.fillStyle = '#FAF6EE';
  ctx.fillRect(mx, my, mw, mh);
  ctx.strokeStyle = hangFlash ? PALETTE.terracotta : PALETTE.espresso;
  ctx.lineWidth = 6;
  ctx.strokeRect(mx, my, mw, mh);

  // Header strip on modal
  ctx.fillStyle = PALETTE.terracotta;
  ctx.fillRect(mx, my, mw, 52);
  ctx.fillStyle = '#FAF6EE';
  ctx.font = 'bold 22px monospace';
  ctx.textAlign = 'left';
  ctx.fillText('SISTEM LAMBAT — MEMPROSES STRUK', mx + 26, my + 27);

  // Stepped Spinner Ring
  const sx = mx + 72;
  const sy = my + 126;
  ctx.save();
  ctx.translate(sx, sy);
  ctx.rotate(spinnerAngle);
  ctx.lineWidth = 10;
  ctx.strokeStyle = '#DDD3C4';
  ctx.beginPath();
  ctx.arc(0, 0, 28, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = PALETTE.terracotta;
  ctx.beginPath();
  ctx.arc(0, 0, 28, 0, Math.PI * 1.15);
  ctx.stroke();
  ctx.restore();

  // Status text
  ctx.fillStyle = PALETTE.espresso;
  ctx.font = 'bold 34px Inter, sans-serif';
  ctx.fillText(`Loading${dots}`, mx + 128, my + 114);
  ctx.fillStyle = '#5D544B';
  ctx.font = '22px monospace';
  ctx.fillText(`Mohon tunggu • ${pct}% macet`, mx + 128, my + 150);

  // Chunky progress bar stuck around 38–45%
  const bx = mx + 44;
  const by = my + 190;
  const bw = mw - 88;
  const bh = 34;
  ctx.fillStyle = '#DFD5C6';
  ctx.fillRect(bx, by, bw, bh);
  ctx.fillStyle = PALETTE.terracotta;
  ctx.fillRect(bx, by, Math.round((bw * pct) / 100), bh);

  // Stripes inside bar to evoke busy wait
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  const stripeOffset = (stutterStep * 14) % 36;
  for (let x = bx - 36 + stripeOffset; x < bx + Math.round((bw * pct) / 100); x += 36) {
    ctx.beginPath();
    ctx.moveTo(x, by + bh);
    ctx.lineTo(x + 14, by);
    ctx.lineTo(x + 26, by);
    ctx.lineTo(x + 12, by + bh);
    ctx.closePath();
    ctx.fill();
  }
  ctx.strokeStyle = PALETTE.espresso;
  ctx.lineWidth = 3;
  ctx.strokeRect(bx, by, bw, bh);
}

// ============================================================================
// KOMPONEN 3D HELPER
// ============================================================================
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

// ============================================================================
// MONITOR POS + DYNAMIC CANVAS UI
// ============================================================================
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

  // Update texture synchronously for deterministic Remotion frame renders
  drawPosScreen(canvas, frame);
  texture.needsUpdate = true;

  // Micro shutter vibration when hanging (very restrained, realistic)
  const stutterShake = frame < 32 && Math.floor(frame / 7) % 3 === 1 ? 0.0025 : 0;

  return (
    <group position={[position[0] + stutterShake, position[1], position[2]]} rotation={[0, rotationY, 0]}>
      {/* Stand base plate */}
      <SolidBox size={[0.28, 0.018, 0.21]} position={[0, 0.009, -0.02]} color={PALETTE.graphite} roughness={0.45} metalness={0.35} />
      <SolidBox size={[0.24, 0.012, 0.17]} position={[0, 0.022, -0.02]} color={PALETTE.espresso} roughness={0.5} metalness={0.25} />
      {/* Neck arm + mounting collar */}
      <SolidBox size={[0.075, 0.26, 0.042]} position={[0, 0.15, -0.06]} rotation={[0.16, 0, 0]} color={PALETTE.graphite} roughness={0.42} metalness={0.4} />
      <SolidBox size={[0.14, 0.12, 0.05]} position={[0, 0.30, -0.035]} color={PALETTE.espresso} roughness={0.5} metalness={0.3} />

      {/* Monitor housing */}
      <group position={[0, 0.38, 0]} rotation={[-0.08, 0, 0]}>
        {/* Outer bezel */}
        <SolidBox size={[0.68, 0.43, 0.036]} position={[0, 0, -0.008]} color={PALETTE.espresso} roughness={0.48} metalness={0.18} />
        {/* Stepped rear electronics hump */}
        <SolidBox size={[0.48, 0.29, 0.034]} position={[0, -0.01, -0.038]} color={PALETTE.graphite} roughness={0.56} metalness={0.15} />
        {/* Chin bar + status LED */}
        <SolidBox size={[0.68, 0.036, 0.014]} position={[0, -0.197, 0.012]} color={PALETTE.espresso} roughness={0.45} />
        <mesh position={[0.29, -0.197, 0.021]}>
          <sphereGeometry args={[0.006, 10, 10]} />
          <meshStandardMaterial
            color={PALETTE.terracotta}
            emissive={PALETTE.terracotta}
            emissiveIntensity={Math.floor(frame / 6) % 2 === 0 ? 1.1 : 0.25}
          />
        </mesh>

        {/* Active POS Screen */}
        <mesh position={[0, 0.014, 0.0115]}>
          <planeGeometry args={[0.635, 0.38]} />
          <meshBasicMaterial map={texture} toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
};

// ============================================================================
// PC TOWER COMPACT + BLINKING HDD LED
// ============================================================================
const PcTower: React.FC<{ position: V3; rotationY: number; frame: number }> = ({
  position,
  rotationY,
  frame,
}) => {
  const frontTex = useMemo(() => createPcFrontTexture(), []);
  // LED berkedip panik saat hang, lalu melambat fokus di akhir (beat penasaran)
  const hddBlink = frame < 80 ? (Math.floor(frame / 3) % 2 === 0 ? 1.6 : 0.25) : Math.sin(frame * 0.45) > 0 ? 1.8 : 0.15;

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Rubber feet */}
      {[-0.085, 0.085].map((x) =>
        [-0.145, 0.145].map((z) => (
          <SolidBox key={`${x}_${z}`} size={[0.038, 0.016, 0.038]} position={[x, 0.008, z]} color="#161412" roughness={0.9} />
        ))
      )}
      {/* Main chassis */}
      <SolidBox size={[0.24, 0.45, 0.40]} position={[0, 0.24, 0]} color="#342F2A" roughness={0.54} metalness={0.22} />
      {/* Top chamfer lip */}
      <SolidBox size={[0.246, 0.016, 0.406]} position={[0, 0.468, 0]} color="#4A433C" roughness={0.44} metalness={0.3} />
      {/* Side ventilated recessed panel */}
      <SolidBox size={[0.012, 0.28, 0.26]} position={[-0.122, 0.24, -0.02]} color="#1D1A16" roughness={0.8} />
      <SolidBox size={[0.012, 0.28, 0.26]} position={[0.122, 0.24, -0.02]} color="#1D1A16" roughness={0.8} />
      {/* Front textured panel */}
      <mesh position={[0, 0.24, 0.201]}>
        <planeGeometry args={[0.228, 0.436]} />
        <meshStandardMaterial map={frontTex} roughness={0.62} metalness={0.2} />
      </mesh>
      {/* Power button ring & terracotta LED */}
      <mesh position={[0.072, 0.402, 0.205]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.016, 0.016, 0.008, 18]} />
        <meshStandardMaterial color={PALETTE.graphite} roughness={0.4} metalness={0.5} />
      </mesh>
      <mesh position={[0.072, 0.402, 0.210]}>
        <sphereGeometry args={[0.006, 12, 12]} />
        <meshStandardMaterial color={PALETTE.terracotta} emissive={PALETTE.terracotta} emissiveIntensity={hddBlink} />
      </mesh>
      {/* HDD activity slit */}
      <mesh position={[0.072, 0.372, 0.208]}>
        <boxGeometry args={[0.026, 0.005, 0.006]} />
        <meshStandardMaterial color={PALETTE.terracotta} emissive={PALETTE.terracotta} emissiveIntensity={hddBlink * 0.9} />
      </mesh>
    </group>
  );
};

// ============================================================================
// KEYBOARD, MOUSE, PRINTER STRUK, KALKULATOR, BARCODE SCANNER
// ============================================================================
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
        {/* Main keycaps */}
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
        {/* Spacebar */}
        <SolidBox size={[0.165, 0.013, 0.020]} position={[-0.048, 0.030, 0.056]} color="#D9D0C1" roughness={0.55} castShadow={false} />
        {/* Numpad cluster */}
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
  // Kertas struk keluar tersendat-sendat seirama loading layar
  const feedStep = Math.floor(frame / 10);
  const paperLen = 0.14 + Math.min(0.11, feedStep * 0.012);

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Base body */}
      <SolidBox size={[0.19, 0.11, 0.24]} position={[0, 0.055, 0]} color={PALETTE.espresso} roughness={0.52} metalness={0.18} />
      {/* Upper hinged roll cover */}
      <SolidBox size={[0.182, 0.072, 0.18]} position={[0, 0.144, -0.024]} color={PALETTE.graphite} roughness={0.5} metalness={0.15} />
      {/* Paper slot trim */}
      <SolidBox size={[0.145, 0.012, 0.018]} position={[0, 0.112, 0.078]} color="#161412" />
      {/* Feed button & status LED */}
      <SolidBox size={[0.026, 0.010, 0.026]} position={[0.062, 0.114, 0.098]} color={PALETTE.terracotta} roughness={0.4} castShadow={false} />
      <mesh position={[-0.062, 0.114, 0.104]}>
        <sphereGeometry args={[0.005, 8, 8]} />
        <meshStandardMaterial
          color={PALETTE.terracotta}
          emissive={PALETTE.terracotta}
          emissiveIntensity={Math.floor(frame / 5) % 2 === 0 ? 1.2 : 0.2}
        />
      </mesh>
      {/* Curled stuck paper receipt */}
      <mesh position={[0, 0.12 + paperLen * 0.42, 0.088 + paperLen * 0.16]} rotation={[-0.45, 0, 0]} castShadow>
        <planeGeometry args={[0.115, paperLen]} />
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
      {/* Slanted LCD housing menghadap arah kasir (+Z lokal) */}
      <group position={[0, 0.044, -0.062]} rotation={[0.48, 0, 0]}>
        <SolidBox size={[0.146, 0.026, 0.072]} position={[0, 0, 0]} color={PALETTE.espresso} roughness={0.5} />
        <mesh position={[0, 0.014, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.118, 0.044]} />
          <meshStandardMaterial map={lcdTex} roughness={0.35} />
        </mesh>
      </group>
      {/* 4x4 rubber keys */}
      {[0, 1, 2, 3].map((r) =>
        [0, 1, 2, 3].map((c) => {
          const isEquals = r === 3 && c === 3;
          return (
            <SolidBox
              key={`k_${r}_${c}`}
              size={[0.024, 0.012, 0.020]}
              position={[-0.045 + c * 0.03, 0.032, -0.008 + r * 0.028]}
              color={isEquals ? PALETTE.terracotta : '#DDD4C5'}
              roughness={0.6}
              castShadow={false}
            />
          );
        })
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
    {/* Groceries inside */}
    <SolidBox size={[0.11, 0.19, 0.08]} position={[-0.07, 0.105, -0.01]} rotation={[0, 0.18, 0]} color={PALETTE.paper} roughness={0.85} />
    <SolidBox size={[0.09, 0.14, 0.09]} position={[0.06, 0.08, 0.02]} rotation={[0, -0.25, 0]} color="#6E7866" roughness={0.78} />
    <mesh position={[0.05, 0.125, -0.05]} castShadow>
      <cylinderGeometry args={[0.036, 0.036, 0.22, 14]} />
      <meshStandardMaterial color="#B98A4E" roughness={0.4} />
    </mesh>
  </group>
);

// ============================================================================
// FIGUR MANUSIA ARCHITECTURAL (Bahu tersambung, leher proporsional, rapi)
// ============================================================================
const StylizedPerson: React.FC<{
  position: V3;
  rotationY: number;
  shirtColor: string;
  withApron?: boolean;
  holdingBasket?: boolean;
  swayOffset?: number;
  frame: number;
  leanForward?: number;
  scale?: number;
}> = ({
  position,
  rotationY,
  shirtColor,
  withApron = false,
  holdingBasket = false,
  swayOffset = 0,
  frame,
  leanForward = 0,
  scale = 1,
}) => {
  const sway = Math.sin(frame * 0.11 + swayOffset) * 0.018;
  const headNod = Math.sin(frame * 0.08 + swayOffset * 1.7) * 0.035;

  return (
    <group position={[position[0] + sway, position[1], position[2]]} rotation={[0, rotationY, 0]} scale={scale}>
      {/* Legs */}
      <mesh position={[-0.088, 0.42, 0]} castShadow>
        <cylinderGeometry args={[0.058, 0.048, 0.84, 14]} />
        <meshStandardMaterial color={PALETTE.espresso} roughness={0.88} />
      </mesh>
      <mesh position={[0.088, 0.42, 0]} castShadow>
        <cylinderGeometry args={[0.058, 0.048, 0.84, 14]} />
        <meshStandardMaterial color={PALETTE.espresso} roughness={0.88} />
      </mesh>
      {/* Shoes */}
      <SolidBox size={[0.095, 0.056, 0.17]} position={[-0.088, 0.028, 0.032]} color="#1B1815" roughness={0.82} />
      <SolidBox size={[0.095, 0.056, 0.17]} position={[0.088, 0.028, 0.032]} color="#1B1815" roughness={0.82} />

      {/* Torso + connected shoulders */}
      <group position={[0, 0.82, 0]} rotation={[leanForward, 0, 0]}>
        {/* Lower/core torso */}
        <mesh position={[0, 0.27, 0]} castShadow>
          <cylinderGeometry args={[0.165, 0.15, 0.48, 20]} />
          <meshStandardMaterial color={shirtColor} roughness={0.86} />
        </mesh>
        {/* Rounded shoulder yoke connecting arms seamlessly */}
        <mesh position={[0, 0.49, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <capsuleGeometry args={[0.115, 0.20, 10, 18]} />
          <meshStandardMaterial color={shirtColor} roughness={0.86} />
        </mesh>
        {withApron && (
          <SolidBox size={[0.28, 0.54, 0.038]} position={[0, 0.18, 0.145]} color={PALETTE.espresso} roughness={0.9} />
        )}
        {/* Arms anchored directly into shoulder yoke */}
        <group position={[-0.19, 0.47, 0]} rotation={[holdingBasket ? -0.68 : -0.10, 0, 0.08]}>
          <mesh position={[0, -0.18, 0]} castShadow>
            <capsuleGeometry args={[0.052, 0.26, 8, 14]} />
            <meshStandardMaterial color={shirtColor} roughness={0.86} />
          </mesh>
          <mesh position={[0, -0.34, 0]} castShadow>
            <sphereGeometry args={[0.044, 12, 12]} />
            <meshStandardMaterial color="#D8BC9E" roughness={0.72} />
          </mesh>
        </group>
        <group position={[0.19, 0.47, 0]} rotation={[holdingBasket ? -0.68 : -0.10, 0, -0.08]}>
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
        {/* Neck */}
        <mesh position={[0, 0.59, 0]} castShadow>
          <cylinderGeometry args={[0.050, 0.056, 0.10, 14]} />
          <meshStandardMaterial color="#CFAF8F" roughness={0.74} />
        </mesh>
        {/* Head */}
        <group position={[0, 0.72, 0]} rotation={[headNod + leanForward * 0.5, 0, 0]}>
          <mesh castShadow>
            <sphereGeometry args={[0.112, 22, 22]} />
            <meshStandardMaterial color="#D8BC9E" roughness={0.72} />
          </mesh>
          {/* Minimalist hair cap */}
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

  const openT = interpolate(frame, [18, 58], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const teaseT = interpolate(frame, [62, 82], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const linkT = interpolate(frame, [82, KOMPUTER_LEMOT_S1_DURATION - 8], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });

  const baseCx = interpolate(openT, [0, 1], [0.02, 0.16]) + interpolate(teaseT, [0, 1], [0, 0.28]);
  const baseCy = interpolate(openT, [0, 1], [1.34, 2.08]) + interpolate(teaseT, [0, 1], [0, -0.22]);
  const baseCz = interpolate(openT, [0, 1], [-1.76, -3.72]) + interpolate(teaseT, [0, 1], [0, 0.62]);

  const baseTx = interpolate(openT, [0, 1], [0.02, 0.04]) + interpolate(teaseT, [0, 1], [0, 0.26]);
  const baseTy = interpolate(openT, [0, 1], [1.24, 1.24]) + interpolate(teaseT, [0, 1], [0, -0.06]);
  const baseTz = interpolate(openT, [0, 1], [0.06, 0.34]) + interpolate(teaseT, [0, 1], [0, -0.18]);

  camera.position.set(
    interpolate(linkT, [0, 1], [baseCx, 0.02]),
    interpolate(linkT, [0, 1], [baseCy, 1.34]),
    interpolate(linkT, [0, 1], [baseCz, -1.52])
  );
  camera.lookAt(
    interpolate(linkT, [0, 1], [baseTx, 0.04]),
    interpolate(linkT, [0, 1], [baseTy, 1.24]),
    interpolate(linkT, [0, 1], [baseTz, 0.08])
  );
  return null;
};

// ============================================================================
// DUNIA 3D TOKO & MEJA KASIR
// ============================================================================
const CashierWorld3D: React.FC<{ frame: number }> = ({ frame }) => {
  const woodTex = useMemo(() => createWoodTexture(), []);
  const floorTex = useMemo(() => createFloorTileTexture(), []);

  return (
    <>
      <color attach="background" args={[PALETTE.putty]} />
      <fog attach="fog" args={[PALETTE.putty, 9.5, 19]} />

      {/* Pencahayaan siang hangat natural — tanpa glow neon warna-warni */}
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

      {/* Lantai terrazzo hangat */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[16, 16]} />
        <meshStandardMaterial map={floorTex} roughness={0.85} />
      </mesh>

      {/* Dinding belakang toko polos tenang (area atas bersih untuk judul editorial!) */}
      <SolidBox size={[14, 6.2, 0.16]} position={[0, 3.1, 4.9]} color={PALETTE.putty} castShadow={false} />
      <SolidBox size={[14, 0.90, 0.20]} position={[0, 0.45, 4.85]} color="#D8CDBB" castShadow={false} />
      <SolidBox size={[14, 0.045, 0.23]} position={[0, 0.91, 4.84]} color={PALETTE.walnutDark} castShadow={false} />

      {/* Dinding samping kanan/kiri */}
      <SolidBox size={[0.16, 6.2, 14]} position={[4.8, 3.1, 0]} color="#DED4C4" castShadow={false} />
      <SolidBox size={[0.16, 6.2, 14]} position={[-4.8, 3.1, 0]} color="#DED4C4" castShadow={false} />

      <group position={[-0.95, 2.48, 4.78]} rotation={[0, Math.PI, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.42, 0.44, 0.08, 36]} />
          <meshStandardMaterial color={PALETTE.espresso} roughness={0.5} />
        </mesh>
        <mesh position={[0, 0, 0.042]}>
          <circleGeometry args={[0.37, 36]} />
          <meshStandardMaterial color={PALETTE.paper} roughness={0.85} />
        </mesh>
        <SolidBox size={[0.02, 0.22, 0.01]} position={[0, 0.09, 0.05]} color={PALETTE.espresso} castShadow={false} />
        <SolidBox size={[0.01, 0.28, 0.01]} position={[0.09, -0.04, 0.055]} rotation={[0, 0, -1.9]} color={PALETTE.terracotta} castShadow={false} />
      </group>

      {/* Rak produk toko rendah-sedang di kiri & kanan dinding (tengah atas bersih untuk judul!) */}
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

      {/* Garis lantai antrean */}
      <SolidBox size={[0.055, 0.004, 2.3]} position={[0.10, 0.002, 1.98]} color={PALETTE.terracotta} castShadow={false} />
      {/* Tiang pembatas antrean (digeser keluar agar tidak memotong printer) */}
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

      {/* ================================================================ */}
      {/* MEJA KASIR BERVOLUME (solid millwork cabinet, semua alat utuh!)  */}
      {/* ================================================================ */}
      <group position={[0, 0, 0]}>
        {/* Daun meja kayu walnut bertekstur */}
        <mesh position={[0, COUNTER_TOP_Y - 0.028, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.56, 0.056, 0.86]} />
          <meshStandardMaterial map={woodTex} roughness={0.62} />
        </mesh>
        {/* Edge trim espresso di bawah daun meja */}
        <SolidBox size={[2.50, 0.034, 0.80]} position={[0, COUNTER_TOP_Y - 0.068, 0]} color={PALETTE.walnutDark} />
        {/* Kickplate dasar gelap */}
        <SolidBox size={[2.46, 0.12, 0.76]} position={[0, 0.06, 0]} color={PALETTE.espresso} />
        {/* Badan kabinet solid warm taupe */}
        <SolidBox size={[2.48, 0.70, 0.74]} position={[0, 0.47, 0.02]} color="#423A32" roughness={0.85} />
        {/* Panel depan & belakang berbingkai walnut halus (solid, bukan pagar!) */}
        <SolidBox size={[2.28, 0.46, 0.022]} position={[0, 0.44, -0.36]} color="#534940" roughness={0.82} castShadow={false} />
        <SolidBox size={[2.28, 0.032, 0.038]} position={[0, 0.67, -0.36]} color={PALETTE.walnut} castShadow={false} />
        <SolidBox size={[2.28, 0.032, 0.038]} position={[0, 0.21, -0.36]} color={PALETTE.walnut} castShadow={false} />
        <SolidBox size={[0.028, 0.46, 0.034]} position={[-0.76, 0.44, -0.36]} color={PALETTE.walnut} castShadow={false} />
        <SolidBox size={[0.028, 0.46, 0.034]} position={[0.0, 0.44, -0.36]} color={PALETTE.walnut} castShadow={false} />
        <SolidBox size={[0.028, 0.46, 0.034]} position={[0.76, 0.44, -0.36]} color={PALETTE.walnut} castShadow={false} />

        {/* Laci uang kasir logam (Cash Drawer) di bawah monitor */}
        <SolidBox size={[0.52, 0.105, 0.42]} position={[0.04, 0.785, -0.18]} color={PALETTE.espresso} roughness={0.48} metalness={0.35} />
        <SolidBox size={[0.18, 0.014, 0.020]} position={[0.04, 0.765, -0.395]} color="#9E958A" metalness={0.5} roughness={0.35} />
        <mesh position={[0.20, 0.788, -0.395]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.011, 0.011, 0.014, 14]} />
          <meshStandardMaterial color="#B5ABA0" metalness={0.65} roughness={0.3} />
        </mesh>

        {/* PC Tower kompak di kiri frame (+X) */}
        <PcTower position={[0.70, COUNTER_TOP_Y, 0.06]} rotationY={Math.PI - 0.30} frame={frame} />

        {/* Kalkulator kasir di kiri-tengah (+X), LCD menghadap kamera */}
        <DeskCalculator position={[0.42, COUNTER_TOP_Y, -0.18]} rotationY={Math.PI - 0.22} />

        {/* Monitor POS bervolume di tengah */}
        <PosMonitor position={[0.04, COUNTER_TOP_Y, 0.08]} rotationY={Math.PI - 0.10} frame={frame} />

        {/* Keyboard mekanik POS */}
        <PosKeyboard position={[0.04, COUNTER_TOP_Y, -0.22]} rotationY={Math.PI - 0.08} />

        {/* Mousepad + Mouse horizontal realistis (sisi kanan kasir = -X) */}
        <SolidBox size={[0.18, 0.005, 0.17]} position={[-0.29, COUNTER_TOP_Y + 0.0025, -0.22]} color={PALETTE.espresso} roughness={0.95} castShadow={false} />
        <group position={[-0.29, COUNTER_TOP_Y + 0.016, -0.22]} rotation={[0, Math.PI - 0.08, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} scale={[1, 1, 0.52]} castShadow>
            <capsuleGeometry args={[0.028, 0.046, 8, 14]} />
            <meshStandardMaterial color={PALETTE.graphite} roughness={0.42} />
          </mesh>
          <SolidBox size={[0.007, 0.008, 0.022]} position={[0, 0.015, 0.024]} color={PALETTE.terracotta} castShadow={false} />
        </group>

        {/* Printer struk thermal di kanan frame (-X), terpisah jelas dari scanner */}
        <ReceiptPrinter position={[-0.64, COUNTER_TOP_Y, 0.06]} rotationY={Math.PI + 0.16} frame={frame} />

        {/* Barcode scanner di dudukan */}
        <BarcodeScanner position={[-0.46, COUNTER_TOP_Y, -0.22]} rotationY={Math.PI + 0.24} />

        {/* Keranjang belanja pelanggan jauh dari jalur kabel */}
        <ShoppingBasketProp position={[-0.90, COUNTER_TOP_Y, 0.24]} rotationY={-0.32} />

        {/* Kabel rapi di sepanjang tepi belakang (+Z), nol tabrakan dengan keranjang! */}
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

      {/* Antrean 3 pelanggan menunggu di sisi +Z meja kasir (terpisah jelas) */}
      <StylizedPerson
        position={[0.64, 0, 1.48]}
        rotationY={Math.PI - 0.18}
        shirtColor={PALETTE.queueA}
        holdingBasket
        swayOffset={0.0}
        frame={frame}
        scale={0.94}
      />
      <StylizedPerson
        position={[0.08, 0, 2.26]}
        rotationY={Math.PI - 0.06}
        shirtColor={PALETTE.queueB}
        swayOffset={1.9}
        frame={frame}
        scale={0.94}
      />
      <StylizedPerson
        position={[-0.48, 0, 3.04]}
        rotationY={Math.PI + 0.10}
        shirtColor={PALETTE.queueC}
        holdingBasket
        swayOffset={3.3}
        frame={frame}
        scale={0.94}
      />
    </>
  );
};

// ============================================================================
// KOMPONEN UTAMA SCENE 1
// ============================================================================
export const Scene1HookKasir: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Judul masuk di beat 3 (f42), selaras dengan VO "...lemot itu bukan takdir."
  const kickerIn = spring({
    frame: frame - 34,
    fps,
    config: { damping: 18, stiffness: 200 },
  });
  const line1In = spring({
    frame: frame - 42,
    fps,
    config: { damping: 17, stiffness: 175 },
  });
  const line2In = spring({
    frame: frame - 56,
    fps,
    config: { damping: 16, stiffness: 185 },
  });
  const bridgeIn = interpolate(frame, [80, 92], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const titleFadeOut = interpolate(frame, [90, 102], [1, 0], clamp);

  // Subtle hook badge saat detik pertama layar hang
  const hookTagOpacity = interpolate(frame, [0, 6, 30, 42], [0, 1, 1, 0], clamp);

  return (
    <AbsoluteFill style={{ backgroundColor: PALETTE.putty }}>
      {/* VO ArdiNeural (diaktifkan setelah file mp3 tersedia di public/audio/vo/) */}
      {VO_AUDIO_READY && <Audio src={staticFile(VO_FILE_PATH)} volume={1.0} />}

      {/* SFX halus & fungsional dari public/audio/sfx/ */}
      <SfxCue frame={6} sfx="tick-soft" volume={0.22} />
      <SfxCue frame={22} sfx="tick" volume={0.20} />
      <SfxCue frame={34} sfx="transition-whoosh-soft" volume={0.26} />
      <SfxCue frame={58} sfx="impact-soft" volume={0.28} />
      <SfxCue frame={84} sfx="riser-short" volume={0.16} durationInFrames={22} />

      {/* Panggung 3D Full-Bleed */}
      <ThreeCanvas
        width={KOMPUTER_LEMOT_WIDTH}
        height={KOMPUTER_LEMOT_HEIGHT}
        shadows
        camera={{ fov: 50, near: 0.1, far: 45, position: [0.02, 1.34, -1.76] }}
        style={{ width: '100%', height: '100%' }}
      >
        <CashierWorld3D frame={frame} />
      </ThreeCanvas>

      {/* Scrim lembut di bawah untuk keterbacaan subtitle tanpa box/pill */}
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

      {/* Indikator Hook singkat detik pertama (safe zone >= 255px dari atas) */}
      <div
        style={{
          position: 'absolute',
          top: 268,
          left: 84,
          display: 'inline-flex',
          alignItems: 'center',
          gap: 10,
          opacity: hookTagOpacity,
          pointerEvents: 'none',
        }}
      >
        <span
          style={{
            width: 11,
            height: 11,
            borderRadius: '50%',
            backgroundColor: PALETTE.terracotta,
          }}
        />
        <span
          style={{
            fontFamily: FONTS.mono,
            fontSize: 22,
            fontWeight: 700,
            letterSpacing: 1.6,
            color: PALETTE.espresso,
          }}
        >
          KASIR 01 • MACET
        </span>
      </div>

      {/* Judul Editorial — menyatu dengan adegan, safe zone atas >= 255px */}
      <div
        style={{
          position: 'absolute',
          top: 268,
          left: 84,
          right: 96,
          opacity: titleFadeOut,
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            fontFamily: FONTS.mono,
            fontSize: 20,
            fontWeight: 700,
            letterSpacing: 2.2,
            color: PALETTE.terracotta,
            marginBottom: 14,
            opacity: kickerIn,
            transform: `translate3d(0, ${(1 - kickerIn) * 14}px, 0)`,
          }}
        >
          MOHEF TECH • KASUS KASIR
        </div>

        <div
          style={{
            fontFamily: FONTS.heading,
            fontSize: 70,
            fontWeight: 800,
            lineHeight: 1.04,
            letterSpacing: -2.0,
            color: PALETTE.espresso,
            opacity: line1In,
            transform: `translate3d(0, ${(1 - line1In) * 26}px, 0)`,
          }}
        >
          Komputer kasir lemot
        </div>

        <div
          style={{
            fontFamily: FONTS.heading,
            fontSize: 70,
            fontWeight: 800,
            lineHeight: 1.06,
            letterSpacing: -2.0,
            color: PALETTE.espresso,
            opacity: line2In,
            transform: `translate3d(0, ${(1 - line2In) * 26}px, 0)`,
          }}
        >
          itu <span style={{ color: PALETTE.terracotta }}>bukan takdir.</span>
        </div>

        {/* Garis aksen & pancingan penasaran ke Scene 2 */}
        <div
          style={{
            marginTop: 22,
            display: 'flex',
            alignItems: 'center',
            gap: 16,
            opacity: bridgeIn,
            transform: `translate3d(${(1 - bridgeIn) * -14}px, 0, 0)`,
          }}
        >
          <span
            style={{
              width: 48,
              height: 4,
              backgroundColor: PALETTE.terracotta,
              borderRadius: 2,
              flexShrink: 0,
            }}
          />
          <span
            style={{
              fontFamily: FONTS.mono,
              fontSize: 22,
              fontWeight: 600,
              color: PALETTE.espresso,
              letterSpacing: 0.4,
            }}
          >
            Lalu, salahnya di mana? →
          </span>
        </div>
      </div>

      {/* Subtitle Karaoke mengikuti word-timing — safe zone bawah >= 300px */}
      <BottomSubtitleBar
        words={SCENE1_WORDS}
        stylePreset={SCENE1_STYLE_PRESET}
        fontSize={40}
        bottomOffset={320}
        maxWordsPerLine={6}
      />
    </AbsoluteFill>
  );
};
