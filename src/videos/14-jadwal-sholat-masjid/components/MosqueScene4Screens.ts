import { MASJID_FONTS as F, MASJID_PALETTE as P } from '../timeline';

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

const MOSQUE_NAME = 'Masjid Al-Ikhlas';
const MOSQUE_ADDRESS = 'Jl. Majapahit No. 42, Mojokerto';
const ANNOUNCEMENT =
  "Mohon rapatkan shaf & senyapkan HP saat sholat.   •   Kajian rutin ba'da Maghrib di ruang utama   •   ";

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

function drawMosqueEmblem(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number
) {
  const s = size / 116;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);

  ctx.fillStyle = '#0F6A50';
  roundRect(ctx, 0, 0, 116, 116, 26);
  ctx.fill();
  ctx.strokeStyle = '#E2C275';
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.fillStyle = '#F8FAFC';
  ctx.beginPath();
  ctx.arc(58, 72, 30, Math.PI, 0);
  ctx.lineTo(88, 92);
  ctx.lineTo(28, 92);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(20, 90, 76, 9);
  ctx.beginPath();
  ctx.moveTo(58, 22);
  ctx.lineTo(64, 42);
  ctx.lineTo(52, 42);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#FDE68A';
  ctx.beginPath();
  ctx.arc(58, 18, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawRouterStripTexture(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  isOff: boolean
) {
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = '#18212F';
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = isOff ? 'rgba(100,116,139,0.28)' : 'rgba(148,163,184,0.45)';
  ctx.lineWidth = 3;
  ctx.strokeRect(2, 2, w - 4, h - 4);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `800 22px ${F.heading}`;

  const labelColor = isOff ? '#475569' : '#CBD5E1';
  ctx.fillStyle = labelColor;
  ctx.fillText('PWR', w * 0.21, h * 0.26);
  ctx.fillText('NET', w * 0.56, h * 0.26);
  ctx.fillText('WIFI', w * 0.77, h * 0.26);
}

export function makeRouterLabelTexture(isOff: boolean): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 96;
  const ctx = c.getContext('2d')!;
  drawRouterStripTexture(ctx, c.width, c.height, isOff);
  return c;
}

export interface MosqueScene4TvOptions {
  frame: number;
  fps: number;
  iqomahStartFrame: number;
  tickerBaseFrame?: number;
}

