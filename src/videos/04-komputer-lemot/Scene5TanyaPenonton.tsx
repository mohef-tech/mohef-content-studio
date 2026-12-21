import React, { useMemo } from 'react';
import * as THREE from 'three';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import { AbsoluteFill, Audio, Easing, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { BottomSubtitleBar, MotionStylePreset, SfxCue, STYLES_CATALOG, WordItem } from '../../lib/motion-craft';

export const KOMPUTER_LEMOT_S5_FPS = 30;
export const KOMPUTER_LEMOT_S5_WIDTH = 1080;
export const KOMPUTER_LEMOT_S5_HEIGHT = 1920;
export const KOMPUTER_LEMOT_S5_DURATION = Math.round((5.784 + 0.5) * KOMPUTER_LEMOT_S5_FPS);

const P = {
  putty: '#E6DDD0',
  walnut: '#8E623B',
  walnutDark: '#694526',
  espresso: '#26211C',
  graphite: '#3A3530',
  paper: '#F4EFE6',
  terracotta: '#C84B31',
  terracottaBright: '#E46346',
  metal: '#8F8A80',
  queueA: '#6D665C',
  queueB: '#B8AD9D',
  skin: '#D8BC9E',
} as const;

const FONTS = {
  heading: "Inter, 'SF Pro Display', -apple-system, BlinkMacSystemFont, sans-serif",
  body: "Inter, 'SF Pro Text', -apple-system, BlinkMacSystemFont, sans-serif",
  mono: "'JetBrains Mono', 'SF Mono', Menlo, monospace",
} as const;

const STYLE: MotionStylePreset = {
  ...STYLES_CATALOG[27],
  palette: {
    bg: P.putty,
    surface: P.espresso,
    ink: P.espresso,
    muted: '#6C6257',
    accent: P.terracottaBright,
    accentSecondary: P.walnut,
  },
  typography: { heading: FONTS.heading, body: FONTS.body, mono: FONTS.mono, headingWeight: 800, uppercaseHeading: false },
};

export const SCENE5_WORDS: WordItem[] = [
  { text: 'Komputer', startMs: 100, endMs: 588, role: 'keyword' },
  { text: 'atau', startMs: 588, endMs: 788 },
  { text: 'Laptop', startMs: 788, endMs: 1126, role: 'keyword' },
  { text: 'di', startMs: 1125, endMs: 1187 },
  { text: 'tempatmu', startMs: 1188, endMs: 1613 },
  { text: 'buka', startMs: 1612, endMs: 1824 },
  { text: 'aplikasi', startMs: 1825, endMs: 2237, role: 'keyword' },
  { text: 'berapa', startMs: 2238, endMs: 2476 },
  { text: 'lama?', startMs: 2475, endMs: 2937, role: 'keyword' },
  { text: 'Tulis', startMs: 3775, endMs: 4175, role: 'keyword' },
  { text: 'di', startMs: 4175, endMs: 4263 },
  { text: 'komentar.', startMs: 4262, endMs: 4924, role: 'keyword' },
];

type V3 = [number, number, number];
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const ease = Easing.inOut(Easing.cubic);
const TOP = 0.9;

const canvasTex = (w: number, h: number, draw: (ctx: CanvasRenderingContext2D) => void, repeat?: [number, number]) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d')!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) {
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeat[0], repeat[1]);
  }
  return t;
};

const woodTex = () =>
  canvasTex(512, 512, (ctx) => {
    ctx.fillStyle = '#92653E';
    ctx.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 512; y += 2) {
      const tone = 132 + Math.round(Math.sin((y + Math.sin(y * 0.045) * 10) * 0.08) * 14);
      ctx.fillStyle = `rgb(${tone + 18}, ${tone - 28}, ${tone - 66})`;
      ctx.globalAlpha = 0.42;
      ctx.fillRect(0, y, 512, 2);
    }
    ctx.globalAlpha = 1;
  }, [2, 1]);

