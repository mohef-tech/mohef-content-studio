import { MASJID_FONTS as F, MASJID_PALETTE as P } from '../timeline';
import { drawMosqueTvCanvas } from './MosqueTvScreenCanvas';

export const PHONE_CANVAS_W = 900;
export const PHONE_CANVAS_H = 1950;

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

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function easeOutCubic(t: number): number {
  const u = 1 - clamp01(t);
  return 1 - u * u * u;
}

/** Deterministic 29x29 QR-style matrix with standard finder and alignment squares. */
function isQrFinderCell(r: number, c: number, n: number): { inFinder: boolean; on: boolean } {
  const regions: [number, number][] = [
    [0, 0],
    [0, n - 7],
    [n - 7, 0],
  ];
  for (const [r0, c0] of regions) {
    const dr = r - r0;
    const dc = c - c0;
    if (dr >= 0 && dr < 7 && dc >= 0 && dc < 7) {
      const border = dr === 0 || dr === 6 || dc === 0 || dc === 6;
      const core = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4;
      return { inFinder: true, on: border || core };
    }
    if (dr >= -1 && dr <= 7 && dc >= -1 && dc <= 7) {
      return { inFinder: true, on: false };
    }
  }
  return { inFinder: false, on: false };
}

function drawQrCode(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  fgColor = '#071426'
) {
  const n = 29;
  const cell = size / n;

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(x, y, size, size);

  ctx.fillStyle = fgColor;
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      // Center badge clearance
      if (r >= 11 && r <= 17 && c >= 11 && c <= 17) continue;

      const finder = isQrFinderCell(r, c, n);
      let on = false;
      if (finder.inFinder) {
        on = finder.on;
      } else if (r >= 20 && r <= 24 && c >= 20 && c <= 24) {
        const ar = r - 20;
        const ac = c - 20;
        on = ar === 0 || ar === 4 || ac === 0 || ac === 4 || (ar === 2 && ac === 2);
      } else if (r === 6 || c === 6) {
        on = (r + c) % 2 === 0;
      } else {
        const hash = ((r * 73 + c * 139 + (r ^ c) * 31 + 17) % 19);
        on = hash < 9;
      }

      if (on) {
        ctx.fillRect(
          x + c * cell + 0.35,
          y + r * cell + 0.35,
          cell - 0.5,
          cell - 0.5
        );
      }
    }
  }

  // Center emerald-gold emblem inside QR
  const cx = x + size / 2;
  const cy = y + size / 2;
  const badgeR = size * 0.105;
  ctx.fillStyle = '#FFFFFF';
  roundRect(ctx, cx - badgeR - 6, cy - badgeR - 6, (badgeR + 6) * 2, (badgeR + 6) * 2, 16);
  ctx.fill();

  ctx.fillStyle = '#0F7A5B';
  roundRect(ctx, cx - badgeR, cy - badgeR, badgeR * 2, badgeR * 2, 12);
  ctx.fill();

  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(cx, cy + badgeR * 0.18, badgeR * 0.44, Math.PI, 0);
  ctx.lineTo(cx + badgeR * 0.44, cy + badgeR * 0.48);
  ctx.lineTo(cx - badgeR * 0.44, cy + badgeR * 0.48);
  ctx.closePath();
  ctx.fill();
}

export interface MosqueScene2TvOptions {
  frame: number;
  fps: number;
  menuPressedFrame: number;
}