export function drawMosqueScene4TvCanvas(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  opts: MosqueScene4TvOptions
) {
  const { frame, fps, iqomahStartFrame, tickerBaseFrame = 326 } = opts;

  const baseSeconds = 14 * 3600 + 32 * 60 + 37;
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

  const iqT = easeOutCubic((frame - iqomahStartFrame) / 12);

  // Shared deep navy background matching Scene 3 end frame seamlessly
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

  // Persistent header bar (identical to Scene 3 end)
  ctx.fillStyle = 'rgba(11, 27, 50, 0.9)';
  ctx.fillRect(0, 10, w, 196);
  ctx.fillStyle = 'rgba(226, 194, 117, 0.28)';
  ctx.fillRect(0, 206, w, 3);

  drawMosqueEmblem(ctx, 56, 46, 116);

  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = P.white;
  ctx.font = `800 66px ${F.heading}`;
  ctx.fillText(MOSQUE_NAME, 202, 84);
  ctx.fillStyle = '#CBD5E1';
  ctx.font = `600 36px ${F.heading}`;
  ctx.fillText(MOSQUE_ADDRESS, 204, 144);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#F8FAFC';
  ctx.font = `700 42px ${F.heading}`;
  ctx.fillText('Kamis, 31 Desember 2026', w - 60, 82);
  ctx.fillStyle = '#F3D382';
  ctx.font = `700 38px ${F.heading}`;
  ctx.fillText('11 Rajab 1448 H', w - 60, 142);

  // --- NORMAL SCHEDULE VIEW (fades out cleanly when Iqomah starts) ---
  if (iqT < 1) {
    ctx.save();
    ctx.globalAlpha = 1 - iqT;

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

    ctx.fillStyle = '#A7F3D0';
    ctx.font = `700 26px ${F.heading}`;
    ctx.textAlign = 'right';
    ctx.fillText('Iqomah 10 Menit', cdX + 676, heroY + 242);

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
        ctx.fillStyle = '#F3D382';
        roundRect(ctx, cx + 28, rowY + 22, cardW - 56, 44, 22);
        ctx.fill();
        ctx.fillStyle = '#071426';
        ctx.font = `800 24px ${F.heading}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('BERIKUTNYA', cx + cardW / 2, rowY + 45);
      } else {
        ctx.fillStyle = 'rgba(34, 211, 238, 0.35)';
        roundRect(ctx, cx + cardW / 2 - 42, rowY + 26, 84, 7, 4);
        ctx.fill();
      }

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = active ? '#ECFDF5' : '#94A3B8';
      ctx.font = `800 38px ${F.heading}`;
      ctx.fillText(item.name, cx + cardW / 2, rowY + 122);

      ctx.fillStyle = active ? '#FFFFFF' : '#F1F5F9';
      ctx.font = `800 72px ${F.heading}`;
      ctx.fillText(item.time, cx + cardW / 2, rowY + 224);
    });

    ctx.restore();
  }

  // --- LARGE IQOMAH COUNTDOWN VIEW ---
  if (iqT > 0.005) {
    const iqElapsedSec = Math.floor(Math.max(0, frame - iqomahStartFrame) / fps);
    const iqTotalSec = 10 * 60;
    const iqRemainSec = Math.max(0, iqTotalSec - 1 - iqElapsedSec);
    const iqM = Math.floor(iqRemainSec / 60);
    const iqS = iqRemainSec % 60;
    const iqStr = `${pad2(iqM)}:${pad2(iqS)}`;
    const secTickProgress = clamp01(((frame - iqomahStartFrame) % fps) / fps);
    const tickPulse = frame >= iqomahStartFrame ? Math.max(0, 1 - secTickProgress * 3.2) : 0;

    ctx.save();
    ctx.globalAlpha = iqT;
    const slideY = (1 - iqT) * 28;
    ctx.translate(0, slideY);

    // Center framed dark-emerald card
    const panelX = 96;
    const panelY = 238;
    const panelW = w - 192;
    const panelH = 702;

    const pGrad = ctx.createLinearGradient(panelX, panelY, panelX, panelY + panelH);
    pGrad.addColorStop(0, '#0C2B40');
    pGrad.addColorStop(0.55, '#093935');
    pGrad.addColorStop(1, '#082032');
    ctx.fillStyle = pGrad;
    roundRect(ctx, panelX, panelY, panelW, panelH, 36);
    ctx.fill();

    ctx.strokeStyle = '#E2C275';
    ctx.lineWidth = 6;
    ctx.stroke();

    // Subtle inner hairline frame
    ctx.strokeStyle = 'rgba(110, 231, 183, 0.28)';
    ctx.lineWidth = 3;
    roundRect(ctx, panelX + 22, panelY + 22, panelW - 44, panelH - 44, 24);
    ctx.stroke();

    // Clear prayer name pill at top of countdown card
    const pillW = 620;
    const pillH = 78;
    const pillX = w / 2 - pillW / 2;
    const pillY = panelY + 56;
    ctx.fillStyle = '#F3D382';
    roundRect(ctx, pillX, pillY, pillW, pillH, 39);
    ctx.fill();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#071426';
    ctx.font = `800 42px ${F.heading}`;
    ctx.fillText('SHOLAT ASHAR  •  15:18', w / 2, pillY + pillH / 2 + 2);

    // Label directly above huge countdown
    ctx.fillStyle = '#6EE7B7';
    ctx.font = `800 50px ${F.heading}`;
    ctx.fillText('HITUNG MUNDUR IQOMAH', w / 2, panelY + 196);

    // Huge razor-sharp central countdown digits
    const digitY = panelY + 394;
    const digitScale = 1 + tickPulse * 0.018;
    ctx.save();
    ctx.translate(w / 2, digitY);
    ctx.scale(digitScale, digitScale);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `800 300px ${F.heading}`;
    ctx.fillText(iqStr, 0, 0);
    ctx.restore();

    // Crisp horizontal progress track showing live second progression
    const barW = 940;
    const barH = 18;
    const barX = w / 2 - barW / 2;
    const barY = panelY + 566;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
    roundRect(ctx, barX, barY, barW, barH, 9);
    ctx.fill();

    const frac = clamp01(iqRemainSec / iqTotalSec);
    const fillGrad = ctx.createLinearGradient(barX, 0, barX + barW, 0);
    fillGrad.addColorStop(0, '#10B981');
    fillGrad.addColorStop(1, '#F3D382');
    ctx.fillStyle = fillGrad;
    roundRect(ctx, barX, barY, Math.max(24, barW * frac), barH, 9);
    ctx.fill();

    // Quiet reminder below bar
    ctx.fillStyle = '#CBD5E1';
    ctx.font = `700 34px ${F.heading}`;
    ctx.fillText('Luruskan & rapatkan shaf   •   Senyapkan HP', w / 2, panelY + 634);

    // Small live clock chip in bottom-right inside card to show clock continues
    ctx.fillStyle = 'rgba(7, 20, 38, 0.72)';
    roundRect(ctx, panelX + panelW - 266, panelY + 58, 212, 68, 18);
    ctx.fill();
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#E2E8F0';
    ctx.font = `700 34px ${F.mono}`;
    ctx.fillText(clockStr, panelX + panelW - 160, panelY + 93);

    ctx.restore();
  }

  // --- PERSISTENT BOTTOM RUNNING ANNOUNCEMENT TICKER ---
  const barY = h - 108;
  ctx.fillStyle = '#06101F';
  ctx.fillRect(0, barY, w, 108);
  ctx.fillStyle = '#E2C275';
  ctx.fillRect(0, barY, w, 6);

  ctx.save();
  ctx.beginPath();
  ctx.rect(240, barY + 6, w - 260, 102);
  ctx.clip();

  ctx.font = `700 42px ${F.heading}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#FFFFFF';
  const textW = ctx.measureText(ANNOUNCEMENT).width;
  const scrollPx = ((frame + tickerBaseFrame) * 4.5) % textW;
  const baseTextX = 260 - scrollPx;
  ctx.fillText(ANNOUNCEMENT, baseTextX, barY + 58);
  ctx.fillText(ANNOUNCEMENT, baseTextX + textW, barY + 58);
  ctx.restore();

  ctx.fillStyle = '#0F7A5B';
  ctx.fillRect(0, barY + 6, 226, 102);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `800 38px ${F.heading}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('INFO', 113, barY + 58);
}
