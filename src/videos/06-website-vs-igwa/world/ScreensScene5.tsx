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

const INBOX_ITEMS = [
  { ch: 'IG DM', name: 'Sinta R.', msg: 'Kak harga yang ini brp?', age: 'Baru saja', count: '6' },
  { ch: 'WA', name: 'Bagus P.', msg: 'Ongkir ke Surabaya brp?', age: '1m lalu', count: '9' },
  { ch: 'IG DM', name: 'Nadia L.', msg: 'Halo admin, kok blm dibales?', age: '2m lalu', count: '12' },
  { ch: 'WA', name: 'Rizky A.', msg: 'Mau revisi pesanan jd 3 pcs', age: '3m lalu', count: '4' },
  { ch: 'WA', name: 'Dewi K.', msg: 'Nomor reknya mana ya kak?', age: '4m lalu', count: '7' },
] as const;

function drawAdminEffortScreen(
  ctx: CanvasRenderingContext2D,
  scroll: number,
  unread: number,
  pulse: number
) {
  const W = 720;
  const H = 1400;
  ctx.clearRect(0, 0, W, H);
  ctx.save();
  roundRectPath(ctx, 0, 0, W, H, 78);
  ctx.clip();

  ctx.fillStyle = '#F9F3E9';
  ctx.fillRect(0, 0, W, H);

  ctx.save();
  ctx.translate(0, -scroll * 130);

  ctx.fillStyle = pulse > 0.4 ? '#FCE2D8' : '#EFE3D0';
  roundRectPath(ctx, 32, 264, W - 64, 124, 24);
  ctx.fill();
  ctx.strokeStyle = P.accent;
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.fillStyle = P.accent;
  ctx.font = `800 24px ${FONT}`;
  ctx.textBaseline = 'middle';
  ctx.fillText('ADMIN BALAS MANUAL TIAP HARI', 64, 304);
  ctx.fillStyle = P.slatePine;
  ctx.font = `800 32px ${FONT}`;
  ctx.fillText(`${unread} chat menumpuk · 5+ jam/hari`, 64, 348);

  INBOX_ITEMS.forEach((it, i) => {
    const y = 414 + i * 174;
    ctx.fillStyle = '#FFFFFF';
    roundRectPath(ctx, 32, y, W - 64, 152, 24);
    ctx.fill();
    ctx.strokeStyle = 'rgba(49, 65, 64, 0.14)';
    ctx.lineWidth = 2;
    ctx.stroke();

    const isIg = it.ch === 'IG DM';
    ctx.fillStyle = isIg ? P.accentSoft : P.sageMid;
    ctx.beginPath();
    ctx.arc(92, y + 76, 36, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = P.creamLight;
    ctx.font = `800 26px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText(it.name[0], 92, y + 78);
    ctx.textAlign = 'left';

    ctx.fillStyle = P.slatePine;
    ctx.font = `800 28px ${FONT}`;
    ctx.fillText(it.name, 146, y + 48);

    ctx.fillStyle = isIg ? '#FCE7DF' : '#E6EFEA';
    roundRectPath(ctx, 276, y + 28, 108, 36, 18);
    ctx.fill();
    ctx.fillStyle = isIg ? P.accent : P.sageDeep;
    ctx.font = `800 20px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText(it.ch, 330, y + 47);
    ctx.textAlign = 'left';

    ctx.fillStyle = P.oakDark;
    ctx.font = `600 21px ${FONT}`;
    ctx.fillText(it.age, W - 138, y + 48);

    ctx.fillStyle = '#4B635B';
    ctx.font = `600 24px ${FONT}`;
    ctx.fillText(it.msg, 146, y + 102);

    ctx.fillStyle = P.accent;
    ctx.beginPath();
    ctx.arc(W - 84, y + 100, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = P.creamLight;
    ctx.font = `800 21px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText(it.count, W - 84, y + 102);
    ctx.textAlign = 'left';
  });

  ctx.restore();

  ctx.fillStyle = P.slatePine;
  ctx.fillRect(0, 0, W, 240);
  ctx.fillStyle = P.creamLight;
  ctx.font = `700 26px ${FONT}`;
  ctx.fillText('23:42', 48, 56);
  ctx.fillStyle = '#1E2929';
  roundRectPath(ctx, W / 2 - 86, 30, 172, 48, 24);
  ctx.fill();

  ctx.fillStyle = P.accent;
  roundRectPath(ctx, 44, 132, 64, 64, 18);
  ctx.fill();
  ctx.fillStyle = P.creamLight;
  ctx.font = `800 26px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('ADM', 76, 165);
  ctx.textAlign = 'left';

  ctx.fillStyle = P.creamLight;
  ctx.font = `800 33px ${FONT}`;
  ctx.fillText('Inbox Admin IG & WA', 124, 148);
  ctx.fillStyle = P.oakLight;
  ctx.font = `600 23px ${FONT}`;
  ctx.fillText('Notifikasi masuk tanpa henti', 124, 184);

  ctx.fillStyle = P.accent;
  roundRectPath(ctx, W - 184, 136, 146, 54, 27);
  ctx.fill();
  ctx.fillStyle = P.creamLight;
  ctx.font = `800 24px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText(`${unread}+`, W - 111, 164);
  ctx.textAlign = 'left';

  ctx.fillStyle = '#EFE6D8';
  ctx.fillRect(0, H - 118, W, 118);
  ctx.fillStyle = '#FFFFFF';
  roundRectPath(ctx, 44, H - 100, W - 88, 54, 27);
  ctx.fill();
  ctx.fillStyle = P.sageDeep;
  ctx.font = `600 24px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('Admin IG & WhatsApp · Tiap Hari', W / 2, H - 72);
  ctx.textAlign = 'left';

  ctx.restore();
}

export const AdminEffortScreen3D: React.FC<{
  origin: V3;
  pos: V3;
  scale: number;
  tether: number;
  scroll: number;
  unread: number;
  pulse: number;
  camQuat: THREE.Quaternion;
  frame: number;
}> = ({ origin, pos, scale, tether, scroll, unread, pulse, camQuat, frame }) => {
  const sStep = Math.round(scroll * 14) / 14;
  const pStep = Math.round(pulse * 4) / 4;
  const uStep = Math.round(unread / 3) * 3;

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

  const tex = useMemo(
    () => canvasTexture(720, 1400, (ctx) => drawAdminEffortScreen(ctx, sStep, uStep, pStep)),
    [sStep, uStep, pStep]
  );
  useEffect(() => () => tex.dispose(), [tex]);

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
          <mesh position={[0, 0, 0.075]}>
            <planeGeometry args={[1.74, 3.38]} />
            <meshBasicMaterial map={tex} transparent toneMapped={false} />
          </mesh>
        </group>
      </group>
    </group>
  );
};