export function drawMosqueScene2TvCanvas(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  opts: MosqueScene2TvOptions
) {
  const { frame, fps, menuPressedFrame } = opts;

  if (frame < menuPressedFrame) {
    drawMosqueTvCanvas(ctx, w, h, { frame: frame + 450, fps });
    return;
  }

  const transitionT = easeOutCubic((frame - menuPressedFrame) / 8);

  if (transitionT < 1) {
    drawMosqueTvCanvas(ctx, w, h, { frame: frame + 450, fps });
    ctx.fillStyle = `rgba(7, 20, 38, ${0.88 * transitionT})`;
    ctx.fillRect(0, 0, w, h);
  }

  ctx.save();
  ctx.globalAlpha = transitionT;

  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, '#071426');
  bg.addColorStop(0.55, '#0B1E36');
  bg.addColorStop(1, '#081A2C');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const glow = ctx.createRadialGradient(w * 0.5, h * 0.52, 60, w * 0.5, h * 0.52, 680);
  glow.addColorStop(0, 'rgba(16, 185, 129, 0.18)');
  glow.addColorStop(0.6, 'rgba(6, 182, 212, 0.08)');
  glow.addColorStop(1, 'rgba(7, 20, 38, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  const topLine = ctx.createLinearGradient(0, 0, w, 0);
  topLine.addColorStop(0, '#0E7490');
  topLine.addColorStop(0.5, '#E2C275');
  topLine.addColorStop(1, '#10B981');
  ctx.fillStyle = topLine;
  ctx.fillRect(0, 0, w, 10);

  // Header bar
  ctx.fillStyle = 'rgba(11, 27, 50, 0.92)';
  ctx.fillRect(0, 10, w, 152);
  ctx.fillStyle = 'rgba(226, 194, 117, 0.28)';
  ctx.fillRect(0, 162, w, 3);

  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = P.white;
  ctx.font = `800 50px ${F.heading}`;
  ctx.fillText('Pengaturan TV Masjid', 68, 86);

  // Local WiFi status pill on top right
  ctx.fillStyle = 'rgba(16, 185, 129, 0.18)';
  roundRect(ctx, w - 580, 50, 512, 72, 36);
  ctx.fill();
  ctx.strokeStyle = '#34D399';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = '#34D399';
  ctx.beginPath();
  ctx.arc(w - 538, 86, 10, 0, Math.PI * 2);
  ctx.fill();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#ECFDF5';
  ctx.font = `700 30px ${F.heading}`;
  ctx.fillText('Koneksi Lokal • Tanpa Internet', w - 512, 87);

  // Center QR Container Card
  const cardW = 1480;
  const cardH = 740;
  const cardX = (w - cardW) / 2;
  const cardY = 230;
  const scaleOffset = (1 - transitionT) * 28;

  ctx.fillStyle = 'rgba(13, 31, 58, 0.94)';
  roundRect(
    ctx,
    cardX + scaleOffset * 0.5,
    cardY + scaleOffset * 0.5,
    cardW - scaleOffset,
    cardH - scaleOffset,
    38
  );
  ctx.fill();
  ctx.strokeStyle = '#E2C275';
  ctx.lineWidth = 4;
  ctx.stroke();

  // Pure white high-contrast QR backing card on left
  const qrBoxSize = 560;
  const qrBoxX = cardX + 96;
  const qrBoxY = cardY + (cardH - qrBoxSize) / 2;
  ctx.fillStyle = '#FFFFFF';
  roundRect(ctx, qrBoxX, qrBoxY, qrBoxSize, qrBoxSize, 32);
  ctx.fill();

  drawQrCode(ctx, qrBoxX + 44, qrBoxY + 44, qrBoxSize - 88, '#071426');

  // Right-side clear instruction copy
  const textX = qrBoxX + qrBoxSize + 86;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';

  ctx.fillStyle = 'rgba(6, 182, 212, 0.2)';
  roundRect(ctx, textX, cardY + 132, 336, 56, 28);
  ctx.fill();
  ctx.fillStyle = '#67E8F9';
  ctx.font = `800 28px ${F.heading}`;
  ctx.fillText('MENU PENGATURAN', textX + 28, cardY + 161);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = `800 76px ${F.heading}`;
  ctx.fillText('Pindai untuk', textX, cardY + 276);
  ctx.fillStyle = '#F3D382';
  ctx.fillText('mengatur', textX, cardY + 368);

  ctx.fillStyle = '#CBD5E1';
  ctx.font = `600 34px ${F.heading}`;
  ctx.fillText('Arahkan kamera HP ke kode QR', textX, cardY + 478);
  ctx.fillStyle = '#94A3B8';
  ctx.font = `600 30px ${F.mono}`;
  ctx.fillText('http://192.168.4.1/atur', textX, cardY + 542);

  ctx.restore();
}

export interface MosquePhoneScannerOverlayOptions {
  frame: number;
  scanLockedFrame: number;
}

