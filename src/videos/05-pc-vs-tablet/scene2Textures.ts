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

export function makeBarcodeBoxTexture(label: string): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = PALETTE.paper;
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = PALETTE.aluminum;
  ctx.lineWidth = 6;
  ctx.strokeRect(8, 8, 240, 240);

  ctx.fillStyle = PALETTE.slateDeep;
  ctx.fillRect(20, 24, 216, 44);
  ctx.fillStyle = PALETTE.white;
  ctx.font = `700 28px ${NUM}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 128, 47);

  ctx.fillStyle = PALETTE.slateDark;
  const bars = [6, 3, 8, 2, 5, 3, 9, 4, 2, 7, 3, 6, 4, 8, 3, 5];
  let bx = 34;
  bars.forEach((w, i) => {
    if (i % 2 === 0) ctx.fillRect(bx, 102, w * 2, 92);
    bx += w * 2 + 4;
  });

  ctx.fillStyle = PALETTE.slateMid;
  ctx.font = `700 20px ${NUM}`;
  ctx.fillText('899-0124-08', 128, 218);
  return finalize(c);
}

export function makePcSpeedMonitorTexture(itemCount: number, secs: number): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(768, 460);
  ctx.fillStyle = PALETTE.screenLight;
  ctx.fillRect(0, 0, 768, 460);

  ctx.fillStyle = PALETTE.slateDeep;
  ctx.fillRect(0, 0, 768, 56);
  ctx.fillStyle = PALETTE.white;
  ctx.font = `700 24px ${BODY}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('SCAN CEPAT  •  KEYBOARD + USB', 24, 29);
  ctx.fillStyle = PALETTE.accentBright;
  ctx.textAlign = 'right';
  ctx.fillText(`${secs} DETIK`, 744, 29);

  const visible = Math.min(6, Math.max(0, itemCount));
  for (let i = 0; i < 6; i++) {
    const y = 78 + i * 58;
    const filled = i < visible;
    const newest = i === visible - 1;
    ctx.fillStyle = newest ? PALETTE.slateDeep : PALETTE.white;
    roundRect(ctx, 22, y, 472, 48, 8);
    ctx.fill();
    ctx.strokeStyle = newest ? PALETTE.accent : '#CBD5E1';
    ctx.lineWidth = newest ? 3 : 2;
    ctx.stroke();

    if (filled) {
      ctx.fillStyle = newest ? PALETTE.accentBright : PALETTE.accent;
      roundRect(ctx, 34, y + 10, 54, 28, 6);
      ctx.fill();
      ctx.fillStyle = PALETTE.white;
      ctx.font = `700 18px ${NUM}`;
      ctx.textAlign = 'center';
      ctx.fillText(`0${i + 1}`, 61, y + 25);

      ctx.fillStyle = newest ? PALETTE.white : PALETTE.slateDeep;
      ctx.font = `700 22px ${BODY}`;
      ctx.textAlign = 'left';
      ctx.fillText(`ITEM BARCODE #${i + 1}`, 104, y + 25);

      ctx.textAlign = 'right';
      ctx.font = `700 22px ${NUM}`;
      ctx.fillText('OK', 476, y + 25);
    } else {
      ctx.fillStyle = '#E2E8F0';
      ctx.fillRect(38, y + 19, 180, 10);
    }
  }

  ctx.fillStyle = PALETTE.slateDeep;
  roundRect(ctx, 514, 78, 232, 356, 10);
  ctx.fill();

  ctx.fillStyle = PALETTE.aluminumLight;
  ctx.font = `700 22px ${BODY}`;
  ctx.textAlign = 'center';
  ctx.fillText('ITEM MASUK', 630, 128);

  ctx.fillStyle = PALETTE.white;
  ctx.font = `700 132px ${NUM}`;
  ctx.fillText(String(itemCount), 630, 224);

  ctx.fillStyle = PALETTE.accent;
  roundRect(ctx, 538, 306, 184, 52, 8);
  ctx.fill();
  ctx.fillStyle = PALETTE.white;
  ctx.font = `700 22px ${BODY}`;
  ctx.fillText(itemCount >= 6 ? 'SELESAI' : 'SCANNING', 630, 333);

  ctx.fillStyle = PALETTE.aluminumLight;
  ctx.font = `700 18px ${NUM}`;
  ctx.fillText('KEYBOARD AKTIF', 630, 396);

  return finalize(c);
}

