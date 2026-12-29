import * as THREE from 'three';
import { CCTV_PALETTE as P } from './timeline';

const FONT_HEAD = '"Poppins", "Avenir Next", -apple-system, BlinkMacSystemFont, sans-serif';
const FONT_MONO = '"SF Mono", Menlo, monospace';

function createCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')!];
}

function toTexture(c: HTMLCanvasElement, rx = 1, ry = 1): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  if (rx !== 1 || ry !== 1) {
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

export function makeInteriorFloorTexture(rx = 5, ry = 6): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(512, 512);
  ctx.fillStyle = '#E6DEC9';
  ctx.fillRect(0, 0, 512, 512);

  const rand = seededRand(211);
  for (let i = 0; i < 1400; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const sz = 1 + rand() * 2.2;
    ctx.fillStyle = i % 3 === 0 ? '#FFFFFF' : i % 3 === 1 ? '#CFC3AF' : '#B5A893';
    ctx.globalAlpha = 0.08 + rand() * 0.09;
    ctx.fillRect(x, y, sz, sz);
  }
  ctx.globalAlpha = 1;

  ctx.strokeStyle = '#C6B9A3';
  ctx.lineWidth = 3;
  ctx.strokeRect(1.5, 1.5, 509, 509);
  ctx.beginPath();
  ctx.moveTo(256, 0);
  ctx.lineTo(256, 512);
  ctx.moveTo(0, 256);
  ctx.lineTo(512, 256);
  ctx.stroke();

  return toTexture(c, rx, ry);
}

export function makePlasterTexture(baseHex: string, rx = 3, ry = 2): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(512, 512);
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);

  const rand = seededRand(89);
  for (let i = 0; i < 2400; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const sz = 1 + rand() * 2.5;
    ctx.fillStyle = i % 2 === 0 ? '#FFFFFF' : '#7C7467';
    ctx.globalAlpha = 0.028 + rand() * 0.03;
    ctx.fillRect(x, y, sz, sz);
  }
  ctx.globalAlpha = 1;
  return toTexture(c, rx, ry);
}

export function makeNavyPanelTexture(rx = 2, ry = 1): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(512, 512);
  ctx.fillStyle = P.navy;
  ctx.fillRect(0, 0, 512, 512);

  for (let x = 0; x < 512; x += 32) {
    ctx.fillStyle = '#0B162C';
    ctx.fillRect(x, 0, 4, 512);
    ctx.fillStyle = '#1B3158';
    ctx.fillRect(x + 4, 0, 2, 512);
  }
  const rand = seededRand(307);
  for (let i = 0; i < 900; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#FFFFFF' : '#050A14';
    ctx.globalAlpha = 0.025;
    ctx.fillRect(rand() * 512, rand() * 512, 2, 2);
  }
  ctx.globalAlpha = 1;
  return toTexture(c, rx, ry);
}

export function makeWoodTexture(rx = 2, ry = 1): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(512, 512);
  ctx.fillStyle = P.warmWood;
  ctx.fillRect(0, 0, 512, 512);

  for (let y = 0; y < 512; y += 2) {
    const wave = Math.sin(y * 0.04) * 8 + Math.sin(y * 0.14) * 3;
    const v = 165 + Math.round(Math.sin((y + wave) * 0.07) * 14);
    ctx.fillStyle = `rgb(${v + 12}, ${v - 26}, ${v - 66})`;
    ctx.globalAlpha = 0.35;
    ctx.fillRect(0, y, 512, 2);
  }
  ctx.globalAlpha = 0.1;
  ctx.fillStyle = '#5E4124';
  for (let i = 0; i < 36; i++) {
    ctx.fillRect(0, (i * 23) % 512, 512, 1);
  }
  ctx.globalAlpha = 1;
  return toTexture(c, rx, ry);
}

export function makeSidewalkTexture(rx = 16, ry = 4): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(512, 512);
  ctx.fillStyle = '#D1D9E2';
  ctx.fillRect(0, 0, 512, 512);

  const rand = seededRand(419);
  for (let i = 0; i < 1800; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    ctx.fillStyle = i % 2 === 0 ? '#FFFFFF' : '#64748B';
    ctx.globalAlpha = 0.05 + rand() * 0.04;
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.globalAlpha = 0.35;
  ctx.strokeStyle = '#8F9CAA';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, 508, 508);
  ctx.beginPath();
  ctx.moveTo(256, 0);
  ctx.lineTo(256, 512);
  ctx.moveTo(0, 256);
  ctx.lineTo(512, 256);
  ctx.stroke();
  ctx.globalAlpha = 1;
  return toTexture(c, rx, ry);
}