/** Transparent camera viewfinder overlay with only corner brackets and scan line. */
export function drawMosquePhoneScannerOverlay(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  opts: MosquePhoneScannerOverlayOptions
) {
  const { frame, scanLockedFrame } = opts;
  ctx.clearRect(0, 0, w, h);

  const boxS = 460;
  const boxX = (w - boxS) / 2;
  const boxY = (h - boxS) / 2;
  const locked = frame >= scanLockedFrame;

  // Very subtle dark scrim only outside the scan reticle so brackets pop cleanly
  ctx.fillStyle = 'rgba(7, 14, 25, 0.14)';
  ctx.fillRect(0, 0, w, boxY);
  ctx.fillRect(0, boxY + boxS, w, h - (boxY + boxS));
  ctx.fillRect(0, boxY, boxX, boxS);
  ctx.fillRect(boxX + boxS, boxY, w - (boxX + boxS), boxS);

  const bracketColor = locked ? '#22C55E' : '#FFFFFF';
  const cornerLen = 72;
  ctx.save();
  ctx.strokeStyle = bracketColor;
  ctx.lineWidth = locked ? 14 : 11;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (locked) {
    ctx.shadowColor = 'rgba(34, 197, 94, 0.72)';
    ctx.shadowBlur = 18;
  }

  const corners: [number, number, number, number][] = [
    [boxX, boxY, 1, 1],
    [boxX + boxS, boxY, -1, 1],
    [boxX, boxY + boxS, 1, -1],
    [boxX + boxS, boxY + boxS, -1, -1],
  ];
  for (const [cx, cy, dx, dy] of corners) {
    ctx.beginPath();
    ctx.moveTo(cx, cy + dy * cornerLen);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx + dx * cornerLen, cy);
    ctx.stroke();
  }
  ctx.restore();

  if (!locked) {
    const sweep = (Math.sin(frame * 0.18) + 1) * 0.5;
    const laserY = boxY + 24 + sweep * (boxS - 48);
    const laserGrad = ctx.createLinearGradient(boxX + 14, 0, boxX + boxS - 14, 0);
    laserGrad.addColorStop(0, 'rgba(34, 211, 238, 0)');
    laserGrad.addColorStop(0.5, 'rgba(34, 211, 238, 0.92)');
    laserGrad.addColorStop(1, 'rgba(34, 211, 238, 0)');
    ctx.fillStyle = laserGrad;
    ctx.fillRect(boxX + 14, laserY - 2, boxS - 28, 4);
  } else {
    const flashAlpha = Math.max(0, 0.24 - (frame - scanLockedFrame) * 0.025);
    if (flashAlpha > 0) {
      ctx.fillStyle = `rgba(34, 197, 94, ${flashAlpha})`;
      ctx.fillRect(boxX, boxY, boxS, boxS);
    }
  }
}

export interface MosquePhoneDrawOptions {
  frame: number;
  fps: number;
  scanLockedFrame: number;
  formOpenFrame: number;
  field1Frame: number;
  field2Frame: number;
  field3Frame: number;
  field4Frame: number;
}

function drawTypedValue(
  ctx: CanvasRenderingContext2D,
  text: string,
  frame: number,
  startFrame: number,
  charsPerFrame: number,
  x: number,
  y: number,
  font: string,
  color: string,
  maxWidth: number
): boolean {
  if (frame < startFrame) return false;
  const elapsed = frame - startFrame;
  const count = Math.min(text.length, Math.floor(elapsed * charsPerFrame));
  const shown = text.slice(0, count);
  const done = count >= text.length;

  ctx.save();
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';

  // Wrap cleanly if wider than maxWidth
  const words = shown.split(' ');
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);

  const lineH = 44;
  lines.forEach((line, i) => {
    const suffix = !done && i === lines.length - 1 && Math.floor(frame / 6) % 2 === 0 ? '|' : '';
    ctx.fillText(`${line}${suffix}`, x, y + i * lineH);
  });
  ctx.restore();
  return done;
}

