import { MASJID_FONTS as F, MASJID_PALETTE as P } from '../timeline';

export const TV_CANVAS_W = 1920;
export const TV_CANVAS_H = 1080;

interface PrayerEntry {
  name: string;
  time: string;
  minutesOfDay: number;
  isNext?: boolean;
}

const PRAYER_SCHEDULE: PrayerEntry[] = [
  { name: 'IMSAK', time: '04:06', minutesOfDay: 4 * 60 + 6 },
  { name: 'SUBUH', time: '04:16', minutesOfDay: 4 * 60 + 16 },
  { name: 'DZUHUR', time: '11:45', minutesOfDay: 11 * 60 + 45 },
  { name: 'ASHAR', time: '15:18', minutesOfDay: 15 * 60 + 18, isNext: true },
  { name: 'MAGHRIB', time: '17:58', minutesOfDay: 17 * 60 + 58 },
  { name: 'ISYA', time: '19:11', minutesOfDay: 19 * 60 + 11 },
];

const ANNOUNCEMENT_TEXT =
  'Mohon luruskan dan rapatkan shaf sebelum sholat berjamaah dimulai   •   Harap senyapkan nada dering HP selama di dalam masjid   •   Kajian rutin ba\'da Maghrib di ruang utama Masjid Al-Ikhlas Mojokerto   •   ';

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

function pad2(n: number): string {
  return n < 10 ? `0${n}` : `${n}`;
}

export interface MosqueTvDrawOptions {
  frame: number;
  fps: number;
}

