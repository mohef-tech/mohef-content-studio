import * as THREE from 'three';
import { CCTV_PALETTE as P } from '../timeline';

const FONT_HEAD = '"Poppins", "Avenir Next", -apple-system, BlinkMacSystemFont, sans-serif';
const FONT_MONO = '"SF Mono", Menlo, monospace';

export const PLAYBACK_W = 1600;
export const PLAYBACK_H = 1000;
export const PLAYBACK_FEED_RECT = { x: 476, y: 104, w: 1100, h: 774 } as const;

const LIST_X = 24;
const LIST_Y = 104;
const LIST_W = 428;
const ROW_Y0 = 190;
const ROW_STEP = 164;
const ROW_H = 148;

interface RowSpec {
  name: string;
  date: string;
  status: 'ok' | 'empty' | 'unknown';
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

function todayClock(frame: number): string {
  const total = 7 * 3600 + 41 * 60 + 26 + Math.floor(frame / 30);
  const hh = String(Math.floor(total / 3600) % 24).padStart(2, '0');
  const mm = String(Math.floor((total % 3600) / 60)).padStart(2, '0');
  const ss = String(total % 60).padStart(2, '0');
  return `29/12/2026  ${hh}:${mm}:${ss}`;
}

const FROZEN_CLOCK = '28/12/2026  21:47:13';

function drawNoCameraIcon(ctx: CanvasRenderingContext2D, cx: number, cy: number, alpha: number) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = '#94A3B8';
  ctx.lineWidth = 7;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  roundRect(ctx, cx - 74, cy - 44, 104, 88, 16);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx + 30, cy - 14);
  ctx.lineTo(cx + 74, cy - 38);
  ctx.lineTo(cx + 74, cy + 38);
  ctx.lineTo(cx + 30, cy + 14);
  ctx.stroke();
  ctx.strokeStyle = '#EF4444';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(cx - 86, cy - 62);
  ctx.lineTo(cx + 86, cy + 62);
  ctx.stroke();
  ctx.restore();
}

export interface PlaybackScreenState {
  frame: number;
  selT: number;
  blankT: number;
}

