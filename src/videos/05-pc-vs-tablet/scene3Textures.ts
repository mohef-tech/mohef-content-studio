import * as THREE from 'three';
import { PALETTE } from './constants';

const DISPLAY = '"DIN Condensed Bold", "DIN Condensed", "Avenir Next Condensed", Arial, sans-serif';
const BODY = '"Avenir Next", "Helvetica Neue", Arial, sans-serif';
const NUM = '"DIN Alternate Bold", "DIN Condensed Bold", Menlo, monospace';

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')!];
}

function finalize(c: HTMLCanvasElement): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export function makePcPortMonitorTexture(
  mode: 'ports' | 'service',
  active: boolean
): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(768, 460);
  ctx.fillStyle = PALETTE.screenLight;
  ctx.fillRect(0, 0, 768, 460);

  ctx.fillStyle = PALETTE.slateDeep;
  ctx.fillRect(0, 0, 768, 56);
  ctx.fillStyle = PALETTE.white;
  ctx.font = `700 24px ${BODY}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(
    mode === 'ports' ? 'PERANGKAT KASIR  •  USB + RJ11' : 'SERVIS & UPGRADE  •  MODULAR',
    24,
    29
  );
  ctx.fillStyle = active ? '#4ADE80' : PALETTE.aluminumLight;
  ctx.textAlign = 'right';
  ctx.fillText(active ? 'ONLINE' : 'SIAP', 744, 29);

  if (mode === 'ports') {
    const items = [
      ['PRINTER STRUK', 'USB TERHUBUNG', 'OK'],
      ['LACI KAS', 'RJ11 TERBUKA', 'OK'],
      ['SCANNER', 'USB AKTIF', 'OK'],
      ['LAN / POWER', 'STABIL', 'OK'],
    ];
    items.forEach(([title, sub, status], i) => {
      const y = 84 + i * 86;
      ctx.fillStyle = i < 2 && active ? PALETTE.slateDeep : PALETTE.white;
      roundRect(ctx, 26, y, 716, 70, 10);
      ctx.fill();
      ctx.strokeStyle = i < 2 && active ? PALETTE.accent : '#CBD5E1';
      ctx.lineWidth = i < 2 && active ? 3 : 2;
      ctx.stroke();

      ctx.fillStyle = i < 2 && active ? PALETTE.white : PALETTE.slateDeep;
      ctx.font = `700 24px ${BODY}`;
      ctx.textAlign = 'left';
      ctx.fillText(title, 50, y + 26);

      ctx.fillStyle = i < 2 && active ? PALETTE.aluminumLight : PALETTE.slateMid;
      ctx.font = `600 18px ${BODY}`;
      ctx.fillText(sub, 50, y + 50);

      ctx.fillStyle = active ? '#16A34A' : PALETTE.aluminum;
      roundRect(ctx, 616, y + 16, 104, 38, 8);
      ctx.fill();
      ctx.fillStyle = PALETTE.white;
      ctx.font = `700 20px ${NUM}`;
      ctx.textAlign = 'center';
      ctx.fillText(status, 668, y + 36);
    });
  } else {
    ctx.fillStyle = PALETTE.slateDeep;
    roundRect(ctx, 26, 84, 716, 150, 12);
    ctx.fill();
    ctx.fillStyle = active ? '#4ADE80' : PALETTE.accentBright;
    ctx.font = `700 26px ${BODY}`;
    ctx.textAlign = 'left';
    ctx.fillText(active ? 'KOMPONEN DIGANTI • HIDUP LAGI' : 'PANEL CASING TERBUKA', 54, 134);
    ctx.fillStyle = PALETTE.white;
    ctx.font = `700 44px ${DISPLAY}`;
    ctx.fillText(active ? 'SERVIS PER BAGIAN: SELESAI' : 'GANTI 1 MODUL SAJA', 54, 188);

    const parts = [
      ['SSD / RAM', active ? 'BARU' : 'CEK'],
      ['PSU', 'NORMAL'],
      ['MAINBOARD', 'NORMAL'],
    ];
    parts.forEach(([name, st], i) => {
      const x = 26 + i * 244;
      ctx.fillStyle = PALETTE.white;
      roundRect(ctx, x, 262, 228, 162, 10);
      ctx.fill();
      ctx.strokeStyle = i === 0 && active ? '#16A34A' : '#CBD5E1';
      ctx.lineWidth = i === 0 && active ? 4 : 2;
      ctx.stroke();

      ctx.fillStyle = PALETTE.slateDeep;
      ctx.font = `700 24px ${DISPLAY}`;
      ctx.textAlign = 'center';
      ctx.fillText(name, x + 114, 318);

      ctx.fillStyle = i === 0 && active ? '#16A34A' : PALETTE.slateMid;
      roundRect(ctx, x + 44, 354, 140, 44, 8);
      ctx.fill();
      ctx.fillStyle = PALETTE.white;
      ctx.font = `700 22px ${NUM}`;
      ctx.fillText(st, x + 114, 377);
    });
  }

  return finalize(c);
}

export function makeTabletAdapterTexture(disconnected: boolean): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(560, 388);
  ctx.fillStyle = PALETTE.screenLight;
  ctx.fillRect(0, 0, 560, 388);

  ctx.fillStyle = disconnected ? PALETTE.accent : PALETTE.slateDeep;
  ctx.fillRect(0, 0, 560, 52);
  ctx.fillStyle = PALETTE.white;
  ctx.font = `700 22px ${BODY}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('TABLET POS • ADAPTOR USB-C', 22, 26);
  ctx.textAlign = 'right';
  ctx.fillText(disconnected ? 'PUTUS' : 'RETRY...', 538, 26);

  ctx.fillStyle = PALETTE.white;
  roundRect(ctx, 28, 80, 504, 186, 14);
  ctx.fill();
  ctx.strokeStyle = disconnected ? PALETTE.accent : '#CBD5E1';
  ctx.lineWidth = disconnected ? 5 : 3;
  ctx.stroke();

  ctx.fillStyle = disconnected ? PALETTE.accent : PALETTE.slateDeep;
  ctx.font = `700 48px ${DISPLAY}`;
  ctx.textAlign = 'center';
  ctx.fillText(disconnected ? 'PRINTER TERPUTUS!' : 'MENYAMBUNGKAN...', 280, 146);

  ctx.fillStyle = PALETTE.slateMid;
  ctx.font = `700 24px ${BODY}`;
  ctx.fillText(
    disconnected ? 'Cek adaptor / kabel dongle' : 'Struk menunggu antrean cetak',
    280,
    208
  );

  ctx.fillStyle = disconnected ? PALETTE.slateDark : PALETTE.accent;
  roundRect(ctx, 110, 290, 340, 66, 12);
  ctx.fill();
  ctx.fillStyle = PALETTE.white;
  ctx.font = `700 28px ${NUM}`;
  ctx.fillText(disconnected ? 'STRUK TERTUNDA' : 'COBA LAGI', 280, 324);

  return finalize(c);
}

