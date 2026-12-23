import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import type { V3 } from './camera';
import { createCurvedTube, createSoftRadialTexture } from './lowPolyGeo';
import { SHOP_PALETTE as P } from './palette';
import { SoftMat } from './ShopFurniture';
import { canvasTexture, roundRectPath } from './ShopShell';

const FONT = '"Avenir Next", "Helvetica Neue", Arial, sans-serif';
const WARN_RED = '#D44235';
const WARN_BG = '#FCE5E2';
const VERIFIED_GREEN = '#388E5C';
const VERIFIED_BG = '#E4F3EA';

function createDeviceBody(w: number, h: number, d: number, cornerR: number, bevel: number) {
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

const FloatingScreenShell: React.FC<{
  origin: V3;
  pos: V3;
  scale: number;
  tether: number;
  camQuat: THREE.Quaternion;
  frame: number;
  screenTex: THREE.CanvasTexture;
}> = ({ origin, pos, scale, tether, camQuat, frame, screenTex }) => {
  const { outerGeo, bezelGeo } = useMemo(
    () => ({
      outerGeo: createDeviceBody(1.94, 3.6, 0.14, 0.26, 0.032),
      bezelGeo: createDeviceBody(1.84, 3.5, 0.144, 0.22, 0.018),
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
    const mid: V3 = [(ox + px) * 0.5, (oy + py) * 0.5 - 0.26, (oz + pz) * 0.5 + 0.22];
    return createCurvedTube([[ox, oy, oz], mid, [px, py, pz]], 0.022, 18, 8);
  }, [showTether, ox, oy, oz, px, py, pz]);
  useEffect(() => () => tetherGeo?.dispose(), [tetherGeo]);

  if (scale <= 0.005) return null;
  const bob = Math.sin(frame * 0.08) * 0.028 * scale;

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

function drawStatusTop(ctx: CanvasRenderingContext2D, W: number, timeText: string) {
  ctx.fillStyle = P.slatePine;
  ctx.fillRect(0, 0, W, 108);
  ctx.fillStyle = P.creamLight;
  ctx.font = `700 26px ${FONT}`;
  ctx.textBaseline = 'middle';
  ctx.fillText(timeText, 48, 56);
  ctx.fillStyle = '#1E2929';
  roundRectPath(ctx, W / 2 - 86, 30, 172, 48, 24);
  ctx.fill();
  ctx.strokeStyle = P.creamLight;
  ctx.lineWidth = 3;
  roundRectPath(ctx, W - 102, 44, 44, 22, 6);
  ctx.stroke();
  ctx.fillStyle = P.creamLight;
  roundRectPath(ctx, W - 98, 48, 32, 14, 3);
  ctx.fill();
}

function drawBottomBar(ctx: CanvasRenderingContext2D, W: number, H: number, label: string, tint: string) {
  ctx.fillStyle = '#EFE6D8';
  ctx.fillRect(0, H - 108, W, 108);
  ctx.fillStyle = '#FFFFFF';
  roundRectPath(ctx, 44, H - 94, W - 88, 50, 25);
  ctx.fill();
  ctx.fillStyle = tint;
  ctx.font = `700 23px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText(label, W / 2, H - 68);
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(49, 65, 64, 0.35)';
  roundRectPath(ctx, W / 2 - 115, H - 22, 230, 9, 4);
  ctx.fill();
}

function drawScamCompareScreen(ctx: CanvasRenderingContext2D, warnPulse: number, chatProgress: number) {
  const W = 720;
  const H = 1400;
  ctx.clearRect(0, 0, W, H);
  ctx.save();
  roundRectPath(ctx, 0, 0, W, H, 78);
  ctx.clip();

  ctx.fillStyle = '#F7F1E7';
  ctx.fillRect(0, 0, W, H);

  drawStatusTop(ctx, W, '20:14');

  ctx.fillStyle = P.slatePine;
  ctx.fillRect(0, 106, W, 126);
  ctx.fillStyle = P.creamLight;
  ctx.font = `800 32px ${FONT}`;
  ctx.fillText('Cari: Toko Kamu', 44, 152);
  ctx.fillStyle = P.oakLight;
  ctx.font = `600 23px ${FONT}`;
  ctx.fillText('Ditemukan 2 akun & nomor mirip!', 44, 192);

  const accounts = [
    {
      name: 'Toko Kamu',
      handle: '@tokokamu.id',
      wa: 'WA: 0812-3456-7890',
      fake: false,
      y: 256,
    },
    {
      name: 'Toko Kamu.',
      handle: '@tokokamu_id',
      wa: 'WA: 0812-3456-7899',
      fake: true,
      y: 444,
    },
  ];

  accounts.forEach((acc) => {
    const isWarn = acc.fake && warnPulse > 0.15;
    ctx.fillStyle = isWarn ? '#FFF6F5' : '#FFFFFF';
    roundRectPath(ctx, 32, acc.y, W - 64, 166, 26);
    ctx.fill();
    ctx.strokeStyle = isWarn ? WARN_RED : 'rgba(49, 65, 64, 0.16)';
    ctx.lineWidth = isWarn ? 6 : 3;
    ctx.stroke();

    ctx.fillStyle = acc.fake ? P.oakDark : P.accent;
    ctx.beginPath();
    ctx.arc(98, acc.y + 83, 40, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = P.creamLight;
    ctx.font = `800 28px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText('TK', 98, acc.y + 85);
    ctx.textAlign = 'left';

    ctx.fillStyle = P.slatePine;
    ctx.font = `800 30px ${FONT}`;
    ctx.fillText(acc.name, 156, acc.y + 46);
    ctx.fillStyle = P.sageDeep;
    ctx.font = `600 23px ${FONT}`;
    ctx.fillText(acc.handle, 156, acc.y + 84);
    ctx.fillStyle = acc.fake ? WARN_RED : P.slatePine;
    ctx.font = `700 24px ${FONT}`;
    ctx.fillText(acc.wa, 156, acc.y + 124);

    if (acc.fake) {
      if (isWarn) {
        ctx.fillStyle = WARN_RED;
        roundRectPath(ctx, W - 222, acc.y + 24, 166, 48, 24);
        ctx.fill();
        ctx.fillStyle = P.creamLight;
        ctx.font = `800 22px ${FONT}`;
        ctx.textAlign = 'center';
        ctx.fillText('! AKUN PENIRU', W - 139, acc.y + 49);

        ctx.fillStyle = WARN_RED;
        ctx.beginPath();
        ctx.arc(W - 84, acc.y + 114, 26, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = P.creamLight;
        ctx.font = `800 34px ${FONT}`;
        ctx.fillText('!', W - 84, acc.y + 116);
        ctx.textAlign = 'left';
      } else {
        ctx.fillStyle = '#EFE6D8';
        roundRectPath(ctx, W - 180, acc.y + 28, 124, 42, 21);
        ctx.fill();
        ctx.fillStyle = P.slatePine;
        ctx.font = `700 22px ${FONT}`;
        ctx.textAlign = 'center';
        ctx.fillText('Mirip?', W - 118, acc.y + 50);
        ctx.textAlign = 'left';
      }
    } else {
      ctx.fillStyle = '#EFE6D8';
      roundRectPath(ctx, W - 180, acc.y + 28, 124, 42, 21);
      ctx.fill();
      ctx.fillStyle = P.slatePine;
      ctx.font = `700 22px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText('Yang ini?', W - 118, acc.y + 50);
      ctx.textAlign = 'left';
    }
  });

  const chatY = 636;
  ctx.fillStyle = '#ECE2D2';
  roundRectPath(ctx, 32, chatY, W - 64, 488, 28);
  ctx.fill();
  ctx.strokeStyle = warnPulse > 0.2 ? WARN_RED : 'rgba(49, 65, 64, 0.14)';
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.fillStyle = P.slatePine;
  roundRectPath(ctx, 32, chatY, W - 64, 82, 28);
  ctx.fill();
  ctx.fillRect(32, chatY + 48, W - 64, 34);
  ctx.fillStyle = WARN_RED;
  ctx.beginPath();
  ctx.arc(78, chatY + 42, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = P.creamLight;
  ctx.font = `800 22px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('!', 78, chatY + 44);
  ctx.textAlign = 'left';
  ctx.font = `800 26px ${FONT}`;
  ctx.fillText('WhatsApp · 0812-3456-7899', 110, chatY + 42);

  const bubbles = [
    { t: 0.08, text: 'Kak, langsung TF ke rek 8821049xxx', sub: '20:13 · Mendesak' },
    { t: 0.42, text: 'Buruan skrg! Stok tinggal 1 pcs loh!', sub: '20:14 · Penipu mendesak' },
  ];
  bubbles.forEach((b, idx) => {
    const show = Math.max(0, Math.min(1, (chatProgress - b.t) * 3.5));
    if (show <= 0.02) return;
    const by = chatY + 112 + idx * 142;
    ctx.save();
    ctx.globalAlpha = show;
    ctx.fillStyle = idx === 1 ? WARN_BG : '#FFFFFF';
    roundRectPath(ctx, 56, by, W - 136, 118, 22);
    ctx.fill();
    ctx.strokeStyle = WARN_RED;
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = P.slatePine;
    ctx.font = `800 25px ${FONT}`;
    ctx.fillText(b.text, 80, by + 44);
    ctx.fillStyle = WARN_RED;
    ctx.font = `700 21px ${FONT}`;
    ctx.fillText(b.sub, 80, by + 86);
    ctx.restore();
  });

  if (chatProgress > 0.65) {
    ctx.fillStyle = WARN_RED;
    roundRectPath(ctx, 56, chatY + 392, W - 112, 74, 20);
    ctx.fill();
    ctx.fillStyle = P.creamLight;
    ctx.font = `800 25px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText('? Bingung & ragu mau transfer ke mana', W / 2, chatY + 430);
    ctx.textAlign = 'left';
  }

  ctx.fillStyle = WARN_BG;
  roundRectPath(ctx, 32, 1148, W - 64, 114, 24);
  ctx.fill();
  ctx.strokeStyle = WARN_RED;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = WARN_RED;
  ctx.font = `800 25px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('RAWAN DIBAJAK & DITIRU PENIPU', W / 2, 1190);
  ctx.fillStyle = P.slatePine;
  ctx.font = `600 22px ${FONT}`;
  ctx.fillText('Pelanggan sulit bedakan mana akun asli', W / 2, 1230);
  ctx.textAlign = 'left';

  drawBottomBar(ctx, W, H, 'Chat & Media Sosial · Tanpa Alamat Resmi', WARN_RED);
  ctx.restore();
}

function drawOfficialWebScreen(ctx: CanvasRenderingContext2D, verifyProgress: number, checkPop: number) {
  const W = 720;
  const H = 1400;
  ctx.clearRect(0, 0, W, H);
  ctx.save();
  roundRectPath(ctx, 0, 0, W, H, 78);
  ctx.clip();

  ctx.fillStyle = '#FBF8F2';
  ctx.fillRect(0, 0, W, H);

  drawStatusTop(ctx, W, '09:15');

  ctx.fillStyle = P.slatePine;
  ctx.fillRect(0, 106, W, 146);

  ctx.fillStyle = '#FFFFFF';
  roundRectPath(ctx, 32, 126, W - 64, 96, 48);
  ctx.fill();
  ctx.strokeStyle = VERIFIED_GREEN;
  ctx.lineWidth = 5;
  ctx.stroke();

  ctx.fillStyle = VERIFIED_GREEN;
  roundRectPath(ctx, 56, 154, 40, 38, 10);
  ctx.fill();
  ctx.strokeStyle = VERIFIED_GREEN;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(76, 152, 11, Math.PI, 0);
  ctx.stroke();
  ctx.fillStyle = P.creamLight;
  ctx.beginPath();
  ctx.arc(76, 173, 5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = P.slatePine;
  ctx.font = `800 31px ${FONT}`;
  ctx.fillText('https://tokokamu.id', 114, 175);

  ctx.fillStyle = VERIFIED_BG;
  roundRectPath(ctx, W - 188, 149, 134, 48, 24);
  ctx.fill();
  ctx.fillStyle = VERIFIED_GREEN;
  ctx.font = `800 21px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('RESMI', W - 121, 174);
  ctx.textAlign = 'left';

  ctx.fillStyle = '#EFE6D6';
  roundRectPath(ctx, 32, 276, W - 64, 176, 28);
  ctx.fill();
  ctx.fillStyle = P.accent;
  ctx.beginPath();
  ctx.arc(102, 364, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = P.creamLight;
  ctx.font = `800 30px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('TK', 102, 366);
  ctx.textAlign = 'left';

  ctx.fillStyle = P.slatePine;
  ctx.font = `800 36px ${FONT}`;
  ctx.fillText('Toko Kamu', 164, 336);
  ctx.fillStyle = P.sageDeep;
  ctx.font = `700 24px ${FONT}`;
  ctx.fillText('Website Resmi · tokokamu.id', 164, 378);
  ctx.fillStyle = P.oakDark;
  ctx.font = `600 22px ${FONT}`;
  ctx.fillText('Satu alamat pasti untuk verifikasi', 164, 416);

  ctx.fillStyle = P.slatePine;
  ctx.font = `800 28px ${FONT}`;
  ctx.fillText('Kontak & Akun Resmi Terdaftar', 38, 496);

  const items = [
    { label: 'WhatsApp Resmi', val: '+62 812-3456-7890', tag: 'WA' },
    { label: 'Instagram Resmi', val: '@tokokamu.id', tag: 'IG' },
    { label: 'Rekening Resmi', val: 'BCA · a.n. PT Toko Kamu', tag: 'RP' },
  ];

  items.forEach((it, idx) => {
    const show = Math.max(0, Math.min(1, verifyProgress * 1.4 - idx * 0.22));
    const y = 536 + idx * 164;
    ctx.save();
    ctx.globalAlpha = 0.25 + 0.75 * show;
    ctx.fillStyle = '#FFFFFF';
    roundRectPath(ctx, 32, y, W - 64, 142, 26);
    ctx.fill();
    ctx.strokeStyle = show > 0.75 ? VERIFIED_GREEN : 'rgba(49, 65, 64, 0.14)';
    ctx.lineWidth = show > 0.75 ? 4 : 2;
    ctx.stroke();

    ctx.fillStyle = P.sageDeep;
    roundRectPath(ctx, 56, y + 36, 70, 70, 20);
    ctx.fill();
    ctx.fillStyle = P.creamLight;
    ctx.font = `800 26px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText(it.tag, 91, y + 73);
    ctx.textAlign = 'left';

    ctx.fillStyle = P.sageDeep;
    ctx.font = `700 22px ${FONT}`;
    ctx.fillText(it.label, 146, y + 48);
    ctx.fillStyle = P.slatePine;
    ctx.font = `800 30px ${FONT}`;
    ctx.fillText(it.val, 146, y + 94);

    if (show > 0.7) {
      ctx.fillStyle = VERIFIED_BG;
      roundRectPath(ctx, W - 180, y + 46, 126, 48, 24);
      ctx.fill();
      ctx.fillStyle = VERIFIED_GREEN;
      ctx.font = `800 22px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText('✓ Resmi', W - 117, y + 71);
      ctx.textAlign = 'left';
    }
    ctx.restore();
  });

  if (checkPop > 0.02) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, checkPop * 1.4);
    const cy = 1046 + (1 - checkPop) * 24;
    ctx.fillStyle = VERIFIED_GREEN;
    roundRectPath(ctx, 32, cy, W - 64, 210, 30);
    ctx.fill();

    ctx.fillStyle = P.creamLight;
    ctx.beginPath();
    ctx.arc(118, cy + 105, 52, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = VERIFIED_GREEN;
    ctx.lineWidth = 11;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(92, cy + 106);
    ctx.lineTo(111, cy + 125);
    ctx.lineTo(146, cy + 86);
    ctx.stroke();

    ctx.fillStyle = P.creamLight;
    ctx.font = `800 33px ${FONT}`;
    ctx.fillText('TERVERIFIKASI & AMAN', 194, cy + 82);
    ctx.fillStyle = '#E4F3EA';
    ctx.font = `700 24px ${FONT}`;
    ctx.fillText('Pelanggan yakin & tenang transaksi', 194, cy + 128);
    ctx.restore();
  }

  drawBottomBar(ctx, W, H, 'Browser Resmi · tokokamu.id', VERIFIED_GREEN);
  ctx.restore();
}

export function createDesktopSiteTexture() {
  return canvasTexture(640, 380, (ctx) => {
    ctx.fillStyle = '#FBF8F2';
    ctx.fillRect(0, 0, 640, 380);
    ctx.fillStyle = P.slatePine;
    ctx.fillRect(0, 0, 640, 64);
    ctx.fillStyle = '#FFFFFF';
    roundRectPath(ctx, 28, 12, 584, 40, 20);
    ctx.fill();
    ctx.fillStyle = VERIFIED_GREEN;
    ctx.font = `800 22px ${FONT}`;
    ctx.textBaseline = 'middle';
    ctx.fillText('https://tokokamu.id  ·  RESMI ✓', 52, 33);

    ctx.fillStyle = '#EFE6D6';
    roundRectPath(ctx, 28, 86, 584, 96, 18);
    ctx.fill();
    ctx.fillStyle = P.slatePine;
    ctx.font = `800 30px ${FONT}`;
    ctx.fillText('TOKO KAMU — ALAMAT RESMI', 52, 122);
    ctx.fillStyle = P.sageDeep;
    ctx.font = `700 21px ${FONT}`;
    ctx.fillText('WA: 0812-3456-7890  |  IG: @tokokamu.id', 52, 158);

    ctx.fillStyle = VERIFIED_GREEN;
    roundRectPath(ctx, 28, 204, 584, 144, 22);
    ctx.fill();
    ctx.fillStyle = P.creamLight;
    ctx.font = `800 34px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText('✓ TERVERIFIKASI AMAN', 320, 266);
    ctx.font = `700 22px ${FONT}`;
    ctx.fillText('Pastikan nomor & akun resmi hanya di website', 320, 310);
    ctx.textAlign = 'left';
  });
}

export const ScamCompareScreen3D: React.FC<{
  origin: V3;
  pos: V3;
  scale: number;
  tether: number;
  warnPulse: number;
  chatProgress: number;
  camQuat: THREE.Quaternion;
  frame: number;
}> = ({ origin, pos, scale, tether, warnPulse, chatProgress, camQuat, frame }) => {
  const wStep = Math.round(warnPulse * 4) / 4;
  const cStep = Math.round(chatProgress * 14) / 14;
  const tex = useMemo(
    () => canvasTexture(720, 1400, (ctx) => drawScamCompareScreen(ctx, wStep, cStep)),
    [wStep, cStep]
  );
  useEffect(() => () => tex.dispose(), [tex]);

  return (
    <FloatingScreenShell
      origin={origin}
      pos={pos}
      scale={scale}
      tether={tether}
      camQuat={camQuat}
      frame={frame}
      screenTex={tex}
    />
  );
};

export const OfficialWebBrowserScreen3D: React.FC<{
  origin: V3;
  pos: V3;
  scale: number;
  tether: number;
  verifyProgress: number;
  checkPop: number;
  camQuat: THREE.Quaternion;
  frame: number;
}> = ({ origin, pos, scale, tether, verifyProgress, checkPop, camQuat, frame }) => {
  const vStep = Math.round(verifyProgress * 14) / 14;
  const kStep = Math.round(checkPop * 14) / 14;
  const tex = useMemo(
    () => canvasTexture(720, 1400, (ctx) => drawOfficialWebScreen(ctx, vStep, kStep)),
    [vStep, kStep]
  );
  useEffect(() => () => tex.dispose(), [tex]);

  return (
    <FloatingScreenShell
      origin={origin}
      pos={pos}
      scale={scale}
      tether={tether}
      camQuat={camQuat}
      frame={frame}
      screenTex={tex}
    />
  );
};
