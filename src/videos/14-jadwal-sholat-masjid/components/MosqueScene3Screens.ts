import { MASJID_FONTS as F, MASJID_PALETTE as P } from '../timeline';
import { PHONE_CANVAS_H, PHONE_CANVAS_W } from './MosqueScene2Screens';

export { PHONE_CANVAS_W, PHONE_CANVAS_H };

interface PrayerEntry {
  name: string;
  time: string;
  isNext?: boolean;
}

const PRAYER_SCHEDULE: PrayerEntry[] = [
  { name: 'IMSAK', time: '04:06' },
  { name: 'SUBUH', time: '04:16' },
  { name: 'DZUHUR', time: '11:45' },
  { name: 'ASHAR', time: '15:18', isNext: true },
  { name: 'MAGHRIB', time: '17:58' },
  { name: 'ISYA', time: '19:11' },
];

const OLD_MOSQUE_NAME = 'Masjid Nurul Huda';
const OLD_MOSQUE_ADDRESS = 'Jl. Pahlawan No. 10, Mojokerto';
const OLD_ANNOUNCEMENT =
  'Selamat datang di masjid   •   Harap menjaga kebersihan dan ketertiban area ibadah   •   ';

const NEW_MOSQUE_NAME = 'Masjid Al-Ikhlas';
const NEW_MOSQUE_ADDRESS = 'Jl. Majapahit No. 42, Mojokerto';
const NEW_ANNOUNCEMENT =
  'Mohon rapatkan shaf & senyapkan HP saat sholat.   •   Kajian rutin ba\'da Maghrib di ruang utama   •   ';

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

function pad2(n: number): string {
  return n < 10 ? `0${n}` : `${n}`;
}

function drawCheckmark(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  color: string,
  lineWidth: number,
  progress = 1
) {
  const p = clamp01(progress);
  if (p <= 0) return;

  const x1 = cx - size * 0.42;
  const y1 = cy + size * 0.02;
  const x2 = cx - size * 0.1;
  const y2 = cy + size * 0.34;
  const x3 = cx + size * 0.46;
  const y3 = cy - size * 0.3;

  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  if (p < 0.42) {
    const t = p / 0.42;
    ctx.lineTo(x1 + (x2 - x1) * t, y1 + (y2 - y1) * t);
  } else {
    const t = (p - 0.42) / 0.58;
    ctx.lineTo(x2, y2);
    ctx.lineTo(x2 + (x3 - x2) * t, y2 + (y3 - y2) * t);
  }
  ctx.stroke();
  ctx.restore();
}

function drawWrappedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineH: number
) {
  const words = text.split(' ');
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
  lines.forEach((line, i) => {
    ctx.fillText(line, x, y + i * lineH);
  });
}

export interface MosqueScene3PhoneOptions {
  frame: number;
  pressFrame: number;
}

