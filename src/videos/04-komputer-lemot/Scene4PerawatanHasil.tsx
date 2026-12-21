import React, { useMemo } from 'react';
import * as THREE from 'three';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { BottomSubtitleBar, MotionStylePreset, SfxCue, STYLES_CATALOG, WordItem } from '../../lib/motion-craft';

export const KOMPUTER_LEMOT_S4_FPS = 30;
export const KOMPUTER_LEMOT_S4_WIDTH = 1080;
export const KOMPUTER_LEMOT_S4_HEIGHT = 1920;
export const KOMPUTER_LEMOT_S4_DURATION = Math.round((7.32 + 0.5) * KOMPUTER_LEMOT_S4_FPS);

const P = {
  putty: '#E6DDD0',
  walnut: '#8E623B',
  walnutDark: '#694526',
  espresso: '#26211C',
  graphite: '#3A3530',
  paper: '#F4EFE6',
  terracotta: '#C84B31',
  terracottaBright: '#E46346',
  lcdBg: '#5C6B57',
  pcb: '#3B463D',
  metal: '#8F8A80',
  dust: '#B2A38C',
  dustDark: '#8F816B',
  queueA: '#6D665C',
  queueB: '#B8AD9D',
  queueC: '#494641',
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

export const SCENE4_WORDS: WordItem[] = [
  { text: 'Kami', startMs: 112, endMs: 312 },
  { text: 'cek', startMs: 312, endMs: 487, role: 'keyword' },
  { text: 'dulu,', startMs: 488, endMs: 963 },
  { text: 'dibersihkan,', startMs: 1225, endMs: 2025, role: 'keyword' },
  { text: 'dan', startMs: 2288, endMs: 2526 },
  { text: 'ditata', startMs: 2525, endMs: 2825, role: 'keyword' },
  { text: 'ulang', startMs: 2825, endMs: 3025, role: 'keyword' },
  { text: 'sistemnya,', startMs: 3025, endMs: 3725 },
  { text: 'hasilnya', startMs: 3988, endMs: 4438 },
  { text: 'kelihatan', startMs: 4438, endMs: 4888 },
  { text: 'dari', startMs: 4888, endMs: 5013 },
  { text: 'pemakaian', startMs: 5012, endMs: 5537, role: 'keyword' },
  { text: 'yang', startMs: 5538, endMs: 5688 },
  { text: 'jadi', startMs: 5688, endMs: 5913 },
  { text: 'kenceng.', startMs: 5912, endMs: 6462, role: 'keyword' },
];

type V3 = [number, number, number];
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const ease = Easing.inOut(Easing.cubic);
const TOP = 0.9;
const TOGGLE_FRAMES = [72, 78, 84, 90, 96];
const CLICKS = [118, 144, 206];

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

const moboTex = () =>
  canvasTex(512, 512, (ctx) => {
    ctx.fillStyle = P.pcb;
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
  });

const receiptTex = () =>
  canvasTex(256, 512, (ctx) => {
    ctx.fillStyle = P.paper;
    ctx.fillRect(0, 0, 256, 512);
    ctx.fillStyle = P.espresso;
    ctx.font = 'bold 20px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('TOKO BERKAH', 128, 44);
    ctx.font = '13px monospace';
    ctx.fillText('KASIR 01  •  14:36', 128, 68);
    ctx.textAlign = 'left';
    [['Beras 5kg', '74.000'], ['Minyak 2L', '38.500'], ['Gula Pasir', '18.000'], ['Telur 1kg', '29.000']].forEach(([n, p], i) => {
      ctx.font = '14px monospace';
      ctx.fillText(n, 20, 120 + i * 34);
      ctx.textAlign = 'right';
      ctx.fillText(p, 236, 120 + i * 34);
      ctx.textAlign = 'left';
    });
    ctx.font = 'bold 17px monospace';
    ctx.fillText('TOTAL', 20, 290);
    ctx.textAlign = 'right';
    ctx.fillText('159.500', 236, 290);
    for (let x = 44; x < 212; x += 6) ctx.fillRect(x, 330, (x * 7) % 5 === 0 ? 4 : 2, 60);
  });

const lcdTex = () =>
  canvasTex(256, 96, (ctx) => {
    ctx.fillStyle = P.lcdBg;
    ctx.fillRect(0, 0, 256, 96);
    ctx.fillStyle = '#1B241A';
    ctx.font = 'bold 48px monospace';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText('159500', 234, 52);
  });

const clockTex = () =>
  canvasTex(512, 512, (ctx) => {
    ctx.fillStyle = P.paper;
    ctx.beginPath();
    ctx.arc(256, 256, 248, 0, Math.PI * 2);
    ctx.fill();
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * Math.PI * 2;
      const r0 = i % 5 === 0 ? 192 : 216;
      ctx.strokeStyle = P.espresso;
      ctx.lineWidth = i % 5 === 0 ? 12 : 4;
      ctx.beginPath();
      ctx.moveTo(256 + Math.cos(a) * r0, 256 + Math.sin(a) * r0);
      ctx.lineTo(256 + Math.cos(a) * 232, 256 + Math.sin(a) * 232);
      ctx.stroke();
    }
  });