const floorTex = () =>
  canvasTex(512, 512, (ctx) => {
    ctx.fillStyle = '#D5CAB8';
    ctx.fillRect(0, 0, 512, 512);
    let s = 42;
    const r = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
    for (let i = 0; i < 900; i++) {
      ctx.fillStyle = i % 3 === 0 ? '#BFB29E' : i % 3 === 1 ? '#E3DACB' : '#9B8F7E';
      ctx.globalAlpha = 0.45;
      ctx.fillRect(r() * 512, r() * 512, 2, 2);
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
  }, [9, 9]);

const pcFrontTex = () =>
  canvasTex(256, 512, (ctx) => {
    ctx.fillStyle = '#332E29';
    ctx.fillRect(0, 0, 256, 512);
    ctx.fillStyle = '#403A33';
    ctx.fillRect(20, 26, 216, 62);
    ctx.fillStyle = '#9E9386';
    ctx.fillRect(46, 51, 22, 6);
    ctx.fillRect(86, 51, 22, 6);
    for (let y = 132; y < 448; y += 16) {
      ctx.fillStyle = '#191613';
      ctx.fillRect(28, y, 200, 7);
      ctx.fillStyle = '#524A42';
      ctx.fillRect(28, y + 7, 200, 2);
    }
  });

const brandCardTex = () =>
  canvasTex(512, 320, (ctx) => {
    ctx.fillStyle = P.paper;
    ctx.fillRect(0, 0, 512, 320);
    ctx.fillStyle = P.terracotta;
    ctx.fillRect(0, 0, 512, 24);
    ctx.fillStyle = P.espresso;
    ctx.font = 'bold 46px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('MOHEF TECH', 256, 138);
    ctx.fillStyle = '#6B6257';
    ctx.font = 'bold 22px monospace';
    ctx.fillText('SERVIS & MAINTENANCE PC', 256, 198);
    ctx.fillStyle = P.terracotta;
    ctx.fillRect(166, 232, 180, 6);
  });

const wallSignTex = () =>
  canvasTex(1200, 900, (ctx) => {
    ctx.fillStyle = P.paper;
    ctx.fillRect(0, 0, 1200, 900);
    ctx.fillStyle = P.terracotta;
    ctx.fillRect(0, 0, 1200, 44);
    ctx.fillStyle = P.espresso;
    ctx.font = 'bold 92px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('MOHEF TECH', 600, 340);
    ctx.fillStyle = '#5C5248';
    ctx.font = 'bold 46px Inter, sans-serif';
    ctx.fillText('Konsultasi Dulu Gratis', 600, 415);
    ctx.fillStyle = P.terracotta;
    ctx.fillRect(520, 460, 160, 8);
    ctx.font = 'bold 58px monospace';
    ctx.fillText('moheftech.pages.dev', 600, 545);
    ctx.fillStyle = P.espresso;
    ctx.font = 'bold 38px monospace';
    ctx.fillText('Instagram: moheftech', 600, 635);
    ctx.fillText('TikTok: moheftech_', 600, 695);
    ctx.fillText('WhatsApp: 082336744354', 600, 755);
  });

function drawPosFast(c: HTMLCanvasElement, f: number) {
  const ctx = c.getContext('2d')!;
  const w = c.width;
  const h = c.height;
  ctx.fillStyle = '#EFE9DE';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = P.espresso;
  ctx.fillRect(0, 0, w, 58);
  ctx.fillStyle = P.paper;
  ctx.font = 'bold 24px Inter, sans-serif';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillText('KASIR POS v2.4  —  Siap (0.7 dtk)', 26, 29);

  ctx.fillStyle = '#FAF6EE';
  ctx.fillRect(24, 82, 598, h - 108);
  ctx.fillRect(646, 82, w - 670, h - 108);
  ctx.fillStyle = '#E6DDD0';
  ctx.fillRect(24, 82, 598, 48);
  ctx.fillStyle = P.espresso;
  ctx.font = 'bold 20px monospace';
  ctx.fillText('BARANG', 44, 107);
  ctx.textAlign = 'right';
  ctx.fillText('SUBTOTAL', 600, 107);
  [['Beras Ramos 5kg', '74.000'], ['Minyak Goreng 2L', '38.500'], ['Gula Pasir 1kg', '18.000'], ['Telur Ayam 1kg', '29.000']].forEach(([n, v], i) => {
    const y = 162 + i * 56;
    ctx.textAlign = 'left';
    ctx.font = '22px Inter, sans-serif';
    ctx.fillText(n, 44, y);
    ctx.textAlign = 'right';
    ctx.font = '21px monospace';
    ctx.fillText(v, 600, y);
  });
  ctx.textAlign = 'left';
  ctx.fillStyle = '#6B6257';
  ctx.font = 'bold 18px monospace';
  ctx.fillText('WAKTU BUKA', 674, 128);
  ctx.fillStyle = P.terracotta;
  ctx.font = 'bold 64px monospace';
  ctx.fillText('0.7 dtk', 674, 196);
  ctx.fillStyle = P.espresso;
  ctx.fillRect(674, 410, w - 726, 82);
  ctx.fillStyle = P.paper;
  ctx.font = 'bold 26px Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(f > 30 ? 'LANJUT TRANSAKSI ✓' : 'SIAP PAKAI', 674 + (w - 726) / 2, 452);
}

function drawLaptopScreen(c: HTMLCanvasElement, f: number) {
  const ctx = c.getContext('2d')!;
  const w = c.width;
  const h = c.height;
  ctx.fillStyle = '#FAF6EE';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = P.espresso;
  ctx.fillRect(0, 0, w, 46);
  ctx.fillStyle = P.paper;
  ctx.font = 'bold 18px monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('CEK KECEPATAN APLIKASI', 20, 23);

  const sec = interpolate(f, [26, 106], [0.0, 14.8], clamp);
  ctx.fillStyle = '#6B6257';
  ctx.font = 'bold 18px monospace';
  ctx.fillText('PERANGKAT KAMU?', 32, 104);
  ctx.fillStyle = P.terracotta;
  ctx.font = 'bold 74px monospace';
  ctx.fillText(`${sec.toFixed(1)} dtk`, 32, 184);

  const bw = w - 64;
  ctx.fillStyle = '#E6DDD0';
  ctx.fillRect(32, 246, bw, 26);
  ctx.fillStyle = P.terracotta;
  ctx.fillRect(32, 246, bw * Math.min(1, sec / 15), 26);

  ctx.fillStyle = P.espresso;
  ctx.font = '20px Inter, sans-serif';
  ctx.fillText('5 dtk? 15 dtk? Atau lebih?', 32, 314);
}

function drawCommentTablet(c: HTMLCanvasElement, f: number) {
  const ctx = c.getContext('2d')!;
  const w = c.width;
  const h = c.height;
  ctx.fillStyle = '#F2ECE2';
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = P.espresso;
  ctx.fillRect(0, 0, w, 66);
  ctx.fillStyle = P.paper;
  ctx.font = 'bold 24px Inter, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('KOMENTAR', 26, 33);
  ctx.fillStyle = P.terracotta;
  ctx.font = 'bold 18px monospace';
  ctx.textAlign = 'right';
  ctx.fillText('MOHEF TECH', w - 26, 33);

  const drawBubble = (y: number, user: string, msg: string, accent = false) => {
    ctx.fillStyle = accent ? '#F6E7E2' : '#FAF6EE';
    ctx.strokeStyle = accent ? P.terracotta : '#D5CBBA';
    ctx.lineWidth = 3;
    ctx.fillRect(24, y, w - 48, 108);
    ctx.strokeRect(24, y, w - 48, 108);
    ctx.textAlign = 'left';
    ctx.fillStyle = accent ? P.terracotta : '#6B6257';
    ctx.font = 'bold 18px monospace';
    ctx.fillText(user, 42, y + 32);
    ctx.fillStyle = P.espresso;
    ctx.font = 'bold 24px Inter, sans-serif';
    ctx.fillText(msg, 42, y + 72);
  };

  drawBubble(92, '@toko_maju', 'Kasir saya 18 detik, lemot banget');
  drawBubble(218, '@warung_jaya', 'Laptop kantor 12 detik baru kebuka');

  const sent = f >= 146;
  if (sent) {
    drawBubble(344, '@kamu', 'Di tempatku buka 10 detik!', true);
  }

  // Kotak input ketik & tombol kirim terracotta
  const draft = 'Di tempatku buka 10 detik!';
  const typedLen = sent ? 0 : Math.floor(interpolate(f, [114, 142], [0, draft.length], clamp));
  const inputY = h - 118;
  ctx.fillStyle = '#FAF6EE';
  ctx.strokeStyle = f >= 112 && !sent ? P.terracotta : '#B8AB96';
  ctx.lineWidth = 4;
  ctx.fillRect(24, inputY, w - 156, 78);
  ctx.strokeRect(24, inputY, w - 156, 78);

  ctx.textAlign = 'left';
  ctx.fillStyle = typedLen > 0 ? P.espresso : '#8F8476';
  ctx.font = '22px Inter, sans-serif';
  const showCursor = f >= 112 && !sent && Math.floor(f / 6) % 2 === 0;
  const shownText = typedLen > 0 ? draft.slice(0, typedLen) + (showCursor ? '|' : '') : 'Tulis durasi di tempatmu...';
  ctx.fillText(shownText, 40, inputY + 40);

  const press = f >= 144 && f < 149;
  ctx.fillStyle = press ? P.espresso : P.terracotta;
  ctx.fillRect(w - 118, inputY, 94, 78);
  ctx.fillStyle = P.paper;
  ctx.font = 'bold 20px Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('KIRIM', w - 71, inputY + 40);

  if (f >= 124 && f <= 156) {
    const cx = interpolate(f, [124, 144, 156], [260, w - 71, w - 71], clamp);
    const cy = interpolate(f, [124, 144, 156], [inputY - 40, inputY + 40, inputY + 40], clamp);
    if (f >= 144 && f < 152) {
      const rt = (f - 144) / 8;
      ctx.strokeStyle = P.terracotta;
      ctx.globalAlpha = 1 - rt;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(cx, cy, 10 + rt * 32, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    ctx.save();
    ctx.translate(cx, cy);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 34);
    ctx.lineTo(9, 26);
    ctx.lineTo(16, 40);
    ctx.lineTo(22, 37);
    ctx.lineTo(15, 23);
    ctx.lineTo(26, 23);
    ctx.closePath();
    ctx.fillStyle = P.espresso;
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = P.paper;
    ctx.stroke();
    ctx.restore();
  }
}

function drawStopwatchDial(c: HTMLCanvasElement, f: number) {
  const ctx = c.getContext('2d')!;
  const s = c.width;
  const mid = s / 2;
  ctx.fillStyle = P.paper;
  ctx.beginPath();
  ctx.arc(mid, mid, mid - 6, 0, Math.PI * 2);
  ctx.fill();
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2 - Math.PI / 2;
    const big = i % 5 === 0;
    ctx.strokeStyle = P.espresso;
    ctx.lineWidth = big ? 8 : 3;
    ctx.beginPath();
    ctx.moveTo(mid + Math.cos(a) * (big ? 196 : 216), mid + Math.sin(a) * (big ? 196 : 216));
    ctx.lineTo(mid + Math.cos(a) * 234, mid + Math.sin(a) * 234);
    ctx.stroke();
  }
  const sec = interpolate(f, [26, 108], [0, 15.0], clamp);
  ctx.fillStyle = P.espresso;
  ctx.font = 'bold 54px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`${sec.toFixed(1)}s`, mid, mid + 74);

  const angle = (sec / 15) * Math.PI * 2 - Math.PI / 2;
  ctx.strokeStyle = P.terracotta;
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(mid - Math.cos(angle) * 28, mid - Math.sin(angle) * 28);
  ctx.lineTo(mid + Math.cos(angle) * 188, mid + Math.sin(angle) * 188);
  ctx.stroke();
  ctx.fillStyle = P.espresso;
  ctx.beginPath();
  ctx.arc(mid, mid, 16, 0, Math.PI * 2);
  ctx.fill();
}

const Box: React.FC<{ s: V3; p?: V3; r?: V3; c: string; rough?: number; metal?: number; shadow?: boolean }> = ({
  s,
  p,
  r,
  c,
  rough = 0.72,
  metal = 0.05,
  shadow = true,
}) => (
  <mesh position={p} rotation={r} castShadow={shadow} receiveShadow>
    <boxGeometry args={s} />
    <meshStandardMaterial color={c} roughness={rough} metalness={metal} />
  </mesh>
);

const Cable: React.FC<{ pts: V3[]; r?: number; c?: string }> = ({ pts, r = 0.009, c = P.espresso }) => {
  const geo = useMemo(
    () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((v) => new THREE.Vector3(...v))), 20, r, 8, false),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [r]
  );
  return (
    <mesh geometry={geo}>
      <meshStandardMaterial color={c} roughness={0.62} />
    </mesh>
  );
};

