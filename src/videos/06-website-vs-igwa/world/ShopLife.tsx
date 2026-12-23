import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { spring } from 'remotion';
import { SHOP_PALETTE as P } from './palette';
import { RoundedMesh, SoftMat } from './ShopFurniture';
import { canvasTexture, roundRectPath } from './ShopShell';
import { createCurvedTube, createSoftRadialTexture } from './lowPolyGeo';
import { CHAT_ORIGIN, PARCEL_BASE } from './layout';

type V3 = [number, number, number];
const FONT = '"Avenir Next", "Helvetica Neue", Arial, sans-serif';
const pop = (age: number, damping = 11) =>
  spring({ frame: age, fps: 30, config: { damping, stiffness: 190, mass: 0.7 } });

export type BubbleKind = 'in' | 'order' | 'out';
export interface BubbleSpawn {
  f: number;
  kind: BubbleKind;
  slot: number;
}

const SLOTS: V3[] = [
  [-0.95, 0, 0.15],
  [0.85, 0.1, 0.1],
  [-0.55, 0.25, -0.1],
  [0.6, 0.4, -0.15],
  [-1.05, 0.45, -0.15],
  [1.05, 0.5, 0.05],
  [-0.6, 0.6, 0.2],
  [0.75, 0.7, 0.2],
];
const BUBBLE_LIFE = 90;

const ChatBubble: React.FC<{ kind: BubbleKind; badge: number }> = ({ kind, badge }) => {
  const out = kind === 'out';
  const body = out ? P.slatePine : P.creamLight;
  const ink = out ? P.creamLight : P.slatePine;
  const tailX = out ? 0.22 : -0.22;
  return (
    <group>
      <RoundedMesh size={[0.66, 0.36, 0.12]} radius={0.05} color={body} roughness={0.55} />
      <RoundedMesh
        size={[0.14, 0.14, 0.1]}
        radius={0.04}
        position={[tailX, -0.17, 0]}
        rotation={[0, 0, Math.PI / 4]}
        color={body}
        roughness={0.55}
      />
      {kind === 'order' ? (
        <>
          <RoundedMesh size={[0.16, 0.16, 0.03]} radius={0.03} position={[-0.17, 0, 0.065]} color={P.oakLight} castShadow={false} />
          <RoundedMesh size={[0.08, 0.06, 0.03]} radius={0.02} position={[-0.17, 0, 0.08]} color={P.accent} castShadow={false} />
          <RoundedMesh size={[0.28, 0.045, 0.02]} radius={0.018} position={[0.08, 0.05, 0.065]} color={ink} castShadow={false} />
          <RoundedMesh size={[0.18, 0.045, 0.02]} radius={0.018} position={[0.03, -0.05, 0.065]} color={P.accent} castShadow={false} />
        </>
      ) : (
        <>
          {!out && (
            <mesh position={[-0.2, 0, 0.07]}>
              <sphereGeometry args={[0.06, 14, 12]} />
              <SoftMat color={P.oakMid} />
            </mesh>
          )}
          <RoundedMesh size={[out ? 0.42 : 0.3, 0.045, 0.02]} radius={0.018} position={[out ? 0 : 0.06, 0.05, 0.065]} color={ink} castShadow={false} />
          <RoundedMesh size={[out ? 0.3 : 0.22, 0.045, 0.02]} radius={0.018} position={[out ? -0.06 : 0.02, -0.05, 0.065]} color={ink} castShadow={false} />
        </>
      )}
      {!out && badge > 0.01 && (
        <mesh position={[0.32, 0.17, 0.05]} scale={badge}>
          <sphereGeometry args={[0.055, 14, 12]} />
          <SoftMat color={P.accent} emissive={P.accent} emissiveIntensity={0.25} />
        </mesh>
      )}
    </group>
  );
};

export const ChatBubbles: React.FC<{
  frame: number;
  spawns: BubbleSpawn[];
  camQuat: THREE.Quaternion;
}> = ({ frame, spawns, camQuat }) => (
  <group>
    {spawns.map((s, i) => {
      const age = frame - s.f;
      if (age < 0 || age > BUBBLE_LIFE) return null;
      const grow = pop(age);
      const fade = Math.min(1, (BUBBLE_LIFE - age) / 14);
      const [ox, oy, oz] = SLOTS[s.slot % SLOTS.length];
      const y = CHAT_ORIGIN[1] + oy + age * 0.007;
      const sway = Math.sin((frame + i * 17) / 14) * 0.025;
      const badge = Math.max(0, Math.min(1, pop(age - 4, 9))) * Math.max(0, 1 - (age - 40) / 10);
      return (
        <group
          key={`${s.f}-${i}`}
          position={[CHAT_ORIGIN[0] + ox + sway, y, CHAT_ORIGIN[2] + oz]}
          quaternion={camQuat}
          scale={Math.max(0.001, grow * fade * 0.92)}
        >
          <ChatBubble kind={s.kind} badge={Math.max(0, badge)} />
        </group>
      );
    })}
  </group>
);