export function makeAsphaltTexture(rx = 12, ry = 8): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(512, 512);
  ctx.fillStyle = '#3A4352';
  ctx.fillRect(0, 0, 512, 512);

  const rand = seededRand(523);
  for (let i = 0; i < 3600; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    ctx.fillStyle = i % 3 === 0 ? '#556173' : i % 3 === 1 ? '#252C38' : '#7B8797';
    ctx.globalAlpha = 0.14 + rand() * 0.12;
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.globalAlpha = 1;
  return toTexture(c, rx, ry);
}

export function makeStorefrontSignTexture(): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(1536, 256);
  ctx.fillStyle = P.navyDeep;
  ctx.fillRect(0, 0, 1536, 256);

  ctx.fillStyle = '#152544';
  ctx.fillRect(28, 22, 1480, 212);

  ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
  ctx.lineWidth = 3;
  ctx.strokeRect(28, 22, 1480, 212);

  ctx.fillStyle = P.cyan;
  ctx.fillRect(28, 228, 1480, 6);

  ctx.fillStyle = P.orange;
  roundRect(ctx, 290, 68, 118, 118, 24);
  ctx.fill();

  ctx.strokeStyle = P.white;
  ctx.lineWidth = 9;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(318, 150);
  ctx.lineTo(318, 108);
  ctx.lineTo(349, 88);
  ctx.lineTo(380, 108);
  ctx.lineTo(380, 150);
  ctx.closePath();
  ctx.stroke();
  ctx.fillStyle = P.white;
  ctx.fillRect(339, 124, 20, 26);

  ctx.fillStyle = P.white;
  ctx.font = `800 84px ${FONT_HEAD}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('TOKO USAHA', 442, 110);

  ctx.fillStyle = P.cyanBright;
  ctx.font = `700 28px ${FONT_HEAD}`;
  ctx.fillText('R E T A I L   &   L A Y A N A N   M O D E R N', 446, 168);

  return toTexture(c);
}

export function makePosMonitorTexture(): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(768, 480);
  ctx.fillStyle = P.navyDeep;
  ctx.fillRect(0, 0, 768, 480);

  ctx.fillStyle = P.navy;
  ctx.fillRect(0, 0, 768, 66);
  ctx.fillStyle = P.orange;
  roundRect(ctx, 22, 16, 34, 34, 8);
  ctx.fill();
  ctx.fillStyle = P.white;
  ctx.font = `800 24px ${FONT_HEAD}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('SISTEM KASIR USAHA', 70, 34);

  ctx.fillStyle = 'rgba(16, 185, 129, 0.22)';
  roundRect(ctx, 560, 16, 184, 34, 17);
  ctx.fill();
  ctx.strokeStyle = P.emeraldBright;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#6EE7B7';
  ctx.font = `700 18px ${FONT_HEAD}`;
  ctx.textAlign = 'center';
  ctx.fillText('SISTEM AMAN', 652, 34);

  for (let i = 0; i < 3; i++) {
    const x = 24 + i * 244;
    ctx.fillStyle = P.navyMid;
    roundRect(ctx, x, 92, 228, 122, 16);
    ctx.fill();
    ctx.strokeStyle = i === 0 ? P.cyan : 'rgba(148,163,184,0.28)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = P.slateLight;
    ctx.font = `600 17px ${FONT_HEAD}`;
    ctx.textAlign = 'left';
    const labels = ['AKSES AKUN', 'DATA USAHA', 'KASIR AKTIF'];
    const states = ['Terkunci', 'Terjaga', 'Normal'];
    ctx.fillText(labels[i], x + 18, 128);
    ctx.fillStyle = i === 0 ? P.cyanBright : '#6EE7B7';
    ctx.font = `800 28px ${FONT_HEAD}`;
    ctx.fillText(states[i], x + 18, 174);
  }

  ctx.fillStyle = P.navy;
  roundRect(ctx, 24, 236, 720, 216, 16);
  ctx.fill();
  for (let row = 0; row < 4; row++) {
    const y = 262 + row * 46;
    ctx.fillStyle = row % 2 === 0 ? '#162848' : '#112240';
    roundRect(ctx, 40, y, 688, 36, 8);
    ctx.fill();
    ctx.fillStyle = P.offWhite;
    ctx.fillRect(58, y + 12, 180 + (row % 2) * 50, 12);
    ctx.fillStyle = P.cyan;
    ctx.fillRect(580, y + 10, 120, 16);
  }

  return toTexture(c);
}