export function makePcReportMonitorTexture(reveal: number): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(768, 460);
  ctx.fillStyle = PALETTE.screenLight;
  ctx.fillRect(0, 0, 768, 460);

  ctx.fillStyle = PALETTE.slateDeep;
  ctx.fillRect(0, 0, 768, 56);
  ctx.fillStyle = PALETTE.white;
  ctx.font = `700 24px ${BODY}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('STOK & LAPORAN  •  LAYAR LEGA 24"', 24, 29);
  ctx.fillStyle = PALETTE.accentBright;
  ctx.textAlign = 'right';
  ctx.fillText('LIVE', 744, 29);

  ctx.fillStyle = PALETTE.white;
  roundRect(ctx, 22, 76, 356, 360, 10);
  ctx.fill();
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = PALETTE.slateDeep;
  ctx.font = `700 24px ${DISPLAY}`;
  ctx.textAlign = 'left';
  ctx.fillText('STOK GUDANG', 42, 112);

  const stocks = [
    ['Kopi Arabika', 0.84, '84'],
    ['Cup 12oz', 0.92, '120'],
    ['Gula Aren', 0.54, '46'],
    ['Susu UHT', 0.22, '18'],
  ];
  stocks.forEach(([name, ratio, qty], i) => {
    const yy = 154 + i * 68;
    const low = i === 3;
    ctx.fillStyle = low ? PALETTE.accent : PALETTE.slateDeep;
    ctx.font = `700 20px ${BODY}`;
    ctx.textAlign = 'left';
    ctx.fillText(name as string, 42, yy);
    ctx.textAlign = 'right';
    ctx.font = `700 22px ${NUM}`;
    ctx.fillText(low ? `${qty} !` : (qty as string), 356, yy);

    ctx.fillStyle = '#E2E8F0';
    roundRect(ctx, 42, yy + 16, 314, 16, 6);
    ctx.fill();
    ctx.fillStyle = low ? PALETTE.accent : PALETTE.slateMid;
    const w = Math.max(12, 314 * (ratio as number) * Math.max(0.15, reveal));
    roundRect(ctx, 42, yy + 16, w, 16, 6);
    ctx.fill();
  });

  ctx.fillStyle = PALETTE.white;
  roundRect(ctx, 396, 76, 350, 360, 10);
  ctx.fill();
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = PALETTE.slateDeep;
  ctx.font = `700 24px ${DISPLAY}`;
  ctx.textAlign = 'left';
  ctx.fillText('LAPORAN HARIAN', 418, 112);

  ctx.fillStyle = PALETTE.slateDeep;
  roundRect(ctx, 418, 138, 148, 86, 8);
  ctx.fill();
  ctx.fillStyle = PALETTE.aluminumLight;
  ctx.font = `700 15px ${BODY}`;
  ctx.fillText('OMZET', 432, 162);
  ctx.fillStyle = PALETTE.white;
  ctx.font = `700 28px ${NUM}`;
  ctx.fillText('4,8 JT', 432, 198);

  ctx.fillStyle = PALETTE.accent;
  roundRect(ctx, 578, 138, 148, 86, 8);
  ctx.fill();
  ctx.fillStyle = '#FFE8E6';
  ctx.font = `700 15px ${BODY}`;
  ctx.fillText('MARGIN', 592, 162);
  ctx.fillStyle = PALETTE.white;
  ctx.font = `700 28px ${NUM}`;
  ctx.fillText('38%', 592, 198);

  const bars = [0.46, 0.62, 0.54, 0.78, 0.92, 0.68];
  const days = ['SN', 'SL', 'RB', 'KM', 'JM', 'SB'];
  bars.forEach((h, i) => {
    const bx = 424 + i * 50;
    const bh = 132 * h * Math.max(0.15, reveal);
    ctx.fillStyle = i === 4 ? PALETTE.accent : PALETTE.slateMid;
    roundRect(ctx, bx, 386 - bh, 34, bh, 6);
    ctx.fill();
    ctx.fillStyle = PALETTE.slateMid;
    ctx.font = `700 16px ${NUM}`;
    ctx.textAlign = 'center';
    ctx.fillText(days[i], bx + 17, 412);
  });

  return finalize(c);
}

export function makeTabletCalmTexture(step: number): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(560, 388);
  ctx.fillStyle = PALETTE.screenLight;
  ctx.fillRect(0, 0, 560, 388);

  ctx.fillStyle = PALETTE.slateDeep;
  ctx.fillRect(0, 0, 560, 48);
  ctx.fillStyle = PALETTE.white;
  ctx.font = `700 22px ${BODY}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('TABLET POS • SANTAI', 20, 25);
  ctx.fillStyle = step > 0 ? PALETTE.accentBright : PALETTE.aluminumLight;
  ctx.textAlign = 'right';
  ctx.fillText('60 CM', 540, 25);

  const items = ['Kopi Susu', 'Roti Bakar', 'Teh Lemon', 'Air Mineral'];
  items.forEach((label, idx) => {
    const r = Math.floor(idx / 2);
    const col = idx % 2;
    const x = 22 + col * 168;
    const y = 72 + r * 144;
    const active = step >= 1 && idx === 0;
    ctx.fillStyle = active ? PALETTE.slateDeep : PALETTE.white;
    roundRect(ctx, x, y, 152, 126, 12);
    ctx.fill();
    ctx.strokeStyle = active ? PALETTE.accent : '#CBD5E1';
    ctx.lineWidth = active ? 4 : 2;
    ctx.stroke();

    ctx.fillStyle = active ? PALETTE.accentBright : PALETTE.aluminum;
    ctx.fillRect(x + 18, y + 26, 78, 10);
    ctx.fillStyle = active ? PALETTE.white : PALETTE.slateDeep;
    ctx.font = `700 22px ${BODY}`;
    ctx.textAlign = 'left';
    ctx.fillText(label, x + 18, y + 86);
  });

  ctx.fillStyle = PALETTE.slateDeep;
  roundRect(ctx, 368, 72, 170, 270, 12);
  ctx.fill();
  ctx.fillStyle = PALETTE.aluminumLight;
  ctx.font = `700 18px ${BODY}`;
  ctx.textAlign = 'center';
  ctx.fillText(step >= 2 ? 'LUNAS' : 'TOTAL', 453, 128);
  ctx.fillStyle = PALETTE.white;
  ctx.font = `700 32px ${NUM}`;
  ctx.fillText(step >= 1 ? '35.000' : '15.000', 453, 174);

  ctx.fillStyle = step >= 2 ? PALETTE.accentBright : PALETTE.accent;
  roundRect(ctx, 388, 256, 130, 58, 10);
  ctx.fill();
  ctx.fillStyle = PALETTE.white;
  ctx.font = `700 22px ${BODY}`;
  ctx.fillText(step >= 2 ? 'SELESAI' : 'BAYAR', 453, 286);

  return finalize(c);
}