const PARCEL_SLOTS: V3[] = [
  [-0.15, 0, 0.18],
  [0.15, 0, 0.18],
  [-0.15, 0, -0.16],
  [0.15, 0, -0.16],
  [0, 0.23, 0.12],
  [0.02, 0.23, -0.14],
];

export const Parcels: React.FC<{ frame: number; drops: number[] }> = ({ frame, drops }) => (
  <group position={PARCEL_BASE}>
    {drops.map((f, i) => {
      const age = frame - f;
      if (age < 0 || i >= PARCEL_SLOTS.length) return null;
      const s = PARCEL_SLOTS[i];
      const land = pop(age, 13);
      const yOff = (1 - Math.min(1, age / 9)) * 0.45;
      return (
        <group key={i} position={[s[0], s[1] + 0.11 + yOff, s[2]]} rotation={[0, (i % 3) * 0.18 - 0.15, 0]} scale={[1, 0.8 + land * 0.2, 1]}>
          <RoundedMesh size={[0.27, 0.22, 0.29]} radius={0.03} color={P.oakLight} roughness={0.85} />
          <RoundedMesh size={[0.28, 0.035, 0.07]} radius={0.012} position={[0, 0.1, 0]} color={P.creamLight} castShadow={false} />
          <RoundedMesh size={[0.08, 0.06, 0.01]} radius={0.01} position={[0.06, 0, 0.146]} color={P.accent} castShadow={false} />
        </group>
      );
    })}
  </group>
);

export const PhoneProp: React.FC<{ glow: number }> = ({ glow }) => (
  <group rotation={[-1.25, 0, 0.1]}>
    <RoundedMesh size={[0.1, 0.19, 0.022]} radius={0.01} color={P.slatePine} />
    <mesh position={[0, 0, 0.012]}>
      <planeGeometry args={[0.084, 0.165]} />
      <meshStandardMaterial color={P.creamLight} emissive={P.sunGlow} emissiveIntensity={0.6 + glow * 0.9} />
    </mesh>
  </group>
);

const QUERY = 'toko dekat sini';

function drawShopIcon(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  ctx.fillStyle = P.accent;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  const bw = r * 1.05;
  const bh = r * 0.86;
  ctx.fillStyle = P.creamLight;
  roundRectPath(ctx, cx - bw / 2, cy - bh * 0.25, bw, bh, r * 0.16);
  ctx.fill();
  ctx.strokeStyle = P.creamLight;
  ctx.lineWidth = r * 0.14;
  ctx.beginPath();
  ctx.arc(cx, cy - bh * 0.25, r * 0.28, Math.PI, 0);
  ctx.stroke();
}