export function drawMosquePhoneCanvas(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  opts: MosquePhoneDrawOptions
) {
  const {
    frame,
    scanLockedFrame,
    formOpenFrame,
    field1Frame,
    field2Frame,
    field3Frame,
    field4Frame,
  } = opts;

  if (frame < formOpenFrame) {
    // --- MODE 1: CAMERA QR SCANNER VIEWFINDER ---
    ctx.fillStyle = '#070E19';
    ctx.fillRect(0, 0, w, h);

    // Simulated live viewfinder background showing warm mosque wall & TV QR
    const vfY = 180;
    const vfH = h - 420;
    const wallGrad = ctx.createLinearGradient(0, vfY, 0, vfY + vfH);
    wallGrad.addColorStop(0, '#DED6C6');
    wallGrad.addColorStop(1, '#CFC5B1');
    ctx.fillStyle = wallGrad;
    ctx.fillRect(0, vfY, w, vfH);

    // TV inside viewfinder
    const tvW = 760;
    const tvH = 430;
    const tvX = (w - tvW) / 2;
    const tvY = vfY + 410;
    ctx.fillStyle = '#141B26';
    roundRect(ctx, tvX - 14, tvY - 14, tvW + 28, tvH + 28, 16);
    ctx.fill();

    ctx.fillStyle = '#08182E';
    ctx.fillRect(tvX, tvY, tvW, tvH);

    // Mini QR inside viewfinder TV
    const qrS = 240;
    const qrX = tvX + 58;
    const qrY = tvY + 95;
    ctx.fillStyle = '#FFFFFF';
    roundRect(ctx, qrX, qrY, qrS, qrS, 16);
    ctx.fill();
    drawQrCode(ctx, qrX + 18, qrY + 18, qrS - 36, '#071426');

    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `800 34px ${F.heading}`;
    ctx.fillText('Pindai untuk', qrX + qrS + 34, tvY + 178);
    ctx.fillStyle = '#F3D382';
    ctx.fillText('mengatur', qrX + qrS + 34, tvY + 224);

    // Viewfinder dark vignette mask around scan reticle
    const boxS = 460;
    const boxX = (w - boxS) / 2;
    const boxY = vfY + 340;
    ctx.fillStyle = 'rgba(7, 14, 25, 0.42)';
    ctx.fillRect(0, vfY, w, boxY - vfY);
    ctx.fillRect(0, boxY + boxS, w, vfY + vfH - (boxY + boxS));
    ctx.fillRect(0, boxY, boxX, boxS);
    ctx.fillRect(boxX + boxS, boxY, w - (boxX + boxS), boxS);

    const locked = frame >= scanLockedFrame;
    const bracketColor = locked ? '#34D399' : '#FFFFFF';
    const cornerLen = 68;
    ctx.strokeStyle = bracketColor;
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';

    const corners: [number, number, number, number][] = [
      [boxX, boxY, 1, 1],
      [boxX + boxS, boxY, -1, 1],
      [boxX, boxY + boxS, 1, -1],
      [boxX + boxS, boxY + boxS, -1, -1],
    ];
    for (const [cx, cy, dx, dy] of corners) {
      ctx.beginPath();
      ctx.moveTo(cx, cy + dy * cornerLen);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx + dx * cornerLen, cy);
      ctx.stroke();
    }

    if (!locked) {
      // Sweeping cyan scan laser
      const sweep = (Math.sin(frame * 0.16) + 1) * 0.5;
      const laserY = boxY + 26 + sweep * (boxS - 52);
      const laserGrad = ctx.createLinearGradient(boxX, 0, boxX + boxS, 0);
      laserGrad.addColorStop(0, 'rgba(34, 211, 238, 0)');
      laserGrad.addColorStop(0.5, 'rgba(34, 211, 238, 0.95)');
      laserGrad.addColorStop(1, 'rgba(34, 211, 238, 0)');
      ctx.fillStyle = laserGrad;
      ctx.fillRect(boxX + 16, laserY - 3, boxS - 32, 6);
    } else {
      // Crisp lock flash + URL detected pill
      const flashAlpha = Math.max(0, 0.35 - (frame - scanLockedFrame) * 0.03);
      if (flashAlpha > 0) {
        ctx.fillStyle = `rgba(52, 211, 153, ${flashAlpha})`;
        ctx.fillRect(boxX, boxY, boxS, boxS);
      }

      ctx.fillStyle = '#0F7A5B';
      roundRect(ctx, (w - 520) / 2, boxY + boxS + 56, 520, 90, 45);
      ctx.fill();
      ctx.strokeStyle = '#6EE7B7';
      ctx.lineWidth = 4;
      ctx.stroke();

      ctx.fillStyle = '#FFFFFF';
      ctx.font = `800 34px ${F.heading}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('QR Terbaca • Buka Pengaturan', w / 2, boxY + boxS + 102);
    }

    // Top camera header
    ctx.fillStyle = '#070E19';
    ctx.fillRect(0, 0, w, vfY);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `700 34px ${F.heading}`;
    ctx.textAlign = 'left';
    ctx.fillText('14:32', 64, 72);
    ctx.textAlign = 'center';
    ctx.font = `800 38px ${F.heading}`;
    ctx.fillText('Pindai Kode QR', w / 2, 134);

    // Bottom bar
    ctx.fillStyle = '#070E19';
    ctx.fillRect(0, vfY + vfH, w, h - (vfY + vfH));
    ctx.fillStyle = '#CBD5E1';
    ctx.font = `600 32px ${F.heading}`;
    ctx.textAlign = 'center';
    ctx.fillText(
      locked ? 'Membuka halaman pengaturan...' : 'Arahkan kamera ke kode QR di TV',
      w / 2,
      vfY + vfH + 115
    );
    return;
  }

  // --- MODE 2: MOBILE BROWSER SETTINGS FORM (NO APP NEEDED) ---
  const openT = easeOutCubic((frame - formOpenFrame) / 10);

  ctx.fillStyle = '#F3F6FA';
  ctx.fillRect(0, 0, w, h);

  ctx.save();
  ctx.globalAlpha = openT;
  ctx.translate(0, (1 - openT) * 44);

  // Mobile status bar & browser URL bar
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, w, 232);
  ctx.fillStyle = '#E2E8F0';
  ctx.fillRect(0, 232, w, 3);

  ctx.fillStyle = '#0B162C';
  ctx.font = `700 32px ${F.heading}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('14:32', 60, 62);

  // Signal / battery indicators
  ctx.fillStyle = '#0F7A5B';
  ctx.font = `700 26px ${F.heading}`;
  ctx.textAlign = 'right';
  ctx.fillText('WiFi TV', w - 60, 62);

  // Browser URL Pill
  ctx.fillStyle = '#EEF2F7';
  roundRect(ctx, 48, 110, w - 96, 86, 43);
  ctx.fill();
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Green lock dot
  ctx.fillStyle = '#10B981';
  ctx.beginPath();
  ctx.arc(98, 153, 10, 0, Math.PI * 2);
  ctx.fill();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#0F172A';
  ctx.font = `700 32px ${F.mono}`;
  ctx.fillText('192.168.4.1/atur', 128, 154);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#0F7A5B';
  ctx.font = `800 26px ${F.heading}`;
  ctx.fillText('BROWSER', w - 82, 154);

  // Header Card
  const padX = 48;
  const cardW = w - padX * 2;
  const headerGrad = ctx.createLinearGradient(padX, 268, padX + cardW, 412);
  headerGrad.addColorStop(0, '#0B1E36');
  headerGrad.addColorStop(1, '#0F6A50');
  ctx.fillStyle = headerGrad;
  roundRect(ctx, padX, 266, cardW, 148, 28);
  ctx.fill();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `800 44px ${F.heading}`;
  ctx.fillText('Pengaturan TV Masjid', padX + 36, 322);

  ctx.fillStyle = '#A7F3D0';
  ctx.font = `600 28px ${F.heading}`;
  ctx.fillText('Terhubung langsung tanpa internet', padX + 36, 372);

  // Form Fields
  const drawFieldCard = (
    y: number,
    height: number,
    label: string,
    activeFrame: number,
    nextFrame: number | null
  ) => {
    const isStarted = frame >= activeFrame;
    const isActive = isStarted && (nextFrame === null ? frame < activeFrame + 32 : frame < nextFrame);
    const isDone = isStarted && !isActive;

    ctx.fillStyle = '#FFFFFF';
    roundRect(ctx, padX, y, cardW, height, 24);
    ctx.fill();

    ctx.strokeStyle = isActive ? '#0F7A5B' : isDone ? '#10B981' : '#CBD5E1';
    ctx.lineWidth = isActive ? 5 : 3;
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = isActive ? '#0F7A5B' : '#64748B';
    ctx.font = `800 27px ${F.heading}`;
    ctx.fillText(label, padX + 32, y + 40);

    if (isDone) {
      ctx.fillStyle = '#D1FAE5';
      ctx.beginPath();
      ctx.arc(padX + cardW - 48, y + 42, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#059669';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(padX + cardW - 57, y + 42);
      ctx.lineTo(padX + cardW - 50, y + 49);
      ctx.lineTo(padX + cardW - 38, y + 35);
      ctx.stroke();
    }
  };

  // Field 1: Nama Masjid
  const f1Y = 446;
  drawFieldCard(f1Y, 156, 'NAMA MASJID', field1Frame, field2Frame);
  drawTypedValue(
    ctx,
    'Masjid Al-Ikhlas',
    frame,
    field1Frame,
    0.9,
    padX + 32,
    f1Y + 102,
    `800 38px ${F.heading}`,
    '#0B162C',
    cardW - 64
  );

  // Field 2: Alamat
  const f2Y = 626;
  drawFieldCard(f2Y, 182, 'ALAMAT', field2Frame, field3Frame);
  drawTypedValue(
    ctx,
    'Jl. Majapahit No. 42, Mojokerto',
    frame,
    field2Frame,
    1.1,
    padX + 32,
    f2Y + 94,
    `700 34px ${F.heading}`,
    '#0F172A',
    cardW - 64
  );

  // Field 3: Lama Iqomah
  const f3Y = 832;
  drawFieldCard(f3Y, 180, 'LAMA IQOMAH', field3Frame, field4Frame);
  const iqomahOptions = ['5 Menit', '10 Menit', '15 Menit'];
  const iqW = (cardW - 64 - 28) / 3;
  const selectedActive = frame >= field3Frame + 8;
  iqomahOptions.forEach((opt, i) => {
    const ox = padX + 32 + i * (iqW + 14);
    const oy = f3Y + 76;
    const isChosen = selectedActive && opt === '10 Menit';
    ctx.fillStyle = isChosen ? '#0F7A5B' : '#F1F5F9';
    roundRect(ctx, ox, oy, iqW, 74, 18);
    ctx.fill();
    ctx.strokeStyle = isChosen ? '#059669' : '#CBD5E1';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = isChosen ? '#FFFFFF' : '#475569';
    ctx.font = `800 30px ${F.heading}`;
    ctx.fillText(opt, ox + iqW / 2, oy + 38);
  });

  // Field 4: Pengumuman
  const f4Y = 1036;
  drawFieldCard(f4Y, 244, 'PENGUMUMAN', field4Frame, null);
  drawTypedValue(
    ctx,
    'Mohon rapatkan shaf & senyapkan HP saat sholat.',
    frame,
    field4Frame,
    1.15,
    padX + 32,
    f4Y + 102,
    `700 33px ${F.heading}`,
    '#0F172A',
    cardW - 64
  );

  // Prominent "Kirim" Button (clearly visible, unpressed)
  const btnY = 1326;
  const btnH = 122;
  const allFilled = frame >= field4Frame + 38;
  const readyPulse = allFilled ? 0.5 + 0.5 * Math.sin((frame - field4Frame) * 0.18) : 0;

  if (allFilled) {
    ctx.fillStyle = `rgba(249, 115, 22, ${0.18 + 0.12 * readyPulse})`;
    roundRect(ctx, padX - 6, btnY - 6, cardW + 12, btnH + 12, 34);
    ctx.fill();
  }

  const btnGrad = ctx.createLinearGradient(padX, btnY, padX + cardW, btnY + btnH);
  btnGrad.addColorStop(0, '#EA580C');
  btnGrad.addColorStop(1, '#F97316');
  ctx.fillStyle = btnGrad;
  roundRect(ctx, padX, btnY, cardW, btnH, 28);
  ctx.fill();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `800 44px ${F.heading}`;
  ctx.fillText('Kirim', w / 2, btnY + btnH / 2 + 2);

  // Subtle helper text below button inside phone UI
  ctx.fillStyle = '#64748B';
  ctx.font = `600 26px ${F.heading}`;
  ctx.fillText('Perubahan langsung tampil di TV masjid', w / 2, btnY + btnH + 46);

  ctx.restore();
}