const PcTower: React.FC = () => {
  const front = useMemo(pcFrontTex, []);
  return (
    <group position={[0.78, TOP, 0.08]} rotation={[0, Math.PI - 0.26, 0]}>
      <Box s={[0.24, 0.45, 0.40]} p={[0, 0.24, 0]} c="#342F2A" rough={0.54} metal={0.22} />
      <Box s={[0.246, 0.016, 0.406]} p={[0, 0.468, 0]} c="#4A433C" rough={0.44} metal={0.3} />
      <mesh position={[0, 0.24, 0.201]}>
        <planeGeometry args={[0.228, 0.436]} />
        <meshStandardMaterial map={front} roughness={0.62} metalness={0.2} />
      </mesh>
      <mesh position={[0.072, 0.402, 0.208]}>
        <sphereGeometry args={[0.006, 12, 12]} />
        <meshStandardMaterial color={P.terracotta} emissive={P.terracotta} emissiveIntensity={0.85} />
      </mesh>
    </group>
  );
};

const Monitor: React.FC<{ f: number }> = ({ f }) => {
  const { canvas, tex } = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 1024;
    c.height = 612;
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return { canvas: c, tex: t };
  }, []);
  drawPosFast(canvas, f);
  tex.needsUpdate = true;
  return (
    <group position={[0.06, TOP, 0.12]} rotation={[0, Math.PI - 0.08, 0]}>
      <Box s={[0.28, 0.018, 0.21]} p={[0, 0.009, -0.02]} c={P.graphite} rough={0.45} metal={0.35} />
      <Box s={[0.075, 0.26, 0.042]} p={[0, 0.15, -0.06]} r={[0.16, 0, 0]} c={P.graphite} />
      <group position={[0, 0.38, 0]} rotation={[-0.08, 0, 0]}>
        <Box s={[0.68, 0.43, 0.036]} p={[0, 0, -0.008]} c={P.espresso} />
        <mesh position={[0, 0.014, 0.0115]}>
          <planeGeometry args={[0.635, 0.38]} />
          <meshBasicMaterial map={tex} toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
};

