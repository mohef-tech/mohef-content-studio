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

function finalize(c: HTMLCanvasElement, rx = 1, ry = 1): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  if (rx > 1 || ry > 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(rx, ry);
  }
  return tex;
}

function seededRand(seedInit: number): () => number {
  let s = seedInit;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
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

export function makeConcreteTexture(baseHex: string, rx = 2, ry = 2): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);

  const rand = seededRand(137);
  for (let i = 0; i < 1600; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const sz = 1 + rand() * 2.5;
    ctx.fillStyle = i % 2 === 0 ? '#FFFFFF' : '#64748B';
    ctx.globalAlpha = 0.04 + rand() * 0.04;
    ctx.fillRect(x, y, sz, sz);
  }
  ctx.globalAlpha = 0.14;
  ctx.strokeStyle = '#7C8796';
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, 510, 510);
  ctx.beginPath();
  ctx.moveTo(256, 0);
  ctx.lineTo(256, 512);
  ctx.stroke();
  ctx.globalAlpha = 1;
  return finalize(c, rx, ry);
}

export function makeBenchtopTexture(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(1024, 512);
  ctx.fillStyle = '#AEB7C2';
  ctx.fillRect(0, 0, 1024, 512);

  const rand = seededRand(71);
  for (let y = 0; y < 512; y += 2) {
    ctx.fillStyle = y % 4 === 0 ? '#FFFFFF' : '#475569';
    ctx.globalAlpha = 0.03 + rand() * 0.025;
    ctx.fillRect(0, y, 1024, 1);
  }
  ctx.globalAlpha = 1;

  ctx.strokeStyle = 'rgba(32, 41, 56, 0.36)';
  ctx.lineWidth = 4;
  ctx.setLineDash([14, 10]);
  roundRect(ctx, 36, 48, 370, 416, 12);
  ctx.stroke();

  roundRect(ctx, 646, 132, 300, 250, 12);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = 'rgba(32, 41, 56, 0.62)';
  ctx.font = `700 24px ${BODY}`;
  ctx.textAlign = 'left';
  ctx.fillText('PC KASIR', 54, 446);
  ctx.textAlign = 'right';
  ctx.fillText('TABLET POS', 926, 362);

  return finalize(c);
}

export function makeVsPlaqueTexture(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(512, 448);
  ctx.fillStyle = PALETTE.slateDeep;
  ctx.fillRect(0, 0, 512, 448);

  ctx.fillStyle = PALETTE.accent;
  ctx.beginPath();
  ctx.moveTo(64, 0);
  ctx.lineTo(448, 0);
  ctx.lineTo(392, 448);
  ctx.lineTo(8, 448);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = PALETTE.slateDeep;
  ctx.fillRect(0, 0, 512, 14);
  ctx.fillRect(0, 434, 512, 14);

  ctx.fillStyle = PALETTE.white;
  ctx.font = `700 282px ${DISPLAY}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('VS', 256, 242);

  return finalize(c);
}

export function makeScoreboardTexture(
  pcScore: number,
  tabScore: number,
  litRounds: number,
  subLabel: string
): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(1024, 340);
  ctx.fillStyle = PALETTE.slateDeep;
  ctx.fillRect(0, 0, 1024, 340);

  ctx.strokeStyle = PALETTE.aluminum;
  ctx.lineWidth = 6;
  ctx.strokeRect(10, 10, 1004, 320);

  ctx.fillStyle = PALETTE.slateDark;
  roundRect(ctx, 32, 32, 260, 276, 12);
  ctx.fill();
  roundRect(ctx, 732, 32, 260, 276, 12);
  ctx.fill();

  ctx.fillStyle = PALETTE.aluminumLight;
  ctx.font = `700 48px ${DISPLAY}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('PC KASIR', 162, 76);
  ctx.fillText('TABLET POS', 862, 76);

  ctx.fillStyle = PALETTE.white;
  ctx.font = `700 192px ${NUM}`;
  ctx.fillText(String(pcScore), 162, 206);
  ctx.fillText(String(tabScore), 862, 206);

  ctx.fillStyle = PALETTE.aluminumLight;
  ctx.font = `700 34px ${BODY}`;
  ctx.fillText('SKOR', 512, 74);

  ctx.fillStyle = PALETTE.accentBright;
  ctx.fillRect(466, 102, 92, 6);

  const pipRadius = 25;
  const pipGap = 74;
  const startX = 512 - pipGap * 2;
  for (let i = 0; i < 5; i++) {
    const px = startX + i * pipGap;
    const py = 186;
    const active = i < litRounds;
    ctx.beginPath();
    ctx.arc(px, py, pipRadius, 0, Math.PI * 2);
    ctx.fillStyle = active ? PALETTE.accent : PALETTE.slateDark;
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = active ? PALETTE.white : PALETTE.aluminum;
    ctx.stroke();

    ctx.fillStyle = active ? PALETTE.white : PALETTE.aluminumLight;
    ctx.font = `700 24px ${NUM}`;
    ctx.fillText(String(i + 1), px, py + 1);
  }

  ctx.fillStyle = litRounds > 0 ? PALETTE.white : PALETTE.aluminumLight;
  ctx.font = `700 34px ${BODY}`;
  ctx.fillText(subLabel, 512, 268);

  return finalize(c);
}