const STARTUP = ['Update Helper', 'Toolbar Promo', 'Cloud Sync Lama', 'Printer Agent Ganda', 'Antivirus Kedua', 'Kasir POS'];
const ITEMS_A: [string, number][] = [['Beras Ramos 5kg', 74000], ['Minyak Goreng 2L', 38500], ['Gula Pasir 1kg', 18000], ['Telur Ayam 1kg', 29000]];
const ITEMS_B: [string, number][] = [['Kopi Bubuk 200g', 21000], ['Susu UHT 1L', 19500], ['Roti Tawar', 16000]];
const rp = (n: number) => n.toLocaleString('id-ID');

function drawScreen(c: HTMLCanvasElement, f: number) {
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

  if (f < 116) {
    ctx.fillText('PENATAAN SISTEM  —  Kasir 01', 26, 29);
    ctx.fillStyle = '#FAF6EE';
    ctx.fillRect(24, 82, 560, h - 108);
    ctx.fillRect(608, 82, w - 632, h - 108);
    ctx.fillStyle = P.espresso;
    ctx.font = 'bold 20px monospace';
    ctx.fillText('PROGRAM SAAT STARTUP', 48, 116);
    ctx.fillText('KONDISI', 632, 116);
    STARTUP.forEach((name, i) => {
      const y = 170 + i * 62;
      const on = i === STARTUP.length - 1 || f < TOGGLE_FRAMES[i];
      ctx.fillStyle = on ? P.espresso : '#9B8F7E';
      ctx.font = '22px Inter, sans-serif';
      ctx.fillText(name, 48, y);
      ctx.fillStyle = on ? P.terracotta : '#CFC3B0';
      ctx.beginPath();
      ctx.roundRect(470, y - 16, 72, 32, 16);
      ctx.fill();
      ctx.fillStyle = P.paper;
      ctx.beginPath();
      ctx.arc(on ? 526 : 486, y, 12, 0, Math.PI * 2);
      ctx.fill();
    });
    const bars: [string, number][] = [
      ['DISK C:', interpolate(f, [74, 108], [94, 46], clamp)],
      ['RAM', interpolate(f, [80, 110], [88, 36], clamp)],
      ['SUHU CPU', interpolate(f, [40, 100], [91, 58], clamp)],
    ];
    bars.forEach(([label, v], i) => {
      const y = 170 + i * 120;
      ctx.fillStyle = P.espresso;
      ctx.font = 'bold 20px monospace';
      ctx.fillText(label, 632, y);
      ctx.textAlign = 'right';
      ctx.fillText(`${Math.round(v)}${i === 2 ? '°C' : '%'}`, w - 48, y);
      ctx.textAlign = 'left';
      ctx.fillStyle = '#DFD5C6';
      ctx.fillRect(632, y + 26, w - 680, 30);
      ctx.fillStyle = v > 75 ? P.terracotta : P.espresso;
      ctx.fillRect(632, y + 26, ((w - 680) * v) / 100, 30);
    });
    return;
  }

  if (f < 123) {
    ctx.fillText('KASIR POS v2.4', 26, 29);
    const p = interpolate(f, [116, 122], [0, 1], clamp);
    ctx.fillStyle = '#DFD5C6';
    ctx.fillRect(212, 290, 600, 30);
    ctx.fillStyle = P.terracotta;
    ctx.fillRect(212, 290, 600 * p, 30);
    return;
  }

  ctx.fillText('KASIR POS v2.4  —  Siap', 26, 29);
  const second = f >= 178;
  const items = second ? ITEMS_B : ITEMS_A;
  const start = second ? 180 : 124;
  const shown = Math.max(0, Math.min(items.length, Math.floor((f - start) / 3) + 1));
  const printed = second ? f >= 208 : f >= 146;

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
  items.slice(0, shown).forEach(([n, v], i) => {
    const y = 162 + i * 56;
    ctx.textAlign = 'left';
    ctx.font = '22px Inter, sans-serif';
    ctx.fillText(n, 44, y);
    ctx.textAlign = 'right';
    ctx.font = '21px monospace';
    ctx.fillText(rp(v), 600, y);
  });
  const total = items.slice(0, shown).reduce((a, [, v]) => a + v, 0);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#6B6257';
  ctx.font = 'bold 18px monospace';
  ctx.fillText('TOTAL TAGIHAN', 674, 128);
  ctx.fillStyle = P.espresso;
  ctx.font = 'bold 52px monospace';
  ctx.fillText(rp(total), 674, 190);
  ctx.fillStyle = printed ? P.terracotta : P.espresso;
  ctx.fillRect(674, 410, w - 726, 82);
  ctx.fillStyle = P.paper;
  ctx.font = 'bold 26px Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(printed ? 'STRUK TERCETAK ✓' : 'CETAK STRUK', 674 + (w - 726) / 2, 452);

  const cx = interpolate(f, [123, 140, 144, 170, 200, 206, 235], [500, 820, 820, 600, 820, 820, 700], clamp);
  const cy = interpolate(f, [123, 140, 144, 170, 200, 206, 235], [300, 450, 450, 300, 450, 450, 380], clamp);
  const click = CLICKS.find((k) => f >= k && f < k + 8);
  if (click !== undefined) {
    const t = (f - click) / 8;
    ctx.strokeStyle = P.terracotta;
    ctx.globalAlpha = 1 - t;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, cy, 10 + t * 36, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
  ctx.save();
  ctx.translate(cx, cy);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 42);
  ctx.lineTo(11, 32);
  ctx.lineTo(20, 50);
  ctx.lineTo(27, 46);
  ctx.lineTo(18, 28);
  ctx.lineTo(32, 28);
  ctx.closePath();
  ctx.fillStyle = P.espresso;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = P.paper;
  ctx.stroke();
  ctx.restore();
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

const DUST: { p: V3; s: V3; dark?: boolean; at: number }[] = [
  { p: [-0.042, 0.30, -0.04], s: [0.45, 1.35, 1.45], at: 38 },
  { p: [-0.028, 0.34, -0.01], s: [0.55, 0.85, 0.95], dark: true, at: 36 },
  { p: [0.03, 0.25, -0.08], s: [1.1, 0.7, 1.2], at: 44 },
  { p: [0.04, 0.215, 0.01], s: [1.5, 0.45, 1.9], at: 48 },
  { p: [-0.01, 0.22, 0.155], s: [1.3, 1.8, 0.6], at: 52 },
  { p: [0.01, 0.048, 0.02], s: [2.1, 0.48, 1.65], dark: true, at: 58 },
];

const PcTower: React.FC<{ f: number }> = ({ f }) => {
  const front = useMemo(pcFrontTex, []);
  const mobo = useMemo(moboTex, []);
  const openT = interpolate(f, [68, 92], [1, 0], { ...clamp, easing: ease });
  const fan = f * interpolate(f, [36, 66], [0.05, 0.5], clamp);
  const clean = f > 66;
  const ring = interpolate(f, [6, 14, 32, 38], [0, 1, 1, 0], clamp);
  const brushIn = interpolate(f, [30, 36, 64, 70], [0, 1, 1, 0], { ...clamp, easing: ease });
  const by = interpolate(f, [36, 42, 48, 54, 60, 66], [0.34, 0.30, 0.24, 0.20, 0.08, 0.06], clamp);
  const bz = interpolate(f, [36, 42, 48, 54, 60, 66], [-0.02, -0.05, -0.06, 0.12, 0.02, 0.02], clamp) + Math.sin(f * 1.1) * 0.012;

  return (
    <group position={[0.70, TOP, 0.06]} rotation={[0, Math.PI - 0.30, 0]}>
      <Box s={[0.24, 0.018, 0.40]} p={[0, 0.024, 0]} c={P.espresso} metal={0.25} />
      <Box s={[0.246, 0.018, 0.406]} p={[0, 0.468, 0]} c="#4A433C" rough={0.44} metal={0.3} />
      <Box s={[0.018, 0.44, 0.40]} p={[0.111, 0.246, 0]} c={P.espresso} metal={0.25} />
      <Box s={[0.24, 0.44, 0.018]} p={[0, 0.246, -0.191]} c={P.graphite} metal={0.3} />
      <Box s={[0.24, 0.44, 0.024]} p={[0, 0.246, 0.192]} c="#342F2A" metal={0.22} />
      <mesh position={[0, 0.246, 0.205]}>
        <planeGeometry args={[0.228, 0.432]} />
        <meshStandardMaterial map={front} roughness={0.62} metalness={0.2} />
      </mesh>
      <mesh position={[0.072, 0.402, 0.211]}>
        <sphereGeometry args={[0.006, 12, 12]} />
        <meshStandardMaterial color={P.terracotta} emissive={P.terracotta} emissiveIntensity={clean ? 0.8 : Math.floor(f / 4) % 2 === 0 ? 1.5 : 0.2} />
      </mesh>
      <mesh position={[0.095, 0.275, -0.025]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[0.29, 0.29]} />
        <meshStandardMaterial map={mobo} roughness={0.68} />
      </mesh>
      <group position={[0.048, 0.305, -0.045]}>
        {[-0.042, -0.021, 0, 0.021, 0.042].map((z) => (
          <Box key={z} s={[0.072, 0.108, 0.006]} p={[0.006, 0, z]} c="#A9A399" rough={0.35} metal={0.65} shadow={false} />
        ))}
        <group position={[-0.032, 0, 0]}>
          <Box s={[0.018, 0.108, 0.108]} c={P.espresso} />
          <group position={[-0.009, 0, 0]} rotation={[fan, 0, 0]}>
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <group key={i} rotation={[(i / 6) * Math.PI * 2, 0, 0]}>
                <Box s={[0.008, 0.042, 0.014]} p={[0, 0.028, 0]} r={[0, 0.35, 0]} c={P.terracotta} shadow={false} />
              </group>
            ))}
          </group>
        </group>
        {ring > 0.01 && (
          <mesh position={[-0.05, 0, 0]} rotation={[0, Math.PI / 2, 0]} scale={ring}>
            <torusGeometry args={[0.078, 0.005, 8, 40]} />
            <meshStandardMaterial color={P.terracotta} roughness={0.5} />
          </mesh>
        )}
      </group>
      <Box s={[0.028, 0.115, 0.010]} p={[0.076, 0.305, 0.048]} c={P.espresso} />
      <Box s={[0.028, 0.115, 0.010]} p={[0.076, 0.305, 0.068]} c={P.espresso} />
      <Box s={[0.10, 0.018, 0.22]} p={[0.046, 0.195, -0.04]} c={P.graphite} metal={0.3} />
      <Box s={[0.16, 0.088, 0.15]} p={[0.02, 0.076, -0.10]} c="#2E2A25" metal={0.28} />
      <Box s={[0.16, 0.11, 0.10]} p={[0.02, 0.09, 0.12]} c={P.metal} rough={0.48} metal={0.45} />
      <Cable pts={[[0.02, 0.12, -0.02], [-0.03, 0.20, 0.06], [0.06, 0.27, 0.09]]} r={0.008} />
      <Cable pts={[[0.04, 0.11, 0.02], [-0.01, 0.14, 0.09], [0.02, 0.14, 0.12]]} r={0.007} c={P.terracotta} />

      {DUST.map((d, i) => {
        const k = interpolate(f, [d.at, d.at + 6], [1, 0], clamp);
        if (k <= 0.02) return null;
        return (
          <mesh key={i} position={[d.p[0] - (1 - k) * 0.06, d.p[1] - (1 - k) * 0.05, d.p[2]]} scale={[d.s[0] * k, d.s[1] * k, d.s[2] * k]}>
            <dodecahedronGeometry args={[0.04, 1]} />
            <meshStandardMaterial color={d.dark ? P.dustDark : P.dust} roughness={0.98} transparent opacity={0.9 * k} />
          </mesh>
        );
      })}

      {brushIn > 0.01 && (
        <group position={[interpolate(brushIn, [0, 1], [-0.42, -0.15]), by, bz]} rotation={[0.18, 0.28, -1.28]}>
          <mesh position={[0, 0.14, 0]} castShadow>
            <cylinderGeometry args={[0.014, 0.018, 0.20, 14]} />
            <meshStandardMaterial color={P.walnut} roughness={0.68} />
          </mesh>
          <Box s={[0.056, 0.032, 0.018]} p={[0, 0.026, 0]} c={P.metal} metal={0.6} rough={0.35} />
          <Box s={[0.062, 0.072, 0.020]} p={[0, -0.026, 0]} c={P.paper} rough={0.96} />
        </group>
      )}

      <group position={[-0.121 - openT * 0.12, 0.246 - openT * 0.04, openT * 0.56]} rotation={[0, openT * 0.42, openT * 0.06]}>
        <Box s={[0.014, 0.436, 0.394]} c="#342F2A" rough={0.54} metal={0.22} />
        <Box s={[0.008, 0.24, 0.24]} p={[-0.008, 0, -0.02]} c="#23201C" rough={0.82} shadow={false} />
      </group>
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
    t.anisotropy = 4;
    return { canvas: c, tex: t };
  }, []);
  drawScreen(canvas, f);
  tex.needsUpdate = true;
  return (
    <group position={[0.04, TOP, 0.08]} rotation={[0, Math.PI - 0.10, 0]}>
      <Box s={[0.28, 0.018, 0.21]} p={[0, 0.009, -0.02]} c={P.graphite} rough={0.45} metal={0.35} />
      <Box s={[0.075, 0.26, 0.042]} p={[0, 0.15, -0.06]} r={[0.16, 0, 0]} c={P.graphite} rough={0.42} metal={0.4} />
      <Box s={[0.14, 0.12, 0.05]} p={[0, 0.30, -0.035]} c={P.espresso} />
      <group position={[0, 0.38, 0]} rotation={[-0.08, 0, 0]}>
        <Box s={[0.68, 0.43, 0.036]} p={[0, 0, -0.008]} c={P.espresso} rough={0.48} metal={0.18} />
        <Box s={[0.48, 0.29, 0.034]} p={[0, -0.01, -0.038]} c={P.graphite} />
        <mesh position={[0, 0.014, 0.0115]}>
          <planeGeometry args={[0.635, 0.38]} />
          <meshBasicMaterial map={tex} toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
};