export function makeDoorBadgeTexture(): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(256, 128);
  ctx.clearRect(0, 0, 256, 128);
  ctx.fillStyle = P.navyDeep;
  roundRect(ctx, 10, 14, 236, 100, 18);
  ctx.fill();
  ctx.strokeStyle = P.cyan;
  ctx.lineWidth = 5;
  ctx.stroke();

  ctx.fillStyle = P.white;
  ctx.font = `800 44px ${FONT_HEAD}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('BUKA', 128, 66);
  return toTexture(c);
}

export function makeDoorClosedBadgeTexture(): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(256, 128);
  ctx.clearRect(0, 0, 256, 128);
  ctx.fillStyle = '#0A1324';
  roundRect(ctx, 10, 14, 236, 100, 18);
  ctx.fill();
  ctx.strokeStyle = P.orange;
  ctx.lineWidth = 5;
  ctx.stroke();

  ctx.fillStyle = P.orangeBright;
  ctx.font = `800 42px ${FONT_HEAD}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('TUTUP', 128, 66);
  return toTexture(c);
}

export function makeNightSkyGradientTexture(): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(64, 512);
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0.0, '#040915');
  grad.addColorStop(0.32, '#081326');
  grad.addColorStop(0.54, '#10213E');
  grad.addColorStop(0.68, '#162C4E');
  grad.addColorStop(1.0, '#0B162C');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 512);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function makeSoftSpotGlowTexture(innerRgba: string, midRgba: string): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(256, 256);
  const grad = ctx.createRadialGradient(128, 128, 6, 128, 128, 126);
  grad.addColorStop(0.0, innerRgba);
  grad.addColorStop(0.45, midRgba);
  grad.addColorStop(1.0, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function makeWallPosterTexture(accentHex: string, title: string, sub: string): THREE.CanvasTexture {
  const [c, ctx] = createCanvas(384, 512);
  ctx.fillStyle = P.navy;
  ctx.fillRect(0, 0, 384, 512);

  ctx.fillStyle = accentHex;
  ctx.fillRect(0, 0, 384, 18);
  ctx.globalAlpha = 0.16;
  ctx.beginPath();
  ctx.arc(320, 160, 140, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 6;
  roundRect(ctx, 36, 62, 110, 110, 24);
  ctx.stroke();

  ctx.fillStyle = P.white;
  ctx.font = `800 38px ${FONT_HEAD}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(title, 36, 224);

  ctx.fillStyle = P.slatePale;
  ctx.font = `600 22px ${FONT_HEAD}`;
  ctx.fillText(sub, 36, 286);

  ctx.fillStyle = accentHex;
  ctx.fillRect(36, 430, 96, 10);

  return toTexture(c);
}

export interface PhoneDashboardState {
  phase: 'app' | 'akun' | 'data' | 'sistem';
}

export function makePhoneDashboardTexture(state: PhoneDashboardState): THREE.CanvasTexture {
  const W = 768;
  const H = 1536;
  const [c, ctx] = createCanvas(W, H);

  ctx.fillStyle = '#070F20';
  ctx.fillRect(0, 0, W, H);

  const g1 = ctx.createRadialGradient(W * 0.5, 190, 20, W * 0.5, 190, 480);
  g1.addColorStop(0, 'rgba(6, 182, 212, 0.22)');
  g1.addColorStop(1, 'rgba(7, 15, 32, 0)');
  ctx.fillStyle = g1;
  ctx.fillRect(0, 0, W, 620);

  const g2 = ctx.createRadialGradient(W * 0.5, 1180, 20, W * 0.5, 1180, 520);
  g2.addColorStop(0, 'rgba(249, 115, 22, 0.16)');
  g2.addColorStop(1, 'rgba(7, 15, 32, 0)');
  ctx.fillStyle = g2;
  ctx.fillRect(0, 680, W, 856);

  ctx.fillStyle = P.white;
  ctx.font = `700 28px ${FONT_HEAD}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('11:24', 54, 62);

  ctx.fillStyle = '#02060D';
  roundRect(ctx, W / 2 - 110, 34, 220, 54, 27);
  ctx.fill();

  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = P.white;
    ctx.fillRect(622 + i * 11, 70 - (i + 1) * 6, 7, (i + 1) * 6);
  }
  ctx.strokeStyle = P.white;
  ctx.lineWidth = 3;
  roundRect(ctx, 678, 48, 42, 24, 6);
  ctx.stroke();
  ctx.fillStyle = P.emeraldBright;
  roundRect(ctx, 682, 52, 32, 16, 3);
  ctx.fill();

  ctx.fillStyle = P.orange;
  roundRect(ctx, 42, 134, 86, 86, 22);
  ctx.fill();
  ctx.strokeStyle = P.white;
  ctx.lineWidth = 6;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(64, 195);
  ctx.lineTo(64, 166);
  ctx.lineTo(85, 152);
  ctx.lineTo(106, 166);
  ctx.lineTo(106, 195);
  ctx.closePath();
  ctx.stroke();

  ctx.fillStyle = P.white;
  ctx.font = `800 36px ${FONT_HEAD}`;
  ctx.textAlign = 'left';
  ctx.fillText('Sistem Usaha Sendiri', 148, 164);

  ctx.fillStyle = P.orangeBright;
  ctx.font = `700 24px ${FONT_MONO}`;
  ctx.fillText('sistem.usahamu.id', 148, 204);

  ctx.fillStyle = 'rgba(16, 185, 129, 0.18)';
  roundRect(ctx, 566, 148, 160, 54, 27);
  ctx.fill();
  ctx.strokeStyle = P.emeraldBright;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = P.emeraldBright;
  ctx.beginPath();
  ctx.arc(596, 175, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#A7F3D0';
  ctx.font = `700 24px ${FONT_HEAD}`;
  ctx.fillText('AMAN', 618, 177);

  const heroActive = state.phase === 'app' || state.phase === 'sistem';
  ctx.fillStyle = heroActive ? '#12264A' : '#0E1C36';
  roundRect(ctx, 42, 256, 684, 248, 30);
  ctx.fill();
  ctx.strokeStyle = heroActive ? P.cyanBright : 'rgba(52, 211, 153, 0.55)';
  ctx.lineWidth = heroActive ? 4 : 2.5;
  ctx.stroke();

  ctx.fillStyle = 'rgba(6, 182, 212, 0.2)';
  roundRect(ctx, 72, 286, 64, 64, 18);
  ctx.fill();
  ctx.strokeStyle = P.cyanBright;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(104, 298);
  ctx.lineTo(124, 306);
  ctx.lineTo(124, 322);
  ctx.quadraticCurveTo(124, 336, 104, 342);
  ctx.quadraticCurveTo(84, 336, 84, 322);
  ctx.lineTo(84, 306);
  ctx.closePath();
  ctx.stroke();

  ctx.fillStyle = P.white;
  ctx.font = `800 32px ${FONT_HEAD}`;
  ctx.fillText('Keamanan Aplikasi', 154, 308);
  ctx.fillStyle = '#A5F3FC';
  ctx.font = `600 22px ${FONT_HEAD}`;
  ctx.fillText('Tertata rapi & terkendali', 154, 342);

  const pills = [
    { label: 'Server', val: 'Online' },
    { label: 'Backup', val: 'Otomatis' },
    { label: 'Akses', val: 'Terkunci' },
  ];
  pills.forEach((p, idx) => {
    const px = 72 + idx * 212;
    ctx.fillStyle = '#091326';
    roundRect(ctx, px, 382, 196, 94, 18);
    ctx.fill();
    ctx.strokeStyle = '#243B64';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = P.slateLight;
    ctx.font = `600 20px ${FONT_HEAD}`;
    ctx.fillText(p.label, px + 18, 412);
    ctx.fillStyle = '#6EE7B7';
    ctx.font = `800 26px ${FONT_HEAD}`;
    ctx.fillText(p.val, px + 18, 448);
  });

  ctx.fillStyle = P.slateLight;
  ctx.font = `700 22px ${FONT_HEAD}`;
  ctx.fillText('MODUL YANG DIJAGA SISTEM', 48, 558);

  const cards = [
    {
      key: 'akun',
      title: 'Akun & Hak Akses',
      sub: 'Login terpisah & verifikasi aktif',
      badge: 'Terkunci',
      active: state.phase === 'akun' || state.phase === 'sistem',
    },
    {
      key: 'data',
      title: 'Data Usaha',
      sub: 'Database aman di sistem sendiri',
      badge: 'Aman',
      active: state.phase === 'data' || state.phase === 'sistem',
    },
    {
      key: 'ops',
      title: 'Operasional Kasir',
      sub: 'Transaksi, stok & laporan lancar',
      badge: 'Lancar',
      active: state.phase === 'sistem',
    },
  ];

  cards.forEach((card, idx) => {
    const y = 594 + idx * 176;
    ctx.fillStyle = card.active ? '#162C54' : '#101F3D';
    roundRect(ctx, 42, y, 684, 152, 26);
    ctx.fill();
    ctx.strokeStyle = card.active ? P.cyanBright : 'rgba(52, 211, 153, 0.45)';
    ctx.lineWidth = card.active ? 4 : 2;
    ctx.stroke();

    ctx.fillStyle = card.active ? 'rgba(6, 182, 212, 0.24)' : 'rgba(16, 185, 129, 0.16)';
    roundRect(ctx, 68, y + 32, 88, 88, 22);
    ctx.fill();
    ctx.strokeStyle = card.active ? P.cyanBright : P.emeraldBright;
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.strokeStyle = card.active ? P.cyanBright : P.emeraldBright;
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(94, y + 78);
    ctx.lineTo(107, y + 91);
    ctx.lineTo(132, y + 63);
    ctx.stroke();

    ctx.fillStyle = P.white;
    ctx.font = `800 31px ${FONT_HEAD}`;
    ctx.textAlign = 'left';
    ctx.fillText(card.title, 178, y + 62);

    ctx.fillStyle = card.active ? '#BAE6FD' : '#A7F3D0';
    ctx.font = `500 22px ${FONT_HEAD}`;
    ctx.fillText(card.sub, 178, y + 104);

    ctx.fillStyle = 'rgba(16, 185, 129, 0.2)';
    roundRect(ctx, 560, y + 52, 142, 46, 23);
    ctx.fill();
    ctx.strokeStyle = 'rgba(52, 211, 153, 0.55)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#6EE7B7';
    ctx.font = `700 22px ${FONT_HEAD}`;
    ctx.textAlign = 'center';
    ctx.fillText(card.badge, 631, y + 76);
    ctx.textAlign = 'left';
  });

  ctx.fillStyle = '#0D1B34';
  roundRect(ctx, 42, 1142, 684, 150, 26);
  ctx.fill();
  ctx.strokeStyle = state.phase === 'sistem' ? P.orangeBright : '#243B64';
  ctx.lineWidth = state.phase === 'sistem' ? 3.5 : 2;
  ctx.stroke();

  ctx.fillStyle = P.white;
  ctx.font = `800 30px ${FONT_HEAD}`;
  ctx.fillText('Sisi Aplikasi Terjaga', 74, 1196);
  ctx.fillStyle = P.slateLight;
  ctx.font = `600 22px ${FONT_HEAD}`;
  ctx.fillText('Akun, data, dan operasional berjalan stabil', 74, 1244);

  ctx.fillStyle = P.orange;
  roundRect(ctx, 540, 1184, 156, 62, 18);
  ctx.fill();
  ctx.fillStyle = P.white;
  ctx.font = `800 24px ${FONT_HEAD}`;
  ctx.textAlign = 'center';
  ctx.fillText('TERTATA', 618, 1216);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
  roundRect(ctx, W / 2 - 120, H - 38, 240, 10, 5);
  ctx.fill();

  return toTexture(c);
}
