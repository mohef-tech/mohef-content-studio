import { CCTV_CMP_S2_BEATS as B, CCTV_CMP_S2_DURATION, CCTV_PALETTE as P } from '../timeline';

const FONT_HEAD = '"Poppins", "Avenir Next", -apple-system, BlinkMacSystemFont, sans-serif';
const FONT_MONO = '"SF Mono", Menlo, monospace';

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

function formatDateTimeFromFrame(simFrame: number, clockOffsetSec = 0): string {
  const baseSeconds = 23 * 3600 + 14 * 60 + 2 + clockOffsetSec;
  const elapsed = Math.floor(simFrame / 30);
  const total = baseSeconds + elapsed;
  const hh = String(Math.floor(total / 3600) % 24).padStart(2, '0');
  const mm = String(Math.floor((total % 3600) / 60)).padStart(2, '0');
  const ss = String(total % 60).padStart(2, '0');
  return `28/12/2026  ${hh}:${mm}:${ss}`;
}

function drawWifiBars(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  level: 0 | 1 | 2 | 3,
  color: string
) {
  const dim = 'rgba(148, 163, 184, 0.28)';
  const radii = [8, 14, 20];
  ctx.save();
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  radii.forEach((r, idx) => {
    ctx.strokeStyle = level >= idx + 1 ? color : dim;
    ctx.beginPath();
    ctx.arc(cx, cy + 8, r, -Math.PI * 0.78, -Math.PI * 0.22);
    ctx.stroke();
  });
  ctx.fillStyle = level >= 1 ? color : '#EF4444';
  ctx.beginPath();
  ctx.arc(cx, cy + 8, 3.2, 0, Math.PI * 2);
  ctx.fill();

  if (level === 0) {
    ctx.strokeStyle = '#EF4444';
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(cx - 14, cy - 12);
    ctx.lineTo(cx + 14, cy + 12);
    ctx.stroke();
  }
  ctx.restore();
}

function drawWiredCableIcon(ctx: CanvasRenderingContext2D, cx: number, cy: number, color: string) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.8;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  roundRect(ctx, cx - 9, cy - 12, 18, 12, 3);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx, cy + 11);
  ctx.moveTo(cx - 7, cy + 11);
  ctx.lineTo(cx + 7, cy + 11);
  ctx.stroke();
  ctx.restore();
}

function drawReticleCorners(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string
) {
  const pad = 16;
  const len = 24;
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.5;
  const corners: [number, number, number, number][] = [
    [x + pad, y + pad, 1, 1],
    [x + w - pad, y + pad, -1, 1],
    [x + pad, y + h - pad, 1, -1],
    [x + w - pad, y + h - pad, -1, -1],
  ];
  corners.forEach(([bx, by, sx, sy]) => {
    ctx.beginPath();
    ctx.moveTo(bx + sx * len, by);
    ctx.lineTo(bx, by);
    ctx.lineTo(bx, by + sy * len);
    ctx.stroke();
  });
  ctx.restore();
}

export const MONITOR_FEED_RECTS = {
  left: { x: 24, y: 104, w: 762, h: 774 },
  right: { x: 814, y: 104, w: 762, h: 774 },
} as const;

export interface CctvMonitorHudOptions {
  mode?: 's2-drop' | 's3-recovered';
  clockOffsetSec?: number;
  totalFrames?: number;
  leftCamTag?: string;
  rightCamTag?: string;
}