const Laptop3D: React.FC<{ f: number }> = ({ f }) => {
  const { canvas, tex } = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 360;
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return { canvas: c, tex: t };
  }, []);
  drawLaptopScreen(canvas, f);
  tex.needsUpdate = true;
  return (
    <group position={[0.50, TOP, -0.14]} rotation={[0, Math.PI - 0.28, 0]}>
      <Box s={[0.35, 0.014, 0.24]} p={[0, 0.007, 0]} c={P.graphite} rough={0.42} metal={0.35} />
      <Box s={[0.29, 0.004, 0.11]} p={[0, 0.015, -0.04]} c={P.espresso} shadow={false} />
      <Box s={[0.11, 0.004, 0.068]} p={[0, 0.015, 0.065]} c="#4D463F" shadow={false} />
      <group position={[0, 0.016, -0.118]} rotation={[-0.30, 0, 0]}>
        <Box s={[0.35, 0.23, 0.010]} p={[0, 0.115, 0]} c={P.espresso} rough={0.45} metal={0.25} />
        <mesh position={[0, 0.118, 0.006]}>
          <planeGeometry args={[0.32, 0.20]} />
          <meshBasicMaterial map={tex} toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
};

const Stopwatch3D: React.FC<{ f: number }> = ({ f }) => {
  const { canvas, tex } = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return { canvas: c, tex: t };
  }, []);
  drawStopwatchDial(canvas, f);
  tex.needsUpdate = true;
  const press = interpolate(f, [22, 26, 30], [0, 0.014, 0], clamp);
  return (
    <group position={[-0.24, TOP, -0.17]} rotation={[0, Math.PI + 0.16, 0]}>
      <Box s={[0.13, 0.022, 0.11]} p={[0, 0.011, 0]} c={P.espresso} />
      <group position={[0, 0.115, 0]} rotation={[-0.32, 0, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.092, 0.092, 0.036, 32]} />
          <meshStandardMaterial color={P.espresso} roughness={0.4} metalness={0.38} />
        </mesh>
        <mesh position={[0, 0, 0.019]}>
          <circleGeometry args={[0.082, 32]} />
          <meshBasicMaterial map={tex} toneMapped={false} />
        </mesh>
        <mesh position={[0, 0.106 - press, 0]} castShadow>
          <cylinderGeometry args={[0.018, 0.018, 0.026, 16]} />
          <meshStandardMaterial color={P.terracotta} roughness={0.45} />
        </mesh>
        <mesh position={[0.068, 0.072, 0]} rotation={[0, 0, -0.7]}>
          <cylinderGeometry args={[0.011, 0.011, 0.022, 12]} />
          <meshStandardMaterial color={P.metal} metalness={0.6} roughness={0.35} />
        </mesh>
      </group>
    </group>
  );
};