export function drawMosqueScene3PhoneCanvas(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  opts: MosqueScene3PhoneOptions
) {
  const { frame, pressFrame } = opts;

  ctx.fillStyle = '#F3F6FA';
  ctx.fillRect(0, 0, w, h);

  // Mobile status bar & browser URL bar (exact match to Scene 2 end)
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, w, 232);
  ctx.fillStyle = '#E2E8F0';
  ctx.fillRect(0, 232, w, 3);

  ctx.fillStyle = '#0B162C';
  ctx.font = `700 32px ${F.heading}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('14:32', 60, 62);

  ctx.fillStyle = '#0F7A5B';
  ctx.font = `700 26px ${F.heading}`;
  ctx.textAlign = 'right';
  ctx.fillText('WiFi TV', w - 60, 62);

  ctx.fillStyle = '#EEF2F7';
  roundRect(ctx, 48, 110, w - 96, 86, 43);
  ctx.fill();
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 2;
  ctx.stroke();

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

  const drawCompletedField = (y: number, height: number, label: string) => {
    ctx.fillStyle = '#FFFFFF';
    roundRect(ctx, padX, y, cardW, height, 24);
    ctx.fill();
    ctx.strokeStyle = '#10B981';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#64748B';
    ctx.font = `800 27px ${F.heading}`;
    ctx.fillText(label, padX + 32, y + 40);

    ctx.fillStyle = '#D1FAE5';
    ctx.beginPath();
    ctx.arc(padX + cardW - 48, y + 42, 20, 0, Math.PI * 2);
    ctx.fill();
    drawCheckmark(ctx, padX + cardW - 48, y + 42, 24, '#059669', 4.5, 1);
  };

  // Field 1
  const f1Y = 446;
  drawCompletedField(f1Y, 156, 'NAMA MASJID');
  ctx.textAlign = 'left';
  ctx.fillStyle = '#0B162C';
  ctx.font = `800 38px ${F.heading}`;
  ctx.fillText(NEW_MOSQUE_NAME, padX + 32, f1Y + 102);

  // Field 2
  const f2Y = 626;
  drawCompletedField(f2Y, 182, 'ALAMAT');
  ctx.textAlign = 'left';
  ctx.fillStyle = '#0F172A';
  ctx.font = `700 34px ${F.heading}`;
  drawWrappedText(ctx, NEW_MOSQUE_ADDRESS, padX + 32, f2Y + 94, cardW - 64, 44);

  // Field 3
  const f3Y = 832;
  drawCompletedField(f3Y, 180, 'LAMA IQOMAH');
  const iqomahOptions = ['5 Menit', '10 Menit', '15 Menit'];
  const iqW = (cardW - 64 - 28) / 3;
  iqomahOptions.forEach((opt, i) => {
    const ox = padX + 32 + i * (iqW + 14);
    const oy = f3Y + 76;
    const isChosen = opt === '10 Menit';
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

  // Field 4
  const f4Y = 1036;
  drawCompletedField(f4Y, 244, 'PENGUMUMAN');
  ctx.textAlign = 'left';
  ctx.fillStyle = '#0F172A';
  ctx.font = `700 33px ${F.heading}`;
  drawWrappedText(
    ctx,
    'Mohon rapatkan shaf & senyapkan HP saat sholat.',
    padX + 32,
    f4Y + 102,
    cardW - 64,
    44
  );

  // "Kirim" Button -> tactile press -> "Terkirim" checkmark state
  const btnY = 1326;
  const btnH = 122;
  const btnCX = w / 2;
  const btnCY = btnY + btnH / 2;

  const isSent = frame >= pressFrame + 3;
  const pressDip =
    frame >= pressFrame - 2 && frame <= pressFrame + 4
      ? Math.sin(((frame - (pressFrame - 2)) / 6) * Math.PI)
      : 0;
  const sentT = easeOutCubic((frame - (pressFrame + 3)) / 8);

  const readyPulse = !isSent ? 0.5 + 0.5 * Math.sin(frame * 0.18) : 0;
  if (!isSent) {
    ctx.fillStyle = `rgba(249, 115, 22, ${0.18 + 0.12 * readyPulse})`;
    roundRect(ctx, padX - 6, btnY - 6, cardW + 12, btnH + 12, 34);
    ctx.fill();
  } else {
    ctx.fillStyle = `rgba(16, 185, 129, ${0.24 * sentT})`;
    roundRect(ctx, padX - 8, btnY - 8, cardW + 16, btnH + 16, 36);
    ctx.fill();
  }

  ctx.save();
  const s = 1 - pressDip * 0.035;
  ctx.translate(btnCX, btnCY);
  ctx.scale(s, s);
  ctx.translate(-btnCX, -btnCY);

  if (!isSent) {
    const btnGrad = ctx.createLinearGradient(padX, btnY, padX + cardW, btnY + btnH);
    btnGrad.addColorStop(0, pressDip > 0.3 ? '#C2410C' : '#EA580C');
    btnGrad.addColorStop(1, pressDip > 0.3 ? '#EA580C' : '#F97316');
    ctx.fillStyle = btnGrad;
    roundRect(ctx, padX, btnY, cardW, btnH, 28);
    ctx.fill();

    // Soft tap ripple inside button on press
    if (frame >= pressFrame - 1 && frame <= pressFrame + 10) {
      const rt = clamp01((frame - (pressFrame - 1)) / 10);
      ctx.save();
      roundRect(ctx, padX, btnY, cardW, btnH, 28);
      ctx.clip();
      ctx.fillStyle = `rgba(255, 255, 255, ${(1 - rt) * 0.38})`;
      ctx.beginPath();
      ctx.arc(btnCX, btnCY, 28 + rt * 320, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `800 44px ${F.heading}`;
    ctx.fillText('Kirim', btnCX, btnCY + 2);
  } else {
    const sentGrad = ctx.createLinearGradient(padX, btnY, padX + cardW, btnY + btnH);
    sentGrad.addColorStop(0, '#047857');
    sentGrad.addColorStop(1, '#10B981');
    ctx.fillStyle = sentGrad;
    roundRect(ctx, padX, btnY, cardW, btnH, 28);
    ctx.fill();

    // White checkmark circle + "Terkirim"
    ctx.fillStyle = 'rgba(255, 255, 255, 0.24)';
    ctx.beginPath();
    ctx.arc(btnCX - 132, btnCY, 30, 0, Math.PI * 2);
    ctx.fill();
    drawCheckmark(ctx, btnCX - 132, btnCY, 32, '#FFFFFF', 6.5, sentT);

    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `800 44px ${F.heading}`;
    ctx.fillText('Terkirim', btnCX - 82, btnCY + 2);
  }
  ctx.restore();

  // Status caption below button
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if (isSent) {
    ctx.fillStyle = '#047857';
    ctx.font = `800 29px ${F.heading}`;
    ctx.fillText('Berhasil dikirim ke TV masjid', w / 2, btnY + btnH + 52);
  } else {
    ctx.fillStyle = '#64748B';
    ctx.font = `600 26px ${F.heading}`;
    ctx.fillText('Perubahan langsung tampil di TV masjid', w / 2, btnY + btnH + 46);
  }

  // Prominent toast banner at bottom of phone when sent
  if (frame >= pressFrame + 5) {
    const toastT = easeOutCubic((frame - (pressFrame + 5)) / 9);
    const toastW = cardW;
    const toastH = 128;
    const toastY = 1580 + (1 - toastT) * 28;
    ctx.save();
    ctx.globalAlpha = toastT;
    ctx.fillStyle = '#064E3B';
    roundRect(ctx, padX, toastY, toastW, toastH, 26);
    ctx.fill();
    ctx.strokeStyle = '#34D399';
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.fillStyle = '#10B981';
    ctx.beginPath();
    ctx.arc(padX + 64, toastY + toastH / 2, 30, 0, Math.PI * 2);
    ctx.fill();
    drawCheckmark(ctx, padX + 64, toastY + toastH / 2, 32, '#FFFFFF', 6.5, toastT);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `800 32px ${F.heading}`;
    ctx.fillText('Terkirim ke TV', padX + 116, toastY + 46);
    ctx.fillStyle = '#A7F3D0';
    ctx.font = `600 25px ${F.heading}`;
    ctx.fillText('Tampilan TV langsung diperbarui', padX + 116, toastY + 86);
    ctx.restore();
  }
}

export interface MosqueScene3TvOptions {
  frame: number;
  fps: number;
  updateFrame: number;
  imsakHighlightFrame?: number;
  hijriahHighlightFrame?: number;
  tickerHighlightFrame?: number;
}

function softPulse(frame: number, triggerFrame?: number, width = 34): number {
  if (triggerFrame === undefined) return 0;
  const d = frame - triggerFrame;
  if (d < 0 || d > width) return 0;
  return Math.sin((d / width) * Math.PI);
}

export function drawMosqueScene3TvCanvas(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  opts: MosqueScene3TvOptions
) {
  const {
    frame,
    fps,
    updateFrame,
    imsakHighlightFrame,
    hijriahHighlightFrame,
    tickerHighlightFrame,
  } = opts;

  // Continuous live digital clock (picks up smoothly after Scene 2 at 14:32:22 WIB)
  const baseSeconds = 14 * 3600 + 32 * 60 + 22;
  const elapsedSec = Math.floor(frame / fps);
  const nowSec = baseSeconds + elapsedSec;
  const hh = Math.floor(nowSec / 3600) % 24;
  const mm = Math.floor((nowSec % 3600) / 60);
  const ss = nowSec % 60;
  const clockStr = `${pad2(hh)}:${pad2(mm)}:${pad2(ss)}`;

  const asharSec = 15 * 3600 + 18 * 60;
  const remSec = Math.max(0, asharSec - nowSec);
  const rH = Math.floor(remSec / 3600);
  const rM = Math.floor((remSec % 3600) / 60);
  const rS = remSec % 60;
  const countdownStr = `${pad2(rH)}:${pad2(rM)}:${pad2(rS)}`;

  // Live in-place transition factor (zero reload, zero blackout)
  const updated = frame >= updateFrame;
  const morphT = easeOutCubic((frame - updateFrame) / 14);
  const updateFlash = softPulse(frame, updateFrame, 30);

  const imsakGlow = softPulse(frame, imsakHighlightFrame, 32);
  const hijriGlow = softPulse(frame, hijriahHighlightFrame, 34);
  const tickerGlow = softPulse(frame, tickerHighlightFrame, 38);

  // Background
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, '#071426');
  bg.addColorStop(0.55, '#0B1E36');
  bg.addColorStop(1, '#081A2C');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const glow = ctx.createRadialGradient(w * 0.5, h * 0.36, 40, w * 0.5, h * 0.36, 620);
  glow.addColorStop(0, 'rgba(16, 185, 129, 0.16)');
  glow.addColorStop(0.6, 'rgba(6, 182, 212, 0.06)');
  glow.addColorStop(1, 'rgba(7, 20, 38, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  const topLine = ctx.createLinearGradient(0, 0, w, 0);
  topLine.addColorStop(0, '#0E7490');
  topLine.addColorStop(0.5, '#E2C275');
  topLine.addColorStop(1, '#10B981');
  ctx.fillStyle = topLine;
  ctx.fillRect(0, 0, w, 10);

  // --- HEADER BAR ---
  ctx.fillStyle = 'rgba(11, 27, 50, 0.9)';
  ctx.fillRect(0, 10, w, 196);
  ctx.fillStyle = 'rgba(226, 194, 117, 0.28)';
  ctx.fillRect(0, 206, w, 3);

  // Subtle emerald-gold highlight behind ONLY the mosque name/address area when updated live
  if (updateFlash > 0.01) {
    ctx.fillStyle = `rgba(16, 185, 129, ${0.22 * updateFlash})`;
    roundRect(ctx, 182, 26, 860, 162, 24);
    ctx.fill();
    ctx.strokeStyle = `rgba(243, 211, 130, ${0.85 * updateFlash})`;
    ctx.lineWidth = 4;
    ctx.stroke();
  }

  // Mosque dome emblem badge on top-left
  ctx.fillStyle = '#0F6A50';
  roundRect(ctx, 56, 46, 116, 116, 26);
  ctx.fill();
  ctx.strokeStyle = '#E2C275';
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.fillStyle = '#F8FAFC';
  ctx.beginPath();
  ctx.arc(114, 118, 30, Math.PI, 0);
  ctx.lineTo(144, 138);
  ctx.lineTo(84, 138);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(76, 136, 76, 9);
  ctx.beginPath();
  ctx.moveTo(114, 68);
  ctx.lineTo(120, 88);
  ctx.lineTo(108, 88);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#FDE68A';
  ctx.beginPath();
  ctx.arc(114, 64, 7, 0, Math.PI * 2);
  ctx.fill();

  // Mosque Name & Address (live cross-slide in place!)
  ctx.save();
  ctx.beginPath();
  ctx.rect(192, 22, 860, 170);
  ctx.clip();

  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  if (!updated) {
    ctx.fillStyle = P.white;
    ctx.font = `800 64px ${F.heading}`;
    ctx.fillText(OLD_MOSQUE_NAME, 202, 84);
    ctx.fillStyle = '#CBD5E1';
    ctx.font = `600 36px ${F.heading}`;
    ctx.fillText(OLD_MOSQUE_ADDRESS, 204, 144);
  } else if (morphT < 1) {
    ctx.save();
    ctx.globalAlpha = 1 - morphT;
    ctx.fillStyle = P.white;
    ctx.font = `800 64px ${F.heading}`;
    ctx.fillText(OLD_MOSQUE_NAME, 202, 84 - morphT * 42);
    ctx.fillStyle = '#CBD5E1';
    ctx.font = `600 36px ${F.heading}`;
    ctx.fillText(OLD_MOSQUE_ADDRESS, 204, 144 - morphT * 28);
    ctx.restore();

    ctx.save();
    ctx.globalAlpha = morphT;
    ctx.fillStyle = P.white;
    ctx.font = `800 66px ${F.heading}`;
    ctx.fillText(NEW_MOSQUE_NAME, 202, 84 + (1 - morphT) * 42);
    ctx.fillStyle = '#A7F3D0';
    ctx.font = `600 36px ${F.heading}`;
    ctx.fillText(NEW_MOSQUE_ADDRESS, 204, 144 + (1 - morphT) * 28);
    ctx.restore();
  } else {
    ctx.fillStyle = P.white;
    ctx.font = `800 66px ${F.heading}`;
    ctx.fillText(NEW_MOSQUE_NAME, 202, 84);
    ctx.fillStyle = '#CBD5E1';
    ctx.font = `600 36px ${F.heading}`;
    ctx.fillText(NEW_MOSQUE_ADDRESS, 204, 144);
  }
  ctx.restore();

  // Top-right Masehi & Hijriah Dates
  if (hijriGlow > 0.01) {
    ctx.fillStyle = `rgba(243, 211, 130, ${0.22 * hijriGlow})`;
    roundRect(ctx, w - 490, 108, 444, 72, 18);
    ctx.fill();
    ctx.strokeStyle = `rgba(243, 211, 130, ${0.9 * hijriGlow})`;
    ctx.lineWidth = 4;
    ctx.stroke();
  }
  ctx.textAlign = 'right';
  ctx.fillStyle = '#F8FAFC';
  ctx.font = `700 42px ${F.heading}`;
  ctx.fillText('Kamis, 31 Desember 2026', w - 60, 82);

  ctx.fillStyle = hijriGlow > 0.15 ? '#FEF08A' : '#F3D382';
  ctx.font = `700 38px ${F.heading}`;
  ctx.fillText('11 Rajab 1448 H', w - 60, 142);

  // --- CENTER HERO: LARGE LIVE DIGITAL CLOCK + NEXT PRAYER COUNTDOWN ---
  const heroY = 244;
  const heroH = 336;
  ctx.fillStyle = 'rgba(13, 31, 58, 0.84)';
  roundRect(ctx, 56, heroY, w - 112, heroH, 30);
  ctx.fill();
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#94A3B8';
  ctx.font = `700 28px ${F.heading}`;
  ctx.fillText('WAKTU SEKARANG  •  WIB', 112, heroY + 66);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = `800 176px ${F.heading}`;
  ctx.fillText(clockStr, 104, heroY + 206);

  ctx.fillStyle = 'rgba(148, 163, 184, 0.24)';
  ctx.fillRect(1040, heroY + 46, 3, heroH - 92);

  const cdX = 1094;
  ctx.fillStyle = 'rgba(16, 185, 129, 0.16)';
  roundRect(ctx, cdX, heroY + 44, 718, heroH - 88, 24);
  ctx.fill();
  ctx.strokeStyle = '#34D399';
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.fillStyle = '#6EE7B7';
  ctx.font = `800 32px ${F.heading}`;
  ctx.textAlign = 'left';
  ctx.fillText('MENUJU WAKTU ASHAR', cdX + 42, heroY + 104);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = `800 108px ${F.heading}`;
  ctx.fillText(countdownStr, cdX + 42, heroY + 206);

  ctx.fillStyle = '#E2C275';
  ctx.font = `700 32px ${F.heading}`;
  ctx.textAlign = 'right';
  ctx.fillText('15:18', cdX + 676, heroY + 104);

  if (updated) {
    ctx.save();
    ctx.globalAlpha = morphT;
    ctx.fillStyle = '#A7F3D0';
    ctx.font = `700 26px ${F.heading}`;
    ctx.textAlign = 'right';
    ctx.fillText('Iqomah 10 Menit', cdX + 676, heroY + 242);
    ctx.restore();
  }

  // --- PRAYER TIMES ROW (6 CARDS) ---
  const rowY = 618;
  const cardH = 310;
  const marginX = 56;
  const gap = 22;
  const cardW = (w - marginX * 2 - gap * 5) / 6;

  PRAYER_SCHEDULE.forEach((item, idx) => {
    const cx = marginX + idx * (cardW + gap);
    const active = Boolean(item.isNext);
    const isImsakPulse = idx === 0 && imsakGlow > 0.01;

    if (active) {
      const aGrad = ctx.createLinearGradient(cx, rowY, cx, rowY + cardH);
      aGrad.addColorStop(0, '#0F7A5B');
      aGrad.addColorStop(1, '#0A523E');
      ctx.fillStyle = aGrad;
    } else if (isImsakPulse) {
      ctx.fillStyle = `rgba(34, 211, 238, ${0.14 + 0.16 * imsakGlow})`;
    } else {
      ctx.fillStyle = '#112543';
    }

    roundRect(ctx, cx, rowY, cardW, cardH, 24);
    ctx.fill();

    ctx.strokeStyle = active
      ? '#F3D382'
      : isImsakPulse
      ? `rgba(103, 232, 249, ${0.45 + 0.55 * imsakGlow})`
      : 'rgba(148, 163, 184, 0.28)';
    ctx.lineWidth = active || isImsakPulse ? 6 : 3;
    ctx.stroke();

    if (active) {
      ctx.fillStyle = '#F3D382';
      roundRect(ctx, cx + 28, rowY + 22, cardW - 56, 44, 22);
      ctx.fill();
      ctx.fillStyle = '#071426';
      ctx.font = `800 24px ${F.heading}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('BERIKUTNYA', cx + cardW / 2, rowY + 45);
    } else {
      ctx.fillStyle = isImsakPulse ? '#67E8F9' : 'rgba(34, 211, 238, 0.35)';
      roundRect(ctx, cx + cardW / 2 - 42, rowY + 26, 84, 7, 4);
      ctx.fill();
    }

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = active ? '#ECFDF5' : isImsakPulse ? '#ECFEFF' : '#94A3B8';
    ctx.font = `800 38px ${F.heading}`;
    ctx.fillText(item.name, cx + cardW / 2, rowY + 122);

    ctx.fillStyle = active ? '#FFFFFF' : '#F1F5F9';
    ctx.font = `800 72px ${F.heading}`;
    ctx.fillText(item.time, cx + cardW / 2, rowY + 224);
  });

  // --- BOTTOM RUNNING ANNOUNCEMENT TICKER ---
  const barY = h - 108;
  ctx.fillStyle = '#06101F';
  ctx.fillRect(0, barY, w, 108);
  ctx.fillStyle =
    updateFlash > 0.1 || tickerGlow > 0.1 ? '#34D399' : '#E2C275';
  ctx.fillRect(0, barY, w, 6);

  if (updateFlash > 0.01 || tickerGlow > 0.01) {
    const tAlpha = Math.max(updateFlash * 0.24, tickerGlow * 0.22);
    ctx.fillStyle = `rgba(16, 185, 129, ${tAlpha})`;
    ctx.fillRect(226, barY + 6, w - 226, 102);
  }

  ctx.save();
  ctx.beginPath();
  ctx.rect(240, barY + 6, w - 260, 102);
  ctx.clip();

  ctx.font = `700 42px ${F.heading}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';

  const drawMarquee = (text: string, alpha: number, yOff: number, color: string, baseFrame: number) => {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    const textW = ctx.measureText(text).width;
    const scrollPx = (baseFrame * 4.5) % textW;
    const baseTextX = 260 - scrollPx;
    ctx.fillText(text, baseTextX, barY + 58 + yOff);
    ctx.fillText(text, baseTextX + textW, barY + 58 + yOff);
    ctx.restore();
  };

  if (!updated) {
    drawMarquee(OLD_ANNOUNCEMENT, 1, 0, '#E2E8F0', frame + 40);
  } else if (morphT < 1) {
    drawMarquee(OLD_ANNOUNCEMENT, 1 - morphT, -morphT * 30, '#E2E8F0', frame + 40);
    drawMarquee(NEW_ANNOUNCEMENT, morphT, (1 - morphT) * 30, '#FFFFFF', Math.max(0, frame - updateFrame));
  } else {
    drawMarquee(NEW_ANNOUNCEMENT, 1, 0, '#FFFFFF', Math.max(0, frame - updateFrame));
  }
  ctx.restore();

  // Left INFO badge
  ctx.fillStyle = updated ? '#0F7A5B' : '#1E3A5F';
  ctx.fillRect(0, barY + 6, 226, 102);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `800 38px ${F.heading}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('INFO', 113, barY + 58);

  // Brief subtle "LIVE" indicator chip above INFO only right at the live update moment
  if (updateFlash > 0.08) {
    ctx.save();
    ctx.globalAlpha = updateFlash;
    ctx.fillStyle = '#0F7A5B';
    roundRect(ctx, 56, barY - 62, 332, 48, 24);
    ctx.fill();
    ctx.strokeStyle = '#6EE7B7';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `800 24px ${F.heading}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('DIPERBARUI LANGSUNG', 222, barY - 37);
    ctx.restore();
  }
}