export function makePcMonitorTexture(active: boolean): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(768, 460);
  ctx.fillStyle = PALETTE.screenLight;
  ctx.fillRect(0, 0, 768, 460);

  ctx.fillStyle = PALETTE.slateDeep;
  ctx.fillRect(0, 0, 768, 54);
  ctx.fillStyle = PALETTE.white;
  ctx.font = `700 24px ${BODY}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('KASIR UTAMA  •  LAN + USB', 24, 28);
  ctx.fillStyle = active ? PALETTE.accentBright : PALETTE.aluminumLight;
  ctx.textAlign = 'right';
  ctx.fillText('SIAP', 744, 28);

  const cols = 3;
  const rows = 3;
  const cardW = 148;
  const cardH = 104;
  for (let r = 0; r < rows; r++) {
    for (let col = 0; col < cols; col++) {
      const idx = r * cols + col;
      const x = 22 + col * (cardW + 12);
      const y = 78 + r * (cardH + 14);
      const selected = active && idx === 4;
      ctx.fillStyle = selected ? PALETTE.slateDeep : PALETTE.white;
      roundRect(ctx, x, y, cardW, cardH, 8);
      ctx.fill();
      ctx.strokeStyle = selected ? PALETTE.accent : '#CBD5E1';
      ctx.lineWidth = selected ? 4 : 2;
      ctx.stroke();

      ctx.fillStyle = selected ? PALETTE.accentBright : PALETTE.aluminum;
      ctx.fillRect(x + 14, y + 18, cardW - 56, 12);
      ctx.fillStyle = selected ? '#E2E8F0' : '#94A3B8';
      ctx.fillRect(x + 14, y + 44, cardW - 34, 9);
      ctx.fillStyle = selected ? PALETTE.white : PALETTE.slateDeep;
      ctx.font = `700 22px ${NUM}`;
      ctx.textAlign = 'left';
      ctx.fillText(`SKU 0${idx + 1}`, x + 14, y + 80);
    }
  }

  ctx.fillStyle = PALETTE.white;
  roundRect(ctx, 514, 78, 232, 356, 8);
  ctx.fill();
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = PALETTE.slateDeep;
  ctx.font = `700 22px ${BODY}`;
  ctx.fillText('STRUK AKTIF', 534, 110);

  const items = [
    ['Item A', '25.000'],
    ['Item B', '40.000'],
    ['Item C', '15.000'],
  ];
  items.forEach(([name, price], i) => {
    const yy = 158 + i * 44;
    ctx.fillStyle = PALETTE.slateMid;
    ctx.font = `600 19px ${BODY}`;
    ctx.textAlign = 'left';
    ctx.fillText(name, 534, yy);
    ctx.textAlign = 'right';
    ctx.font = `700 19px ${NUM}`;
    ctx.fillText(price, 726, yy);
  });

  ctx.strokeStyle = '#CBD5E1';
  ctx.beginPath();
  ctx.moveTo(534, 290);
  ctx.lineTo(726, 290);
  ctx.stroke();

  ctx.fillStyle = PALETTE.slateDeep;
  ctx.font = `700 24px ${NUM}`;
  ctx.textAlign = 'left';
  ctx.fillText('TOTAL', 534, 326);
  ctx.textAlign = 'right';
  ctx.fillText('80.000', 726, 326);

  ctx.fillStyle = PALETTE.accent;
  roundRect(ctx, 534, 360, 192, 54, 8);
  ctx.fill();
  ctx.fillStyle = PALETTE.white;
  ctx.font = `700 24px ${BODY}`;
  ctx.textAlign = 'center';
  ctx.fillText('CETAK STRUK', 630, 388);

  return finalize(c);
}

export function makeTabletScreenTexture(highlight: boolean): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(560, 388);
  ctx.fillStyle = PALETTE.screenLight;
  ctx.fillRect(0, 0, 560, 388);

  ctx.fillStyle = highlight ? PALETTE.accent : PALETTE.slateDeep;
  ctx.fillRect(0, 0, 560, 48);
  ctx.fillStyle = PALETTE.white;
  ctx.font = `700 22px ${BODY}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('TABLET POS', 20, 25);
  ctx.textAlign = 'right';
  ctx.fillText('BT / WIFI', 540, 25);

  for (let r = 0; r < 2; r++) {
    for (let col = 0; col < 2; col++) {
      const x = 22 + col * 168;
      const y = 70 + r * 144;
      ctx.fillStyle = PALETTE.white;
      roundRect(ctx, x, y, 152, 128, 12);
      ctx.fill();
      ctx.strokeStyle = highlight ? PALETTE.accent : '#CBD5E1';
      ctx.lineWidth = highlight ? 3 : 2;
      ctx.stroke();

      ctx.fillStyle = PALETTE.slateMid;
      ctx.fillRect(x + 18, y + 26, 86, 12);
      ctx.fillStyle = PALETTE.aluminum;
      ctx.fillRect(x + 18, y + 54, 112, 10);
      ctx.fillStyle = PALETTE.slateDeep;
      ctx.font = `700 22px ${NUM}`;
      ctx.textAlign = 'left';
      ctx.fillText(`MENU ${r * 2 + col + 1}`, x + 18, y + 98);
    }
  }

  ctx.fillStyle = PALETTE.slateDeep;
  roundRect(ctx, 368, 70, 170, 272, 12);
  ctx.fill();
  ctx.fillStyle = PALETTE.aluminumLight;
  ctx.font = `700 18px ${BODY}`;
  ctx.textAlign = 'center';
  ctx.fillText('TOTAL', 453, 126);
  ctx.fillStyle = PALETTE.white;
  ctx.font = `700 30px ${NUM}`;
  ctx.fillText('40.000', 453, 170);

  ctx.fillStyle = PALETTE.accent;
  roundRect(ctx, 390, 260, 126, 56, 10);
  ctx.fill();
  ctx.fillStyle = PALETTE.white;
  ctx.font = `700 22px ${BODY}`;
  ctx.fillText('BAYAR', 453, 289);

  return finalize(c);
}