const Keyboard: React.FC = () => (
  <group position={[0.04, TOP, -0.22]} rotation={[0, Math.PI - 0.08, 0]}>
    <group rotation={[0.06, 0, 0]}>
      <Box s={[0.47, 0.024, 0.165]} p={[0, 0.014, 0]} c={P.espresso} />
      {[-0.048, -0.022, 0.004, 0.030].map((z, ri) =>
        Array.from({ length: 11 }).map((_, ci) => (
          <Box key={`${ri}_${ci}`} s={[0.022, 0.013, 0.020]} p={[-0.205 + ci * 0.0285, 0.030, z]} c={ri === 2 && ci === 10 ? P.terracotta : '#D9D0C1'} shadow={false} />
        ))
      )}
      <Box s={[0.165, 0.013, 0.020]} p={[-0.048, 0.030, 0.056]} c="#D9D0C1" shadow={false} />
    </group>
  </group>
);

const Calculator: React.FC = () => {
  const lcd = useMemo(lcdTex, []);
  return (
    <group position={[0.42, TOP, -0.18]} rotation={[0, Math.PI - 0.22, 0]}>
      <Box s={[0.148, 0.028, 0.20]} p={[0, 0.014, 0]} c={P.graphite} />
      <group position={[0, 0.044, -0.062]} rotation={[0.48, 0, 0]}>
        <Box s={[0.146, 0.026, 0.072]} c={P.espresso} />
        <mesh position={[0, 0.014, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.118, 0.044]} />
          <meshStandardMaterial map={lcd} roughness={0.35} />
        </mesh>
      </group>
      {[0, 1, 2, 3].map((r) =>
        [0, 1, 2, 3].map((c) => (
          <Box key={`${r}_${c}`} s={[0.024, 0.012, 0.020]} p={[-0.045 + c * 0.03, 0.032, -0.008 + r * 0.028]} c={r === 3 && c === 3 ? P.terracotta : '#DDD4C5'} shadow={false} />
        ))
      )}
    </group>
  );
};