function drawStatusAndChrome(ctx: CanvasRenderingContext2D, url: string) {
  const W = 720;
  const H = 1400;
  ctx.fillStyle = P.slatePine;
  ctx.font = `700 28px ${FONT}`;
  ctx.textBaseline = 'middle';
  ctx.fillText('9:41', 50, 56);

  ctx.fillStyle = '#1E2929';
  roundRectPath(ctx, W / 2 - 86, 30, 172, 48, 24);
  ctx.fill();

  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = P.slatePine;
    roundRectPath(ctx, 566 + i * 11, 62 - (i + 1) * 5, 7, (i + 1) * 5, 2);
    ctx.fill();
  }
  ctx.strokeStyle = P.slatePine;
  ctx.lineWidth = 3;
  roundRectPath(ctx, 622, 44, 46, 24, 6);
  ctx.stroke();
  ctx.fillStyle = P.slatePine;
  roundRectPath(ctx, 626, 48, 34, 16, 3);
  ctx.fill();
  ctx.fillRect(671, 51, 4, 10);

  ctx.fillStyle = '#EFE6D8';
  ctx.fillRect(0, H - 134, W, 134);
  ctx.strokeStyle = 'rgba(49, 65, 64, 0.12)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, H - 134);
  ctx.lineTo(W, H - 134);
  ctx.stroke();

  ctx.fillStyle = '#FFFFFF';
  roundRectPath(ctx, 44, H - 114, W - 88, 62, 31);
  ctx.fill();
  ctx.fillStyle = P.sageDeep;
  ctx.font = `600 26px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText(url, W / 2, H - 82);
  ctx.textAlign = 'left';

  ctx.fillStyle = 'rgba(49, 65, 64, 0.35)';
  roundRectPath(ctx, W / 2 - 115, H - 28, 230, 10, 5);
  ctx.fill();
}

function drawGooglePage(
  ctx: CanvasRenderingContext2D,
  typed: number,
  results: number,
  highlight: number,
  tap: number
) {
  const W = 720;
  ctx.fillStyle = '#FBF7F0';
  ctx.fillRect(0, 0, W, 1400);

  const letters: [string, string][] = [
    ['G', '#4A7EB8'],
    ['o', P.accent],
    ['o', '#D4943A'],
    ['g', '#4A7EB8'],
    ['l', P.sageDeep],
    ['e', P.accent],
  ];
  ctx.font = `700 62px ${FONT}`;
  ctx.textBaseline = 'middle';
  let lx = W / 2 - 104;
  letters.forEach(([ch, col]) => {
    ctx.fillStyle = col;
    ctx.fillText(ch, lx, 152);
    lx += ctx.measureText(ch).width + 1;
  });

  ctx.fillStyle = '#FFFFFF';
  roundRectPath(ctx, 36, 206, W - 72, 86, 43);
  ctx.fill();
  ctx.strokeStyle = typed > 0 ? P.slatePine : 'rgba(49, 65, 64, 0.25)';
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.strokeStyle = P.sageDeep;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(88, 246, 15, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(99, 257);
  ctx.lineTo(111, 269);
  ctx.stroke();

  const q = QUERY.slice(0, typed);
  ctx.fillStyle = P.slatePine;
  ctx.font = `600 34px ${FONT}`;
  ctx.fillText(q, 134, 250);
  if (typed < QUERY.length) {
    const tw = ctx.measureText(q).width;
    ctx.fillStyle = P.accent;
    ctx.fillRect(140 + tw, 226, 4, 46);
  }

  if (results > 0.01) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, results * 1.4);
    const tabs = ['Semua', 'Maps', 'Produk', 'Ulasan'];
    let tx = 44;
    tabs.forEach((tab, i) => {
      ctx.font = `${i === 0 ? 700 : 500} 26px ${FONT}`;
      ctx.fillStyle = i === 0 ? P.slatePine : P.sageDeep;
      ctx.fillText(tab, tx, 336);
      const w = ctx.measureText(tab).width;
      if (i === 0) {
        ctx.fillStyle = P.accent;
        roundRectPath(ctx, tx, 356, w, 5, 3);
        ctx.fill();
      }
      tx += w + 38;
    });

    const slideY = (1 - results) * 44;
    const cardY = 390 + slideY;
    ctx.fillStyle = highlight > 0.05 ? '#FFFDF8' : '#FFFFFF';
    roundRectPath(ctx, 36, cardY, W - 72, 466, 28);
    ctx.fill();
    ctx.strokeStyle = highlight > 0.05 ? P.accent : 'rgba(49, 65, 64, 0.14)';
    ctx.lineWidth = 3 + 5 * highlight;
    ctx.stroke();

    drawShopIcon(ctx, 94, cardY + 62, 30);
    ctx.fillStyle = P.slatePine;
    ctx.font = `700 28px ${FONT}`;
    ctx.fillText('Toko Kamu', 142, cardY + 50);
    ctx.fillStyle = P.sageDeep;
    ctx.font = `500 22px ${FONT}`;
    ctx.fillText('https://tokokamu.id', 142, cardY + 80);

    ctx.fillStyle = '#EBF3EE';
    roundRectPath(ctx, W - 186, cardY + 40, 122, 42, 21);
    ctx.fill();
    ctx.fillStyle = P.sageDeep;
    ctx.font = `700 22px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText('Buka', W - 125, cardY + 62);
    ctx.textAlign = 'left';

    ctx.fillStyle = P.accent;
    ctx.font = `700 38px ${FONT}`;
    ctx.fillText('Toko Kamu — Katalog Resmi', 64, cardY + 148);

    ctx.fillStyle = '#D4943A';
    ctx.font = `700 26px ${FONT}`;
    ctx.fillText('★★★★★', 64, cardY + 198);
    ctx.fillStyle = P.slatePine;
    ctx.font = `600 25px ${FONT}`;
    ctx.fillText('4,9 (128)  ·  300 m', 194, cardY + 198);

    ctx.fillStyle = '#4B5B5A';
    ctx.font = `500 25px ${FONT}`;
    ctx.fillText('Produk segar & kerajinan harian.', 64, cardY + 248);
    ctx.fillText('Stok lengkap, pesan langsung di web.', 64, cardY + 282);

    const thumbs = [P.oakLight, P.sageLight, P.accentSoft];
    thumbs.forEach((col, i) => {
      const bx = 64 + i * 196;
      const by = cardY + 318;
      ctx.fillStyle = '#F2E9DA';
      roundRectPath(ctx, bx, by, 176, 114, 18);
      ctx.fill();
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(bx + 88, by + 57, 30, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = P.creamLight;
      ctx.beginPath();
      ctx.arc(bx + 78, by + 48, 10, 0, Math.PI * 2);
      ctx.fill();
    });

    if (tap > 0.01) {
      const tr = 22 + tap * 76;
      ctx.strokeStyle = P.accent;
      ctx.lineWidth = 6 * (1 - tap * 0.5);
      ctx.globalAlpha = Math.max(0, (1 - tap) * 0.9);
      ctx.beginPath();
      ctx.arc(W * 0.56, cardY + 150, tr, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = P.accent;
      ctx.globalAlpha = Math.max(0, (1 - tap) * 0.22);
      ctx.beginPath();
      ctx.arc(W * 0.56, cardY + 150, tr * 0.72, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.globalAlpha = Math.min(1, results * 0.85);
    [892, 1076].forEach((gy) => {
      const ry = gy + slideY;
      ctx.fillStyle = '#F3ECE0';
      roundRectPath(ctx, 36, ry, W - 72, 152, 24);
      ctx.fill();
      ctx.fillStyle = '#DED2BE';
      roundRectPath(ctx, 68, ry + 32, 240, 22, 11);
      ctx.fill();
      roundRectPath(ctx, 68, ry + 72, 460, 28, 14);
      ctx.fill();
      roundRectPath(ctx, 68, ry + 114, 340, 18, 9);
      ctx.fill();
    });
    ctx.restore();
  }
}

function drawShopBrowser(ctx: CanvasRenderingContext2D) {
  const W = 720;
  ctx.fillStyle = '#FBF7F0';
  ctx.fillRect(0, 0, W, 1400);

  ctx.fillStyle = P.slatePine;
  ctx.fillRect(0, 96, W, 104);
  drawShopIcon(ctx, 84, 148, 28);
  ctx.fillStyle = P.creamLight;
  ctx.font = `700 34px ${FONT}`;
  ctx.textBaseline = 'middle';
  ctx.fillText('Toko Kamu', 132, 148);
  ctx.fillStyle = P.accent;
  roundRectPath(ctx, W - 188, 122, 144, 52, 26);
  ctx.fill();
  ctx.fillStyle = P.creamLight;
  ctx.font = `700 24px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('Katalog', W - 116, 149);
  ctx.textAlign = 'left';

  ctx.fillStyle = '#EFE4D2';
  roundRectPath(ctx, 36, 228, W - 72, 326, 30);
  ctx.fill();
  ctx.fillStyle = P.oakLight;
  ctx.beginPath();
  ctx.arc(W - 148, 390, 104, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = P.sageMid;
  ctx.beginPath();
  ctx.arc(W - 148, 376, 52, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = P.accent;
  roundRectPath(ctx, W - 182, 412, 68, 56, 14);
  ctx.fill();

  ctx.fillStyle = P.sageDeep;
  ctx.font = `700 22px ${FONT}`;
  ctx.fillText('BUKA SEKARANG · 300 M', 70, 284);
  ctx.fillStyle = P.slatePine;
  ctx.font = `800 46px ${FONT}`;
  ctx.fillText('Produk Hangat', 70, 344);
  ctx.fillText('Setiap Hari', 70, 398);
  ctx.fillStyle = P.accent;
  roundRectPath(ctx, 70, 446, 268, 72, 36);
  ctx.fill();
  ctx.fillStyle = P.creamLight;
  ctx.font = `700 28px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('Pesan Sekarang', 204, 483);
  ctx.textAlign = 'left';

  ctx.fillStyle = P.slatePine;
  ctx.font = `700 32px ${FONT}`;
  ctx.fillText('Pilihan Terlaris', 42, 608);

  const cards = [
    { name: 'Kopi & Roti', price: 'Rp 45.000', col: P.oakMid },
    { name: 'Tanaman Pot', price: 'Rp 65.000', col: P.sageMid },
  ];
  cards.forEach((c, i) => {
    const cx = 36 + i * 336;
    ctx.fillStyle = '#FFFFFF';
    roundRectPath(ctx, cx, 646, 312, 364, 26);
    ctx.fill();
    ctx.strokeStyle = 'rgba(49, 65, 64, 0.1)';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = '#F3EAD9';
    roundRectPath(ctx, cx + 18, 664, 276, 194, 20);
    ctx.fill();
    ctx.fillStyle = c.col;
    ctx.beginPath();
    ctx.arc(cx + 156, 761, 56, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = P.creamLight;
    ctx.beginPath();
    ctx.arc(cx + 138, 744, 16, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = P.slatePine;
    ctx.font = `700 28px ${FONT}`;
    ctx.fillText(c.name, cx + 24, 900);
    ctx.fillStyle = P.accent;
    ctx.font = `700 28px ${FONT}`;
    ctx.fillText(c.price, cx + 24, 944);
  });

  ctx.fillStyle = '#FFFFFF';
  roundRectPath(ctx, 36, 1044, W - 72, 184, 26);
  ctx.fill();
  ctx.strokeStyle = 'rgba(49, 65, 64, 0.12)';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = P.sageLight;
  roundRectPath(ctx, 60, 1068, 136, 136, 20);
  ctx.fill();
  ctx.fillStyle = P.accent;
  ctx.beginPath();
  ctx.arc(128, 1130, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = P.creamLight;
  ctx.beginPath();
  ctx.arc(128, 1130, 10, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = P.slatePine;
  ctx.font = `700 30px ${FONT}`;
  ctx.fillText('Arahkan ke Toko', 222, 1112);
  ctx.fillStyle = P.sageDeep;
  ctx.font = `500 25px ${FONT}`;
  ctx.fillText('Jl. Utama No. 12 · 300 m', 222, 1158);
}

function drawPhoneScreen(
  ctx: CanvasRenderingContext2D,
  typed: number,
  results: number,
  highlight: number,
  tap: number,
  browser: number
) {
  const W = 720;
  const H = 1400;
  ctx.clearRect(0, 0, W, H);
  ctx.save();
  roundRectPath(ctx, 0, 0, W, H, 78);
  ctx.clip();

  if (browser < 0.99) {
    drawGooglePage(ctx, typed, results, highlight, tap);
  }
  if (browser > 0.01) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, browser * 1.15);
    ctx.translate(0, (1 - browser) * 180);
    drawShopBrowser(ctx);
    ctx.restore();
  }

  drawStatusAndChrome(ctx, browser > 0.5 ? 'tokokamu.id' : 'google.com');
  ctx.restore();
}

export interface FloatingPhoneState {
  origin: V3;
  pos: V3;
  scale: number;
  tether: number;
  typed: number;
  results: number;
  highlight: number;
  tap: number;
  browser: number;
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

export const FloatingPhone3D: React.FC<{
  state: FloatingPhoneState;
  camQuat: THREE.Quaternion;
  frame: number;
}> = ({ state, camQuat, frame }) => {
  const { origin, pos, scale, tether, typed, results, highlight, tap, browser } = state;
  const rStep = Math.round(results * 16) / 16;
  const hStep = Math.round(highlight * 12) / 12;
  const tStep = Math.round(tap * 12) / 12;
  const bStep = Math.round(browser * 16) / 16;

  const { outerGeo, bezelGeo } = useMemo(
    () => ({
      outerGeo: createPhoneBody(1.86, 3.46, 0.14, 0.26, 0.032),
      bezelGeo: createPhoneBody(1.76, 3.36, 0.144, 0.22, 0.018),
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
    () => canvasTexture(720, 1400, (ctx) => drawPhoneScreen(ctx, typed, rStep, hStep, tStep, bStep)),
    [typed, rStep, hStep, tStep, bStep]
  );
  useEffect(() => () => screenTex.dispose(), [screenTex]);

  const shadowTex = useMemo(
    () =>
      createSoftRadialTexture(
        'rgba(36, 46, 44, 0.52)',
        'rgba(36, 46, 44, 0.18)',
        'rgba(36, 46, 44, 0)'
      ),
    []
  );
  useEffect(() => () => shadowTex.dispose(), [shadowTex]);

  const showTether = tether > 0.01;
  const [ox, oy, oz] = origin;
  const [px, py, pz] = pos;
  const tetherGeo = useMemo(() => {
    if (!showTether) return null;
    const mid: V3 = [(ox + px) * 0.5, (oy + py) * 0.5 - 0.35, (oz + pz) * 0.5 + 0.25];
    return createCurvedTube([[ox, oy, oz], mid, [px, py, pz]], 0.022, 18, 8);
  }, [showTether, ox, oy, oz, px, py, pz]);
  useEffect(() => () => tetherGeo?.dispose(), [tetherGeo]);

  if (scale <= 0.005) return null;
  const bob = Math.sin(frame * 0.09) * 0.035 * scale;

  return (
    <group>
      {tetherGeo && (
        <mesh geometry={tetherGeo}>
          <meshBasicMaterial
            color={P.sunGlow}
            transparent
            opacity={0.42 * tether}
            depthWrite={false}
          />
        </mesh>
      )}
      <group position={[px, py + bob, pz]} quaternion={camQuat} scale={scale}>
        <mesh position={[0.14, -0.16, -0.22]} scale={[2.65, 4.35, 1]}>
          <planeGeometry args={[1, 1]} />
          <meshBasicMaterial map={shadowTex} transparent opacity={0.48} depthWrite={false} />
        </mesh>
        <group rotation={[0.04, -0.14, 0.012]}>
          <mesh geometry={outerGeo}>
            <SoftMat color={P.slatePine} roughness={0.34} metalness={0.22} />
          </mesh>
          <mesh geometry={bezelGeo}>
            <SoftMat color="#1E2929" roughness={0.42} metalness={0.08} />
          </mesh>
          <mesh position={[0.94, 0.42, 0]}>
            <capsuleGeometry args={[0.018, 0.34, 4, 8]} />
            <SoftMat color={P.oakMid} roughness={0.45} />
          </mesh>
          <mesh position={[-0.94, 0.62, 0]}>
            <capsuleGeometry args={[0.016, 0.22, 4, 8]} />
            <SoftMat color={P.oakMid} roughness={0.45} />
          </mesh>
          <mesh position={[-0.94, 0.28, 0]}>
            <capsuleGeometry args={[0.016, 0.22, 4, 8]} />
            <SoftMat color={P.oakMid} roughness={0.45} />
          </mesh>
          <mesh position={[0, 0, 0.075]}>
            <planeGeometry args={[1.66, 3.24]} />
            <meshBasicMaterial map={screenTex} transparent toneMapped={false} />
          </mesh>
        </group>
      </group>
    </group>
  );
};

export const Label3D: React.FC<{
  text: string;
  position: V3;
  show: number;
  camQuat: THREE.Quaternion;
  unit?: number;
}> = ({ text, position, show, camQuat, unit = 0.0022 }) => {
  const { tex, cw, ch } = useMemo(() => {
    const fontPx = 56;
    const m = document.createElement('canvas').getContext('2d')!;
    m.font = `800 ${fontPx}px ${FONT}`;
    const tw = m.measureText(text).width;
    const w = Math.ceil(tw + 124);
    const h = 136;
    const t = canvasTexture(w, h, (ctx) => {
      ctx.fillStyle = P.slatePine;
      roundRectPath(ctx, 4, 4, w - 8, 100, 50);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(w / 2 - 16, 102);
      ctx.lineTo(w / 2, 128);
      ctx.lineTo(w / 2 + 16, 102);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = P.accent;
      ctx.beginPath();
      ctx.arc(52, 54, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = P.creamLight;
      ctx.font = `800 ${fontPx}px ${FONT}`;
      ctx.textBaseline = 'middle';
      ctx.fillText(text, 82, 56);
    });
    return { tex: t, cw: w, ch: h };
  }, [text]);
  useEffect(() => () => tex.dispose(), [tex]);
  if (show <= 0.001) return null;
  return (
    <group position={[position[0], position[1] + (1 - show) * -0.15, position[2]]} quaternion={camQuat} scale={0.85 + 0.15 * show}>
      <mesh renderOrder={20}>
        <planeGeometry args={[cw * unit, ch * unit]} />
        <meshBasicMaterial map={tex} transparent opacity={show} depthTest={false} depthWrite={false} toneMapped={false} />
      </mesh>
    </group>
  );
};