export function makeBadgeTexture(
  title: string,
  subtitle: string,
  accentTop = false
): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(512, 192);
  ctx.fillStyle = accentTop ? PALETTE.accent : PALETTE.slateDeep;
  ctx.fillRect(0, 0, 512, 192);

  ctx.strokeStyle = PALETTE.white;
  ctx.lineWidth = 4;
  ctx.strokeRect(10, 10, 492, 172);

  ctx.fillStyle = PALETTE.white;
  ctx.font = `700 84px ${DISPLAY}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, 256, 78);

  ctx.fillStyle = accentTop ? '#FFE8E6' : PALETTE.aluminumLight;
  ctx.font = `700 30px ${BODY}`;
  ctx.fillText(subtitle, 256, 144);

  return finalize(c);
}

export function makeReceiptTexture(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 384);
  ctx.fillStyle = PALETTE.paper;
  ctx.fillRect(0, 0, 256, 384);
  ctx.fillStyle = PALETTE.slateDeep;
  ctx.font = `700 22px ${NUM}`;
  ctx.textAlign = 'center';
  ctx.fillText('MOHEF POS', 128, 42);
  ctx.fillStyle = '#475569';
  for (let i = 0; i < 8; i++) {
    const yy = 86 + i * 32;
    ctx.fillRect(28, yy, i % 3 === 0 ? 150 : 196, 8);
  }
  ctx.fillStyle = PALETTE.slateDeep;
  ctx.fillRect(28, 344, 200, 12);
  return finalize(c);
}