const CommentTablet3D: React.FC<{ f: number }> = ({ f }) => {
  const { canvas, tex } = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 640;
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return { canvas: c, tex: t };
  }, []);
  drawCommentTablet(canvas, f);
  tex.needsUpdate = true;
  return (
    <group position={[-0.58, TOP, -0.05]} rotation={[0, Math.PI + 0.24, 0]}>
      <Box s={[0.19, 0.018, 0.16]} p={[0, 0.009, 0]} c={P.graphite} rough={0.5} metal={0.3} />
      <Box s={[0.06, 0.12, 0.03]} p={[0, 0.07, -0.03]} r={[0.25, 0, 0]} c={P.graphite} />
      <group position={[0, 0.22, 0.01]} rotation={[-0.22, 0, 0]}>
        <Box s={[0.27, 0.34, 0.018]} c={P.espresso} rough={0.45} metal={0.22} />
        <mesh position={[0, 0, 0.010]}>
          <planeGeometry args={[0.244, 0.31]} />
          <meshBasicMaterial map={tex} toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
};

const BrandStandCard: React.FC = () => {
  const tex = useMemo(brandCardTex, []);
  return (
    <group position={[-0.90, TOP, -0.18]} rotation={[0, Math.PI + 0.26, 0]}>
      <Box s={[0.16, 0.018, 0.06]} p={[0, 0.009, 0]} c={P.walnutDark} />
      <group position={[0, 0.065, 0]} rotation={[-0.24, 0, 0]}>
        <Box s={[0.155, 0.10, 0.008]} c={P.paper} />
        <mesh position={[0, 0, 0.005]}>
          <planeGeometry args={[0.15, 0.095]} />
          <meshBasicMaterial map={tex} toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
};

const Person: React.FC<{ p: V3; ry: number; shirt: string; apron?: boolean; arm?: number }> = ({
  p,
  ry,
  shirt,
  apron,
  arm = 0,
}) => (
  <group position={p} rotation={[0, ry, 0]} scale={0.94}>
    {[-0.088, 0.088].map((x) => (
      <group key={x} position={[x, 0.84, 0]}>
        <mesh position={[0, -0.42, 0]} castShadow>
          <cylinderGeometry args={[0.058, 0.048, 0.84, 14]} />
          <meshStandardMaterial color={P.espresso} roughness={0.88} />
        </mesh>
        <Box s={[0.095, 0.056, 0.17]} p={[0, -0.812, 0.032]} c="#1B1815" />
      </group>
    ))}
    <group position={[0, 0.82, 0]}>
      <mesh position={[0, 0.27, 0]} castShadow>
        <cylinderGeometry args={[0.165, 0.15, 0.48, 20]} />
        <meshStandardMaterial color={shirt} roughness={0.86} />
      </mesh>
      <mesh position={[0, 0.49, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <capsuleGeometry args={[0.115, 0.2, 10, 18]} />
        <meshStandardMaterial color={shirt} roughness={0.86} />
      </mesh>
      {apron && <Box s={[0.28, 0.54, 0.038]} p={[0, 0.18, 0.145]} c={P.espresso} />}
      {[-0.19, 0.19].map((x, i) => (
        <group key={x} position={[x, 0.47, 0]} rotation={[-0.12 - (i === 0 ? arm : 0), 0, x < 0 ? 0.08 : -0.08]}>
          <mesh position={[0, -0.18, 0]} castShadow>
            <capsuleGeometry args={[0.052, 0.26, 8, 14]} />
            <meshStandardMaterial color={shirt} roughness={0.86} />
          </mesh>
          <mesh position={[0, -0.34, 0]}>
            <sphereGeometry args={[0.044, 12, 12]} />
            <meshStandardMaterial color={P.skin} roughness={0.72} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 0.59, 0]}>
        <cylinderGeometry args={[0.05, 0.056, 0.1, 14]} />
        <meshStandardMaterial color="#CFAF8F" roughness={0.74} />
      </mesh>
      <group position={[0, 0.72, 0]}>
        <mesh castShadow>
          <sphereGeometry args={[0.112, 22, 22]} />
          <meshStandardMaterial color={P.skin} roughness={0.72} />
        </mesh>
        <mesh position={[0, 0.025, -0.02]}>
          <sphereGeometry args={[0.115, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
          <meshStandardMaterial color={P.espresso} roughness={0.92} />
        </mesh>
      </group>
    </group>
  </group>
);

const KEYS = [0, 44, 102, 152, 160, KOMPUTER_LEMOT_S5_DURATION - 8, KOMPUTER_LEMOT_S5_DURATION];
const CAM = {
  x: [0.18, 0.04, -0.44, -0.48, -0.42, -0.14, -0.14],
  y: [1.74, 1.42, 1.34, 1.36, 1.46, 1.96, 1.96],
  z: [-2.68, -1.62, -1.24, -1.28, -1.72, -3.48, -3.48],
  tx: [0.18, 0.04, -0.56, -0.60, -0.52, 0.02, 0.02],
  ty: [1.18, 1.06, 1.11, 1.11, 1.12, 1.26, 1.26],
  tz: [0.06, -0.10, -0.06, -0.06, 0.02, 0.38, 0.38],
};

const Rig: React.FC<{ f: number }> = ({ f }) => {
  const { camera } = useThree();
  const at = (v: number[]) => interpolate(f, KEYS, v, { ...clamp, easing: ease });
  camera.position.set(at(CAM.x), at(CAM.y), at(CAM.z));
  camera.lookAt(at(CAM.tx), at(CAM.ty), at(CAM.tz));
  return null;
};

const World: React.FC<{ f: number }> = ({ f }) => {
  const wood = useMemo(woodTex, []);
  const floor = useMemo(floorTex, []);
  const sign = useMemo(wallSignTex, []);
  const gesture = interpolate(f, [18, 36, 85, 110], [0.1, 0.45, 0.45, 0.15], clamp);

  return (
    <>
      <color attach="background" args={[P.putty]} />
      <fog attach="fog" args={[P.putty, 9.5, 19]} />
      <hemisphereLight args={['#FAF5EB', '#A89882', 1.24]} />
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
      <directionalLight position={[1.8, 2.6, -4.5]} intensity={0.55} color="#F7EFE2" />
      <Rig f={f} />

      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[16, 16]} />
        <meshStandardMaterial map={floor} roughness={0.85} />
      </mesh>
      <Box s={[14, 6.2, 0.16]} p={[0, 3.1, 4.9]} c={P.putty} shadow={false} />
      <Box s={[14, 0.9, 0.2]} p={[0, 0.45, 4.85]} c="#D8CDBB" shadow={false} />
      <Box s={[14, 0.045, 0.23]} p={[0, 0.91, 4.84]} c={P.walnutDark} shadow={false} />
      <Box s={[0.16, 6.2, 14]} p={[4.8, 3.1, 0]} c="#DED4C4" shadow={false} />
      <Box s={[0.16, 6.2, 14]} p={[-4.8, 3.1, 0]} c="#DED4C4" shadow={false} />

      <group position={[0, 3.45, 4.78]}>
        <Box s={[3.15, 2.38, 0.06]} c={P.walnutDark} shadow={false} />
        <Box s={[2.98, 2.22, 0.07]} c={P.paper} shadow={false} />
        <mesh position={[0, 0, -0.042]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[2.98, 2.22]} />
          <meshBasicMaterial map={sign} toneMapped={false} />
        </mesh>
      </group>

      {[-2.45, 2.55].map((rx, idx) => (
        <group key={rx} position={[rx, 0, 4.5]}>
          <Box s={[1.65, 1.48, 0.05]} p={[0, 0.74, 0.18]} c={P.walnutDark} shadow={false} />
          <Box s={[0.05, 1.48, 0.36]} p={[-0.8, 0.74, 0]} c={P.espresso} shadow={false} />
          <Box s={[0.05, 1.48, 0.36]} p={[0.8, 0.74, 0]} c={P.espresso} shadow={false} />
          {[0.38, 0.88, 1.38].map((sy, si) => (
            <group key={sy}>
              <Box s={[1.6, 0.036, 0.38]} p={[0, sy, 0]} c={P.walnut} shadow={false} />
              {[-0.52, -0.18, 0.18, 0.52].map((bx, bi) => (
                <Box
                  key={bx}
                  s={[0.21, 0.22 + ((idx + bi) % 2) * 0.06, 0.16]}
                  p={[bx, sy + 0.13, -0.02]}
                  c={(idx + si + bi) % 5 === 0 ? P.terracotta : (bi + si) % 2 === 0 ? P.paper : '#B7AA96'}
                  shadow={false}
                />
              ))}
            </group>
          ))}
        </group>
      ))}

      <mesh position={[0, TOP - 0.028, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.56, 0.056, 0.86]} />
        <meshStandardMaterial map={wood} roughness={0.62} />
      </mesh>
      <Box s={[2.5, 0.034, 0.8]} p={[0, TOP - 0.068, 0]} c={P.walnutDark} />
      <Box s={[2.46, 0.12, 0.76]} p={[0, 0.06, 0]} c={P.espresso} />
      <Box s={[2.48, 0.7, 0.74]} p={[0, 0.47, 0.02]} c="#423A32" rough={0.85} />
      <Box s={[2.28, 0.46, 0.022]} p={[0, 0.44, -0.36]} c="#534940" shadow={false} />
      <Box s={[2.28, 0.032, 0.038]} p={[0, 0.67, -0.36]} c={P.walnut} shadow={false} />
      <Box s={[2.28, 0.032, 0.038]} p={[0, 0.21, -0.36]} c={P.walnut} shadow={false} />

      <PcTower />
      <Monitor f={f} />
      <Laptop3D f={f} />
      <Stopwatch3D f={f} />
      <CommentTablet3D f={f} />
      <BrandStandCard />
      <Box s={[0.38, 0.022, 0.14]} p={[0.04, TOP + 0.011, -0.24]} r={[0, Math.PI - 0.08, 0]} c={P.espresso} />
      <Cable pts={[[0.08, TOP + 0.24, 0.18], [0.35, TOP + 0.06, 0.28], [0.74, TOP + 0.16, 0.26]]} r={0.010} />

      <Person p={[-1.02, 0, -0.58]} ry={Math.PI - 0.35} shirt={P.paper} apron arm={gesture} />
      <Person p={[0.64, 0, 1.48]} ry={Math.PI - 0.18} shirt={P.queueA} />
      <Person p={[0.08, 0, 2.26]} ry={Math.PI - 0.06} shirt={P.queueB} />
    </>
  );
};

export const Scene5TanyaPenonton: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const qIn = spring({ frame: f - 8, fps, config: { damping: 18, stiffness: 180 } });
  const qOut = interpolate(f, [96, 108], [1, 0], clamp);
  const cIn = spring({ frame: f - 110, fps, config: { damping: 18, stiffness: 190 } });
  const cOut = interpolate(f, [172, 184], [1, 0], clamp);

  return (
    <AbsoluteFill style={{ backgroundColor: P.putty }}>
      <Audio src={staticFile('audio/vo/voiceover-scene5.mp3')} volume={1} />
      <SfxCue frame={24} sfx="click" volume={0.28} />
      <SfxCue frame={44} sfx="transition-whoosh-soft" volume={0.22} />
      <SfxCue frame={102} sfx="transition-swipe" volume={0.22} />
      <SfxCue frame={116} sfx="typing-soft" volume={0.28} durationInFrames={28} />
      <SfxCue frame={144} sfx="click-soft" volume={0.28} />
      <SfxCue frame={148} sfx="pop-in" volume={0.26} />
      <SfxCue frame={166} sfx="confirm-chime" volume={0.18} />

      <ThreeCanvas
        width={KOMPUTER_LEMOT_S5_WIDTH}
        height={KOMPUTER_LEMOT_S5_HEIGHT}
        shadows
        camera={{ fov: 50, near: 0.05, far: 45, position: [0.18, 1.74, -2.68] }}
        style={{ width: '100%', height: '100%' }}
      >
        <World f={f} />
      </ThreeCanvas>

      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: 560,
          background: 'linear-gradient(to top, rgba(28, 24, 20, 0.72) 0%, rgba(28, 24, 20, 0.34) 55%, rgba(28, 24, 20, 0) 100%)',
          pointerEvents: 'none',
        }}
      />

      {qOut > 0.01 && (
        <div
          style={{
            position: 'absolute',
            top: 268,
            left: 84,
            right: 96,
            opacity: qIn * qOut,
            transform: `translate3d(0, ${(1 - qIn) * 18}px, 0)`,
            pointerEvents: 'none',
          }}
        >
          <div style={{ fontFamily: FONTS.mono, fontSize: 20, fontWeight: 700, letterSpacing: 2, color: P.terracotta, marginBottom: 10 }}>
            CEK PERANGKATMU
          </div>
          <div style={{ fontFamily: FONTS.heading, fontSize: 64, fontWeight: 800, lineHeight: 1.06, letterSpacing: -1.8, color: P.espresso }}>
            Buka aplikasi{' '}
            <span style={{ color: P.terracotta }}>berapa lama?</span>
          </div>
        </div>
      )}

      {f >= 110 && cOut > 0.01 && (
        <div
          style={{
            position: 'absolute',
            top: 268,
            left: 84,
            right: 96,
            opacity: cIn * cOut,
            transform: `translate3d(0, ${(1 - cIn) * 18}px, 0)`,
            pointerEvents: 'none',
          }}
        >
          <div style={{ fontFamily: FONTS.mono, fontSize: 20, fontWeight: 700, letterSpacing: 2, color: P.terracotta, marginBottom: 10 }}>
            DISKUSI BARENG
          </div>
          <div style={{ fontFamily: FONTS.heading, fontSize: 64, fontWeight: 800, lineHeight: 1.06, letterSpacing: -1.8, color: P.espresso }}>
            Tulis di <span style={{ color: P.terracotta }}>komentar.</span>
          </div>
        </div>
      )}

      <BottomSubtitleBar words={SCENE5_WORDS} stylePreset={STYLE} fontSize={40} bottomOffset={320} maxWordsPerLine={6} />
    </AbsoluteFill>
  );
};
