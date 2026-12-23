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

export function makeCalendarTexture(year: number): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 224);
  ctx.fillStyle = PALETTE.paper;
  ctx.fillRect(0, 0, 256, 224);

  ctx.fillStyle = year >= 2 ? PALETTE.accent : PALETTE.slateDeep;
  ctx.fillRect(0, 0, 256, 62);

  ctx.fillStyle = PALETTE.white;
  ctx.font = `700 28px ${BODY}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('UMUR PAKAI', 128, 32);

  ctx.fillStyle = PALETTE.slateDeep;
  ctx.font = `700 92px ${NUM}`;
  ctx.fillText(`TH ${year}`, 128, 138);

  ctx.fillStyle = PALETTE.slateMid;
  ctx.font = `700 20px ${BODY}`;
  ctx.fillText(year === 1 ? 'TAHUN AWAL' : `TAHUN KE-${year}`, 128, 198);

  return finalize(c);
}

export function makeCostBlockTexture(
  label: string,
  sub: string,
  accent: boolean
): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 128);
  ctx.fillStyle = accent ? PALETTE.accent : PALETTE.slateDeep;
  ctx.fillRect(0, 0, 256, 128);

  ctx.strokeStyle = PALETTE.white;
  ctx.lineWidth = 4;
  ctx.strokeRect(6, 6, 244, 116);

  ctx.fillStyle = PALETTE.white;
  ctx.font = `700 38px ${DISPLAY}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 128, 48);

  ctx.fillStyle = accent ? '#FFE8E6' : PALETTE.aluminumLight;
  ctx.font = `700 22px ${BODY}`;
  ctx.fillText(sub, 128, 92);

  return finalize(c);
}

export function makePcSummaryScreenTexture(phase: 'cost' | 'coexist'): THREE.CanvasTexture {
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
    phase === 'cost' ? 'BIAYA TOTAL  •  4 TAHUN' : 'PC KASIR  •  RITME RAMAI',
    24,
    29
  );
  ctx.fillStyle = '#4ADE80';
  ctx.textAlign = 'right';
  ctx.fillText(phase === 'cost' ? 'HEMAT' : 'SIAP KERJA', 744, 29);

  ctx.fillStyle = PALETTE.slateDeep;
  roundRect(ctx, 28, 84, 712, 136, 12);
  ctx.fill();
  ctx.fillStyle = '#4ADE80';
  ctx.font = `700 24px ${BODY}`;
  ctx.textAlign = 'left';
  ctx.fillText(phase === 'cost' ? 'PERAWATAN MODULAR' : 'COCOK UNTUK:', 54, 124);
  ctx.fillStyle = PALETTE.white;
  ctx.font = `700 44px ${DISPLAY}`;
  ctx.fillText(
    phase === 'cost' ? 'GANTI KOMPONEN • UMUR PANJANG' : 'ANTREAN PADAT & TRANSAKSI CEPAT',
    54,
    178
  );

  const bars = [
    ['TH 1', 0.62, PALETTE.slateMid],
    ['TH 2', 0.66, PALETTE.slateMid],
    ['TH 3', 0.7, PALETTE.slateDeep],
    ['TH 4', 0.74, '#16A34A'],
  ] as const;

  bars.forEach(([yr, ratio, col], i) => {
    const x = 38 + i * 178;
    const h = Math.round(140 * ratio);
    const y = 398 - h;
    ctx.fillStyle = col;
    roundRect(ctx, x, y, 146, h, 8);
    ctx.fill();
    ctx.fillStyle = PALETTE.white;
    ctx.font = `700 26px ${NUM}`;
    ctx.textAlign = 'center';
    ctx.fillText(yr, x + 73, y + 34);
  });

  return finalize(c);
}

export function makeTabletSummaryScreenTexture(phase: 'cost' | 'coexist'): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(560, 388);
  ctx.fillStyle = PALETTE.screenLight;
  ctx.fillRect(0, 0, 560, 388);

  ctx.fillStyle = phase === 'cost' ? PALETTE.accent : PALETTE.slateDeep;
  ctx.fillRect(0, 0, 560, 52);
  ctx.fillStyle = PALETTE.white;
  ctx.font = `700 22px ${BODY}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(
    phase === 'cost' ? 'BIAYA GANTI UNIT' : 'TABLET POS  •  RINGKAS',
    22,
    26
  );
  ctx.textAlign = 'right';
  ctx.fillText(phase === 'cost' ? 'NAIK' : 'SIAP', 538, 26);

  ctx.fillStyle = PALETTE.slateDeep;
  roundRect(ctx, 28, 78, 504, 118, 14);
  ctx.fill();
  ctx.fillStyle = phase === 'cost' ? PALETTE.accentBright : '#4ADE80';
  ctx.font = `700 22px ${BODY}`;
  ctx.textAlign = 'center';
  ctx.fillText(phase === 'cost' ? 'TOTAL 4 TAHUN' : 'COCOK UNTUK:', 280, 112);
  ctx.fillStyle = PALETTE.white;
  ctx.font = `700 42px ${DISPLAY}`;
  ctx.fillText(phase === 'cost' ? 'GANTI UNIT BERULANG' : 'OUTLET RINGKAS & SANTAI', 280, 158);

  const steps = phase === 'cost'
    ? [
        ['TH 1', '1x', PALETTE.slateMid],
        ['TH 2', '2x', PALETTE.accent],
        ['TH 3', '3x', PALETTE.accent],
      ]
    : [
        ['RINGKAS', 'OK', PALETTE.slateDeep],
        ['PORTABEL', 'OK', PALETTE.slateDeep],
        ['HEMAT RUANG', 'OK', '#16A34A'],
      ];

  steps.forEach(([t, v, col], i) => {
    const x = 28 + i * 172;
    ctx.fillStyle = col;
    roundRect(ctx, x, 222, 158, 134, 12);
    ctx.fill();
    ctx.fillStyle = PALETTE.white;
    ctx.font = `700 24px ${BODY}`;
    ctx.fillText(t, x + 79, 264);
    ctx.font = `700 40px ${NUM}`;
    ctx.fillText(v, x + 79, 314);
  });

  return finalize(c);
}