const Printer: React.FC<{ f: number }> = ({ f }) => {
  const tex = useMemo(receiptTex, []);
  const len = f < 176 ? interpolate(f, [146, 156], [0.02, 0.17], clamp) : interpolate(f, [208, 218], [0.02, 0.17], clamp);
  return (
    <group position={[-0.64, TOP, 0.06]} rotation={[0, Math.PI + 0.16, 0]}>
      <Box s={[0.19, 0.11, 0.24]} p={[0, 0.055, 0]} c={P.espresso} rough={0.52} metal={0.18} />
      <Box s={[0.182, 0.072, 0.18]} p={[0, 0.144, -0.024]} c={P.graphite} />
      <Box s={[0.145, 0.012, 0.018]} p={[0, 0.112, 0.078]} c="#161412" />
      <Box s={[0.026, 0.010, 0.026]} p={[0.062, 0.114, 0.098]} c={P.terracotta} shadow={false} />
      <mesh position={[0, 0.12 + len * 0.42, 0.088 + len * 0.16]} rotation={[-0.45, 0, 0]} castShadow>
        <planeGeometry args={[0.115, len]} />
        <meshStandardMaterial map={tex} side={THREE.DoubleSide} roughness={0.9} />
      </mesh>
    </group>
  );
};

const Basket: React.FC<{ p: V3; ry?: number }> = ({ p, ry = 0 }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <Box s={[0.32, 0.02, 0.23]} p={[0, 0.01, 0]} c={P.terracotta} />
    <Box s={[0.32, 0.14, 0.018]} p={[0, 0.08, 0.106]} c={P.terracotta} />
    <Box s={[0.32, 0.14, 0.018]} p={[0, 0.08, -0.106]} c={P.terracotta} />
    <Box s={[0.018, 0.14, 0.23]} p={[-0.151, 0.08, 0]} c={P.terracotta} />
    <Box s={[0.018, 0.14, 0.23]} p={[0.151, 0.08, 0]} c={P.terracotta} />
    <Box s={[0.11, 0.19, 0.08]} p={[-0.07, 0.105, -0.01]} c={P.paper} />
    <Box s={[0.09, 0.14, 0.09]} p={[0.06, 0.08, 0.02]} c="#6E7866" />
  </group>
);