export function drawCctvMonitorHud(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  frame: number,
  leftSimFrame: number,
  rightSimFrame: number,
  options?: CctvMonitorHudOptions
) {
  const mode = options?.mode ?? 's2-drop';
  const isRecovered = mode === 's3-recovered';
  const clockOffsetSec = options?.clockOffsetSec ?? 0;
  const totalFrames = options?.totalFrames ?? CCTV_CMP_S2_DURATION;
  const leftCamTag = options?.leftCamTag ?? 'Pintu Depan';
  const rightCamTag = options?.rightCamTag ?? 'Pintu Depan';

  ctx.clearRect(0, 0, W, H);

  // Outer monitor UI frame (opaque dark navy around transparent feed windows)
  ctx.fillStyle = '#070F20';
  ctx.fillRect(0, 0, W, 104); // Top bar
  ctx.fillRect(0, 878, W, H - 878); // Bottom bar
  ctx.fillRect(0, 104, 24, 774); // Left margin
  ctx.fillRect(786, 104, 28, 774); // Center divider gutter
  ctx.fillRect(1576, 104, 24, 774); // Right margin

  const isFrozen = !isRecovered && frame >= B.freezeFrame;
  const pulseRec = Math.sin(frame * 0.25) > -0.25 ? 1 : 0.3;

  // Top Header Bar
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
  ctx.fillText('MOHEF TECH • PANTAUAN TOKO', 88, 45);

  // Header status badge
  ctx.fillStyle = isFrozen ? 'rgba(239, 68, 68, 0.22)' : 'rgba(16, 185, 129, 0.2)';
  roundRect(ctx, W - 360, 20, 334, 48, 24);
  ctx.fill();
  ctx.strokeStyle = isFrozen ? '#EF4444' : P.emeraldBright;
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.fillStyle = isFrozen ? '#FCA5A5' : '#A7F3D0';
  ctx.font = `700 22px ${FONT_HEAD}`;
  ctx.textAlign = 'center';
  ctx.fillText(
    isFrozen ? '1 KAMERA BERHENTI' : isRecovered ? '2 KAMERA LANCAR' : '2 KAMERA AKTIF',
    W - 193,
    45
  );

  // Center vertical divider line
  ctx.fillStyle = 'rgba(148, 163, 184, 0.55)';
  ctx.fillRect(798, 104, 4, 774);

  const L = MONITOR_FEED_RECTS.left;
  const R = MONITOR_FEED_RECTS.right;

  // Borders & corner reticles for both feed windows
  ctx.strokeStyle = 'rgba(34, 211, 238, 0.6)';
  ctx.lineWidth = 3;
  ctx.strokeRect(L.x, L.y, L.w, L.h);
  drawReticleCorners(ctx, L.x, L.y, L.w, L.h, 'rgba(34, 211, 238, 0.65)');

  ctx.strokeStyle = isFrozen ? 'rgba(239, 68, 68, 0.78)' : 'rgba(52, 211, 153, 0.62)';
  ctx.lineWidth = 3;
  ctx.strokeRect(R.x, R.y, R.w, R.h);
  drawReticleCorners(
    ctx,
    R.x,
    R.y,
    R.w,
    R.h,
    isFrozen ? 'rgba(239, 68, 68, 0.7)' : 'rgba(52, 211, 153, 0.65)'
  );

  // LEFT FEED OVERLAYS: Pakai kabel
  ctx.fillStyle = 'rgba(7, 15, 32, 0.88)';
  roundRect(ctx, L.x + 18, L.y + 18, 376, 74, 16);
  ctx.fill();
  ctx.strokeStyle = 'rgba(34, 211, 238, 0.5)';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.fillStyle = `rgba(239, 68, 68, ${pulseRec})`;
  ctx.beginPath();
  ctx.arc(L.x + 48, L.y + 55, 10, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#FCA5A5';
  ctx.font = `800 20px ${FONT_HEAD}`;
  ctx.textAlign = 'left';
  ctx.fillText('REKAM', L.x + 70, L.y + 40);

  ctx.fillStyle = P.white;
  ctx.font = `800 32px ${FONT_HEAD}`;
  ctx.fillText('Pakai kabel', L.x + 70, L.y + 70);

  // Left top-right status pill (wired icon + Lancar)
  ctx.fillStyle = 'rgba(7, 15, 32, 0.86)';
  roundRect(ctx, L.x + L.w - 182, L.y + 18, 164, 58, 14);
  ctx.fill();
  drawWiredCableIcon(ctx, L.x + L.w - 148, L.y + 47, P.cyanBright);
  ctx.fillStyle = '#A7F3D0';
  ctx.font = `700 24px ${FONT_HEAD}`;
  ctx.textAlign = 'left';
  ctx.fillText('Lancar', L.x + L.w - 120, L.y + 48);

  // Left bottom-left camera tag
  ctx.fillStyle = 'rgba(7, 15, 32, 0.84)';
  roundRect(ctx, L.x + 18, L.y + L.h - 74, 210, 52, 12);
  ctx.fill();
  ctx.fillStyle = '#BAE6FD';
  ctx.font = `700 24px ${FONT_HEAD}`;
  ctx.textAlign = 'center';
  ctx.fillText(leftCamTag, L.x + 123, L.y + L.h - 47);

  // Left bottom-right running date & clock
  ctx.fillStyle = 'rgba(7, 15, 32, 0.9)';
  roundRect(ctx, L.x + L.w - 392, L.y + L.h - 74, 374, 52, 12);
  ctx.fill();
  ctx.fillStyle = '#E0F2FE';
  ctx.font = `700 25px ${FONT_MONO}`;
  ctx.textAlign = 'center';
  ctx.fillText(
    formatDateTimeFromFrame(leftSimFrame, clockOffsetSec),
    L.x + L.w - 205,
    L.y + L.h - 47
  );

  // RIGHT FEED OVERLAYS: Tanpa kabel
  let wifiLevel: 0 | 1 | 2 | 3 = 3;
  let rightColor: string = P.emeraldBright;
  let wifiLabel = isRecovered ? 'Lancar' : 'Aktif';

  if (!isRecovered) {
    if (isFrozen) {
      wifiLevel = 0;
      rightColor = '#EF4444';
      wifiLabel = 'Putus';
    } else if (frame >= B.wifiDrop1) {
      wifiLevel = 1;
      rightColor = Math.floor(frame / 6) % 2 === 0 ? P.orangeBright : '#EF4444';
      wifiLabel = 'Lemah';
    } else if (frame >= B.wifiDrop2) {
      wifiLevel = 2;
      rightColor = '#FBBF24';
      wifiLabel = 'Turun';
    }
  }

  ctx.fillStyle = isFrozen ? 'rgba(69, 10, 10, 0.9)' : 'rgba(7, 15, 32, 0.88)';
  roundRect(ctx, R.x + 18, R.y + 18, 382, 74, 16);
  ctx.fill();
  ctx.strokeStyle = isFrozen ? 'rgba(239, 68, 68, 0.78)' : 'rgba(52, 211, 153, 0.52)';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  if (isFrozen) {
    ctx.fillStyle = '#EF4444';
    ctx.fillRect(R.x + 38, R.y + 46, 18, 18);
    ctx.fillStyle = '#FCA5A5';
    ctx.font = `800 20px ${FONT_HEAD}`;
    ctx.textAlign = 'left';
    ctx.fillText('BERHENTI', R.x + 70, R.y + 40);
  } else {
    ctx.fillStyle = `rgba(239, 68, 68, ${pulseRec})`;
    ctx.beginPath();
    ctx.arc(R.x + 48, R.y + 55, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FCA5A5';
    ctx.font = `800 20px ${FONT_HEAD}`;
    ctx.textAlign = 'left';
    ctx.fillText('REKAM', R.x + 70, R.y + 40);
  }

  ctx.fillStyle = P.white;
  ctx.font = `800 32px ${FONT_HEAD}`;
  ctx.fillText('Tanpa kabel', R.x + 70, R.y + 70);

  // Right top-right signal indicator
  ctx.fillStyle = isFrozen ? 'rgba(69, 10, 10, 0.9)' : 'rgba(7, 15, 32, 0.88)';
  roundRect(ctx, R.x + R.w - 196, R.y + 18, 178, 58, 14);
  ctx.fill();
  drawWifiBars(ctx, R.x + R.w - 158, R.y + 45, wifiLevel, rightColor);
  ctx.fillStyle = isFrozen ? '#FCA5A5' : isRecovered ? '#A7F3D0' : rightColor;
  ctx.font = `700 24px ${FONT_HEAD}`;
  ctx.textAlign = 'left';
  ctx.fillText(wifiLabel, R.x + R.w - 126, R.y + 48);

  // Right bottom-left camera tag / frozen alert
  ctx.fillStyle = isFrozen ? 'rgba(127, 29, 29, 0.92)' : 'rgba(7, 15, 32, 0.84)';
  roundRect(ctx, R.x + 18, R.y + R.h - 74, 246, 52, 12);
  ctx.fill();
  ctx.fillStyle = isFrozen ? '#FEE2E2' : '#BAE6FD';
  ctx.font = `700 23px ${FONT_HEAD}`;
  ctx.textAlign = 'center';
  ctx.fillText(isFrozen ? 'Gambar berhenti' : rightCamTag, R.x + 141, R.y + R.h - 47);

  // Right bottom-right date & clock
  ctx.fillStyle = isFrozen ? 'rgba(127, 29, 29, 0.94)' : 'rgba(7, 15, 32, 0.9)';
  roundRect(ctx, R.x + R.w - 392, R.y + R.h - 74, 374, 52, 12);
  ctx.fill();
  if (isFrozen) {
    ctx.strokeStyle = 'rgba(239, 68, 68, 0.9)';
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }
  ctx.fillStyle = isFrozen ? '#FECACA' : '#E0F2FE';
  ctx.font = `700 25px ${FONT_MONO}`;
  ctx.textAlign = 'center';
  ctx.fillText(
    formatDateTimeFromFrame(rightSimFrame, clockOffsetSec),
    R.x + R.w - 205,
    R.y + R.h - 47
  );

  // Bottom Timeline Comparison Strip inside Monitor
  const barX = 24;
  const barW = W - 48;
  const trackX = 260;
  const trackW = barW - 260;
  const totalFrac = Math.max(0.02, Math.min(1, frame / Math.max(1, totalFrames)));
  const freezeFrac = B.freezeFrame / Math.max(1, totalFrames);

  ctx.fillStyle = '#0D1B36';
  roundRect(ctx, barX, 892, barW, 88, 14);
  ctx.fill();

  // Track 1: Pakai kabel (continuous green line)
  ctx.fillStyle = '#E0F2FE';
  ctx.font = `700 20px ${FONT_HEAD}`;
  ctx.textAlign = 'left';
  ctx.fillText('Pakai kabel', barX + 20, 918);

  ctx.fillStyle = '#172C52';
  roundRect(ctx, trackX, 908, trackW - 20, 18, 8);
  ctx.fill();

  ctx.fillStyle = P.emeraldBright;
  roundRect(ctx, trackX, 908, Math.max(14, (trackW - 20) * totalFrac), 18, 8);
  ctx.fill();

  // Track 2: Tanpa kabel
  ctx.fillStyle = isFrozen ? '#FCA5A5' : '#E0F2FE';
  ctx.font = `700 20px ${FONT_HEAD}`;
  ctx.textAlign = 'left';
  ctx.fillText('Tanpa kabel', barX + 20, 954);

  ctx.fillStyle = '#172C52';
  roundRect(ctx, trackX, 944, trackW - 20, 18, 8);
  ctx.fill();

  const rightRecordedFrac = isFrozen ? Math.min(totalFrac, freezeFrac) : totalFrac;
  ctx.fillStyle = isFrozen ? '#F97316' : isRecovered ? P.emeraldBright : P.cyanBright;
  roundRect(ctx, trackX, 944, Math.max(14, (trackW - 20) * rightRecordedFrac), 18, 8);
  ctx.fill();

  if (isFrozen && totalFrac > freezeFrac) {
    const gapStart = trackX + (trackW - 20) * freezeFrac;
    const gapW = (trackW - 20) * (totalFrac - freezeFrac);
    ctx.fillStyle = 'rgba(239, 68, 68, 0.35)';
    ctx.fillRect(gapStart, 944, gapW, 18);
    ctx.fillStyle = '#EF4444';
    ctx.fillRect(gapStart - 2, 938, 4, 30);
  }
}