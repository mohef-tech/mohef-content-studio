import { CCTV_PALETTE as P } from '../timeline';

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

function formatTime(totalSeconds: number): string {
  const s = ((Math.floor(totalSeconds) % 86400) + 86400) % 86400;
  const hh = String(Math.floor(s / 3600)).padStart(2, '0');
  const mm = String(Math.floor((s % 3600) / 60)).padStart(2, '0');
  const ss = String(s % 60).padStart(2, '0');
  return `${hh}:${mm}:${ss}`;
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

function drawSignalBarsIcon(ctx: CanvasRenderingContext2D, cx: number, cy: number, color: string) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  [7, 13, 19].forEach((r) => {
    ctx.beginPath();
    ctx.arc(cx, cy + 8, r, -Math.PI * 0.78, -Math.PI * 0.22);
    ctx.stroke();
  });
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(cx, cy + 8, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawReticleCorners(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
  pad = 16,
  len = 24
) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.6;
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

export const S4_MONITOR_FEED_RECT = { x: 24, y: 98, w: 1552, h: 782 } as const;

export function drawScene4ShopMonitorHud(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  frame: number,
  totalFrames: number
) {
  const F = S4_MONITOR_FEED_RECT;
  ctx.clearRect(0, 0, W, H);

  // Opaque navy monitor frame surrounding the transparent live feed window
  ctx.fillStyle = '#070F20';
  ctx.fillRect(0, 0, W, F.y);
  ctx.fillRect(0, F.y + F.h, W, H - (F.y + F.h));
  ctx.fillRect(0, F.y, F.x, F.h);
  ctx.fillRect(F.x + F.w, F.y, W - (F.x + F.w), F.h);

  const pulseRec = Math.sin(frame * 0.25) > -0.25 ? 1 : 0.32;

  // Top Header Bar
  ctx.fillStyle = '#0D1B36';
  ctx.fillRect(0, 0, W, 84);
  ctx.fillStyle = P.cyan;
  ctx.fillRect(0, 82, W, 3);

  ctx.fillStyle = P.orange;
  roundRect(ctx, 26, 20, 44, 44, 11);
  ctx.fill();
  ctx.fillStyle = P.white;
  ctx.beginPath();
  ctx.arc(48, 42, 10, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = P.white;
  ctx.font = `800 30px ${FONT_HEAD}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('MOHEF TECH • PANTAUAN TOKO', 88, 43);

  ctx.fillStyle = 'rgba(16, 185, 129, 0.22)';
  roundRect(ctx, W - 340, 18, 314, 48, 24);
  ctx.fill();
  ctx.strokeStyle = P.emeraldBright;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.fillStyle = '#A7F3D0';
  ctx.font = `700 22px ${FONT_HEAD}`;
  ctx.textAlign = 'center';
  ctx.fillText('REKAM LANCAR', W - 183, 43);

  // Feed Window Border & Reticle
  ctx.strokeStyle = 'rgba(34, 211, 238, 0.65)';
  ctx.lineWidth = 3;
  ctx.strokeRect(F.x, F.y, F.w, F.h);
  drawReticleCorners(ctx, F.x, F.y, F.w, F.h, 'rgba(34, 211, 238, 0.72)');

  // Top-left Feed Label Pill
  ctx.fillStyle = 'rgba(7, 15, 32, 0.88)';
  roundRect(ctx, F.x + 22, F.y + 20, 490, 78, 16);
  ctx.fill();
  ctx.strokeStyle = 'rgba(34, 211, 238, 0.55)';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.fillStyle = `rgba(239, 68, 68, ${pulseRec})`;
  ctx.beginPath();
  ctx.arc(F.x + 54, F.y + 59, 11, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#FCA5A5';
  ctx.font = `800 20px ${FONT_HEAD}`;
  ctx.textAlign = 'left';
  ctx.fillText('REKAM', F.x + 78, F.y + 42);

  ctx.fillStyle = P.white;
  ctx.font = `800 32px ${FONT_HEAD}`;
  ctx.fillText('Kasir Toko • Pakai kabel', F.x + 78, F.y + 74);

  // Top-right Signal Pill
  ctx.fillStyle = 'rgba(7, 15, 32, 0.88)';
  roundRect(ctx, F.x + F.w - 252, F.y + 20, 230, 62, 15);
  ctx.fill();
  ctx.strokeStyle = 'rgba(52, 211, 153, 0.6)';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  drawWiredCableIcon(ctx, F.x + F.w - 216, F.y + 51, P.cyanBright);
  ctx.fillStyle = '#A7F3D0';
  ctx.font = `700 25px ${FONT_HEAD}`;
  ctx.textAlign = 'left';
  ctx.fillText('Lancar terus', F.x + F.w - 186, F.y + 52);

  // Bottom-left Camera Tag
  ctx.fillStyle = 'rgba(7, 15, 32, 0.86)';
  roundRect(ctx, F.x + 22, F.y + F.h - 78, 286, 56, 13);
  ctx.fill();
  ctx.fillStyle = '#BAE6FD';
  ctx.font = `700 25px ${FONT_HEAD}`;
  ctx.textAlign = 'center';
  ctx.fillText('Area Kasir & Toko', F.x + 165, F.y + F.h - 49);

  // Bottom-right Running Clock (ticks continuously every second)
  const clockSec = 21 * 3600 + 42 * 60 + 2 + frame / 30;
  ctx.fillStyle = 'rgba(7, 15, 32, 0.92)';
  roundRect(ctx, F.x + F.w - 434, F.y + F.h - 78, 412, 56, 13);
  ctx.fill();
  ctx.strokeStyle = 'rgba(34, 211, 238, 0.55)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#E0F2FE';
  ctx.font = `700 27px ${FONT_MONO}`;
  ctx.textAlign = 'center';
  ctx.fillText(`28/12/2026  ${formatTime(clockSec)}`, F.x + F.w - 228, F.y + F.h - 49);

  // Bottom Continuous Timeline Bar
  const barX = 24;
  const barW = W - 48;
  const trackX = 280;
  const trackW = barW - 304;
  const frac = Math.max(0.08, Math.min(1, 0.28 + (frame / Math.max(1, totalFrames)) * 0.68));

  ctx.fillStyle = '#0D1B36';
  roundRect(ctx, barX, 896, barW, 84, 14);
  ctx.fill();

  ctx.fillStyle = '#E0F2FE';
  ctx.font = `700 23px ${FONT_HEAD}`;
  ctx.textAlign = 'left';
  ctx.fillText('Pakai kabel', barX + 24, 926);

  ctx.fillStyle = '#A7F3D0';
  ctx.font = `600 18px ${FONT_HEAD}`;
  ctx.fillText('Gambar jernih & lancar', barX + 24, 956);

  ctx.fillStyle = '#172C52';
  roundRect(ctx, trackX, 926, trackW, 24, 10);
  ctx.fill();

  ctx.fillStyle = P.emeraldBright;
  roundRect(ctx, trackX, 926, Math.max(18, trackW * frac), 24, 10);
  ctx.fill();
}

function drawShopLiveThumb(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  frame: number,
  title: string,
  subtitle: string,
  clockText: string,
  isExpanded: boolean
) {
  ctx.save();
  roundRect(ctx, x, y, w, h, isExpanded ? 24 : 18);
  ctx.clip();

  // Warm-lit shop interior matching ShopWorld3D night lighting
  const bg = ctx.createLinearGradient(x, y, x, y + h);
  bg.addColorStop(0, '#0F1F3A');
  bg.addColorStop(0.55, '#192E52');
  bg.addColorStop(1, '#1A2538');
  ctx.fillStyle = bg;
  ctx.fillRect(x, y, w, h);

  const panX = Math.sin(frame * 0.038) * (w * 0.022);
  const cx = x + w * 0.5 + panX;

  // Tiled floor perspective
  const floorY = y + h * 0.64;
  ctx.fillStyle = '#253147';
  ctx.fillRect(x, floorY, w, h - (floorY - y));
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
  ctx.lineWidth = 1.5;
  for (let i = -3; i <= 3; i++) {
    ctx.beginPath();
    ctx.moveTo(cx + i * w * 0.14, floorY);
    ctx.lineTo(cx + i * w * 0.28, y + h);
    ctx.stroke();
  }

  // Ceiling warm track spots
  [-0.24, 0.24].forEach((ox) => {
    const lx = cx + ox * w;
    const ly = y + h * 0.16;
    const glow = ctx.createRadialGradient(lx, ly, 4, lx, ly, w * 0.28);
    glow.addColorStop(0, 'rgba(255, 230, 184, 0.34)');
    glow.addColorStop(1, 'rgba(255, 230, 184, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x, y, w, h);
  });

  // Back display shelves (right/back)
  const shelfX = cx + w * 0.08;
  const shelfW = w * 0.34;
  ctx.fillStyle = '#142645';
  ctx.fillRect(shelfX, y + h * 0.26, shelfW, h * 0.42);
  for (let r = 0; r < 3; r++) {
    const sy = y + h * (0.35 + r * 0.11);
    ctx.fillStyle = '#B58A5E';
    ctx.fillRect(shelfX + w * 0.015, sy, shelfW - w * 0.03, h * 0.018);
    for (let b = 0; b < 4; b++) {
      ctx.fillStyle = (r + b) % 2 === 0 ? '#60A5FA' : '#F3ECE0';
      ctx.fillRect(
        shelfX + w * (0.03 + b * 0.072),
        sy - h * 0.055,
        w * 0.044,
        h * 0.052
      );
    }
  }

  // Front glass door + night street glow
  const doorX = cx - w * 0.06;
  ctx.fillStyle = '#101F3A';
  ctx.fillRect(doorX, y + h * 0.25, w * 0.14, h * 0.41);
  ctx.fillStyle = 'rgba(186, 230, 253, 0.18)';
  ctx.fillRect(doorX + 4, y + h * 0.27, w * 0.14 - 8, h * 0.36);

  // Subtle passing pedestrian outside glass storefront (shows smooth live movement!)
  const walkU = ((frame * 0.008) % 1 + 1) % 1;
  const personX = doorX + w * (0.02 + walkU * 0.1);
  ctx.fillStyle = 'rgba(226, 232, 240, 0.42)';
  ctx.beginPath();
  ctx.arc(personX, y + h * 0.44, w * 0.015, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(personX - w * 0.014, y + h * 0.46, w * 0.028, h * 0.12);

  // Cashier counter on left
  const counterX = cx - w * 0.42;
  const counterY = y + h * 0.52;
  ctx.fillStyle = '#162C52';
  roundRect(ctx, counterX, counterY, w * 0.38, h * 0.25, 8);
  ctx.fill();
  ctx.fillStyle = '#B58A5E';
  ctx.fillRect(counterX - w * 0.01, counterY - h * 0.02, w * 0.4, h * 0.036);
  // NVR Monitor on counter
  ctx.fillStyle = '#091122';
  ctx.fillRect(counterX + w * 0.11, counterY - h * 0.14, w * 0.15, h * 0.11);
  ctx.fillStyle = 'rgba(34, 211, 238, 0.72)';
  ctx.fillRect(counterX + w * 0.12, counterY - h * 0.128, w * 0.13, h * 0.085);

  // Soft moving scanline
  const scanY = y + (((frame * 4) % Math.max(1, h)));
  ctx.fillStyle = 'rgba(103, 232, 249, 0.07)';
  ctx.fillRect(x, scanY, w, Math.max(3, h * 0.02));

  drawReticleCorners(ctx, x, y, w, h, 'rgba(34, 211, 238, 0.58)', 16, 20);

  // Top-left card label pill
  const pad = 16;
  ctx.fillStyle = 'rgba(7, 15, 32, 0.86)';
  roundRect(ctx, x + pad, y + pad, w * 0.56, 54, 14);
  ctx.fill();
  ctx.strokeStyle = 'rgba(34, 211, 238, 0.55)';
  ctx.lineWidth = 2;
  ctx.stroke();

  const dotAlpha = Math.sin(frame * 0.25) > -0.2 ? 1 : 0.32;
  ctx.fillStyle = `rgba(239, 68, 68, ${dotAlpha})`;
  ctx.beginPath();
  ctx.arc(x + pad + 24, y + pad + 27, 7.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = P.white;
  ctx.font = `800 22px ${FONT_HEAD}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, x + pad + 42, y + pad + 28);

  // Top-right Lancar pill
  ctx.fillStyle = 'rgba(7, 15, 32, 0.86)';
  roundRect(ctx, x + w - pad - 156, y + pad, 156, 46, 12);
  ctx.fill();
  drawWiredCableIcon(ctx, x + w - pad - 128, y + pad + 23, P.cyanBright);
  ctx.fillStyle = '#A7F3D0';
  ctx.font = `700 20px ${FONT_HEAD}`;
  ctx.fillText('Lancar', x + w - pad - 102, y + pad + 24);

  // Bottom tags
  ctx.fillStyle = 'rgba(7, 15, 32, 0.84)';
  roundRect(ctx, x + pad, y + h - pad - 44, w * 0.44, 44, 10);
  ctx.fill();
  ctx.fillStyle = '#BAE6FD';
  ctx.font = `700 19px ${FONT_HEAD}`;
  ctx.textAlign = 'center';
  ctx.fillText(subtitle, x + pad + w * 0.22, y + h - pad - 21);

  ctx.fillStyle = 'rgba(7, 15, 32, 0.88)';
  roundRect(ctx, x + w - pad - 168, y + h - pad - 44, 168, 44, 10);
  ctx.fill();
  ctx.fillStyle = '#E0F2FE';
  ctx.font = `700 20px ${FONT_MONO}`;
  ctx.fillText(clockText, x + w - pad - 84, y + h - pad - 21);

  ctx.restore();
}

function drawHouseLiveThumb(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  frame: number,
  title: string,
  subtitle: string,
  clockText: string,
  compact = false
) {
  ctx.save();
  roundRect(ctx, x, y, w, h, 18);
  ctx.clip();

  // Warm-evening living room backdrop matching HouseLivingRoomNight3D
  const bg = ctx.createLinearGradient(x, y, x, y + h);
  bg.addColorStop(0, '#131D33');
  bg.addColorStop(0.58, '#1B2840');
  bg.addColorStop(1, '#262428');
  ctx.fillStyle = bg;
  ctx.fillRect(x, y, w, h);

  const panX = Math.sin(frame * 0.036 + 1.4) * (w * 0.018);
  const cx = x + w * 0.5 + panX;

  // Warm lamp ambient glow on left
  const lampGlow = ctx.createRadialGradient(cx - w * 0.26, y + h * 0.44, 6, cx - w * 0.26, y + h * 0.44, w * 0.42);
  lampGlow.addColorStop(0, 'rgba(255, 194, 120, 0.34)');
  lampGlow.addColorStop(1, 'rgba(255, 194, 120, 0)');
  ctx.fillStyle = lampGlow;
  ctx.fillRect(x, y, w, h);

  // Night window + curtains on left-back wall
  const winX = cx - w * 0.24;
  ctx.fillStyle = '#09152B';
  ctx.fillRect(winX, y + h * 0.24, w * 0.16, h * 0.3);
  ctx.fillStyle = '#E0F2FE';
  ctx.beginPath();
  ctx.arc(winX + w * 0.11, y + h * 0.31, w * 0.012, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#323E54';
  ctx.fillRect(winX - w * 0.025, y + h * 0.22, w * 0.035, h * 0.38);
  ctx.fillRect(winX + w * 0.15, y + h * 0.22, w * 0.035, h * 0.38);

  // Wooden front door + warm amber sidelight on right-back wall
  const doorX = cx + w * 0.14;
  ctx.fillStyle = '#8E6843';
  ctx.fillRect(doorX, y + h * 0.23, w * 0.13, h * 0.44);
  ctx.fillStyle = '#FFE2B3';
  ctx.fillRect(doorX + w * 0.136, y + h * 0.24, w * 0.022, h * 0.42);

  // Living room floor & rug
  ctx.fillStyle = '#2B364B';
  roundRect(ctx, cx - w * 0.24, y + h * 0.68, w * 0.48, h * 0.24, 6);
  ctx.fill();

  // Blue-navy sofa on left + terracotta pillows
  const sofaX = cx - w * 0.38;
  ctx.fillStyle = '#31415E';
  roundRect(ctx, sofaX, y + h * 0.56, w * 0.3, h * 0.2, 8);
  ctx.fill();
  ctx.fillStyle = '#C8754E';
  ctx.fillRect(sofaX + w * 0.03, y + h * 0.54, w * 0.06, h * 0.065);

  // Wooden coffee table in center
  ctx.fillStyle = '#B58A5E';
  ctx.fillRect(cx - w * 0.08, y + h * 0.66, w * 0.2, h * 0.06);
  ctx.fillStyle = '#F3ECE0';
  ctx.fillRect(cx - w * 0.02, y + h * 0.62, w * 0.028, h * 0.04);

  // Gentle sweeping cyan CCTV coverage shimmer across living room & front door
  const sweepCenter = cx + Math.sin(frame * 0.045) * w * 0.16;
  const beamGlow = ctx.createRadialGradient(sweepCenter, y + h * 0.58, 4, sweepCenter, y + h * 0.58, w * 0.32);
  beamGlow.addColorStop(0, 'rgba(34, 211, 238, 0.18)');
  beamGlow.addColorStop(1, 'rgba(34, 211, 238, 0)');
  ctx.fillStyle = beamGlow;
  ctx.fillRect(x, y, w, h);

  // Soft moving scanline
  const scanY = y + (((frame * 4 + 90) % Math.max(1, h)));
  ctx.fillStyle = 'rgba(52, 211, 153, 0.07)';
  ctx.fillRect(x, scanY, w, Math.max(3, h * 0.02));

  drawReticleCorners(ctx, x, y, w, h, 'rgba(52, 211, 153, 0.58)', 14, 18);

  const pad = 16;
  ctx.fillStyle = 'rgba(7, 15, 32, 0.86)';
  roundRect(ctx, x + pad, y + pad, compact ? w * 0.52 : w * 0.58, compact ? 46 : 54, 14);
  ctx.fill();
  ctx.strokeStyle = 'rgba(52, 211, 153, 0.55)';
  ctx.lineWidth = 2;
  ctx.stroke();

  const dotAlpha = Math.sin(frame * 0.25 + 1.2) > -0.2 ? 1 : 0.32;
  ctx.fillStyle = `rgba(239, 68, 68, ${dotAlpha})`;
  ctx.beginPath();
  ctx.arc(x + pad + 24, y + pad + (compact ? 23 : 27), 7.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = P.white;
  ctx.font = `800 ${compact ? 20 : 22}px ${FONT_HEAD}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, x + pad + 42, y + pad + (compact ? 24 : 28));

  // Top-right Lancar pill
  ctx.fillStyle = 'rgba(7, 15, 32, 0.86)';
  roundRect(ctx, x + w - pad - 156, y + pad, 156, compact ? 42 : 46, 12);
  ctx.fill();
  drawSignalBarsIcon(ctx, x + w - pad - 128, y + pad + (compact ? 21 : 23), P.emeraldBright);
  ctx.fillStyle = '#A7F3D0';
  ctx.font = `700 20px ${FONT_HEAD}`;
  ctx.fillText('Lancar', x + w - pad - 100, y + pad + (compact ? 22 : 24));

  // Bottom tags
  ctx.fillStyle = 'rgba(7, 15, 32, 0.84)';
  roundRect(ctx, x + pad, y + h - pad - 42, compact ? w * 0.52 : w * 0.56, 42, 10);
  ctx.fill();
  ctx.fillStyle = '#BAE6FD';
  ctx.font = `700 ${compact ? 17 : 19}px ${FONT_HEAD}`;
  ctx.textAlign = 'center';
  ctx.fillText(subtitle, x + pad + (compact ? w * 0.26 : w * 0.28), y + h - pad - 20);

  ctx.fillStyle = 'rgba(7, 15, 32, 0.88)';
  roundRect(ctx, x + w - pad - 168, y + h - pad - 42, 168, 42, 10);
  ctx.fill();
  ctx.fillStyle = '#E0F2FE';
  ctx.font = `700 20px ${FONT_MONO}`;
  ctx.fillText(clockText, x + w - pad - 84, y + h - pad - 20);

  ctx.restore();
}

export function drawScene4DualPhoneScreen(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  frame: number,
  expandT: number,
  tapHighlight: number
) {
  ctx.fillStyle = '#070F20';
  ctx.fillRect(0, 0, W, H);

  const g1 = ctx.createRadialGradient(W * 0.5, 220, 20, W * 0.5, 220, 480);
  g1.addColorStop(0, 'rgba(6, 182, 212, 0.22)');
  g1.addColorStop(1, 'rgba(7, 15, 32, 0)');
  ctx.fillStyle = g1;
  ctx.fillRect(0, 0, W, 620);

  // Status bar
  ctx.fillStyle = P.white;
  ctx.font = `700 28px ${FONT_HEAD}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('21:42', 54, 62);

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
  roundRect(ctx, 42, 128, 78, 78, 20);
  ctx.fill();
  ctx.strokeStyle = P.white;
  ctx.lineWidth = 5.5;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(61, 184);
  ctx.lineTo(61, 158);
  ctx.lineTo(81, 144);
  ctx.lineTo(101, 158);
  ctx.lineTo(101, 184);
  ctx.closePath();
  ctx.stroke();

  ctx.fillStyle = P.white;
  ctx.font = `800 32px ${FONT_HEAD}`;
  ctx.textAlign = 'left';
  ctx.fillText('Pantauan Satu Layar', 138, 154);
  ctx.fillStyle = P.cyanBright;
  ctx.font = `700 22px ${FONT_HEAD}`;
  ctx.fillText('Toko & Rumah • Lancar', 138, 192);

  // AKTIF pill
  ctx.fillStyle = 'rgba(16, 185, 129, 0.2)';
  roundRect(ctx, 578, 140, 148, 50, 25);
  ctx.fill();
  ctx.strokeStyle = P.emeraldBright;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = P.emeraldBright;
  ctx.beginPath();
  ctx.arc(606, 165, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#A7F3D0';
  ctx.font = `800 22px ${FONT_HEAD}`;
  ctx.fillText('AKTIF', 626, 167);

  const liveClock = formatTime(21 * 3600 + 42 * 60 + 10 + frame / 30);

  // House card & helper footer in unexpanded dual-screen mode
  const dualOpacity = Math.max(0, 1 - expandT * 1.45);
  if (dualOpacity > 0.01) {
    ctx.save();
    ctx.globalAlpha = dualOpacity;
    drawHouseLiveThumb(
      ctx,
      42,
      728,
      684,
      446,
      frame,
      'Rumah • Tanpa kabel',
      'Ruang Tamu & Pintu Depan',
      liveClock
    );
    ctx.strokeStyle = 'rgba(52, 211, 153, 0.5)';
    ctx.lineWidth = 3;
    roundRect(ctx, 42, 728, 684, 446, 18);
    ctx.stroke();

    // Bottom calm helper card
    ctx.fillStyle = '#0D1B34';
    roundRect(ctx, 42, 1200, 684, 154, 24);
    ctx.fill();
    ctx.strokeStyle = '#243B64';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.fillStyle = P.white;
    ctx.font = `800 28px ${FONT_HEAD}`;
    ctx.textAlign = 'left';
    ctx.fillText('Ketuk salah satu untuk perbesar', 74, 1258);
    ctx.fillStyle = '#BAE6FD';
    ctx.font = `600 22px ${FONT_HEAD}`;
    ctx.fillText('Toko dan rumah dalam satu genggaman', 74, 1308);
    ctx.restore();
  }

  // Expanded mode details & mini house card
  if (expandT > 0.12) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, (expandT - 0.12) * 1.25);

    ctx.fillStyle = '#0D1B34';
    roundRect(ctx, 42, 1020, 684, 134, 22);
    ctx.fill();
    ctx.strokeStyle = P.cyan;
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.fillStyle = P.white;
    ctx.font = `800 29px ${FONT_HEAD}`;
    ctx.textAlign = 'left';
    ctx.fillText('Toko • Kasir & Area Toko', 72, 1068);
    ctx.fillStyle = '#A7F3D0';
    ctx.font = `600 22px ${FONT_HEAD}`;
    ctx.fillText('Pakai kabel • Gambar jernih & lancar terus', 72, 1114);

    drawHouseLiveThumb(
      ctx,
      42,
      1178,
      684,
      268,
      frame,
      'Rumah • Tanpa kabel',
      'Ruang Tamu & Pintu Depan',
      liveClock,
      true
    );
    ctx.strokeStyle = 'rgba(52, 211, 153, 0.45)';
    ctx.lineWidth = 2.5;
    roundRect(ctx, 42, 1178, 684, 268, 18);
    ctx.stroke();
    ctx.restore();
  }

  // Top Card: Toko (Pakai kabel) — smoothly expands when tapped
  const tx = 42;
  const ty = 256 + (252 - 256) * expandT;
  const tw = 684;
  const th = 446 + (744 - 446) * expandT;

  drawShopLiveThumb(
    ctx,
    tx,
    ty,
    tw,
    th,
    frame,
    'Toko • Pakai kabel',
    'Kasir & Area Toko',
    liveClock,
    expandT > 0.45
  );

  ctx.strokeStyle = tapHighlight > 0.15 ? P.orangeBright : expandT > 0.2 ? P.cyanBright : 'rgba(34, 211, 238, 0.55)';
  ctx.lineWidth = tapHighlight > 0.15 ? 5 : 3.5;
  roundRect(ctx, tx, ty, tw, th, expandT > 0.45 ? 24 : 18);
  ctx.stroke();

  // Home indicator bar
  ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
  roundRect(ctx, W / 2 - 120, H - 38, 240, 10, 5);
  ctx.fill();
}