export function makeTabletCrackedTexture(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(560, 388);
  ctx.fillStyle = '#0F172A';
  ctx.fillRect(0, 0, 560, 388);

  const cx = 310;
  const cy = 186;
  const branches = [
    [-260, -140],
    [-210, 10],
    [-250, 160],
    [-90, 190],
    [120, 185],
    [240, 130],
    [250, -30],
    [210, -170],
    [20, -180],
  ];
  ctx.strokeStyle = 'rgba(226, 232, 240, 0.85)';
  ctx.lineWidth = 3;
  branches.forEach(([dx, dy]) => {
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + dx * 0.45, cy + dy * 0.35 + (dx % 17));
    ctx.lineTo(cx + dx, cy + dy);
    ctx.stroke();
  });
  [28, 62, 108].forEach((r) => {
    ctx.strokeStyle = 'rgba(203, 213, 225, 0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  });

  ctx.fillStyle = PALETTE.accent;
  roundRect(ctx, 130, 148, 300, 88, 12);
  ctx.fill();
  ctx.fillStyle = PALETTE.white;
  ctx.font = `700 44px ${DISPLAY}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('RUSAK / MATI', 280, 194);

  return finalize(c);
}

export function makeTabletNewTexture(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(560, 388);
  ctx.fillStyle = PALETTE.screenLight;
  ctx.fillRect(0, 0, 560, 388);

  ctx.fillStyle = PALETTE.slateDeep;
  ctx.fillRect(0, 0, 560, 54);
  ctx.fillStyle = PALETTE.white;
  ctx.font = `700 22px ${BODY}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('TABLET POS • UNIT BARU', 22, 27);
  ctx.fillStyle = '#4ADE80';
  ctx.textAlign = 'right';
  ctx.fillText('100%', 538, 27);

  ctx.fillStyle = PALETTE.slateDeep;
  roundRect(ctx, 64, 104, 432, 152, 16);
  ctx.fill();
  ctx.fillStyle = PALETTE.white;
  ctx.font = `700 50px ${DISPLAY}`;
  ctx.textAlign = 'center';
  ctx.fillText('GANTI 1 UNIT PENUH', 280, 164);
  ctx.fillStyle = PALETTE.accentBright;
  ctx.font = `700 28px ${NUM}`;
  ctx.fillText('BIAYA LEBIH MAHAL', 280, 218);

  ctx.fillStyle = PALETTE.accent;
  roundRect(ctx, 156, 286, 248, 62, 10);
  ctx.fill();
  ctx.fillStyle = PALETTE.white;
  ctx.font = `700 26px ${BODY}`;
  ctx.fillText('UNIT BARU UTUH', 280, 318);

  return finalize(c);
}

export function makeMotherboardTexture(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#1E293B';
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 2;
  for (let i = 16; i < 248; i += 20) {
    ctx.beginPath();
    ctx.moveTo(i, 12);
    ctx.lineTo(i, 244);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(12, i);
    ctx.lineTo(244, i);
    ctx.stroke();
  }
  ctx.fillStyle = '#0F172A';
  ctx.fillRect(88, 68, 86, 86);
  ctx.strokeStyle = '#64748B';
  ctx.lineWidth = 4;
  ctx.strokeRect(88, 68, 86, 86);
  ctx.fillStyle = '#475569';
  ctx.fillRect(32, 190, 192, 22);
  return finalize(c);
}