export function makeTabletTableTexture(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(560, 388);
  ctx.fillStyle = PALETTE.screenLight;
  ctx.fillRect(0, 0, 560, 388);

  ctx.fillStyle = PALETTE.accent;
  ctx.fillRect(0, 0, 560, 54);
  ctx.fillStyle = PALETTE.white;
  ctx.font = `700 24px ${BODY}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('MEJA PELANGGAN • #04', 22, 28);
  ctx.textAlign = 'right';
  ctx.fillText('WIFI', 538, 28);

  ctx.fillStyle = PALETTE.white;
  roundRect(ctx, 24, 78, 512, 168, 14);
  ctx.fill();
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 2;
  ctx.stroke();

  const orders = [
    ['1× Espresso', '22.000'],
    ['1× Croissant', '28.000'],
  ];
  orders.forEach(([name, price], i) => {
    const yy = 128 + i * 64;
    ctx.fillStyle = PALETTE.slateDeep;
    ctx.font = `700 28px ${BODY}`;
    ctx.textAlign = 'left';
    ctx.fillText(name, 48, yy);
    ctx.textAlign = 'right';
    ctx.font = `700 28px ${NUM}`;
    ctx.fillText(price, 512, yy);
  });

  ctx.fillStyle = PALETTE.slateDeep;
  roundRect(ctx, 24, 270, 512, 88, 14);
  ctx.fill();
  ctx.fillStyle = PALETTE.white;
  ctx.font = `700 32px ${DISPLAY}`;
  ctx.textAlign = 'left';
  ctx.fillText('TOTAL 50.000', 50, 315);

  ctx.fillStyle = PALETTE.accent;
  roundRect(ctx, 356, 286, 158, 56, 10);
  ctx.fill();
  ctx.fillStyle = PALETTE.white;
  ctx.font = `700 24px ${BODY}`;
  ctx.textAlign = 'center';
  ctx.fillText('KONFIRMASI', 435, 315);

  return finalize(c);
}

export function makeScoreboardRoundTexture(
  pcScore: number,
  tabScore: number,
  activeRound: number,
  doneRounds: number,
  subLabel: string,
  flashSide: 'none' | 'pc' | 'tab',
  flashStrength: number
): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(1024, 340);
  ctx.fillStyle = PALETTE.slateDeep;
  ctx.fillRect(0, 0, 1024, 340);

  ctx.strokeStyle = PALETTE.aluminum;
  ctx.lineWidth = 6;
  ctx.strokeRect(10, 10, 1004, 320);

  const pcHot = flashSide === 'pc' && flashStrength > 0.05;
  const tabHot = flashSide === 'tab' && flashStrength > 0.05;

  ctx.fillStyle = pcHot ? PALETTE.accent : PALETTE.slateDark;
  roundRect(ctx, 32, 32, 260, 276, 12);
  ctx.fill();
  if (pcHot) {
    ctx.strokeStyle = PALETTE.white;
    ctx.lineWidth = 6;
    ctx.stroke();
  }

  ctx.fillStyle = tabHot ? PALETTE.accent : PALETTE.slateDark;
  roundRect(ctx, 732, 32, 260, 276, 12);
  ctx.fill();
  if (tabHot) {
    ctx.strokeStyle = PALETTE.white;
    ctx.lineWidth = 6;
    ctx.stroke();
  }

  ctx.fillStyle = pcHot ? PALETTE.white : PALETTE.aluminumLight;
  ctx.font = `700 48px ${DISPLAY}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('PC KASIR', 162, 76);
  ctx.fillStyle = tabHot ? PALETTE.white : PALETTE.aluminumLight;
  ctx.fillText('TABLET POS', 862, 76);

  ctx.fillStyle = PALETTE.white;
  ctx.font = `700 192px ${NUM}`;
  ctx.fillText(String(pcScore), 162, 206);
  ctx.fillText(String(tabScore), 862, 206);

  ctx.fillStyle = PALETTE.aluminumLight;
  ctx.font = `700 32px ${BODY}`;
  ctx.fillText('SKOR', 512, 74);

  ctx.fillStyle = PALETTE.accentBright;
  ctx.fillRect(466, 100, 92, 6);

  const pipRadius = 25;
  const pipGap = 74;
  const startX = 512 - pipGap * 2;
  for (let i = 0; i < 5; i++) {
    const px = startX + i * pipGap;
    const py = 184;
    const num = i + 1;
    const isCurrent = num === activeRound;
    const isDone = num <= doneRounds;
    ctx.beginPath();
    ctx.arc(px, py, isCurrent ? pipRadius + 4 : pipRadius, 0, Math.PI * 2);
    ctx.fillStyle = isCurrent ? PALETTE.accent : isDone ? PALETTE.slateMid : PALETTE.slateDark;
    ctx.fill();
    ctx.lineWidth = isCurrent ? 5 : 4;
    ctx.strokeStyle = isCurrent ? PALETTE.white : isDone ? PALETTE.accentBright : PALETTE.aluminum;
    ctx.stroke();

    ctx.fillStyle = isCurrent || isDone ? PALETTE.white : PALETTE.aluminumLight;
    ctx.font = `700 24px ${NUM}`;
    ctx.fillText(String(num), px, py + 1);
  }

  ctx.fillStyle = PALETTE.white;
  ctx.font = `700 31px ${BODY}`;
  ctx.fillText(subLabel, 512, 268);

  return finalize(c);
}

export function makeCompactRulerTexture(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(512, 96);
  ctx.fillStyle = PALETTE.slateDeep;
  ctx.fillRect(0, 0, 512, 96);
  ctx.fillStyle = PALETTE.accent;
  ctx.fillRect(0, 0, 20, 96);
  ctx.fillRect(492, 0, 20, 96);
  ctx.strokeStyle = PALETTE.white;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(28, 48);
  ctx.lineTo(186, 48);
  ctx.moveTo(326, 48);
  ctx.lineTo(484, 48);
  ctx.stroke();
  ctx.fillStyle = PALETTE.white;
  ctx.font = `700 42px ${NUM}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('60 CM', 256, 50);
  return finalize(c);
}
