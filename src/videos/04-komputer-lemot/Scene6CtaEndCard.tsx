import React, { useMemo } from 'react';
import * as THREE from 'three';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import { AbsoluteFill, Audio, Easing, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import {
  BottomSubtitleBar,
  BrandLogo,
  CustomSVGIcon,
  MotionStylePreset,
  SfxCue,
  STYLES_CATALOG,
  WordItem,
} from '../../lib/motion-craft';

export const KOMPUTER_LEMOT_S6_FPS = 30;
export const KOMPUTER_LEMOT_S6_WIDTH = 1080;
export const KOMPUTER_LEMOT_S6_HEIGHT = 1920;
export const KOMPUTER_LEMOT_S6_DURATION = Math.round((6.792 + 1.0) * KOMPUTER_LEMOT_S6_FPS);

const P = {
  putty: '#E6DDD0',
  walnut: '#8E623B',
  walnutDark: '#694526',
  espresso: '#26211C',
  graphite: '#3A3530',
  paper: '#F4EFE6',
  terracotta: '#C84B31',
  terracottaBright: '#E46346',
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

export const SCENE6_WORDS: WordItem[] = [
  { text: 'Perusahaan', startMs: 112, endMs: 662, role: 'keyword' },
  { text: 'atau', startMs: 662, endMs: 837 },
  { text: 'usahamu', startMs: 838, endMs: 1250, role: 'keyword' },
  { text: 'butuh', startMs: 1250, endMs: 1488 },
  { text: 'bantuan,', startMs: 1488, endMs: 2100 },
  { text: 'konsultasi', startMs: 2438, endMs: 2988, role: 'keyword' },
  { text: 'dulu', startMs: 2988, endMs: 3163 },
  { text: 'gratis', startMs: 3162, endMs: 3550, role: 'keyword' },
  { text: 'di', startMs: 3550, endMs: 3625 },
  { text: 'website', startMs: 3625, endMs: 4000, role: 'keyword' },
  { text: 'moheftech', startMs: 4000, endMs: 4562, role: 'keyword' },
  { text: 'atau', startMs: 4562, endMs: 4787 },
  { text: 'sosial', startMs: 4788, endMs: 5200 },
  { text: 'media', startMs: 5200, endMs: 5488 },
  { text: 'kami.', startMs: 5488, endMs: 5938 },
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

const posReadyTex = () =>
  canvasTex(512, 306, (ctx) => {
    ctx.fillStyle = '#EFE9DE';
    ctx.fillRect(0, 0, 512, 306);
    ctx.fillStyle = P.espresso;
    ctx.fillRect(0, 0, 512, 34);
    ctx.fillStyle = P.paper;
    ctx.font = 'bold 15px Inter, sans-serif';
    ctx.fillText('KASIR POS v2.4  —  Siap', 16, 22);
    ctx.fillStyle = '#FAF6EE';
    ctx.fillRect(16, 50, 290, 236);
    ctx.fillRect(322, 50, 174, 236);
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = '#DFD5C6';
      ctx.fillRect(30, 70 + i * 44, 250, 20);
    }
    ctx.fillStyle = P.terracotta;
    ctx.fillRect(338, 224, 142, 42);
    ctx.fillStyle = P.paper;
    ctx.font = 'bold 14px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('LANCAR ✓', 409, 250);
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

const tabletTex = () =>
  canvasTex(256, 320, (ctx) => {
    ctx.fillStyle = '#F2ECE2';
    ctx.fillRect(0, 0, 256, 320);
    ctx.fillStyle = P.espresso;
    ctx.fillRect(0, 0, 256, 34);
    ctx.fillStyle = P.paper;
    ctx.font = 'bold 13px Inter, sans-serif';
    ctx.fillText('KOMENTAR', 14, 22);
    ctx.fillStyle = '#FAF6EE';
    ctx.fillRect(14, 48, 228, 52);
    ctx.fillRect(14, 112, 228, 52);
    ctx.fillStyle = '#F6E7E2';
    ctx.fillRect(14, 176, 228, 52);
    ctx.fillStyle = P.terracotta;
    ctx.fillRect(184, 260, 58, 38);
  });

const standCardTex = () =>
  canvasTex(256, 160, (ctx) => {
    ctx.fillStyle = P.paper;
    ctx.fillRect(0, 0, 256, 160);
    ctx.fillStyle = P.terracotta;
    ctx.fillRect(0, 0, 256, 14);
    ctx.fillStyle = P.espresso;
    ctx.font = 'bold 24px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('MOHEF TECH', 128, 78);
    ctx.fillStyle = P.terracotta;
    ctx.fillRect(88, 108, 80, 4);
  });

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

const Person: React.FC<{
  p: V3;
  ry: number;
  shirt: string;
  f: number;
  apron?: boolean;
  walk?: number;
  arm?: number;
}> = ({ p, ry, shirt, f, apron, walk = 0, arm = 0 }) => {
  const bob = Math.abs(Math.sin(f * 0.45)) * 0.022 * walk;
  const step = Math.sin(f * 0.45) * 0.32 * walk;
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
          <capsuleGeometry args={[0.115, 0.2, 10, 18]} />
          <meshStandardMaterial color={shirt} roughness={0.86} />
        </mesh>
        {apron && <Box s={[0.28, 0.54, 0.038]} p={[0, 0.18, 0.145]} c={P.espresso} />}
        {[-0.19, 0.19].map((x, i) => (
          <group key={x} position={[x, 0.47, 0]} rotation={[-0.12 - (i === 0 ? arm : 0) - (i === 0 ? -step : step) * 0.5, 0, x < 0 ? 0.08 : -0.08]}>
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
};

const Rig: React.FC<{ f: number }> = ({ f }) => {
  const { camera } = useThree();
  const t = interpolate(f, [36, 84], [0, 1], { ...clamp, easing: ease });
  camera.position.set(
    interpolate(t, [0, 1], [-0.14, 0.0]),
    interpolate(t, [0, 1], [1.96, 2.52]),
    interpolate(t, [0, 1], [-3.48, -1.95])
  );
  camera.lookAt(
    interpolate(t, [0, 1], [0.02, 0.0]),
    interpolate(t, [0, 1], [1.26, 2.66]),
    interpolate(t, [0, 1], [0.38, 4.78])
  );
  return null;
};

const World: React.FC<{ f: number }> = ({ f }) => {
  const wood = useMemo(woodTex, []);
  const floor = useMemo(floorTex, []);
  const front = useMemo(pcFrontTex, []);
  const pos = useMemo(posReadyTex, []);
  const sign = useMemo(wallSignTex, []);
  const tablet = useMemo(tabletTex, []);
  const card = useMemo(standCardTex, []);
  const qWalk = interpolate(f, [4, 72], [0, 1], { ...clamp, easing: ease });
  const walking = qWalk > 0 && qWalk < 1 ? 1 : 0;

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

      <group position={[0.70, TOP, 0.06]} rotation={[0, Math.PI - 0.28, 0]}>
        <Box s={[0.24, 0.45, 0.40]} p={[0, 0.24, 0]} c="#342F2A" rough={0.54} metal={0.22} />
        <Box s={[0.246, 0.016, 0.406]} p={[0, 0.468, 0]} c="#4A433C" />
        <mesh position={[0, 0.24, 0.201]}>
          <planeGeometry args={[0.228, 0.436]} />
          <meshStandardMaterial map={front} roughness={0.62} metalness={0.2} />
        </mesh>
      </group>

      <group position={[0.04, TOP, 0.08]} rotation={[0, Math.PI - 0.10, 0]}>
        <Box s={[0.28, 0.018, 0.21]} p={[0, 0.009, -0.02]} c={P.graphite} />
        <Box s={[0.075, 0.26, 0.042]} p={[0, 0.15, -0.06]} r={[0.16, 0, 0]} c={P.graphite} />
        <group position={[0, 0.38, 0]} rotation={[-0.08, 0, 0]}>
          <Box s={[0.68, 0.43, 0.036]} p={[0, 0, -0.008]} c={P.espresso} />
          <mesh position={[0, 0.014, 0.0115]}>
            <planeGeometry args={[0.635, 0.38]} />
            <meshBasicMaterial map={pos} toneMapped={false} />
          </mesh>
        </group>
      </group>

      <Box s={[0.45, 0.022, 0.15]} p={[0.04, TOP + 0.011, -0.22]} r={[0, Math.PI - 0.08, 0]} c={P.espresso} />
      <Box s={[0.19, 0.11, 0.24]} p={[-0.64, TOP + 0.055, 0.06]} r={[0, Math.PI + 0.16, 0]} c={P.espresso} />

      <group position={[0.50, TOP, -0.14]} rotation={[0, Math.PI - 0.28, 0]}>
        <Box s={[0.35, 0.014, 0.24]} p={[0, 0.007, 0]} c={P.graphite} />
        <group position={[0, 0.016, -0.118]} rotation={[-0.30, 0, 0]}>
          <Box s={[0.35, 0.23, 0.010]} p={[0, 0.115, 0]} c={P.espresso} />
          <mesh position={[0, 0.118, 0.006]}>
            <planeGeometry args={[0.32, 0.20]} />
            <meshBasicMaterial color={P.paper} toneMapped={false} />
          </mesh>
        </group>
      </group>

      <group position={[-0.24, TOP, -0.17]} rotation={[0, Math.PI + 0.16, 0]}>
        <Box s={[0.13, 0.022, 0.11]} p={[0, 0.011, 0]} c={P.espresso} />
        <mesh position={[0, 0.115, 0]} rotation={[Math.PI / 2 - 0.32, 0, 0]}>
          <cylinderGeometry args={[0.092, 0.092, 0.036, 24]} />
          <meshStandardMaterial color={P.espresso} roughness={0.4} metalness={0.35} />
        </mesh>
      </group>

      <group position={[-0.58, TOP, -0.05]} rotation={[0, Math.PI + 0.24, 0]}>
        <Box s={[0.19, 0.018, 0.16]} p={[0, 0.009, 0]} c={P.graphite} />
        <Box s={[0.06, 0.12, 0.03]} p={[0, 0.07, -0.03]} r={[0.25, 0, 0]} c={P.graphite} />
        <group position={[0, 0.22, 0.01]} rotation={[-0.22, 0, 0]}>
          <Box s={[0.27, 0.34, 0.018]} c={P.espresso} />
          <mesh position={[0, 0, 0.010]}>
            <planeGeometry args={[0.244, 0.31]} />
            <meshBasicMaterial map={tablet} toneMapped={false} />
          </mesh>
        </group>
      </group>

      <group position={[-0.90, TOP, -0.18]} rotation={[0, Math.PI + 0.26, 0]}>
        <Box s={[0.16, 0.018, 0.06]} p={[0, 0.009, 0]} c={P.walnutDark} />
        <group position={[0, 0.065, 0]} rotation={[-0.24, 0, 0]}>
          <Box s={[0.155, 0.10, 0.008]} c={P.paper} />
          <mesh position={[0, 0, 0.005]}>
            <planeGeometry args={[0.15, 0.095]} />
            <meshBasicMaterial map={card} toneMapped={false} />
          </mesh>
        </group>
      </group>

      <Person p={[-1.02, 0, -0.58]} ry={Math.PI - 0.35} shirt={P.paper} f={f} apron arm={0.2} />
      <Person p={[0.64 + qWalk * 1.15, 0, 1.48 - qWalk * 0.4]} ry={Math.PI - 0.18 - qWalk * 1.1} shirt={P.queueA} f={f} walk={walking} />
      <Person p={[0.08 + qWalk * 0.56, 0, 2.26 - qWalk * 0.78]} ry={Math.PI - 0.06} shirt={P.queueB} f={f} walk={walking} />
    </>
  );
};

export const Scene6CtaEndCard: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cardIn = spring({ frame: f - 82, fps, config: { damping: 20, stiffness: 180 } });
  const icon1 = spring({ frame: f - 82, fps, config: { damping: 16, stiffness: 220 } });
  const icon2 = spring({ frame: f - 86, fps, config: { damping: 16, stiffness: 220 } });
  const icon3 = spring({ frame: f - 90, fps, config: { damping: 16, stiffness: 220 } });
  const urlIn = spring({ frame: f - 84, fps, config: { damping: 18, stiffness: 190 } });

  return (
    <AbsoluteFill style={{ backgroundColor: P.putty }}>
      <Audio src={staticFile('audio/vo/voiceover-scene6.mp3')} volume={1} />
      <SfxCue frame={40} sfx="transition-whoosh-soft" volume={0.22} />
      <SfxCue frame={82} sfx="pop-in" volume={0.2} />
      <SfxCue frame={86} sfx="pop-in" volume={0.2} />
      <SfxCue frame={90} sfx="pop-in" volume={0.2} />
      <SfxCue frame={100} sfx="confirm-chime" volume={0.24} />

      <ThreeCanvas
        width={KOMPUTER_LEMOT_S6_WIDTH}
        height={KOMPUTER_LEMOT_S6_HEIGHT}
        shadows
        camera={{ fov: 50, near: 0.05, far: 45, position: [-0.14, 1.96, -3.48] }}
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

      {f >= 82 && (
        <div
          style={{
            position: 'absolute',
            top: 378,
            height: 678,
            left: 110,
            right: 110,
            opacity: cardIn,
            transform: `translate3d(0, ${(1 - cardIn) * 6}px, 0)`,
            backgroundColor: P.paper,
            padding: '20px 24px',
            boxSizing: 'border-box',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            textAlign: 'center',
            pointerEvents: 'none',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 26, marginBottom: 22 }}>
            <div
              style={{
                width: 72,
                height: 72,
                borderRadius: '50%',
                backgroundColor: P.espresso,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transform: `scale(${icon1})`,
              }}
            >
              <CustomSVGIcon name="globe-meridian" size={38} color={P.paper} accentColor={P.terracottaBright} startFrame={82} />
            </div>
            <div
              style={{
                width: 72,
                height: 72,
                borderRadius: '50%',
                backgroundColor: P.espresso,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transform: `scale(${icon2})`,
              }}
            >
              <BrandLogo brand="instagram" size={36} />
            </div>
            <div
              style={{
                width: 72,
                height: 72,
                borderRadius: '50%',
                backgroundColor: P.espresso,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transform: `scale(${icon3})`,
              }}
            >
              <BrandLogo brand="tiktok" size={36} />
            </div>
          </div>

          <div
            style={{
              fontFamily: FONTS.heading,
              fontSize: 58,
              fontWeight: 800,
              letterSpacing: -1.4,
              color: P.espresso,
              lineHeight: 1.05,
            }}
          >
            MOHEF TECH
          </div>

          <div
            style={{
              marginTop: 10,
              fontFamily: FONTS.heading,
              fontSize: 30,
              fontWeight: 700,
              color: '#5C5248',
            }}
          >
            Konsultasi Dulu Gratis
          </div>

          <div style={{ width: 92, height: 4, backgroundColor: P.terracotta, margin: '18px 0' }} />

          <div
            style={{
              fontFamily: FONTS.mono,
              fontSize: 42,
              fontWeight: 800,
              color: P.terracotta,
              letterSpacing: -0.5,
              opacity: urlIn,
              transform: `translate3d(0, ${(1 - urlIn) * 8}px, 0)`,
            }}
          >
            moheftech.pages.dev
          </div>

          <div
            style={{
              marginTop: 18,
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
              fontFamily: FONTS.mono,
              fontSize: 28,
              fontWeight: 700,
              color: P.espresso,
              lineHeight: 1.35,
              opacity: urlIn,
            }}
          >
            <div>Instagram: moheftech</div>
            <div>TikTok: moheftech_</div>
            <div>WhatsApp: 082336744354</div>
          </div>
        </div>
      )}

      <BottomSubtitleBar words={SCENE6_WORDS} stylePreset={STYLE} fontSize={40} bottomOffset={320} maxWordsPerLine={6} />
    </AbsoluteFill>
  );
};