export function drawPlaybackScreen(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  { frame, selT, blankT }: PlaybackScreenState
) {
  const F = PLAYBACK_FEED_RECT;
  const onNight = selT >= 0.999;
  const isBlank = blankT > 0.5;
  const pulseRec = Math.sin(frame * 0.25) > -0.25 ? 1 : 0.3;

  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = '#070F20';
  ctx.fillRect(0, 0, W, H);
  ctx.clearRect(F.x, F.y, F.w, F.h);

  ctx.fillStyle = '#0D1B36';
  ctx.fillRect(0, 0, W, 88);
  ctx.fillStyle = P.cyan;
  ctx.fillRect(0, 86, W, 3);

  ctx.fillStyle = P.orange;
  roundRect(ctx, 26, 22, 44, 44, 11);
  ctx.fill();
  ctx.fillStyle = P.white;
  ctx.beginPath();
  ctx.arc(48, 44, 10, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = P.white;
  ctx.font = `800 30px ${FONT_HEAD}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('MOHEF TECH • REKAMAN TOKO', 88, 45);

  ctx.fillStyle = 'rgba(34, 211, 238, 0.16)';
  roundRect(ctx, W - 330, 20, 304, 48, 24);
  ctx.fill();
  ctx.strokeStyle = P.cyanBright;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.fillStyle = P.cyanBright;
  ctx.beginPath();
  ctx.moveTo(W - 300, 32);
  ctx.lineTo(W - 278, 44);
  ctx.lineTo(W - 300, 56);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#CFFAFE';
  ctx.font = `700 24px ${FONT_HEAD}`;
  ctx.fillText('Putar rekaman', W - 262, 45);

  ctx.fillStyle = '#0B1730';
  roundRect(ctx, LIST_X, LIST_Y, LIST_W, 774, 18);
  ctx.fill();
  ctx.fillStyle = '#94A3B8';
  ctx.font = `700 28px ${FONT_HEAD}`;
  ctx.fillText('Daftar rekaman', LIST_X + 32, LIST_Y + 44);
  ctx.fillStyle = 'rgba(148, 163, 184, 0.25)';
  ctx.fillRect(LIST_X + 24, LIST_Y + 74, LIST_W - 48, 2);

  const rows: RowSpec[] = [
    { name: 'Hari ini', date: '29/12/2026', status: 'ok' },
    { name: 'Semalam', date: '28/12/2026', status: isBlank ? 'empty' : 'unknown' },
    { name: 'Minggu', date: '27/12/2026', status: 'ok' },
    { name: 'Sabtu', date: '26/12/2026', status: 'ok' },
  ];

  const selY = ROW_Y0 + ROW_STEP * selT;
  ctx.fillStyle = 'rgba(34, 211, 238, 0.17)';
  roundRect(ctx, LIST_X + 12, selY, LIST_W - 24, ROW_H, 16);
  ctx.fill();
  ctx.strokeStyle = P.cyanBright;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = P.cyanBright;
  roundRect(ctx, LIST_X + 12, selY + 22, 7, ROW_H - 44, 3.5);
  ctx.fill();

  rows.forEach((row, idx) => {
    const y = ROW_Y0 + ROW_STEP * idx;
    const selectedness = 1 - Math.min(1, Math.abs(selT - idx));
    ctx.textAlign = 'left';
    ctx.fillStyle = selectedness > 0.5 ? P.white : '#CBD5E1';
    ctx.font = `800 40px ${FONT_HEAD}`;
    ctx.fillText(row.name, LIST_X + 40, y + 52);
    ctx.fillStyle = selectedness > 0.5 ? '#BAE6FD' : '#7DD3FC';
    ctx.font = `600 27px ${FONT_MONO}`;
    ctx.fillText(row.date, LIST_X + 40, y + 104);

    const dotX = LIST_X + LIST_W - 52;
    const dotY = y + 52;
    if (row.status === 'ok') {
      ctx.fillStyle = P.emeraldBright;
      ctx.beginPath();
      ctx.arc(dotX, dotY, 11, 0, Math.PI * 2);
      ctx.fill();
    } else if (row.status === 'empty') {
      ctx.strokeStyle = '#EF4444';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(dotX, dotY, 13, 0, Math.PI * 2);
      ctx.moveTo(dotX - 9, dotY - 9);
      ctx.lineTo(dotX + 9, dotY + 9);
      ctx.stroke();
      ctx.fillStyle = '#FCA5A5';
      ctx.font = `700 22px ${FONT_HEAD}`;
      ctx.textAlign = 'right';
      ctx.fillText('Kosong', LIST_X + LIST_W - 34, y + 104);
    } else {
      ctx.fillStyle = 'rgba(148, 163, 184, 0.5)';
      ctx.beginPath();
      ctx.arc(dotX, dotY, 9, 0, Math.PI * 2);
      ctx.fill();
    }
  });

  if (blankT > 0.001) {
    ctx.save();
    ctx.globalAlpha = blankT;
    ctx.fillStyle = '#03070E';
    ctx.fillRect(F.x, F.y, F.w, F.h);
    const grad = ctx.createRadialGradient(
      F.x + F.w / 2,
      F.y + F.h / 2,
      40,
      F.x + F.w / 2,
      F.y + F.h / 2,
      F.w * 0.62
    );
    grad.addColorStop(0, 'rgba(30, 41, 59, 0.55)');
    grad.addColorStop(1, 'rgba(3, 7, 14, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(F.x, F.y, F.w, F.h);
    ctx.restore();

    const cx = F.x + F.w / 2;
    const cy = F.y + F.h / 2;
    drawNoCameraIcon(ctx, cx, cy - 104, blankT);
    ctx.save();
    ctx.globalAlpha = blankT;
    ctx.textAlign = 'center';
    ctx.fillStyle = P.white;
    ctx.font = `800 76px ${FONT_HEAD}`;
    ctx.fillText('Tidak ada rekaman', cx, cy + 34);
    ctx.fillStyle = '#94A3B8';
    ctx.font = `600 32px ${FONT_HEAD}`;
    ctx.fillText('Semalam · 28/12/2026', cx, cy + 100);
    ctx.restore();
  }

  ctx.strokeStyle = isBlank ? 'rgba(239, 68, 68, 0.55)' : 'rgba(34, 211, 238, 0.55)';
  ctx.lineWidth = 3;
  ctx.strokeRect(F.x, F.y, F.w, F.h);

  ctx.fillStyle = 'rgba(7, 15, 32, 0.88)';
  roundRect(ctx, F.x + 20, F.y + 20, 236, 64, 16);
  ctx.fill();
  ctx.textAlign = 'left';
  if (isBlank) {
    ctx.fillStyle = '#EF4444';
    ctx.fillRect(F.x + 42, F.y + 42, 20, 20);
    ctx.fillStyle = '#FCA5A5';
    ctx.font = `800 28px ${FONT_HEAD}`;
    ctx.fillText('BERHENTI', F.x + 76, F.y + 53);
  } else {
    ctx.fillStyle = `rgba(239, 68, 68, ${pulseRec})`;
    ctx.beginPath();
    ctx.arc(F.x + 52, F.y + 52, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FCA5A5';
    ctx.font = `800 28px ${FONT_HEAD}`;
    ctx.fillText('REKAM', F.x + 76, F.y + 53);
  }

  ctx.fillStyle = 'rgba(7, 15, 32, 0.88)';
  roundRect(ctx, F.x + F.w - 356, F.y + 20, 336, 64, 16);
  ctx.fill();
  ctx.fillStyle = '#BAE6FD';
  ctx.font = `700 28px ${FONT_HEAD}`;
  ctx.textAlign = 'center';
  ctx.fillText('Kamera 2 · Pintu Depan', F.x + F.w - 188, F.y + 53);

  const clockW = 404;
  const clockX = F.x + F.w - clockW - 20;
  const clockY = F.y + F.h - 84;
  ctx.fillStyle = isBlank ? 'rgba(127, 29, 29, 0.92)' : 'rgba(7, 15, 32, 0.9)';
  roundRect(ctx, clockX, clockY, clockW, 64, 14);
  ctx.fill();
  if (isBlank) {
    ctx.strokeStyle = 'rgba(239, 68, 68, 0.95)';
    ctx.lineWidth = 3;
    ctx.stroke();
  }
  ctx.fillStyle = isBlank ? '#FECACA' : '#E0F2FE';
  ctx.font = `700 29px ${FONT_MONO}`;
  ctx.textAlign = 'center';
  ctx.fillText(onNight ? FROZEN_CLOCK : todayClock(frame), clockX + clockW / 2, clockY + 33);

  if (isBlank) {
    ctx.fillStyle = 'rgba(127, 29, 29, 0.92)';
    roundRect(ctx, F.x + 20, clockY, 236, 64, 14);
    ctx.fill();
    ctx.fillStyle = '#FEE2E2';
    ctx.font = `700 27px ${FONT_HEAD}`;
    ctx.fillText('Jam berhenti', F.x + 138, clockY + 33);
  }

  const barX = 24;
  const barW = W - 48;
  const trackX = 250;
  const trackW = barX + barW - 36 - trackX;
  ctx.fillStyle = '#0D1B36';
  roundRect(ctx, barX, 892, barW, 92, 14);
  ctx.fill();

  ctx.fillStyle = '#E0F2FE';
  ctx.font = `700 24px ${FONT_HEAD}`;
  ctx.textAlign = 'left';
  ctx.fillText(onNight ? 'Semalam' : 'Hari ini', barX + 28, 924);

  ctx.fillStyle = '#172C52';
  roundRect(ctx, trackX, 912, trackW, 22, 9);
  ctx.fill();

  const recordedFrac = onNight ? (21 * 60 + 47) / 1440 : (7 * 60 + 41) / 1440;
  ctx.fillStyle = P.emeraldBright;
  roundRect(ctx, trackX, 912, trackW * recordedFrac, 22, 9);
  ctx.fill();

  let headFrac = recordedFrac;
  if (onNight) {
    const gapX = trackX + trackW * recordedFrac;
    ctx.fillStyle = 'rgba(239, 68, 68, 0.38)';
    ctx.fillRect(gapX, 912, trackX + trackW - gapX, 22);
    ctx.fillStyle = '#EF4444';
    ctx.fillRect(gapX - 2, 904, 4, 38);
    headFrac = (23 * 60 + 14) / 1440;
  }
  const headX = trackX + trackW * headFrac;
  ctx.fillStyle = onNight ? '#FCA5A5' : P.white;
  ctx.fillRect(headX - 2.5, 900, 5, 46);
  ctx.beginPath();
  ctx.moveTo(headX - 10, 898);
  ctx.lineTo(headX + 10, 898);
  ctx.lineTo(headX, 910);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#94A3B8';
  ctx.font = `600 19px ${FONT_MONO}`;
  ctx.textAlign = 'center';
  ['00.00', '06.00', '12.00', '18.00', '24.00'].forEach((label, idx) => {
    const lx = trackX + (trackW * idx) / 4;
    ctx.textAlign = idx === 0 ? 'left' : idx === 4 ? 'right' : 'center';
    ctx.fillText(label, lx, 963);
  });
}

export const S2_CUTOFF_MIN = 21 * 60 + 47 + 13 / 60;
export const S2_TIMELINE_BAR = {
  trackX: 250,
  trackW: PLAYBACK_W - 48 - 36 - 226,
  playheadY: 918,
} as const;

export type Scene2ScreenMode =
  | 'empty-start'
  | 'scrub-back'
  | 'play-forward'
  | 'freeze-cutoff'
  | 'scrub-empty'
  | 'empty-idle';

export interface Scene2PlaybackState {
  frame: number;
  playheadMin: number;
  isBlank: boolean;
  isFrozenFrame: boolean;
  mode: Scene2ScreenMode;
  cursorX: number;
  cursorY: number;
  cursorOpacity: number;
  cursorPressed: boolean;
}

function formatNightClockFromMin(totalMinutes: number): string {
  const clamped = Math.max(0, Math.min(1439.99, totalMinutes));
  const totalSec = Math.floor(clamped * 60);
  const hh = String(Math.floor(totalSec / 3600) % 24).padStart(2, '0');
  const mm = String(Math.floor((totalSec % 3600) / 60)).padStart(2, '0');
  const ss = String(totalSec % 60).padStart(2, '0');
  return `28/12/2026  ${hh}:${mm}:${ss}`;
}

function formatShortTimeFromMin(totalMinutes: number): string {
  const clamped = Math.max(0, Math.min(1439.99, totalMinutes));
  const totalSec = Math.floor(clamped * 60);
  const hh = String(Math.floor(totalSec / 3600) % 24).padStart(2, '0');
  const mm = String(Math.floor((totalSec % 3600) / 60)).padStart(2, '0');
  return `${hh}:${mm}`;
}

function drawMonitorCursor(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  opacity: number,
  pressed: boolean
) {
  if (opacity <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = opacity;
  ctx.translate(x, y);

  if (pressed) {
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.85)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, 20, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = 'rgba(34, 211, 238, 0.22)';
    ctx.fill();
  }

  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 34);
  ctx.lineTo(9, 25);
  ctx.lineTo(16, 40);
  ctx.lineTo(22, 37);
  ctx.lineTo(15, 22);
  ctx.lineTo(26, 21);
  ctx.closePath();

  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.strokeStyle = '#070F20';
  ctx.lineWidth = 3.2;
  ctx.lineJoin = 'round';
  ctx.stroke();
  ctx.restore();
}

export function drawScene2PlaybackScreen(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  state: Scene2PlaybackState
) {
  const { frame, playheadMin, isBlank, isFrozenFrame, mode, cursorX, cursorY, cursorOpacity, cursorPressed } = state;
  const F = PLAYBACK_FEED_RECT;
  const pulseRec = Math.sin(frame * 0.25) > -0.25 ? 1 : 0.3;
  const stoppedState = isBlank || isFrozenFrame;

  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = '#070F20';
  ctx.fillRect(0, 0, W, H);
  ctx.clearRect(F.x, F.y, F.w, F.h);

  ctx.fillStyle = '#0D1B36';
  ctx.fillRect(0, 0, W, 88);
  ctx.fillStyle = P.cyan;
  ctx.fillRect(0, 86, W, 3);

  ctx.fillStyle = P.orange;
  roundRect(ctx, 26, 22, 44, 44, 11);
  ctx.fill();
  ctx.fillStyle = P.white;
  ctx.beginPath();
  ctx.arc(48, 44, 10, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = P.white;
  ctx.font = `800 30px ${FONT_HEAD}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('MOHEF TECH • REKAMAN TOKO', 88, 45);

  const isRewindPill = mode === 'scrub-back';
  ctx.fillStyle = isRewindPill ? 'rgba(249, 115, 22, 0.22)' : 'rgba(34, 211, 238, 0.16)';
  roundRect(ctx, W - 330, 20, 304, 48, 24);
  ctx.fill();
  ctx.strokeStyle = isRewindPill ? P.orangeBright : P.cyanBright;
  ctx.lineWidth = 2.5;
  ctx.stroke();

  if (isRewindPill) {
    ctx.fillStyle = P.orangeBright;
    ctx.beginPath();
    ctx.moveTo(W - 282, 32);
    ctx.lineTo(W - 302, 44);
    ctx.lineTo(W - 282, 56);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#FED7AA';
    ctx.font = `700 24px ${FONT_HEAD}`;
    ctx.fillText('Putar mundur', W - 266, 45);
  } else {
    ctx.fillStyle = P.cyanBright;
    ctx.beginPath();
    ctx.moveTo(W - 300, 32);
    ctx.lineTo(W - 278, 44);
    ctx.lineTo(W - 300, 56);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#CFFAFE';
    ctx.font = `700 24px ${FONT_HEAD}`;
    ctx.fillText('Putar rekaman', W - 262, 45);
  }

  ctx.fillStyle = '#0B1730';
  roundRect(ctx, LIST_X, LIST_Y, LIST_W, 774, 18);
  ctx.fill();
  ctx.fillStyle = '#94A3B8';
  ctx.font = `700 28px ${FONT_HEAD}`;
  ctx.fillText('Daftar rekaman', LIST_X + 32, LIST_Y + 44);
  ctx.fillStyle = 'rgba(148, 163, 184, 0.25)';
  ctx.fillRect(LIST_X + 24, LIST_Y + 74, LIST_W - 48, 2);

  const rows: RowSpec[] = [
    { name: 'Hari ini', date: '29/12/2026', status: 'ok' },
    { name: 'Semalam', date: '28/12/2026', status: 'empty' },
    { name: 'Minggu', date: '27/12/2026', status: 'ok' },
    { name: 'Sabtu', date: '26/12/2026', status: 'ok' },
  ];

  const selY = ROW_Y0 + ROW_STEP * 1;
  ctx.fillStyle = 'rgba(34, 211, 238, 0.17)';
  roundRect(ctx, LIST_X + 12, selY, LIST_W - 24, ROW_H, 16);
  ctx.fill();
  ctx.strokeStyle = P.cyanBright;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = P.cyanBright;
  roundRect(ctx, LIST_X + 12, selY + 22, 7, ROW_H - 44, 3.5);
  ctx.fill();

  rows.forEach((row, idx) => {
    const y = ROW_Y0 + ROW_STEP * idx;
    const isSel = idx === 1;
    ctx.textAlign = 'left';
    ctx.fillStyle = isSel ? P.white : '#CBD5E1';
    ctx.font = `800 40px ${FONT_HEAD}`;
    ctx.fillText(row.name, LIST_X + 40, y + 52);
    ctx.fillStyle = isSel ? '#BAE6FD' : '#7DD3FC';
    ctx.font = `600 27px ${FONT_MONO}`;
    ctx.fillText(row.date, LIST_X + 40, y + 104);

    const dotX = LIST_X + LIST_W - 52;
    const dotY = y + 52;
    if (row.status === 'ok') {
      ctx.fillStyle = P.emeraldBright;
      ctx.beginPath();
      ctx.arc(dotX, dotY, 11, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.strokeStyle = '#EF4444';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(dotX, dotY, 13, 0, Math.PI * 2);
      ctx.moveTo(dotX - 9, dotY - 9);
      ctx.lineTo(dotX + 9, dotY + 9);
      ctx.stroke();
      ctx.fillStyle = '#FCA5A5';
      ctx.font = `700 22px ${FONT_HEAD}`;
      ctx.textAlign = 'right';
      ctx.fillText('Kosong', LIST_X + LIST_W - 34, y + 104);
    }
  });

  if (isBlank) {
    ctx.fillStyle = '#03070E';
    ctx.fillRect(F.x, F.y, F.w, F.h);
    const grad = ctx.createRadialGradient(
      F.x + F.w / 2,
      F.y + F.h / 2,
      40,
      F.x + F.w / 2,
      F.y + F.h / 2,
      F.w * 0.62
    );
    grad.addColorStop(0, 'rgba(30, 41, 59, 0.55)');
    grad.addColorStop(1, 'rgba(3, 7, 14, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(F.x, F.y, F.w, F.h);

    if (mode === 'scrub-empty') {
      ctx.save();
      ctx.fillStyle = 'rgba(239, 68, 68, 0.08)';
      for (let i = 0; i < 6; i++) {
        const sy = F.y + ((frame * 37 + i * 131) % (F.h - 24));
        ctx.fillRect(F.x + 8, sy, F.w - 16, 4 + (i % 3) * 3);
      }
      ctx.restore();
    }

    const cx = F.x + F.w / 2;
    const cy = F.y + F.h / 2;
    drawNoCameraIcon(ctx, cx, cy - 104, 1);
    ctx.textAlign = 'center';
    ctx.fillStyle = P.white;
    ctx.font = `800 76px ${FONT_HEAD}`;
    ctx.fillText('Tidak ada rekaman', cx, cy + 34);
    ctx.fillStyle = '#94A3B8';
    ctx.font = `600 32px ${FONT_HEAD}`;
    ctx.fillText('Semalam · 28/12/2026', cx, cy + 100);
  }

  ctx.strokeStyle = stoppedState ? 'rgba(239, 68, 68, 0.72)' : 'rgba(34, 211, 238, 0.58)';
  ctx.lineWidth = stoppedState ? 4 : 3;
  ctx.strokeRect(F.x, F.y, F.w, F.h);

  const badgeW = mode === 'scrub-back' ? 320 : 236;
  ctx.fillStyle = 'rgba(7, 15, 32, 0.88)';
  roundRect(ctx, F.x + 20, F.y + 20, badgeW, 64, 16);
  ctx.fill();
  ctx.textAlign = 'left';
  if (stoppedState) {
    ctx.fillStyle = '#EF4444';
    ctx.fillRect(F.x + 42, F.y + 42, 20, 20);
    ctx.fillStyle = '#FCA5A5';
    ctx.font = `800 28px ${FONT_HEAD}`;
    ctx.fillText('BERHENTI', F.x + 76, F.y + 53);
  } else {
    ctx.fillStyle = `rgba(239, 68, 68, ${pulseRec})`;
    ctx.beginPath();
    ctx.arc(F.x + 52, F.y + 52, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FCA5A5';
    ctx.font = `800 28px ${FONT_HEAD}`;
    ctx.fillText(mode === 'scrub-back' ? 'REKAM · <<' : 'REKAM', F.x + 76, F.y + 53);
  }

  ctx.fillStyle = 'rgba(7, 15, 32, 0.88)';
  roundRect(ctx, F.x + F.w - 356, F.y + 20, 336, 64, 16);
  ctx.fill();
  ctx.fillStyle = '#BAE6FD';
  ctx.font = `700 28px ${FONT_HEAD}`;
  ctx.textAlign = 'center';
  ctx.fillText('Kamera 2 · Pintu Depan', F.x + F.w - 188, F.y + 53);

  const clockW = 404;
  const clockX = F.x + F.w - clockW - 20;
  const clockY = F.y + F.h - 84;
  ctx.fillStyle = stoppedState ? 'rgba(127, 29, 29, 0.92)' : 'rgba(7, 15, 32, 0.9)';
  roundRect(ctx, clockX, clockY, clockW, 64, 14);
  ctx.fill();
  if (stoppedState) {
    ctx.strokeStyle = 'rgba(239, 68, 68, 0.95)';
    ctx.lineWidth = 3;
    ctx.stroke();
  }
  ctx.fillStyle = stoppedState ? '#FECACA' : '#E0F2FE';
  ctx.font = `700 29px ${FONT_MONO}`;
  ctx.textAlign = 'center';
  ctx.fillText(
    stoppedState ? FROZEN_CLOCK : formatNightClockFromMin(playheadMin),
    clockX + clockW / 2,
    clockY + 33
  );

  if (stoppedState) {
    ctx.fillStyle = 'rgba(127, 29, 29, 0.92)';
    roundRect(ctx, F.x + 20, clockY, 236, 64, 14);
    ctx.fill();
    ctx.fillStyle = '#FEE2E2';
    ctx.font = `700 27px ${FONT_HEAD}`;
    ctx.fillText('Jam berhenti', F.x + 138, clockY + 33);
  } else if (mode === 'scrub-back') {
    ctx.fillStyle = 'rgba(7, 15, 32, 0.88)';
    roundRect(ctx, F.x + 20, clockY, 260, 64, 14);
    ctx.fill();
    ctx.strokeStyle = 'rgba(251, 146, 60, 0.72)';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = '#FED7AA';
    ctx.font = `700 26px ${FONT_HEAD}`;
    ctx.fillText('<< Putar mundur', F.x + 150, clockY + 33);
  }

  const barX = 24;
  const barW = W - 48;
  const trackX = 250;
  const trackW = barX + barW - 36 - trackX;
  ctx.fillStyle = '#0D1B36';
  roundRect(ctx, barX, 892, barW, 92, 14);
  ctx.fill();

  ctx.fillStyle = '#E0F2FE';
  ctx.font = `700 24px ${FONT_HEAD}`;
  ctx.textAlign = 'left';
  ctx.fillText('Semalam', barX + 28, 924);

  ctx.fillStyle = '#172C52';
  roundRect(ctx, trackX, 912, trackW, 22, 9);
  ctx.fill();

  const recordedFrac = S2_CUTOFF_MIN / 1440;
  ctx.fillStyle = P.emeraldBright;
  roundRect(ctx, trackX, 912, trackW * recordedFrac, 22, 9);
  ctx.fill();

  const gapX = trackX + trackW * recordedFrac;
  ctx.fillStyle = 'rgba(239, 68, 68, 0.38)';
  ctx.fillRect(gapX, 912, trackX + trackW - gapX, 22);
  ctx.fillStyle = '#EF4444';
  ctx.fillRect(gapX - 2, 904, 4, 38);

  const headFrac = Math.max(0, Math.min(1, playheadMin / 1440));
  const headX = trackX + trackW * headFrac;
  const inGap = playheadMin > S2_CUTOFF_MIN;
  ctx.fillStyle = cursorPressed ? P.cyanBright : inGap ? '#FCA5A5' : P.white;
  ctx.fillRect(headX - 3, 898, 6, 48);
  ctx.beginPath();
  ctx.moveTo(headX - 11, 896);
  ctx.lineTo(headX + 11, 896);
  ctx.lineTo(headX, 910);
  ctx.closePath();
  ctx.fill();

  if (cursorPressed) {
    const tipText = inGap
      ? `${formatShortTimeFromMin(playheadMin)} · Kosong`
      : formatShortTimeFromMin(playheadMin);
    const tipW = inGap ? 196 : 104;
    const tipX = Math.max(trackX, Math.min(trackX + trackW - tipW, headX - tipW / 2));
    ctx.fillStyle = inGap ? 'rgba(127, 29, 29, 0.96)' : 'rgba(13, 27, 54, 0.96)';
    roundRect(ctx, tipX, 850, tipW, 38, 10);
    ctx.fill();
    ctx.strokeStyle = inGap ? '#EF4444' : P.cyanBright;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = inGap ? '#FECACA' : '#CFFAFE';
    ctx.font = `700 21px ${FONT_MONO}`;
    ctx.textAlign = 'center';
    ctx.fillText(tipText, tipX + tipW / 2, 870);
  }

  ctx.fillStyle = '#94A3B8';
  ctx.font = `600 19px ${FONT_MONO}`;
  ctx.textAlign = 'center';
  ['00.00', '06.00', '12.00', '18.00', '24.00'].forEach((label, idx) => {
    const lx = trackX + (trackW * idx) / 4;
    ctx.textAlign = idx === 0 ? 'left' : idx === 4 ? 'right' : 'center';
    ctx.fillText(label, lx, 963);
  });

  drawMonitorCursor(ctx, cursorX, cursorY, cursorOpacity, cursorPressed);
}

export const S3_SLIDER_GEOM = {
  x0: PLAYBACK_FEED_RECT.x + 170,
  w: PLAYBACK_FEED_RECT.w - 340,
  y: PLAYBACK_FEED_RECT.y + 498,
} as const;

export interface Scene3PlaybackState {
  frame: number;
  mode: 'blank-start' | 'clock-fix';
  dateFix01: number;
  footageReveal01: number;
  cursorX: number;
  cursorY: number;
  cursorOpacity: number;
  cursorPressed: boolean;
}

function interpolateWrongToRightDate(t: number): { dateStr: string; timeStr: string } {
  const startUtc = Date.UTC(2025, 0, 14, 9, 15, 42);
  const endUtc = Date.UTC(2026, 11, 28, 21, 47, 13);
  const cur = new Date(Math.round(startUtc + (endUtc - startUtc) * Math.max(0, Math.min(1, t))));
  const dd = String(cur.getUTCDate()).padStart(2, '0');
  const mm = String(cur.getUTCMonth() + 1).padStart(2, '0');
  const yyyy = String(cur.getUTCFullYear());
  const hh = String(cur.getUTCHours()).padStart(2, '0');
  const min = String(cur.getUTCMinutes()).padStart(2, '0');
  const ss = String(cur.getUTCSeconds()).padStart(2, '0');
  return {
    dateStr: `${dd} / ${mm} / ${yyyy}`,
    timeStr: `${hh} : ${min} : ${ss}`,
  };
}

export function drawScene3PlaybackScreen(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  state: Scene3PlaybackState
) {
  if (state.mode === 'blank-start') {
    drawScene2PlaybackScreen(ctx, W, H, {
      frame: state.frame,
      playheadMin: 22 * 60 + 36,
      isBlank: true,
      isFrozenFrame: false,
      mode: 'empty-idle',
      cursorX: 0,
      cursorY: 0,
      cursorOpacity: 0,
      cursorPressed: false,
    });
    return;
  }

  const {
    frame,
    dateFix01,
    footageReveal01,
    cursorX,
    cursorY,
    cursorOpacity,
    cursorPressed,
  } = state;
  const F = PLAYBACK_FEED_RECT;
  const isDateCorrect = dateFix01 >= 0.96;
  const isFootageLive = footageReveal01 > 0.15;
  const pulseRec = Math.sin(frame * 0.25) > -0.25 ? 1 : 0.3;

  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = '#070F20';
  ctx.fillRect(0, 0, W, H);
  ctx.clearRect(F.x, F.y, F.w, F.h);

  ctx.fillStyle = '#0D1B36';
  ctx.fillRect(0, 0, W, 88);
  ctx.fillStyle = P.cyan;
  ctx.fillRect(0, 86, W, 3);

  ctx.fillStyle = P.orange;
  roundRect(ctx, 26, 22, 44, 44, 11);
  ctx.fill();
  ctx.fillStyle = P.white;
  ctx.beginPath();
  ctx.arc(48, 44, 10, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = P.white;
  ctx.font = `800 30px ${FONT_HEAD}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('MOHEF TECH • REKAMAN TOKO', 88, 45);

  ctx.fillStyle = isFootageLive ? 'rgba(16, 185, 129, 0.2)' : 'rgba(34, 211, 238, 0.16)';
  roundRect(ctx, W - 330, 20, 304, 48, 24);
  ctx.fill();
  ctx.strokeStyle = isFootageLive ? P.emeraldBright : P.cyanBright;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.fillStyle = isFootageLive ? P.emeraldBright : P.cyanBright;
  ctx.beginPath();
  ctx.moveTo(W - 300, 32);
  ctx.lineTo(W - 278, 44);
  ctx.lineTo(W - 300, 56);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = isFootageLive ? '#A7F3D0' : '#CFFAFE';
  ctx.font = `700 24px ${FONT_HEAD}`;
  ctx.fillText(isFootageLive ? 'Rekaman ketemu' : 'Atur jam alat', W - 262, 45);

  ctx.fillStyle = '#0B1730';
  roundRect(ctx, LIST_X, LIST_Y, LIST_W, 774, 18);
  ctx.fill();
  ctx.fillStyle = '#94A3B8';
  ctx.font = `700 28px ${FONT_HEAD}`;
  ctx.fillText('Daftar rekaman', LIST_X + 32, LIST_Y + 44);
  ctx.fillStyle = 'rgba(148, 163, 184, 0.25)';
  ctx.fillRect(LIST_X + 24, LIST_Y + 74, LIST_W - 48, 2);

  const rows: RowSpec[] = [
    { name: 'Hari ini', date: '29/12/2026', status: 'ok' },
    { name: 'Semalam', date: '28/12/2026', status: isFootageLive ? 'ok' : 'empty' },
    { name: 'Minggu', date: '27/12/2026', status: 'ok' },
    { name: 'Sabtu', date: '26/12/2026', status: 'ok' },
  ];

  const selY = ROW_Y0 + ROW_STEP * 1;
  ctx.fillStyle = isFootageLive ? 'rgba(16, 185, 129, 0.18)' : 'rgba(34, 211, 238, 0.17)';
  roundRect(ctx, LIST_X + 12, selY, LIST_W - 24, ROW_H, 16);
  ctx.fill();
  ctx.strokeStyle = isFootageLive ? P.emeraldBright : P.cyanBright;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = isFootageLive ? P.emeraldBright : P.cyanBright;
  roundRect(ctx, LIST_X + 12, selY + 22, 7, ROW_H - 44, 3.5);
  ctx.fill();

  rows.forEach((row, idx) => {
    const y = ROW_Y0 + ROW_STEP * idx;
    const isSel = idx === 1;
    ctx.textAlign = 'left';
    ctx.fillStyle = isSel ? P.white : '#CBD5E1';
    ctx.font = `800 40px ${FONT_HEAD}`;
    ctx.fillText(row.name, LIST_X + 40, y + 52);
    ctx.fillStyle = isSel ? '#BAE6FD' : '#7DD3FC';
    ctx.font = `600 27px ${FONT_MONO}`;
    ctx.fillText(row.date, LIST_X + 40, y + 104);

    const dotX = LIST_X + LIST_W - 52;
    const dotY = y + 52;
    if (row.status === 'ok') {
      ctx.fillStyle = P.emeraldBright;
      ctx.beginPath();
      ctx.arc(dotX, dotY, 11, 0, Math.PI * 2);
      ctx.fill();
      if (isSel) {
        ctx.fillStyle = '#A7F3D0';
        ctx.font = `700 22px ${FONT_HEAD}`;
        ctx.textAlign = 'right';
        ctx.fillText('Ada', LIST_X + LIST_W - 34, y + 104);
      }
    } else {
      ctx.strokeStyle = '#EF4444';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(dotX, dotY, 13, 0, Math.PI * 2);
      ctx.moveTo(dotX - 9, dotY - 9);
      ctx.lineTo(dotX + 9, dotY + 9);
      ctx.stroke();
      ctx.fillStyle = '#FCA5A5';
      ctx.font = `700 22px ${FONT_HEAD}`;
      ctx.textAlign = 'right';
      ctx.fillText('Kosong', LIST_X + LIST_W - 34, y + 104);
    }
  });

  const panelAlpha = Math.max(0, 1 - footageReveal01);
  if (panelAlpha > 0.01) {
    ctx.save();
    ctx.globalAlpha = panelAlpha;
    ctx.fillStyle = '#060E1E';
    ctx.fillRect(F.x, F.y, F.w, F.h);

    const grad = ctx.createRadialGradient(
      F.x + F.w / 2,
      F.y + F.h * 0.44,
      30,
      F.x + F.w / 2,
      F.y + F.h * 0.44,
      F.w * 0.58
    );
    grad.addColorStop(
      0,
      isDateCorrect ? 'rgba(16, 185, 129, 0.22)' : 'rgba(249, 115, 22, 0.2)'
    );
    grad.addColorStop(1, 'rgba(6, 14, 30, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(F.x, F.y, F.w, F.h);

    const cx = F.x + F.w / 2;
    ctx.textAlign = 'center';

    ctx.fillStyle = 'rgba(15, 28, 56, 0.94)';
    roundRect(ctx, cx - 260, F.y + 52, 520, 62, 31);
    ctx.fill();
    ctx.strokeStyle = isDateCorrect ? P.emeraldBright : P.orangeBright;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = isDateCorrect ? '#A7F3D0' : '#FED7AA';
    ctx.font = `700 28px ${FONT_HEAD}`;
    ctx.fillText(
      isDateCorrect ? 'Tanggal cocok · Semalam 28/12/2026' : 'Dicari: Semalam · 28/12/2026',
      cx,
      F.y + 84
    );

    ctx.fillStyle = '#94A3B8';
    ctx.font = `700 28px ${FONT_HEAD}`;
    ctx.fillText('JAM & TANGGAL ALAT PEREKAM', cx, F.y + 178);

    const { dateStr, timeStr } = interpolateWrongToRightDate(dateFix01);
    ctx.fillStyle = 'rgba(13, 27, 54, 0.96)';
    roundRect(ctx, F.x + 92, F.y + 216, F.w - 184, 196, 28);
    ctx.fill();
    ctx.strokeStyle = isDateCorrect ? P.emeraldBright : '#FB923C';
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.fillStyle = isDateCorrect ? '#6EE7B7' : '#FDBA74';
    ctx.font = `800 84px ${FONT_MONO}`;
    ctx.fillText(dateStr, cx, F.y + 292);

    ctx.fillStyle = isDateCorrect ? P.white : '#E2E8F0';
    ctx.font = `700 48px ${FONT_MONO}`;
    ctx.fillText(timeStr, cx, F.y + 368);

    const S = S3_SLIDER_GEOM;
    ctx.textAlign = 'left';
    ctx.fillStyle = '#FB923C';
    ctx.font = `700 23px ${FONT_MONO}`;
    ctx.fillText('14/01/2025', S.x0, S.y - 42);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#34D399';
    ctx.fillText('28/12/2026', S.x0 + S.w, S.y - 42);

    ctx.fillStyle = '#172C52';
    roundRect(ctx, S.x0, S.y - 11, S.w, 22, 11);
    ctx.fill();

    const fillW = Math.max(24, S.w * dateFix01);
    ctx.fillStyle = isDateCorrect ? P.emeraldBright : P.orangeBright;
    roundRect(ctx, S.x0, S.y - 11, fillW, 22, 11);
    ctx.fill();

    const thumbX = S.x0 + S.w * dateFix01;
    ctx.fillStyle = isDateCorrect ? P.emeraldBright : P.white;
    ctx.beginPath();
    ctx.arc(thumbX, S.y, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#070F20';
    ctx.lineWidth = 5;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = isDateCorrect ? '#A7F3D0' : '#FCA5A5';
    ctx.font = `700 30px ${FONT_HEAD}`;
    ctx.fillText(
      isDateCorrect
        ? 'Tanggal benar · membuka rekaman...'
        : 'Geser tanggal ke yang benar',
      cx,
      F.y + 628
    );
    ctx.restore();
  }

  ctx.strokeStyle = isFootageLive
    ? 'rgba(52, 211, 153, 0.78)'
    : 'rgba(251, 146, 60, 0.65)';
  ctx.lineWidth = 3.5;
  ctx.strokeRect(F.x, F.y, F.w, F.h);

  if (isFootageLive) {
    ctx.fillStyle = 'rgba(7, 15, 32, 0.88)';
    roundRect(ctx, F.x + 20, F.y + 20, 236, 64, 16);
    ctx.fill();
    ctx.textAlign = 'left';
    ctx.fillStyle = `rgba(239, 68, 68, ${pulseRec})`;
    ctx.beginPath();
    ctx.arc(F.x + 52, F.y + 52, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FCA5A5';
    ctx.font = `800 28px ${FONT_HEAD}`;
    ctx.fillText('REKAM', F.x + 76, F.y + 53);

    ctx.fillStyle = 'rgba(6, 78, 59, 0.92)';
    roundRect(ctx, F.x + 274, F.y + 20, 444, 64, 16);
    ctx.fill();
    ctx.strokeStyle = P.emeraldBright;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = '#A7F3D0';
    ctx.font = `700 25px ${FONT_HEAD}`;
    ctx.textAlign = 'center';
    ctx.fillText('Tanggal benar · Rekaman ada', F.x + 496, F.y + 53);

    ctx.fillStyle = 'rgba(7, 15, 32, 0.88)';
    roundRect(ctx, F.x + F.w - 356, F.y + 20, 336, 64, 16);
    ctx.fill();
    ctx.fillStyle = '#BAE6FD';
    ctx.font = `700 28px ${FONT_HEAD}`;
    ctx.textAlign = 'center';
    ctx.fillText('Kamera 2 · Pintu Depan', F.x + F.w - 188, F.y + 53);

    const clockW = 404;
    const clockX = F.x + F.w - clockW - 20;
    const clockY = F.y + F.h - 84;
    ctx.fillStyle = 'rgba(6, 78, 59, 0.92)';
    roundRect(ctx, clockX, clockY, clockW, 64, 14);
    ctx.fill();
    ctx.strokeStyle = P.emeraldBright;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#ECFDF5';
    ctx.font = `700 29px ${FONT_MONO}`;
    ctx.textAlign = 'center';
    ctx.fillText('28/12/2026  21:47:13', clockX + clockW / 2, clockY + 33);
  }

  const barX = 24;
  const barW = W - 48;
  const trackX = 250;
  const trackW = barX + barW - 36 - trackX;
  ctx.fillStyle = '#0D1B36';
  roundRect(ctx, barX, 892, barW, 92, 14);
  ctx.fill();

  ctx.fillStyle = '#E0F2FE';
  ctx.font = `700 24px ${FONT_HEAD}`;
  ctx.textAlign = 'left';
  ctx.fillText('Semalam', barX + 28, 924);

  ctx.fillStyle = '#172C52';
  roundRect(ctx, trackX, 912, trackW, 22, 9);
  ctx.fill();

  if (isFootageLive) {
    ctx.fillStyle = P.emeraldBright;
    roundRect(ctx, trackX, 912, trackW * 0.96, 22, 9);
    ctx.fill();
    const headX = trackX + trackW * 0.908;
    ctx.fillStyle = P.white;
    ctx.fillRect(headX - 3, 898, 6, 48);
    ctx.beginPath();
    ctx.moveTo(headX - 11, 896);
    ctx.lineTo(headX + 11, 896);
    ctx.lineTo(headX, 910);
    ctx.closePath();
    ctx.fill();
  }

  ctx.fillStyle = '#94A3B8';
  ctx.font = `600 19px ${FONT_MONO}`;
  ctx.textAlign = 'center';
  ['00.00', '06.00', '12.00', '18.00', '24.00'].forEach((label, idx) => {
    const lx = trackX + (trackW * idx) / 4;
    ctx.textAlign = idx === 0 ? 'left' : idx === 4 ? 'right' : 'center';
    ctx.fillText(label, lx, 963);
  });

  drawMonitorCursor(ctx, cursorX, cursorY, cursorOpacity, cursorPressed);
}

export const S4_SHOP_FEED_RECT = { x: 24, y: 244, w: 760, h: 616 } as const;
export const S4_HOUSE_FEED_RECT = { x: 816, y: 244, w: 760, h: 616 } as const;

export interface Scene4MonitorState {
  frame: number;
  arranged01: number;
}

export function makeRecorderBayStatusTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#071225';
  ctx.fillRect(0, 0, 512, 128);
  ctx.strokeStyle = P.emeraldBright;
  ctx.lineWidth = 6;
  roundRect(ctx, 6, 6, 500, 116, 18);
  ctx.stroke();

  ctx.fillStyle = P.emeraldBright;
  ctx.font = `800 38px ${FONT_HEAD}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('SIMPAN 30 HARI', 256, 46);

  ctx.fillStyle = '#BAE6FD';
  ctx.font = `700 26px ${FONT_HEAD}`;
  ctx.fillText('Toko & Rumah Tercakup', 256, 90);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function drawScene4MonitorScreen(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  { frame, arranged01 }: Scene4MonitorState
) {
  const SF = S4_SHOP_FEED_RECT;
  const HF = S4_HOUSE_FEED_RECT;
  const pulseRec = Math.sin(frame * 0.25) > -0.25 ? 1 : 0.34;
  const clockStr = todayClock(frame + 112);

  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = '#070F20';
  ctx.fillRect(0, 0, W, H);

  // Clear windows for live 3D shop and house camera feeds
  ctx.clearRect(SF.x, SF.y, SF.w, SF.h);
  ctx.clearRect(HF.x, HF.y, HF.w, HF.h);

  // Top Header Bar
  ctx.fillStyle = '#0D1B36';
  ctx.fillRect(0, 0, W, 86);
  ctx.fillStyle = P.cyan;
  ctx.fillRect(0, 84, W, 3);

  ctx.fillStyle = P.orange;
  roundRect(ctx, 26, 21, 44, 44, 11);
  ctx.fill();
  ctx.fillStyle = P.white;
  ctx.beginPath();
  ctx.arc(48, 43, 10, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = P.white;
  ctx.font = `800 30px ${FONT_HEAD}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('MOHEF TECH • PANTAUAN REKAMAN', 88, 44);

  ctx.fillStyle = 'rgba(16, 185, 129, 0.22)';
  roundRect(ctx, W - 304, 19, 278, 48, 24);
  ctx.fill();
  ctx.strokeStyle = P.emeraldBright;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.fillStyle = '#A7F3D0';
  ctx.font = `800 24px ${FONT_HEAD}`;
  ctx.textAlign = 'center';
  ctx.fillText('TERTATA RAPI', W - 165, 44);

  // Clear Retention Banner ("berapa hari rekaman tersimpan, toko & rumah tercakup")
  ctx.fillStyle = '#0B1A36';
  roundRect(ctx, 24, 102, W - 48, 124, 20);
  ctx.fill();
  ctx.strokeStyle = 'rgba(52, 211, 153, 0.65)';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#94A3B8';
  ctx.font = `700 24px ${FONT_HEAD}`;
  ctx.fillText('TEMPAT SIMPAN REKAMAN', 54, 136);

  ctx.fillStyle = P.emeraldBright;
  ctx.font = `800 54px ${FONT_HEAD}`;
  ctx.fillText('Tersimpan 30 Hari', 54, 186);

  // Healthy capacity bar in center (not full, safe reserve)
  const capX = 630;
  const capW = 420;
  ctx.fillStyle = '#172C52';
  roundRect(ctx, capX, 146, capW, 28, 14);
  ctx.fill();
  const fillFrac = 0.42 + 0.18 * arranged01;
  ctx.fillStyle = P.emeraldBright;
  roundRect(ctx, capX, 146, capW * fillFrac, 28, 14);
  ctx.fill();
  ctx.fillStyle = '#A7F3D0';
  ctx.font = `700 22px ${FONT_HEAD}`;
  ctx.fillText('Ruang cukup · Tidak tertimpa', capX, 198);

  // Right coverage pills: Toko + Rumah
  const drawCoverPill = (px: number, label: string) => {
    ctx.fillStyle = 'rgba(16, 185, 129, 0.2)';
    roundRect(ctx, px, 126, 214, 76, 18);
    ctx.fill();
    ctx.strokeStyle = P.emeraldBright;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = P.emeraldBright;
    ctx.beginPath();
    ctx.arc(px + 34, 164, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#064E3B';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(px + 27, 164);
    ctx.lineTo(px + 32, 170);
    ctx.lineTo(px + 42, 158);
    ctx.stroke();
    ctx.fillStyle = P.white;
    ctx.font = `800 32px ${FONT_HEAD}`;
    ctx.textAlign = 'left';
    ctx.fillText(label, px + 60, 165);
  };
  drawCoverPill(1108, 'Toko');
  drawCoverPill(1338, 'Rumah');

  // Helper to frame each live 3D CCTV window
  const drawFeedFrame = (
    rect: { x: number; y: number; w: number; h: number },
    camTitle: string,
    borderColor: string
  ) => {
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = 3.5;
    ctx.strokeRect(rect.x, rect.y, rect.w, rect.h);

    // Top-left REC + camera title pill
    ctx.fillStyle = 'rgba(7, 15, 32, 0.9)';
    roundRect(ctx, rect.x + 16, rect.y + 16, 470, 74, 16);
    ctx.fill();
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = `rgba(239, 68, 68, ${pulseRec})`;
    ctx.beginPath();
    ctx.arc(rect.x + 44, rect.y + 53, 10, 0, Math.PI * 2);
    ctx.fill();

    ctx.textAlign = 'left';
    ctx.fillStyle = '#FCA5A5';
    ctx.font = `800 20px ${FONT_HEAD}`;
    ctx.fillText('REKAM', rect.x + 66, rect.y + 37);

    ctx.fillStyle = P.white;
    ctx.font = `800 30px ${FONT_HEAD}`;
    ctx.fillText(camTitle, rect.x + 66, rect.y + 68);

    // Top-right 30 Hari tag
    ctx.fillStyle = 'rgba(6, 78, 59, 0.92)';
    roundRect(ctx, rect.x + rect.w - 178, rect.y + 16, 162, 54, 14);
    ctx.fill();
    ctx.strokeStyle = P.emeraldBright;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = '#A7F3D0';
    ctx.font = `800 26px ${FONT_HEAD}`;
    ctx.textAlign = 'center';
    ctx.fillText('30 Hari', rect.x + rect.w - 97, rect.y + 44);

    // Bottom-right date & time
    ctx.fillStyle = 'rgba(7, 15, 32, 0.9)';
    roundRect(ctx, rect.x + rect.w - 392, rect.y + rect.h - 70, 376, 54, 12);
    ctx.fill();
    ctx.fillStyle = '#E0F2FE';
    ctx.font = `700 27px ${FONT_MONO}`;
    ctx.fillText(clockStr, rect.x + rect.w - 204, rect.y + rect.h - 42);
  };

  drawFeedFrame(SF, 'Kamera 1 · Toko', 'rgba(34, 211, 238, 0.72)');
  drawFeedFrame(HF, 'Kamera 2 · Rumah', 'rgba(52, 211, 153, 0.72)');

  // Bottom Status Bar
  ctx.fillStyle = '#0D1B36';
  roundRect(ctx, 24, 882, W - 48, 94, 16);
  ctx.fill();

  ctx.textAlign = 'left';
  ctx.fillStyle = P.emeraldBright;
  ctx.beginPath();
  ctx.arc(62, 929, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = P.white;
  ctx.font = `700 28px ${FONT_HEAD}`;
  ctx.fillText('Alat Perekam: Menyala Terus', 88, 930);

  ctx.fillStyle = P.cyanBright;
  ctx.beginPath();
  ctx.arc(620, 929, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#E0F2FE';
  ctx.fillText('Cadangan Listrik: Siap', 646, 930);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#A7F3D0';
  ctx.font = `700 26px ${FONT_HEAD}`;
  ctx.fillText('Toko & Rumah Tersimpan', W - 52, 930);
}

export const S4_PHONE_FEED_RECT = { x: 34, y: 282, w: 700, h: 636 } as const;
export const S4_PHONE_SCRUB_TRACK = { x: 72, y: 1120, w: 624 } as const;

export interface Scene4PhoneState {
  frame: number;
  open01: number;
  tapHighlight01: number;
  scrub01: number;
  isScrubbing: boolean;
  isPlaying: boolean;
  playbackMin: number;
}

export function drawScene4PhoneScreen(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  state: Scene4PhoneState
) {
  const { frame, open01, tapHighlight01, scrub01, isScrubbing, isPlaying, playbackMin } = state;
  const PF = S4_PHONE_FEED_RECT;
  const TR = S4_PHONE_SCRUB_TRACK;
  const showPlayer = open01 >= 0.45;
  const pulseRec = Math.sin(frame * 0.25) > -0.25 ? 1 : 0.34;

  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = '#070F20';
  ctx.fillRect(0, 0, W, H);

  if (showPlayer) {
    ctx.clearRect(PF.x, PF.y, PF.w, PF.h);
  }

  // Phone Status Bar
  ctx.fillStyle = P.white;
  ctx.font = `700 28px ${FONT_HEAD}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('07:45', 54, 62);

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

  // App Header
  ctx.fillStyle = P.orange;
  roundRect(ctx, 38, 118, 72, 72, 18);
  ctx.fill();
  ctx.fillStyle = P.white;
  ctx.beginPath();
  ctx.arc(74, 154, 15, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = P.white;
  ctx.font = `800 32px ${FONT_HEAD}`;
  ctx.textAlign = 'left';
  ctx.fillText('Pantauan', 128, 142);
  ctx.fillStyle = P.cyanBright;
  ctx.font = `700 22px ${FONT_HEAD}`;
  ctx.fillText(showPlayer ? 'Rekaman Semalam • 28/12/2026' : 'Toko & Rumah • Tersimpan 30 Hari', 128, 176);

  if (!showPlayer) {
    // Mode A: Pantauan App Home (tap target sits on the "Pantauan Rekaman" card at y ~ 600)
    const g1 = ctx.createRadialGradient(W * 0.5, 420, 20, W * 0.5, 420, 420);
    g1.addColorStop(0, 'rgba(6, 182, 212, 0.2)');
    g1.addColorStop(1, 'rgba(7, 15, 32, 0)');
    ctx.fillStyle = g1;
    ctx.fillRect(0, 200, W, 640);

    // Main Pantauan Card
    ctx.fillStyle = '#0D1E3D';
    roundRect(ctx, 38, 246, 692, 478, 28);
    ctx.fill();
    ctx.strokeStyle = tapHighlight01 > 0.1 ? P.orangeBright : P.cyanBright;
    ctx.lineWidth = tapHighlight01 > 0.1 ? 6 : 3.5;
    ctx.stroke();

    ctx.fillStyle = 'rgba(16, 185, 129, 0.2)';
    roundRect(ctx, 68, 282, 236, 46, 23);
    ctx.fill();
    ctx.fillStyle = P.emeraldBright;
    ctx.beginPath();
    ctx.arc(96, 305, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#A7F3D0';
    ctx.font = `800 22px ${FONT_HEAD}`;
    ctx.fillText('REKAM LANCAR', 116, 306);

    ctx.fillStyle = P.white;
    ctx.font = `800 42px ${FONT_HEAD}`;
    ctx.fillText('Pantauan Rekaman', 68, 386);
    ctx.fillStyle = '#BAE6FD';
    ctx.font = `600 26px ${FONT_HEAD}`;
    ctx.fillText('Toko & Rumah • Tersimpan 30 Hari', 68, 434);

    // Summary chips
    ctx.fillStyle = '#132B54';
    roundRect(ctx, 68, 474, 306, 62, 16);
    ctx.fill();
    ctx.fillStyle = '#E0F2FE';
    ctx.font = `700 24px ${FONT_HEAD}`;
    ctx.fillText('Toko · Pintu Depan', 92, 506);

    ctx.fillStyle = '#132B54';
    roundRect(ctx, 394, 474, 306, 62, 16);
    ctx.fill();
    ctx.fillStyle = '#E0F2FE';
    ctx.fillText('Rumah · Ruang Tamu', 418, 506);

    // Prominent Tap Button ("Buka Pantauan") centered around (460, 622)
    ctx.fillStyle = tapHighlight01 > 0.1 ? P.orangeBright : P.cyan;
    roundRect(ctx, 68, 574, 632, 108, 24);
    ctx.fill();

    ctx.fillStyle = '#041224';
    ctx.font = `800 34px ${FONT_HEAD}`;
    ctx.textAlign = 'center';
    ctx.fillText('Buka Pantauan', 384, 629);

    // Secondary calm summary card below
    ctx.fillStyle = '#0B1730';
    roundRect(ctx, 38, 760, 692, 232, 24);
    ctx.fill();
    ctx.strokeStyle = 'rgba(52, 211, 153, 0.45)';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = P.emeraldBright;
    ctx.font = `800 30px ${FONT_HEAD}`;
    ctx.fillText('Semua Alat Normal', 70, 822);
    ctx.fillStyle = '#CBD5E1';
    ctx.font = `600 25px ${FONT_HEAD}`;
    ctx.fillText('• Tempat simpan tertata 30 hari', 70, 882);
    ctx.fillText('• Cadangan listrik siap menjaga', 70, 932);
  } else {
    // Mode B: Live Framed 3D CCTV Playback Screen ("rekaman semalam digeser mundur dan diputar, gambarnya jelas")
    // Location selector tabs
    ctx.fillStyle = 'rgba(34, 211, 238, 0.2)';
    roundRect(ctx, 34, 214, 340, 52, 16);
    ctx.fill();
    ctx.strokeStyle = P.cyanBright;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = P.white;
    ctx.font = `800 23px ${FONT_HEAD}`;
    ctx.textAlign = 'center';
    ctx.fillText('Toko · Pintu Depan', 204, 241);

    ctx.fillStyle = '#0D1B36';
    roundRect(ctx, 394, 214, 340, 52, 16);
    ctx.fill();
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#94A3B8';
    ctx.font = `700 23px ${FONT_HEAD}`;
    ctx.fillText('Rumah · Ruang Tamu', 564, 241);

    // Framed 3D Feed Window Border
    ctx.strokeStyle = isScrubbing ? P.orangeBright : P.emeraldBright;
    ctx.lineWidth = 4;
    ctx.strokeRect(PF.x, PF.y, PF.w, PF.h);

    // Top-left status pill inside feed frame
    ctx.fillStyle = 'rgba(7, 15, 32, 0.88)';
    roundRect(ctx, PF.x + 16, PF.y + 16, isScrubbing ? 236 : 190, 52, 14);
    ctx.fill();
    ctx.textAlign = 'left';
    if (isScrubbing) {
      ctx.fillStyle = P.orangeBright;
      ctx.font = `800 24px ${FONT_HEAD}`;
      ctx.fillText('<< MUNDUR', PF.x + 36, PF.y + 43);
    } else {
      ctx.fillStyle = `rgba(239, 68, 68, ${pulseRec})`;
      ctx.beginPath();
      ctx.arc(PF.x + 42, PF.y + 42, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FCA5A5';
      ctx.font = `800 24px ${FONT_HEAD}`;
      ctx.fillText('REKAM', PF.x + 64, PF.y + 43);
    }

    // Top-right camera name inside feed frame
    ctx.fillStyle = 'rgba(7, 15, 32, 0.88)';
    roundRect(ctx, PF.x + PF.w - 318, PF.y + 16, 302, 52, 14);
    ctx.fill();
    ctx.fillStyle = '#BAE6FD';
    ctx.font = `700 23px ${FONT_HEAD}`;
    ctx.textAlign = 'center';
    ctx.fillText('Kamera 2 · Pintu Depan', PF.x + PF.w - 167, PF.y + 43);

    // Bottom-left playback badge inside feed frame
    if (isPlaying) {
      ctx.fillStyle = 'rgba(6, 78, 59, 0.92)';
      roundRect(ctx, PF.x + 16, PF.y + PF.h - 68, 250, 52, 12);
      ctx.fill();
      ctx.strokeStyle = P.emeraldBright;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#A7F3D0';
      ctx.font = `800 23px ${FONT_HEAD}`;
      ctx.fillText('Diputar · Jelas', PF.x + 141, PF.y + PF.h - 41);
    }

    // Bottom-right date & time inside feed frame
    ctx.fillStyle = 'rgba(7, 15, 32, 0.9)';
    roundRect(ctx, PF.x + PF.w - 356, PF.y + PF.h - 68, 340, 52, 12);
    ctx.fill();
    ctx.fillStyle = '#ECFDF5';
    ctx.font = `700 24px ${FONT_MONO}`;
    ctx.fillText(formatNightClockFromMin(playbackMin), PF.x + PF.w - 186, PF.y + PF.h - 41);

    // Timeline Scrubber Card below feed
    ctx.fillStyle = '#0D1B36';
    roundRect(ctx, 34, 948, 700, 326, 24);
    ctx.fill();
    ctx.strokeStyle = '#1E3A68';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = P.white;
    ctx.font = `800 30px ${FONT_HEAD}`;
    ctx.fillText('Semalam · 28/12/2026', 68, 1004);

    ctx.textAlign = 'right';
    ctx.fillStyle = isScrubbing ? P.orangeBright : P.emeraldBright;
    ctx.font = `800 30px ${FONT_MONO}`;
    ctx.fillText(formatNightClockFromMin(playbackMin).slice(-8), 696, 1004);

    // Track covering 19:00 .. 24:00 (300 minutes) -> 23:30 = 90%, 21:47 = 55.7%
    ctx.fillStyle = '#172C52';
    roundRect(ctx, TR.x, TR.y - 12, TR.w, 24, 12);
    ctx.fill();

    // Full continuous green recorded track (no gaps!)
    ctx.fillStyle = P.emeraldBright;
    roundRect(ctx, TR.x, TR.y - 12, TR.w, 24, 12);
    ctx.fill();

    const normPos = Math.max(0.02, Math.min(0.98, (playbackMin - 19 * 60) / (5 * 60)));
    const headX = TR.x + TR.w * normPos;

    if (scrub01 > 0.01 && isScrubbing) {
      const startX = TR.x + TR.w * 0.9;
      ctx.fillStyle = 'rgba(249, 115, 22, 0.45)';
      ctx.fillRect(Math.min(headX, startX), TR.y - 12, Math.abs(startX - headX), 24);
    }

    // Playhead knob
    ctx.fillStyle = isScrubbing ? P.orangeBright : P.white;
    ctx.beginPath();
    ctx.arc(headX, TR.y, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#070F20';
    ctx.lineWidth = 5;
    ctx.stroke();

    // Time ticks under track
    ctx.fillStyle = '#94A3B8';
    ctx.font = `600 20px ${FONT_MONO}`;
    ['19.00', '20.00', '21.00', '22.00', '23.00', '24.00'].forEach((lbl, idx) => {
      const lx = TR.x + (TR.w * idx) / 5;
      ctx.textAlign = idx === 0 ? 'left' : idx === 5 ? 'right' : 'center';
      ctx.fillText(lbl, lx, TR.y + 48);
    });

    // Bottom status summary inside scrubber card
    ctx.textAlign = 'center';
    ctx.fillStyle = isScrubbing ? '#FED7AA' : '#A7F3D0';
    ctx.font = `700 26px ${FONT_HEAD}`;
    ctx.fillText(
      isScrubbing ? 'Menggeser mundur ke jam kejadian...' : 'Rekaman lengkap & jelas',
      W / 2,
      1230
    );
  }

  // Home indicator bar
  ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
  roundRect(ctx, W / 2 - 120, H - 38, 240, 10, 5);
  ctx.fill();
}
