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

function formatClock(totalSeconds: number): string {
  const s = ((Math.floor(totalSeconds) % 86400) + 86400) % 86400;
  const hh = String(Math.floor(s / 3600)).padStart(2, '0');
  const mm = String(Math.floor((s % 3600) / 60)).padStart(2, '0');
  const ss = String(s % 60).padStart(2, '0');
  return `${hh}:${mm}:${ss}`;
}

function drawCctvFeedScene(
  ctx: CanvasRenderingContext2D,
  camIndex: number,
  x: number,
  y: number,
  w: number,
  h: number,
  frame: number,
  label: string,
  timeText: string,
  isExpanded = false
) {
  ctx.save();
  roundRect(ctx, x, y, w, h, isExpanded ? 24 : 12);
  ctx.clip();

  // Night-vision / crisp low-light CCTV backdrop
  const bgGrad = ctx.createLinearGradient(x, y, x, y + h);
  bgGrad.addColorStop(0, '#0B182E');
  bgGrad.addColorStop(1, '#132645');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(x, y, w, h);

  // Subtle camera pan micro-motion driven by frame
  const panShift = Math.sin(frame * 0.04 + camIndex * 1.6) * (w * 0.018);

  // Perspective floor lines matching shop geometry
  ctx.strokeStyle = 'rgba(34, 211, 238, 0.14)';
  ctx.lineWidth = Math.max(1, w * 0.004);
  for (let i = 1; i <= 4; i++) {
    const gy = y + h * (0.35 + i * 0.15);
    ctx.beginPath();
    ctx.moveTo(x, gy);
    ctx.lineTo(x + w, gy);
    ctx.stroke();
  }

  // Draw distinct recognizable shop interior silhouette per camera
  const cx = x + w * 0.5 + panShift;
  const cy = y + h * 0.56;
  if (camIndex === 0) {
    // CAM 01: Kasir
    ctx.fillStyle = '#1D355B';
    roundRect(ctx, cx - w * 0.34, cy - h * 0.06, w * 0.68, h * 0.28, 6);
    ctx.fill();
    ctx.fillStyle = '#B58A5E';
    ctx.fillRect(cx - w * 0.36, cy - h * 0.09, w * 0.72, h * 0.05);
    // Monitor on desk
    ctx.fillStyle = '#0B1324';
    ctx.fillRect(cx - w * 0.14, cy - h * 0.24, w * 0.22, h * 0.14);
    ctx.fillStyle = 'rgba(34, 211, 238, 0.65)';
    ctx.fillRect(cx - w * 0.12, cy - h * 0.22, w * 0.18, h * 0.1);
  } else if (camIndex === 1) {
    // CAM 02: Rak Barang
    for (let side = -1; side <= 1; side += 2) {
      const rx = cx + side * w * 0.24 - w * 0.13;
      ctx.fillStyle = '#1A3054';
      ctx.fillRect(rx, y + h * 0.22, w * 0.26, h * 0.62);
      for (let row = 0; row < 4; row++) {
        const sy = y + h * (0.3 + row * 0.13);
        ctx.fillStyle = '#9C734B';
        ctx.fillRect(rx + w * 0.015, sy, w * 0.23, h * 0.025);
        for (let b = 0; b < 3; b++) {
          ctx.fillStyle = (row + b) % 2 === 0 ? '#60A5FA' : '#F3ECE0';
          ctx.fillRect(
            rx + w * (0.03 + b * 0.072),
            sy - h * 0.07,
            w * 0.048,
            h * 0.068
          );
        }
      }
    }
    // Central aisle glow
    const aisleGrad = ctx.createRadialGradient(cx, cy + h * 0.15, 4, cx, cy + h * 0.15, w * 0.36);
    aisleGrad.addColorStop(0, 'rgba(34, 211, 238, 0.22)');
    aisleGrad.addColorStop(1, 'rgba(34, 211, 238, 0)');
    ctx.fillStyle = aisleGrad;
    ctx.fillRect(x, y, w, h);
  } else if (camIndex === 2) {
    // CAM 03: Pintu Depan
    ctx.fillStyle = '#182C4E';
    ctx.fillRect(cx - w * 0.22, y + h * 0.2, w * 0.44, h * 0.56);
    ctx.fillStyle = 'rgba(148, 214, 240, 0.25)';
    ctx.fillRect(cx - w * 0.18, y + h * 0.23, w * 0.36, h * 0.48);
    ctx.fillStyle = '#0B162C';
    ctx.fillRect(cx - w * 0.1, y + h * 0.78, w * 0.2, h * 0.08);
    // Street lamp warm spot outside
    const outGlow = ctx.createRadialGradient(cx + w * 0.1, y + h * 0.32, 2, cx + w * 0.1, y + h * 0.32, w * 0.3);
    outGlow.addColorStop(0, 'rgba(255, 190, 115, 0.38)');
    outGlow.addColorStop(1, 'rgba(255, 190, 115, 0)');
    ctx.fillStyle = outGlow;
    ctx.fillRect(x, y, w, h);
  } else {
    // CAM 04: Pintu Belakang
    ctx.fillStyle = '#162947';
    ctx.fillRect(cx - w * 0.18, y + h * 0.22, w * 0.36, h * 0.58);
    ctx.strokeStyle = 'rgba(52, 211, 153, 0.5)';
    ctx.lineWidth = Math.max(1.5, w * 0.005);
    ctx.strokeRect(cx - w * 0.18, y + h * 0.22, w * 0.36, h * 0.58);
    ctx.fillStyle = '#0F1B30';
    ctx.fillRect(cx - w * 0.26, y + h * 0.8, w * 0.52, h * 0.1);
  }

  // Subtle moving scanline
  const scanY = y + (((frame * 4 + camIndex * 40) % Math.max(1, h)));
  ctx.fillStyle = 'rgba(103, 232, 249, 0.08)';
  ctx.fillRect(x, scanY, w, Math.max(3, h * 0.025));

  // Corner reticle brackets
  const bLen = Math.min(w, h) * 0.09;
  const pad = Math.min(w, h) * 0.045;
  ctx.strokeStyle = 'rgba(34, 211, 238, 0.55)';
  ctx.lineWidth = Math.max(1.5, w * 0.005);
  [
    [x + pad, y + pad, 1, 1],
    [x + w - pad, y + pad, -1, 1],
    [x + pad, y + h - pad, 1, -1],
    [x + w - pad, y + h - pad, -1, -1],
  ].forEach(([bx, by, sx, sy]) => {
    ctx.beginPath();
    ctx.moveTo(bx + sx * bLen, by);
    ctx.lineTo(bx, by);
    ctx.lineTo(bx, by + sy * bLen);
    ctx.stroke();
  });

  // Top-left label pill
  const labelH = Math.max(22, h * 0.13);
  const fontSize = Math.max(12, Math.round(labelH * 0.54));
  ctx.fillStyle = 'rgba(7, 15, 32, 0.82)';
  roundRect(ctx, x + pad, y + pad, w * 0.58, labelH, labelH * 0.3);
  ctx.fill();

  const dotBlink = Math.sin(frame * 0.25 + camIndex) > -0.2 ? 1 : 0.35;
  ctx.fillStyle = `rgba(239, 68, 68, ${dotBlink})`;
  ctx.beginPath();
  ctx.arc(x + pad + labelH * 0.48, y + pad + labelH * 0.5, labelH * 0.18, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = P.white;
  ctx.font = `700 ${fontSize}px ${FONT_HEAD}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + pad + labelH * 0.82, y + pad + labelH * 0.52);

  // Bottom-right timestamp
  ctx.fillStyle = 'rgba(7, 15, 32, 0.8)';
  const tw = w * 0.38;
  roundRect(ctx, x + w - pad - tw, y + h - pad - labelH * 0.88, tw, labelH * 0.88, 6);
  ctx.fill();
  ctx.fillStyle = '#BAE6FD';
  ctx.font = `700 ${Math.max(11, Math.round(fontSize * 0.9))}px ${FONT_MONO}`;
  ctx.textAlign = 'center';
  ctx.fillText(timeText, x + w - pad - tw * 0.5, y + h - pad - labelH * 0.42);

  ctx.restore();
}

export function drawCashierNvrScreen(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  frame: number,
  scrubT: number
) {
  ctx.fillStyle = '#070F20';
  ctx.fillRect(0, 0, W, H);

  // Header bar
  ctx.fillStyle = P.navy;
  ctx.fillRect(0, 0, W, 68);
  ctx.fillStyle = P.cyan;
  ctx.fillRect(0, 66, W, 2);

  ctx.fillStyle = P.orange;
  roundRect(ctx, 22, 16, 36, 36, 9);
  ctx.fill();
  ctx.fillStyle = P.white;
  ctx.beginPath();
  ctx.arc(40, 34, 8, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = P.white;
  ctx.font = `800 24px ${FONT_HEAD}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('MOHEF CCTV • REKAMAN NVR', 72, 35);

  // Playback status badge
  const isScrubbing = scrubT > 0.02 && scrubT < 0.98;
  ctx.fillStyle = isScrubbing ? 'rgba(249, 115, 22, 0.22)' : 'rgba(16, 185, 129, 0.2)';
  roundRect(ctx, W - 260, 16, 236, 36, 18);
  ctx.fill();
  ctx.strokeStyle = isScrubbing ? P.orangeBright : P.emeraldBright;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = isScrubbing ? '#FED7AA' : '#A7F3D0';
  ctx.font = `700 17px ${FONT_HEAD}`;
  ctx.textAlign = 'center';
  ctx.fillText(isScrubbing ? '<< PUTAR MUNDUR' : 'TERSIMPAN • 4 CH', W - 142, 35);

  // Timeline clock scrubbing backward from 02:14:20 to 23:42:10
  const startSec = 2 * 3600 + 14 * 60 + 20;
  const targetSec = -18 * 60 + 10; // 23:41:50 previous night
  const currentSec = startSec + (targetSec - startSec) * scrubT + frame / 30;
  const clockStr = formatClock(currentSec);

  // 2x2 CCTV Camera Grid
  const padX = 24;
  const gap = 14;
  const gridTop = 84;
  const cellW = (W - padX * 2 - gap) / 2;
  const cellH = 194;
  const camLabels = [
    'CAM 01 • KASIR',
    'CAM 02 • RAK BARANG',
    'CAM 03 • PINTU DEPAN',
    'CAM 04 • PINTU BELAKANG',
  ];

  // Shift internal camera animation backward during scrub for realistic rewind feel
  const camAnimFrame = frame - scrubT * 95;
  for (let idx = 0; idx < 4; idx++) {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const cx = padX + col * (cellW + gap);
    const cy = gridTop + row * (cellH + gap);

    drawCctvFeedScene(ctx, idx, cx, cy, cellW, cellH, camAnimFrame, camLabels[idx], clockStr);

    ctx.strokeStyle = 'rgba(34, 211, 238, 0.35)';
    ctx.lineWidth = 2;
    roundRect(ctx, cx, cy, cellW, cellH, 12);
    ctx.stroke();
  }

  // Bottom Timeline Scrubber Panel
  const barTop = 502;
  ctx.fillStyle = '#0D1B35';
  roundRect(ctx, 24, barTop, W - 48, 118, 16);
  ctx.fill();
  ctx.strokeStyle = '#223B66';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = P.slateLight;
  ctx.font = `700 16px ${FONT_HEAD}`;
  ctx.textAlign = 'left';
  ctx.fillText('GARIS WAKTU REKAMAN (24 JAM)', 44, barTop + 24);

  ctx.fillStyle = P.orangeBright;
  ctx.font = `800 18px ${FONT_MONO}`;
  ctx.textAlign = 'right';
  ctx.fillText(clockStr, W - 44, barTop + 24);

  // Timeline track
  const trackX = 46;
  const trackW = W - 92;
  const trackY = barTop + 56;
  const trackH = 22;

  ctx.fillStyle = '#16294A';
  roundRect(ctx, trackX, trackY, trackW, trackH, 8);
  ctx.fill();

  // Recorded cyan continuous segments
  ctx.fillStyle = 'rgba(6, 182, 212, 0.65)';
  roundRect(ctx, trackX + 8, trackY + 4, trackW - 16, trackH - 8, 5);
  ctx.fill();

  // Event ticks along timeline
  [0.18, 0.36, 0.54, 0.72, 0.85].forEach((pos) => {
    ctx.fillStyle = P.emeraldBright;
    ctx.fillRect(trackX + trackW * pos, trackY + 2, 5, trackH - 4);
  });

  // Hour labels below track
  const hours = ['20:00', '21:00', '22:00', '23:00', '00:00', '01:00', '02:00'];
  ctx.fillStyle = P.slateLight;
  ctx.font = `600 14px ${FONT_MONO}`;
  ctx.textAlign = 'center';
  hours.forEach((h, i) => {
    const hx = trackX + (i / (hours.length - 1)) * trackW;
    ctx.fillRect(hx - 1, trackY + trackH + 3, 2, 5);
    ctx.fillText(h, hx, trackY + trackH + 20);
  });

  // Scrubbing playhead moving backward from 0.86 -> 0.42
  const playheadNorm = 0.86 - 0.44 * scrubT;
  const playX = trackX + playheadNorm * trackW;

  // Highlighted scrub range trail
  if (scrubT > 0.01) {
    ctx.fillStyle = 'rgba(249, 115, 22, 0.32)';
    ctx.fillRect(playX, trackY + 2, trackX + 0.86 * trackW - playX, trackH - 4);
  }

  // Playhead vertical line + glowing orange knob
  ctx.strokeStyle = P.orangeBright;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(playX, trackY - 10);
  ctx.lineTo(playX, trackY + trackH + 8);
  ctx.stroke();

  ctx.fillStyle = P.orange;
  ctx.beginPath();
  ctx.arc(playX, trackY + trackH / 2, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = P.white;
  ctx.lineWidth = 3;
  ctx.stroke();
}

export function drawPhoneCctvAppScreen(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  frame: number,
  expandT: number
) {
  ctx.fillStyle = '#070F20';
  ctx.fillRect(0, 0, W, H);

  const g1 = ctx.createRadialGradient(W * 0.5, 220, 20, W * 0.5, 220, 480);
  g1.addColorStop(0, 'rgba(6, 182, 212, 0.2)');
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
  roundRect(ctx, 42, 132, 82, 82, 20);
  ctx.fill();
  ctx.strokeStyle = P.white;
  ctx.lineWidth = 6;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(62, 190);
  ctx.lineTo(62, 162);
  ctx.lineTo(83, 148);
  ctx.lineTo(104, 162);
  ctx.lineTo(104, 190);
  ctx.closePath();
  ctx.stroke();

  ctx.fillStyle = P.white;
  ctx.font = `800 34px ${FONT_HEAD}`;
  ctx.textAlign = 'left';
  ctx.fillText('Pantau Toko Langsung', 142, 160);
  ctx.fillStyle = P.cyanBright;
  ctx.font = `700 22px ${FONT_HEAD}`;
  ctx.fillText('TOKO USAHA • 4 KAMERA AKTIF', 142, 198);

  // LIVE badge
  ctx.fillStyle = 'rgba(16, 185, 129, 0.2)';
  roundRect(ctx, 578, 145, 148, 50, 25);
  ctx.fill();
  ctx.strokeStyle = P.emeraldBright;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = P.emeraldBright;
  ctx.beginPath();
  ctx.arc(608, 170, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#A7F3D0';
  ctx.font = `800 23px ${FONT_HEAD}`;
  ctx.fillText('LIVE', 628, 172);

  const liveClock = formatClock(21 * 3600 + 42 * 60 + frame / 30);

  // Grid positions (2x2)
  const tiles = [
    { idx: 0, label: 'CAM 01 • KASIR', x: 42, y: 270, w: 330, h: 370 },
    { idx: 1, label: 'CAM 02 • RAK BARANG', x: 396, y: 270, w: 330, h: 370 },
    { idx: 2, label: 'CAM 03 • PINTU DEPAN', x: 42, y: 666, w: 330, h: 370 },
    { idx: 3, label: 'CAM 04 • PINTU BELAKANG', x: 396, y: 666, w: 330, h: 370 },
  ];

  // Draw non-selected tiles fading out as expandT increases
  const gridOpacity = Math.max(0, 1 - expandT * 1.4);
  if (gridOpacity > 0.01) {
    ctx.save();
    ctx.globalAlpha = gridOpacity;
    tiles.forEach((t) => {
      if (t.idx === 1) return;
      drawCctvFeedScene(ctx, t.idx, t.x, t.y, t.w, t.h, frame, t.label, liveClock);
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.4)';
      ctx.lineWidth = 3;
      roundRect(ctx, t.x, t.y, t.w, t.h, 14);
      ctx.stroke();
    });

    // Bottom info card in grid mode
    ctx.fillStyle = '#0D1B34';
    roundRect(ctx, 42, 1072, 684, 200, 26);
    ctx.fill();
    ctx.strokeStyle = '#243B64';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.fillStyle = P.white;
    ctx.font = `800 30px ${FONT_HEAD}`;
    ctx.fillText('Ketuk Kamera untuk Perbesar', 74, 1142);
    ctx.fillStyle = '#BAE6FD';
    ctx.font = `600 23px ${FONT_HEAD}`;
    ctx.fillText('Semua sudut terpantau real-time dari HP', 74, 1196);
    ctx.restore();
  }

  // Expanded controls & quick switcher below when expandT > 0.1
  if (expandT > 0.1) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, (expandT - 0.1) * 1.25);

    ctx.fillStyle = '#0D1B34';
    roundRect(ctx, 42, 1014, 684, 148, 24);
    ctx.fill();
    ctx.strokeStyle = P.cyan;
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.fillStyle = P.white;
    ctx.font = `800 30px ${FONT_HEAD}`;
    ctx.textAlign = 'left';
    ctx.fillText('CAM 02 • RAK BARANG (HD)', 72, 1064);
    ctx.fillStyle = '#A7F3D0';
    ctx.font = `600 22px ${FONT_HEAD}`;
    ctx.fillText('Rekaman Otomatis Aktif • Koneksi Stabil', 72, 1112);

    // Quick switch thumbnails row
    const miniLabels = ['CAM 01', 'CAM 03', 'CAM 04'];
    const miniIdxs = [0, 2, 3];
    miniIdxs.forEach((mIdx, i) => {
      const mx = 42 + i * 234;
      const my = 1190;
      drawCctvFeedScene(ctx, mIdx, mx, my, 216, 175, frame, miniLabels[i], liveClock);
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
      ctx.lineWidth = 2;
      roundRect(ctx, mx, my, 216, 175, 12);
      ctx.stroke();
    });

    ctx.restore();
  }

  // Selected tile (CAM 02) smoothly expands from top-right slot to full main viewer
  const sel = tiles[1];
  const ex = sel.x + (42 - sel.x) * expandT;
  const ey = sel.y + (258 - sel.y) * expandT;
  const ew = sel.w + (684 - sel.w) * expandT;
  const eh = sel.h + (726 - sel.h) * expandT;

  drawCctvFeedScene(
    ctx,
    1,
    ex,
    ey,
    ew,
    eh,
    frame,
    expandT > 0.35 ? 'CAM 02 • RAK BARANG • HD' : sel.label,
    liveClock,
    expandT > 0.5
  );

  ctx.strokeStyle = expandT > 0.2 ? P.cyanBright : P.orangeBright;
  ctx.lineWidth = 4;
  roundRect(ctx, ex, ey, ew, eh, expandT > 0.4 ? 24 : 14);
  ctx.stroke();

  // Home indicator bar
  ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
  roundRect(ctx, W / 2 - 120, H - 38, 240, 10, 5);
  ctx.fill();
}
