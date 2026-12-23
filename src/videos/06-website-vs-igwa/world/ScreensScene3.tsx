import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import type { V3 } from './camera';
import { createCurvedTube, createSoftRadialTexture } from './lowPolyGeo';
import { SHOP_PALETTE as P } from './palette';
import { SoftMat } from './ShopFurniture';
import { canvasTexture, roundRectPath } from './ShopShell';

const FONT = '"Avenir Next", "Helvetica Neue", Arial, sans-serif';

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

function drawPhoneFrameChrome(ctx: CanvasRenderingContext2D, W: number, H: number, headerH: number, url: string) {
  ctx.fillStyle = P.slatePine;
  ctx.fillRect(0, 0, W, headerH);
  ctx.fillStyle = P.creamLight;
  ctx.font = `700 26px ${FONT}`;
  ctx.textBaseline = 'middle';
  ctx.fillText('21:48', 48, 56);
  ctx.fillStyle = '#1E2929';
  roundRectPath(ctx, W / 2 - 86, 30, 172, 48, 24);
  ctx.fill();

  ctx.fillStyle = '#EFE6D8';
  ctx.fillRect(0, H - 118, W, 118);
  ctx.fillStyle = '#FFFFFF';
  roundRectPath(ctx, 44, H - 100, W - 88, 54, 27);
  ctx.fill();
  ctx.fillStyle = P.sageDeep;
  ctx.font = `600 24px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText(url, W / 2, H - 72);
  ctx.textAlign = 'left';

  ctx.fillStyle = 'rgba(49, 65, 64, 0.35)';
  roundRectPath(ctx, W / 2 - 115, H - 24, 230, 10, 5);
  ctx.fill();
}

const ADMIN_CHATS = [
  { name: 'Rina S.', ch: 'IG DM', msg: 'Kak jadi 2 pcs, alamat ganti ya', time: '21:47', badge: '3', warn: true },
  { name: 'Budi W.', ch: 'WhatsApp', msg: 'Totalnya salah itung ya kak?', time: '21:46', badge: '5', warn: true },
  { name: 'Sari K.', ch: 'WhatsApp', msg: 'Sy udah transfer, kok blm dicatat?', time: '21:44', badge: '4', warn: true },
  { name: 'Dina P.', ch: 'IG DM', msg: 'Mau tambah 1 lagi bisa?', time: '21:41', badge: '2', warn: false },
  { name: 'Andi M.', ch: 'WhatsApp', msg: 'Resi pengiriman mana ya?', time: '21:38', badge: '1', warn: false },
] as const;

function drawAdminChatScreen(ctx: CanvasRenderingContext2D, scroll: number, unreadCount: number, errorPulse: number) {
  const W = 720;
  const H = 1400;
  ctx.clearRect(0, 0, W, H);
  ctx.save();
  roundRectPath(ctx, 0, 0, W, H, 78);
  ctx.clip();

  ctx.fillStyle = '#F9F3E9';
  ctx.fillRect(0, 0, W, H);

  ctx.save();
  ctx.translate(0, -scroll * 140);

  ctx.fillStyle = errorPulse > 0.25 ? '#FCE3DA' : '#EFE4D2';
  roundRectPath(ctx, 32, 266, W - 64, 118, 22);
  ctx.fill();
  ctx.strokeStyle = P.accent;
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.fillStyle = P.accent;
  ctx.beginPath();
  ctx.arc(82, 325, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = P.creamLight;
  ctx.font = `800 32px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('!', 82, 327);
  ctx.textAlign = 'left';

  ctx.fillStyle = P.accent;
  ctx.font = `800 24px ${FONT}`;
  ctx.fillText('RAWAN SALAH CATAT · REKAP MANUAL', 126, 304);
  ctx.fillStyle = P.slatePine;
  ctx.font = `700 26px ${FONT}`;
  ctx.fillText('6 chat tertumpuk, nota belum direkap', 126, 344);

  ADMIN_CHATS.forEach((chat, i) => {
    const y = 412 + i * 176;
    ctx.fillStyle = '#FFFFFF';
    roundRectPath(ctx, 32, y, W - 64, 156, 24);
    ctx.fill();
    ctx.strokeStyle = chat.warn && errorPulse > 0.3 ? P.accent : 'rgba(49, 65, 64, 0.14)';
    ctx.lineWidth = chat.warn && errorPulse > 0.3 ? 4 : 2;
    ctx.stroke();

    ctx.fillStyle = chat.ch === 'IG DM' ? P.accentSoft : P.sageMid;
    ctx.beginPath();
    ctx.arc(92, y + 78, 36, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = P.creamLight;
    ctx.font = `800 26px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText(chat.name[0], 92, y + 80);
    ctx.textAlign = 'left';

    ctx.fillStyle = P.slatePine;
    ctx.font = `800 28px ${FONT}`;
    ctx.fillText(chat.name, 146, y + 48);

    ctx.fillStyle = chat.ch === 'IG DM' ? '#FCE7DF' : '#E6EFEA';
    roundRectPath(ctx, 272, y + 28, 126, 36, 18);
    ctx.fill();
    ctx.fillStyle = chat.ch === 'IG DM' ? P.accent : P.sageDeep;
    ctx.font = `700 20px ${FONT}`;
    ctx.fillText(chat.ch, 290, y + 47);

    ctx.fillStyle = P.oakDark;
    ctx.font = `600 22px ${FONT}`;
    ctx.fillText(chat.time, W - 122, y + 48);

    ctx.fillStyle = '#4B635B';
    ctx.font = `600 25px ${FONT}`;
    ctx.fillText(chat.msg, 146, y + 104);

    ctx.fillStyle = P.accent;
    ctx.beginPath();
    ctx.arc(W - 84, y + 102, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = P.creamLight;
    ctx.font = `800 22px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText(chat.badge, W - 84, y + 104);
    ctx.textAlign = 'left';
  });

  ctx.restore();

  drawPhoneFrameChrome(ctx, W, H, 240, 'Admin Chat · IG & WhatsApp');

  ctx.fillStyle = P.accent;
  roundRectPath(ctx, 44, 134, 62, 62, 18);
  ctx.fill();
  ctx.fillStyle = P.creamLight;
  ctx.font = `800 28px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('ADM', 75, 166);
  ctx.textAlign = 'left';

  ctx.fillStyle = P.creamLight;
  ctx.font = `800 34px ${FONT}`;
  ctx.fillText('Mode Admin Toko', 124, 150);
  ctx.fillStyle = P.oakLight;
  ctx.font = `600 24px ${FONT}`;
  ctx.fillText('Order masuk lewat chat', 124, 186);

  ctx.fillStyle = P.accent;
  roundRectPath(ctx, W - 188, 138, 148, 54, 27);
  ctx.fill();
  ctx.fillStyle = P.creamLight;
  ctx.font = `800 24px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText(`${unreadCount} Baru`, W - 114, 166);
  ctx.textAlign = 'left';

  ctx.restore();
}

function drawEcommerceScreen(ctx: CanvasRenderingContext2D, stepIndex: number, tap: number) {
  const W = 720;
  const H = 1400;
  ctx.clearRect(0, 0, W, H);
  ctx.save();
  roundRectPath(ctx, 0, 0, W, H, 78);
  ctx.clip();

  ctx.fillStyle = '#FBF7F0';
  ctx.fillRect(0, 0, W, H);

  const steps = ['1. Keranjang', '2. Checkout', '3. Bayar'];
  steps.forEach((label, idx) => {
    const x = 32 + idx * 222;
    const active = idx === stepIndex;
    const done = idx < stepIndex;
    ctx.fillStyle = active ? P.accent : done ? P.sageDeep : '#EAE0CE';
    roundRectPath(ctx, x, 266, 208, 60, 30);
    ctx.fill();
    ctx.fillStyle = active || done ? P.creamLight : P.slatePine;
    ctx.font = `800 23px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(done ? `✓ ${label.slice(3)}` : label, x + 104, 297);
  });
  ctx.textAlign = 'left';

  if (stepIndex === 0) {
    ctx.fillStyle = P.slatePine;
    ctx.font = `800 34px ${FONT}`;
    ctx.fillText('Keranjang Belanja', 36, 384);

    const items = [
      { name: 'Kopi Arabika', qty: '2x', price: 'Rp 90.000', col: P.oakDark },
      { name: 'Toples Keramik', qty: '1x', price: 'Rp 85.000', col: P.accentSoft },
    ];
    items.forEach((it, idx) => {
      const y = 430 + idx * 212;
      ctx.fillStyle = '#FFFFFF';
      roundRectPath(ctx, 32, y, W - 64, 188, 26);
      ctx.fill();
      ctx.strokeStyle = 'rgba(49, 65, 64, 0.12)';
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.fillStyle = '#F2E8D8';
      roundRectPath(ctx, 54, y + 24, 140, 140, 20);
      ctx.fill();
      ctx.fillStyle = it.col;
      ctx.beginPath();
      ctx.arc(124, y + 94, 42, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = P.slatePine;
      ctx.font = `800 30px ${FONT}`;
      ctx.fillText(it.name, 218, y + 66);
      ctx.fillStyle = P.sageDeep;
      ctx.font = `700 24px ${FONT}`;
      ctx.fillText(`Jumlah: ${it.qty}`, 218, y + 106);
      ctx.fillStyle = P.accent;
      ctx.font = `800 32px ${FONT}`;
      ctx.fillText(it.price, 218, y + 148);
    });

    ctx.fillStyle = '#EFE6D8';
    roundRectPath(ctx, 32, 876, W - 64, 136, 26);
    ctx.fill();
    ctx.fillStyle = P.slatePine;
    ctx.font = `700 28px ${FONT}`;
    ctx.fillText('Subtotal Tertata', 62, 926);
    ctx.fillStyle = P.accent;
    ctx.font = `800 38px ${FONT}`;
    ctx.fillText('Rp 175.000', 62, 972);

    ctx.fillStyle = P.accent;
    roundRectPath(ctx, 32, 1052, W - 64, 96, 48);
    ctx.fill();
    ctx.fillStyle = P.creamLight;
    ctx.font = `800 32px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText('Lanjut Checkout →', W / 2, 1102);
    ctx.textAlign = 'left';
  } else if (stepIndex === 1) {
    ctx.fillStyle = P.slatePine;
    ctx.font = `800 34px ${FONT}`;
    ctx.fillText('Checkout Otomatis', 36, 384);

    ctx.fillStyle = '#FFFFFF';
    roundRectPath(ctx, 32, 430, W - 64, 210, 26);
    ctx.fill();
    ctx.strokeStyle = 'rgba(49, 65, 64, 0.12)';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = P.sageDeep;
    ctx.font = `800 24px ${FONT}`;
    ctx.fillText('ALAMAT PENGIRIMAN', 62, 476);
    ctx.fillStyle = P.slatePine;
    ctx.font = `800 28px ${FONT}`;
    ctx.fillText('Nadia R. · 0812-3456-7890', 62, 524);
    ctx.fillStyle = '#4B635B';
    ctx.font = `600 25px ${FONT}`;
    ctx.fillText('Jl. Melati No. 14, Yogyakarta', 62, 568);

    ctx.fillStyle = '#FFFFFF';
    roundRectPath(ctx, 32, 668, W - 64, 186, 26);
    ctx.fill();
    ctx.strokeStyle = P.sageDeep;
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.fillStyle = P.sageDeep;
    ctx.font = `800 24px ${FONT}`;
    ctx.fillText('PENGIRIMAN TERPILIH', 62, 714);
    ctx.fillStyle = P.slatePine;
    ctx.font = `800 28px ${FONT}`;
    ctx.fillText('Kurir Reguler (2-3 Hari)', 62, 762);
    ctx.fillStyle = P.accent;
    ctx.font = `800 30px ${FONT}`;
    ctx.fillText('Ongkir Rp 12.000 · Total Rp 187.000', 62, 808);

    ctx.fillStyle = '#E6EFEA';
    roundRectPath(ctx, 32, 882, W - 64, 118, 26);
    ctx.fill();
    ctx.fillStyle = P.sageDeep;
    ctx.font = `700 26px ${FONT}`;
    ctx.fillText('✓ Data alamat & ongkir otomatis tersimpan', 62, 942);

    ctx.fillStyle = P.accent;
    roundRectPath(ctx, 32, 1052, W - 64, 96, 48);
    ctx.fill();
    ctx.fillStyle = P.creamLight;
    ctx.font = `800 32px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText('Pilih Pembayaran →', W / 2, 1102);
    ctx.textAlign = 'left';
  } else {
    ctx.fillStyle = P.slatePine;
    ctx.font = `800 34px ${FONT}`;
    ctx.fillText('Pembayaran Terstruktur', 36, 384);

    ctx.fillStyle = '#FFFFFF';
    roundRectPath(ctx, 32, 430, W - 64, 480, 28);
    ctx.fill();
    ctx.strokeStyle = P.sageDeep;
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.fillStyle = '#EFE6D8';
    roundRectPath(ctx, W / 2 - 120, 474, 240, 240, 24);
    ctx.fill();
    ctx.fillStyle = P.slatePine;
    for (let gx = 0; gx < 5; gx++) {
      for (let gy = 0; gy < 5; gy++) {
        if ((gx + gy) % 2 === 0 || (gx === 2 && gy === 2)) {
          roundRectPath(ctx, W / 2 - 86 + gx * 36, 508 + gy * 36, 26, 26, 5);
          ctx.fill();
        }
      }
    }

    ctx.fillStyle = P.slatePine;
    ctx.font = `800 28px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText('QRIS / Virtual Account', W / 2, 764);
    ctx.fillStyle = P.accent;
    ctx.font = `800 40px ${FONT}`;
    ctx.fillText('Rp 187.000', W / 2, 822);
    ctx.textAlign = 'left';

    ctx.fillStyle = P.sageDeep;
    roundRectPath(ctx, 32, 950, W - 64, 150, 28);
    ctx.fill();
    ctx.fillStyle = P.creamLight;
    ctx.font = `800 32px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText('✓ PEMBAYARAN TERKONFIRMASI', W / 2, 1010);
    ctx.font = `600 24px ${FONT}`;
    ctx.fillStyle = P.sunGlow;
    ctx.fillText('Order masuk otomatis ke sistem toko', W / 2, 1056);
    ctx.textAlign = 'left';
  }

  if (tap > 0.02 && tap < 0.98) {
    ctx.save();
    ctx.strokeStyle = P.accent;
    ctx.lineWidth = 6;
    ctx.globalAlpha = Math.max(0, 1 - tap);
    ctx.beginPath();
    ctx.arc(W / 2, 1100, 24 + tap * 82, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  drawPhoneFrameChrome(ctx, W, H, 240, 'tokokamu.id/checkout');

  ctx.fillStyle = P.accent;
  ctx.beginPath();
  ctx.arc(76, 166, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = P.creamLight;
  roundRectPath(ctx, 60, 154, 32, 24, 5);
  ctx.fill();

  ctx.fillStyle = P.creamLight;
  ctx.font = `800 34px ${FONT}`;
  ctx.fillText('Toko Kamu', 124, 150);
  ctx.fillStyle = P.sageLight;
  ctx.font = `600 24px ${FONT}`;
  ctx.fillText('E-Commerce Resmi', 124, 186);

  ctx.restore();
}

const OWNER_ORDERS = [
  { id: '#1044', item: 'Kopi Arabika + Toples', total: 'Rp 187.000', status: '✓ Lunas' },
  { id: '#1043', item: 'Paket Hadiah', total: 'Rp 120.000', status: '✓ Lunas' },
  { id: '#1042', item: 'Madu Hutan (2x)', total: 'Rp 110.000', status: '✓ Lunas' },
] as const;

function drawOwnerDashboardScreen(ctx: CanvasRenderingContext2D, reveal: number) {
  const W = 720;
  const H = 1400;
  ctx.clearRect(0, 0, W, H);
  ctx.save();
  roundRectPath(ctx, 0, 0, W, H, 78);
  ctx.clip();

  ctx.fillStyle = '#FBF7F0';
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = P.sageDeep;
  roundRectPath(ctx, 32, 268, W - 64, 188, 28);
  ctx.fill();
  ctx.fillStyle = P.sunGlow;
  ctx.font = `700 24px ${FONT}`;
  ctx.textBaseline = 'middle';
  ctx.fillText('REKAP OTOMATIS HARI INI', 64, 314);
  ctx.fillStyle = P.creamLight;
  ctx.font = `800 46px ${FONT}`;
  ctx.fillText('Rp 1.450.000', 64, 372);
  ctx.fillStyle = P.sageLight;
  ctx.font = `700 25px ${FONT}`;
  ctx.fillText('✓ 14 Order Tercatat · 0 Salah Catat', 64, 422);

  ctx.fillStyle = P.slatePine;
  ctx.font = `800 30px ${FONT}`;
  ctx.fillText('Order Masuk Terbaru', 36, 502);

  OWNER_ORDERS.forEach((ord, idx) => {
    const show = Math.max(0, Math.min(1, reveal * 1.4 - idx * 0.22));
    if (show <= 0.02) return;
    const y = 544 + idx * 196 + (1 - show) * 28;
    ctx.save();
    ctx.globalAlpha = show;
    ctx.fillStyle = '#FFFFFF';
    roundRectPath(ctx, 32, y, W - 64, 172, 26);
    ctx.fill();
    ctx.strokeStyle = idx === 0 ? P.sageDeep : 'rgba(49, 65, 64, 0.14)';
    ctx.lineWidth = idx === 0 ? 4 : 2;
    ctx.stroke();

    ctx.fillStyle = P.slatePine;
    ctx.font = `800 26px ${FONT}`;
    ctx.fillText(ord.id, 62, y + 48);

    ctx.fillStyle = '#E6EFEA';
    roundRectPath(ctx, W - 208, y + 26, 148, 44, 22);
    ctx.fill();
    ctx.fillStyle = P.sageDeep;
    ctx.font = `800 22px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText(ord.status, W - 134, y + 49);
    ctx.textAlign = 'left';

    ctx.fillStyle = P.slatePine;
    ctx.font = `700 28px ${FONT}`;
    ctx.fillText(ord.item, 62, y + 96);

    ctx.fillStyle = P.accent;
    ctx.font = `800 30px ${FONT}`;
    ctx.fillText(ord.total, 62, y + 138);
    ctx.restore();
  });

  ctx.fillStyle = '#EFE6D8';
  roundRectPath(ctx, 32, 1146, W - 64, 98, 24);
  ctx.fill();
  ctx.fillStyle = P.sageDeep;
  ctx.font = `700 25px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('Stok & laporan terupdate otomatis ✓', W / 2, 1196);
  ctx.textAlign = 'left';

  drawPhoneFrameChrome(ctx, W, H, 240, 'tokokamu.id/admin');

  ctx.fillStyle = P.sageMid;
  ctx.beginPath();
  ctx.arc(76, 166, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = P.creamLight;
  ctx.font = `800 28px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('✓', 76, 168);
  ctx.textAlign = 'left';

  ctx.fillStyle = P.creamLight;
  ctx.font = `800 34px ${FONT}`;
  ctx.fillText('Dashboard Pemilik', 124, 150);
  ctx.fillStyle = P.sunGlow;
  ctx.font = `600 24px ${FONT}`;
  ctx.fillText('Semua order tertata rapi', 124, 186);

  ctx.restore();
}

export const AdminChatScreen3D: React.FC<{
  origin: V3;
  pos: V3;
  scale: number;
  tether: number;
  scroll: number;
  unreadCount: number;
  errorPulse: number;
  camQuat: THREE.Quaternion;
  frame: number;
}> = ({ origin, pos, scale, tether, scroll, unreadCount, errorPulse, camQuat, frame }) => {
  const scStep = Math.round(scroll * 24) / 24;
  const errStep = Math.round(errorPulse * 4) / 4;
  const tex = useMemo(
    () => canvasTexture(720, 1400, (ctx) => drawAdminChatScreen(ctx, scStep, unreadCount, errStep)),
    [scStep, unreadCount, errStep]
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

export const CustomerEcommerceScreen3D: React.FC<{
  origin: V3;
  pos: V3;
  scale: number;
  tether: number;
  stepIndex: number;
  tap: number;
  camQuat: THREE.Quaternion;
  frame: number;
}> = ({ origin, pos, scale, tether, stepIndex, tap, camQuat, frame }) => {
  const tStep = Math.round(tap * 12) / 12;
  const tex = useMemo(
    () => canvasTexture(720, 1400, (ctx) => drawEcommerceScreen(ctx, stepIndex, tStep)),
    [stepIndex, tStep]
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

export const OwnerDashboardScreen3D: React.FC<{
  origin: V3;
  pos: V3;
  scale: number;
  tether: number;
  reveal: number;
  camQuat: THREE.Quaternion;
  frame: number;
}> = ({ origin, pos, scale, tether, reveal, camQuat, frame }) => {
  const rStep = Math.round(reveal * 18) / 18;
  const tex = useMemo(
    () => canvasTexture(720, 1400, (ctx) => drawOwnerDashboardScreen(ctx, rStep)),
    [rStep]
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