export function drawMosqueTvCanvas(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  opts: MosqueTvDrawOptions
) {
  const { frame, fps } = opts;

  // Live digital clock starting at 14:32:04 WIB
  const baseSeconds = 14 * 3600 + 32 * 60 + 4;
  const elapsedSec = Math.floor(frame / fps);
  const nowSec = baseSeconds + elapsedSec;
  const hh = Math.floor(nowSec / 3600) % 24;
  const mm = Math.floor((nowSec % 3600) / 60);
  const ss = nowSec % 60;
  const clockStr = `${pad2(hh)}:${pad2(mm)}:${pad2(ss)}`;

  // Live countdown toward Ashar (15:18:00)
  const asharSec = 15 * 3600 + 18 * 60;
  const remSec = Math.max(0, asharSec - nowSec);
  const rH = Math.floor(remSec / 3600);
  const rM = Math.floor((remSec % 3600) / 60);
  const rS = remSec % 60;
  const countdownStr = `${pad2(rH)}:${pad2(rM)}:${pad2(rS)}`;

  // Deep clean slate-emerald-navy background for maximum legibility
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, '#071426');
  bg.addColorStop(0.55, '#0B1E36');
  bg.addColorStop(1, '#081A2C');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Subtle decorative emerald radial luminance behind center clock
  const glow = ctx.createRadialGradient(w * 0.5, h * 0.36, 40, w * 0.5, h * 0.36, 620);
  glow.addColorStop(0, 'rgba(16, 185, 129, 0.16)');
  glow.addColorStop(0.6, 'rgba(6, 182, 212, 0.06)');
  glow.addColorStop(1, 'rgba(7, 20, 38, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  // Crisp gold top accent hairline
  const topLine = ctx.createLinearGradient(0, 0, w, 0);
  topLine.addColorStop(0, '#0E7490');
  topLine.addColorStop(0.5, '#E2C275');
  topLine.addColorStop(1, '#10B981');
  ctx.fillStyle = topLine;
  ctx.fillRect(0, 0, w, 10);

  // --- HEADER BAR ---
  ctx.fillStyle = 'rgba(11, 27, 50, 0.88)';
  ctx.fillRect(0, 10, w, 196);
  ctx.fillStyle = 'rgba(226, 194, 117, 0.28)';
  ctx.fillRect(0, 206, w, 3);

  // Mosque dome emblem badge on top-left
  ctx.fillStyle = '#0F6A50';
  roundRect(ctx, 56, 46, 116, 116, 26);
  ctx.fill();
  ctx.strokeStyle = '#E2C275';
  ctx.lineWidth = 4;
  ctx.stroke();

  // Simple geometric mosque dome + crescent silhouette inside badge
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
  // Small golden crescent above dome
  ctx.fillStyle = '#FDE68A';
  ctx.beginPath();
  ctx.arc(114, 64, 7, 0, Math.PI * 2);
  ctx.fill();

  // Mosque Name & City
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = P.white;
  ctx.font = `800 66px ${F.heading}`;
  ctx.fillText('Masjid Al-Ikhlas', 202, 86);

  ctx.fillStyle = '#CBD5E1';
  ctx.font = `600 38px ${F.heading}`;
  ctx.fillText('Mojokerto', 204, 144);

  // Top-right Masehi & Hijriah Dates
  ctx.textAlign = 'right';
  ctx.fillStyle = '#F8FAFC';
  ctx.font = `700 42px ${F.heading}`;
  ctx.fillText('Kamis, 31 Desember 2026', w - 60, 84);

  ctx.fillStyle = '#F3D382';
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

  // Left half: Huge Digital Clock
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#94A3B8';
  ctx.font = `700 28px ${F.heading}`;
  ctx.fillText('WAKTU SEKARANG  •  WIB', 112, heroY + 66);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = `800 176px ${F.heading}`;
  ctx.fillText(clockStr, 104, heroY + 206);

  // Subtle vertical divider inside hero box
  ctx.fillStyle = 'rgba(148, 163, 184, 0.24)';
  ctx.fillRect(1040, heroY + 46, 3, heroH - 92);

  // Right half: Highlighted Next Prayer Countdown Card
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

  // --- PRAYER TIMES ROW (6 CARDS) ---
  const rowY = 618;
  const cardH = 310;
  const marginX = 56;
  const gap = 22;
  const cardW = (w - marginX * 2 - gap * 5) / 6;

  PRAYER_SCHEDULE.forEach((item, idx) => {
    const cx = marginX + idx * (cardW + gap);
    const active = Boolean(item.isNext);

    if (active) {
      const aGrad = ctx.createLinearGradient(cx, rowY, cx, rowY + cardH);
      aGrad.addColorStop(0, '#0F7A5B');
      aGrad.addColorStop(1, '#0A523E');
      ctx.fillStyle = aGrad;
    } else {
      ctx.fillStyle = '#112543';
    }

    roundRect(ctx, cx, rowY, cardW, cardH, 24);
    ctx.fill();

    ctx.strokeStyle = active ? '#F3D382' : 'rgba(148, 163, 184, 0.28)';
    ctx.lineWidth = active ? 6 : 3;
    ctx.stroke();

    if (active) {
      // Crisp top pill on highlighted next prayer
      ctx.fillStyle = '#F3D382';
      roundRect(ctx, cx + 28, rowY + 22, cardW - 56, 44, 22);
      ctx.fill();
      ctx.fillStyle = '#071426';
      ctx.font = `800 24px ${F.heading}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('BERIKUTNYA', cx + cardW / 2, rowY + 45);
    } else {
      // Subtle top bar on inactive cards
      ctx.fillStyle = 'rgba(34, 211, 238, 0.35)';
      roundRect(ctx, cx + cardW / 2 - 42, rowY + 26, 84, 7, 4);
      ctx.fill();
    }

    // Prayer Label
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = active ? '#ECFDF5' : '#94A3B8';
    ctx.font = `800 38px ${F.heading}`;
    ctx.fillText(item.name, cx + cardW / 2, rowY + 122);

    // Prayer Time Digits
    ctx.fillStyle = active ? '#FFFFFF' : '#F1F5F9';
    ctx.font = `800 72px ${F.heading}`;
    ctx.fillText(item.time, cx + cardW / 2, rowY + 224);
  });

  // --- BOTTOM RUNNING ANNOUNCEMENT TICKER ---
  const barY = h - 108;
  ctx.fillStyle = '#06101F';
  ctx.fillRect(0, barY, w, 108);
  ctx.fillStyle = '#E2C275';
  ctx.fillRect(0, barY, w, 5);

  // Scrolling text clipped cleanly to right of INFO badge
  ctx.save();
  ctx.beginPath();
  ctx.rect(240, barY + 5, w - 260, 103);
  ctx.clip();

  ctx.font = `700 42px ${F.heading}`;
  ctx.fillStyle = '#F8FAFC';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  const textW = ctx.measureText(ANNOUNCEMENT_TEXT).width;
  const scrollPx = (frame * 4.5) % textW;
  const baseTextX = 260 - scrollPx;
  ctx.fillText(ANNOUNCEMENT_TEXT, baseTextX, barY + 58);
  ctx.fillText(ANNOUNCEMENT_TEXT, baseTextX + textW, barY + 58);
  ctx.restore();

  // Left INFO label box
  ctx.fillStyle = '#0F7A5B';
  ctx.fillRect(0, barY + 5, 226, 103);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `800 38px ${F.heading}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('INFO', 113, barY + 58);
}