const Person: React.FC<{
  p: V3;
  ry: number;
  shirt: string;
  f: number;
  apron?: boolean;
  basket?: boolean;
  walk?: number;
  arm?: number;
  headYaw?: number;
}> = ({ p, ry, shirt, f, apron, basket, walk = 0, arm = 0, headYaw = 0 }) => {
  const bob = Math.abs(Math.sin(f * 0.5)) * 0.025 * walk;
  const step = Math.sin(f * 0.5) * 0.35 * walk;
  return (
    <group position={[p[0], p[1] + bob, p[2]]} rotation={[0, ry, 0]} scale={0.94}>
      {[-0.088, 0.088].map((x, i) => (
        <group key={x} position={[x, 0.84, 0]} rotation={[i === 0 ? step : -step, 0, 0]}>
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
          <capsuleGeometry args={[0.115, 0.20, 10, 18]} />
          <meshStandardMaterial color={shirt} roughness={0.86} />
        </mesh>
        {apron && <Box s={[0.28, 0.54, 0.038]} p={[0, 0.18, 0.145]} c={P.espresso} />}
        {[-0.19, 0.19].map((x, i) => (
          <group key={x} position={[x, 0.47, 0]} rotation={[basket ? -0.68 : -0.1 - arm * (i === 0 ? 1 : 0.4) - (i === 0 ? -step : step) * 0.6, 0, x < 0 ? 0.08 : -0.08]}>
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
        {basket && (
          <group position={[0, 0.14, 0.30]} scale={0.78}>
            <Basket p={[0, 0, 0]} />
          </group>
        )}
        <mesh position={[0, 0.59, 0]}>
          <cylinderGeometry args={[0.05, 0.056, 0.1, 14]} />
          <meshStandardMaterial color="#CFAF8F" roughness={0.74} />
        </mesh>
        <group position={[0, 0.72, 0]} rotation={[0, headYaw, 0]}>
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
};

const Clock: React.FC<{ f: number }> = ({ f }) => {
  const face = useMemo(clockTex, []);
  return (
    <group position={[-0.95, 2.48, 4.78]} rotation={[0, Math.PI, 0]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.42, 0.44, 0.08, 36]} />
        <meshStandardMaterial color={P.espresso} roughness={0.5} />
      </mesh>
      <mesh position={[0, 0, 0.042]}>
        <circleGeometry args={[0.37, 36]} />
        <meshStandardMaterial map={face} roughness={0.85} />
      </mesh>
      <group position={[0, 0, 0.05]} rotation={[0, 0, -1.25]}>
        <Box s={[0.024, 0.19, 0.008]} p={[0, 0.08, 0]} c={P.espresso} shadow={false} />
      </group>
      <group position={[0, 0, 0.056]} rotation={[0, 0, -1.9]}>
        <Box s={[0.016, 0.27, 0.008]} p={[0, 0.12, 0]} c={P.espresso} shadow={false} />
      </group>
      <group position={[0, 0, 0.062]} rotation={[0, 0, -(f * 0.012)]}>
        <Box s={[0.008, 0.30, 0.008]} p={[0, 0.13, 0]} c={P.terracotta} shadow={false} />
      </group>
    </group>
  );
};

const KEYS = [0, 30, 62, 98, 148, 196, 204, KOMPUTER_LEMOT_S4_DURATION - 8, KOMPUTER_LEMOT_S4_DURATION];
const CAM = {
  x: [1.54, 1.36, 1.36, 0.02, 0.03, -0.10, -0.10, 0.18, 0.18],
  y: [1.31, 1.28, 1.28, 1.36, 1.33, 2.05, 2.02, 1.74, 1.74],
  z: [0.14, 0.12, 0.12, -1.40, -1.22, -3.70, -3.55, -2.68, -2.68],
  tx: [0.68, 0.68, 0.68, 0.04, 0.04, 0.06, 0.06, 0.18, 0.18],
  ty: [1.16, 1.16, 1.16, 1.27, 1.27, 1.30, 1.28, 1.18, 1.18],
  tz: [0.06, 0.06, 0.06, 0.08, 0.08, 0.50, 0.44, 0.06, 0.06],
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
  const q = interpolate(f, [160, 200], [0, 1], { ...clamp, easing: ease });
  const walking = q > 0 && q < 1 ? 1 : 0;
  const lerp = (a: V3, b: V3): V3 => [a[0] + (b[0] - a[0]) * q, 0, a[2] + (b[2] - a[2]) * q];
  const turn = interpolate(f, [202, 222], [0, 1], { ...clamp, easing: ease });

  return (
    <>
      <color attach="background" args={[P.putty]} />
      <fog attach="fog" args={[P.putty, 9.5, 19]} />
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
      <directionalLight position={[2.4, 2.4, -1.4]} intensity={0.6} color="#F7EFE2" />
      <directionalLight position={[1.8, 2.6, -4.5]} intensity={0.45} color="#F7EFE2" />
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
      <Clock f={f} />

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

      <Box s={[0.055, 0.004, 2.3]} p={[0.1, 0.002, 1.98]} c={P.terracotta} shadow={false} />
      {[1.32, 3.05].map((z) => (
        <group key={z} position={[-1.18, 0, z]}>
          <mesh position={[0, 0.018, 0]}>
            <cylinderGeometry args={[0.14, 0.15, 0.036, 20]} />
            <meshStandardMaterial color={P.espresso} roughness={0.45} metalness={0.4} />
          </mesh>
          <mesh position={[0, 0.4, 0]}>
            <cylinderGeometry args={[0.022, 0.022, 0.76, 14]} />
            <meshStandardMaterial color={P.graphite} roughness={0.35} metalness={0.5} />
          </mesh>
        </group>
      ))}
      <Box s={[0.018, 0.042, 1.73]} p={[-1.18, 0.7, 2.185]} c={P.espresso} />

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
      <Box s={[0.52, 0.105, 0.42]} p={[0.04, 0.785, -0.18]} c={P.espresso} rough={0.48} metal={0.35} />

      <PcTower f={f} />
      <Monitor f={f} />
      <Keyboard />
      <Calculator />
      <Printer f={f} />
      <Box s={[0.18, 0.005, 0.17]} p={[-0.29, TOP + 0.0025, -0.22]} c={P.espresso} shadow={false} />
      <mesh position={[-0.29, TOP + 0.016 + (CLICKS.some((k) => f >= k && f < k + 3) ? -0.004 : 0), -0.22]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 1, 0.52]}>
        <capsuleGeometry args={[0.028, 0.046, 8, 14]} />
        <meshStandardMaterial color={P.graphite} roughness={0.42} />
      </mesh>
      <Basket p={[-0.9, TOP, 0.24]} ry={-0.32} />
      <Cable pts={[[0.08, TOP + 0.24, 0.15], [0.26, TOP + 0.08, 0.28], [0.52, TOP + 0.03, 0.3], [0.68, TOP + 0.16, 0.26]]} r={0.011} />
      <Cable pts={[[-0.56, TOP + 0.04, 0.1], [-0.42, TOP + 0.012, 0.31], [0.38, TOP + 0.012, 0.35], [0.68, TOP + 0.07, 0.28]]} r={0.008} />

      <Person
        p={[-0.95, 0, -0.72]}
        ry={0.35 + turn * (Math.PI - 0.6)}
        shirt={P.paper}
        apron
        arm={f > 120 && f < 200 ? 0.35 + Math.sin(f * 0.3) * 0.1 : 0.1}
        f={f}
      />
      <Person p={lerp([0.64, 0, 1.48], [1.85, 0, 1.05])} ry={Math.PI - 0.18 - q * 1.2} shirt={P.queueA} basket walk={walking} f={f} />
      <Person p={lerp([0.08, 0, 2.26], [0.64, 0, 1.48])} ry={Math.PI - 0.06} shirt={P.queueB} walk={walking} f={f} />
      <Person p={lerp([-0.48, 0, 3.04], [0.08, 0, 2.26])} ry={Math.PI + 0.1} shirt={P.queueC} basket walk={walking} f={f} />
    </>
  );
};

export const Scene4PerawatanHasil: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: P.putty }}>
      <Audio src={staticFile('audio/vo/voiceover-scene4.mp3')} volume={1} />
      <SfxCue frame={8} sfx="click-select" volume={0.26} />
      <SfxCue frame={36} sfx="transition-swipe" volume={0.24} />
      {TOGGLE_FRAMES.map((k) => (
        <SfxCue key={k} frame={k} sfx="toggle-off" volume={0.2} />
      ))}
      {CLICKS.map((k) => (
        <SfxCue key={k} frame={k} sfx="click-soft" volume={0.26} />
      ))}
      <SfxCue frame={122} sfx="pop-in" volume={0.22} />
      <SfxCue frame={146} sfx="confirm-chime" volume={0.2} />
      <SfxCue frame={160} sfx="transition-whoosh-soft" volume={0.22} />
      <SfxCue frame={208} sfx="confirm-chime" volume={0.16} />

      <ThreeCanvas
        width={KOMPUTER_LEMOT_S4_WIDTH}
        height={KOMPUTER_LEMOT_S4_HEIGHT}
        shadows
        camera={{ fov: 50, near: 0.05, far: 45, position: [1.54, 1.31, 0.14] }}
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
      <BottomSubtitleBar words={SCENE4_WORDS} stylePreset={STYLE} fontSize={40} bottomOffset={320} maxWordsPerLine={6} />
    </AbsoluteFill>
  );
};
