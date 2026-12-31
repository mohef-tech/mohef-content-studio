import { CCTV_FONTS as F, CCTV_PALETTE as P } from '../../09-cctv/timeline';
import {
  BookingChannel,
  CHANNEL_STYLE,
  drawGameplayScreen,
  roundRect,
} from './RentalScreensCanvas';
import { PHONE_H, PHONE_W, TABLET_H, TABLET_W } from './Scene2ScreensCanvas';

export { PHONE_H, PHONE_W, TABLET_H, TABLET_W };

const TIME_SLOTS = ['18:00', '18:30', '19:00', '19:30', '20:00', '20:30', '21:00', '21:30'];

interface BaseSlot {
  unit: number;
  startSlot: number;
  span: number;
  channel: BookingChannel;
  tag: string;
}

// Continues Scene 3's exact packed calendar; Unit 4 21:00–22:00 starts empty (same type as Unit 5: Kursi)
const BASE_BOOKINGS: BaseSlot[] = [
  { unit: 0, startSlot: 0, span: 2, channel: 'online', tag: 'DP Lunas' },
  { unit: 0, startSlot: 2, span: 2, channel: 'datang', tag: 'Main' },
  { unit: 0, startSlot: 4, span: 2, channel: 'chat', tag: 'Booking' },
  { unit: 0, startSlot: 6, span: 2, channel: 'online', tag: 'DP Lunas' },

  { unit: 1, startSlot: 0, span: 2, channel: 'chat', tag: 'DP Lunas' },
  { unit: 1, startSlot: 2, span: 2, channel: 'online', tag: 'Main' },
  { unit: 1, startSlot: 4, span: 1, channel: 'datang', tag: 'Datang' },
  { unit: 1, startSlot: 5, span: 3, channel: 'online', tag: 'Booking' },

  { unit: 2, startSlot: 0, span: 1, channel: 'datang', tag: 'Datang' },
  { unit: 2, startSlot: 1, span: 3, channel: 'online', tag: 'Main' },
  { unit: 2, startSlot: 4, span: 2, channel: 'online', tag: 'DP Lunas' },
  { unit: 2, startSlot: 6, span: 2, channel: 'chat', tag: 'Booking' },

  // Unit 4 (index 3, Kursi): 20:00–21:00 is BK-204; 21:00–22:00 starts empty
  { unit: 3, startSlot: 0, span: 2, channel: 'online', tag: 'DP Lunas' },
  { unit: 3, startSlot: 2, span: 2, channel: 'chat', tag: 'Main' },
  { unit: 3, startSlot: 4, span: 2, channel: 'online', tag: 'BK-204 • DP Lunas' },

  // Unit 5 (index 4, Kursi): 20:00–21:00 is BK-208; 21:00–22:00 is BK-211 (handled dynamically)
  { unit: 4, startSlot: 0, span: 2, channel: 'datang', tag: 'Datang' },
  { unit: 4, startSlot: 2, span: 2, channel: 'online', tag: 'Main' },

  // Unit 6 (index 5, Sofa): 20:00–21:00 is BK-206
  { unit: 5, startSlot: 0, span: 3, channel: 'chat', tag: 'DP Lunas' },
  { unit: 5, startSlot: 3, span: 1, channel: 'online', tag: 'Main' },
  { unit: 5, startSlot: 4, span: 2, channel: 'datang', tag: 'BK-206 • DP Lunas' },
  { unit: 5, startSlot: 6, span: 2, channel: 'chat', tag: 'Booking' },

  { unit: 6, startSlot: 0, span: 2, channel: 'online', tag: 'Booking' },
  { unit: 6, startSlot: 2, span: 2, channel: 'datang', tag: 'Main' },
  { unit: 6, startSlot: 4, span: 2, channel: 'online', tag: 'DP Lunas' },
  { unit: 6, startSlot: 6, span: 2, channel: 'chat', tag: 'Booking' },

  { unit: 7, startSlot: 0, span: 2, channel: 'chat', tag: 'DP Lunas' },
  { unit: 7, startSlot: 2, span: 2, channel: 'online', tag: 'Main' },
  { unit: 7, startSlot: 4, span: 2, channel: 'datang', tag: 'Datang' },
  { unit: 7, startSlot: 6, span: 2, channel: 'online', tag: 'Booking' },
];

export function drawUnit5TvCanvas(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  frame: number,
  powerOnProgress: number
): void {
  if (powerOnProgress < 0.18) {
    // Crisp standby ready screen before Mulai Main
    ctx.fillStyle = '#071124';
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = 'rgba(251, 146, 60, 0.5)';
    ctx.lineWidth = 4;
    roundRect(ctx, 18, 18, w - 36, h - 36, 16);
    ctx.stroke();

    ctx.fillStyle = '#FB923C';
    roundRect(ctx, w / 2 - 74, 58, 148, 38, 19);
    ctx.fill();
    ctx.fillStyle = '#071124';
    ctx.font = `800 20px ${F.heading}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('UNIT 5', w / 2, 78);

    ctx.fillStyle = P.white;
    ctx.font = `800 30px ${F.heading}`;
    ctx.fillText('SIAP MAIN • BK-208', w / 2, h * 0.5);

    ctx.fillStyle = '#94A3B8';
    ctx.font = `600 18px ${F.body}`;
    ctx.fillText('Menunggu mulai main di kasir', w / 2, h * 0.68);
    return;
  }

  // Smooth crisp power-on expansion into live gameplay (variant 1 matches Unit 5)
  drawGameplayScreen(ctx, w, h, 1, frame + 60);

  if (powerOnProgress < 0.98) {
    const cover = 1 - (powerOnProgress - 0.18) / 0.8;
    ctx.save();
    ctx.fillStyle = `rgba(7, 17, 36, ${(cover * 0.9).toFixed(2)})`;
    ctx.fillRect(0, 0, w, h);

    // Subtle crisp green/cyan active badge as game starts
    ctx.fillStyle = '#10B981';
    roundRect(ctx, w / 2 - 124, h / 2 - 26, 248, 52, 16);
    ctx.fill();
    ctx.fillStyle = '#042119';
    ctx.font = `800 24px ${F.heading}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('UNIT 5 MENYALA', w / 2, h / 2 + 1);
    ctx.restore();
  } else {
    // Small unobtrusive HUD tag in top-right corner of gameplay
    ctx.fillStyle = 'rgba(7, 17, 36, 0.82)';
    roundRect(ctx, w - 164, 14, 148, 34, 10);
    ctx.fill();
    ctx.strokeStyle = '#34D399';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#34D399';
    ctx.beginPath();
    ctx.arc(w - 144, 31, 5.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = P.white;
    ctx.font = `800 16px ${F.heading}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('UNIT 5 MAIN', w - 132, 32);
  }
}

export interface Scene4ScheduleBoardParams {
  frame: number;
  scene3Fade: number; // 1 -> 0 fade-out of Scene 3 closing callout
  playProgress: number; // 0..1 Mulai Main clicked -> Unit 5 active timer running
  elapsedSeconds: number; // running play seconds shown on Unit 5
  extendProgress: number; // 0..1 Unit 5 BK-208 stretches 20:00–21:00 -> 20:00–22:00
  moveProgress: number; // 0..1 BK-211 moves from Unit 5 21:00 to Unit 4 21:00
  shoot2Focus: number; // 0..1 subtle Shoot 2 status card on top-left (past slots)
}

export function drawScene4ScheduleBoardCanvas(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  params: Scene4ScheduleBoardParams
): void {
  const {
    frame,
    scene3Fade,
    playProgress,
    elapsedSeconds,
    extendProgress,
    moveProgress,
    shoot2Focus,
  } = params;

  ctx.fillStyle = '#071124';
  ctx.fillRect(0, 0, w, h);

  const bgGlow = ctx.createRadialGradient(w * 0.5, 90, 40, w * 0.5, 220, w * 0.62);
  bgGlow.addColorStop(0, 'rgba(34, 211, 238, 0.12)');
  bgGlow.addColorStop(0.55, 'rgba(17, 34, 64, 0.08)');
  bgGlow.addColorStop(1, 'rgba(7, 17, 36, 0)');
  ctx.fillStyle = bgGlow;
  ctx.fillRect(0, 0, w, h);

  // Header Bar
  ctx.fillStyle = '#0D1C38';
  ctx.fillRect(0, 0, w, 134);
  ctx.fillStyle = 'rgba(34, 211, 238, 0.32)';
  ctx.fillRect(0, 132, w, 3);

  ctx.fillStyle = P.orange;
  roundRect(ctx, 44, 34, 66, 66, 16);
  ctx.fill();
  ctx.fillStyle = P.white;
  ctx.font = `800 34px ${F.heading}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('PS', 77, 68);

  ctx.fillStyle = P.white;
  ctx.font = `800 44px ${F.heading}`;
  ctx.textAlign = 'left';
  ctx.fillText('JADWAL BOOKING RENTAL PS', 132, 54);

  ctx.fillStyle = '#93C5FD';
  ctx.font = `600 24px ${F.body}`;
  ctx.fillText('8 Unit Aktif  •  Slot per 30 Menit  •  Malam Ini', 132, 96);

  // Right clock pill
  ctx.fillStyle = '#12264A';
  roundRect(ctx, w - 348, 34, 304, 66, 18);
  ctx.fill();
  ctx.strokeStyle = 'rgba(52, 211, 153, 0.65)';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  const pulse = 0.7 + 0.3 * Math.sin(frame * 0.14);
  ctx.fillStyle = `rgba(52, 211, 153, ${pulse.toFixed(2)})`;
  ctx.beginPath();
  ctx.arc(w - 310, 67, 10, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = P.white;
  ctx.font = `800 30px ${F.heading}`;
  ctx.textAlign = 'left';
  ctx.fillText('20:06 WIB', w - 284, 68);

  // Legend Strip + BENTROK: 0
  const legendY = 154;
  const legendH = 78;
  ctx.fillStyle = '#0B1830';
  roundRect(ctx, 40, legendY, w - 80, legendH, 18);
  ctx.fill();
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.28)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#CBD5E1';
  ctx.font = `800 24px ${F.heading}`;
  ctx.textAlign = 'left';
  ctx.fillText('3 JALUR BOOKING:', 64, legendY + legendH / 2);

  const pillSpecs = [
    { key: 'online' as BookingChannel, x: 326, w: 204 },
    { key: 'chat' as BookingChannel, x: 548, w: 184 },
    { key: 'datang' as BookingChannel, x: 750, w: 332 },
  ];

  pillSpecs.forEach((spec) => {
    const st = CHANNEL_STYLE[spec.key];
    ctx.fillStyle = st.fill;
    roundRect(ctx, spec.x, legendY + 13, spec.w, 52, 26);
    ctx.fill();
    ctx.strokeStyle = st.border;
    ctx.lineWidth = 2.4;
    ctx.stroke();

    ctx.fillStyle = st.border;
    ctx.beginPath();
    ctx.arc(spec.x + 26, legendY + 39, 9, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = P.white;
    ctx.font = `800 26px ${F.heading}`;
    ctx.textAlign = 'left';
    ctx.fillText(st.label, spec.x + 48, legendY + 40);
  });

  const badgeX = w - 364;
  ctx.fillStyle = '#063B2D';
  roundRect(ctx, badgeX, legendY + 9, 306, 60, 16);
  ctx.fill();
  ctx.strokeStyle = '#34D399';
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.fillStyle = '#A7F3D0';
  ctx.font = `800 25px ${F.heading}`;
  ctx.textAlign = 'left';
  ctx.fillText('BENTROK:', badgeX + 24, legendY + 40);

  ctx.fillStyle = '#34D399';
  ctx.font = `800 42px ${F.heading}`;
  ctx.textAlign = 'right';
  ctx.fillText('0', badgeX + 280, legendY + 40);

  // Grid Coordinates
  const gridLeft = 40;
  const gridRight = w - 40;
  const unitColW = 152;
  const slotsLeft = gridLeft + unitColW;
  const slotsW = gridRight - slotsLeft;
  const colW = slotsW / TIME_SLOTS.length;

  const headerY = 250;
  const headerH = 52;
  const rowStartY = headerY + headerH + 8;
  const rowH = 91;
  const rowGap = 7;

  // Time Header Row
  ctx.fillStyle = '#0D1C36';
  roundRect(ctx, gridLeft, headerY, gridRight - gridLeft, headerH, 12);
  ctx.fill();

  ctx.fillStyle = '#94A3B8';
  ctx.font = `700 22px ${F.heading}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('UNIT', gridLeft + unitColW / 2, headerY + headerH / 2);

  TIME_SLOTS.forEach((time, colIdx) => {
    const cx = slotsLeft + colIdx * colW + colW / 2;
    const isActiveWindow = colIdx >= 4;
    if (isActiveWindow) {
      ctx.fillStyle = colIdx <= 5 ? 'rgba(34, 211, 238, 0.14)' : 'rgba(52, 211, 153, 0.1)';
      roundRect(ctx, slotsLeft + colIdx * colW + 4, headerY + 6, colW - 8, headerH - 12, 8);
      ctx.fill();
    }
    ctx.fillStyle = colIdx <= 5 && colIdx >= 4 ? '#22D3EE' : colIdx >= 6 ? '#A7F3D0' : '#E2E8F0';
    ctx.font = `800 25px ${F.heading}`;
    ctx.fillText(time, cx, headerY + headerH / 2);
  });

  // Unit Rows
  for (let u = 0; u < 8; u++) {
    const ry = rowStartY + u * (rowH + rowGap);
    ctx.fillStyle = u % 2 === 0 ? '#0B172E' : '#0E1C36';
    roundRect(ctx, gridLeft, ry, gridRight - gridLeft, rowH, 12);
    ctx.fill();

    const isFocusUnit = u === 4 || (shoot2Focus > 0.15 && u === 3);
    ctx.fillStyle = isFocusUnit ? '#1B3A6B' : '#13274B';
    roundRect(ctx, gridLeft + 6, ry + 6, unitColW - 14, rowH - 12, 10);
    ctx.fill();

    ctx.fillStyle = P.white;
    ctx.font = `800 26px ${F.heading}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`Unit ${u + 1}`, gridLeft + unitColW / 2 - 1, ry + (u === 3 || u === 4 ? rowH * 0.36 : rowH / 2));

    if (u === 3 || u === 4) {
      ctx.fillStyle = '#93C5FD';
      ctx.font = `700 15px ${F.body}`;
      ctx.fillText('Kursi • Setipe', gridLeft + unitColW / 2 - 1, ry + rowH * 0.72);
    }

    ctx.strokeStyle = 'rgba(148, 163, 184, 0.12)';
    ctx.lineWidth = 1.5;
    for (let c = 1; c < TIME_SLOTS.length; c++) {
      const vx = slotsLeft + c * colW;
      ctx.beginPath();
      ctx.moveTo(vx, ry + 8);
      ctx.lineTo(vx, ry + rowH - 8);
      ctx.stroke();
    }
  }

  // Empty destination indicator on Unit 4 (index 3) 21:00–22:00 before BK-211 settles there
  if (moveProgress < 0.95) {
    const ry = rowStartY + 3 * (rowH + rowGap);
    const bx = slotsLeft + 6 * colW + 6;
    const bw = 2 * colW - 12;
    const by = ry + 8;
    const bh = rowH - 16;

    ctx.save();
    ctx.globalAlpha = 1 - moveProgress;
    ctx.setLineDash([10, 8]);
    ctx.strokeStyle =
      extendProgress > 0.2 ? 'rgba(52, 211, 153, 0.85)' : 'rgba(148, 163, 184, 0.45)';
    ctx.lineWidth = extendProgress > 0.2 ? 3.5 : 2.5;
    roundRect(ctx, bx, by, bw, bh, 12);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = extendProgress > 0.2 ? '#34D399' : 'rgba(148, 163, 184, 0.75)';
    ctx.font = `700 20px ${F.body}`;
    ctx.textAlign = 'center';
    ctx.fillText(
      extendProgress > 0.2 ? 'Kosong • Unit Setipe' : 'Slot 21:00 Kosong',
      bx + bw / 2,
      by + bh / 2
    );
    ctx.restore();
  }

  // Base static bookings
  const dimOthers = shoot2Focus * 0.22;
  BASE_BOOKINGS.forEach((b) => {
    const st = CHANNEL_STYLE[b.channel];
    const ry = rowStartY + b.unit * (rowH + rowGap);
    const bx = slotsLeft + b.startSlot * colW + 6;
    const bw = b.span * colW - 12;
    const by = ry + 8;
    const bh = rowH - 16;

    ctx.save();
    ctx.globalAlpha = 0.88 - dimOthers;

    ctx.fillStyle = st.fill;
    roundRect(ctx, bx, by, bw, bh, 12);
    ctx.fill();

    ctx.fillStyle = st.border;
    roundRect(ctx, bx, by, 10, bh, 5);
    ctx.fill();

    ctx.strokeStyle = st.border;
    ctx.lineWidth = 2;
    roundRect(ctx, bx, by, bw, bh, 12);
    ctx.stroke();

    ctx.fillStyle = P.white;
    ctx.font = `800 24px ${F.heading}`;
    ctx.textAlign = 'left';
    ctx.fillText(st.short, bx + 22, by + bh * 0.36);

    ctx.fillStyle = st.text;
    ctx.font = `600 18px ${F.body}`;
    ctx.fillText(b.tag, bx + 22, by + bh * 0.72);
    ctx.restore();
  });

  // UNIT 5 (row 4) 20:00–21:00 -> stretches smoothly to 20:00–22:00 (BK-208)
  {
    const st = CHANNEL_STYLE.online;
    const ry = rowStartY + 4 * (rowH + rowGap);
    const bx = slotsLeft + 4 * colW + 6;
    const baseW = 2 * colW - 12;
    const extendedW = 4 * colW - 12;
    const bw = baseW + (extendedW - baseW) * extendProgress;
    const by = ry + 8;
    const bh = rowH - 16;

    const isPlaying = playProgress > 0.15;
    const secStr = String(Math.max(1, elapsedSeconds)).padStart(2, '0');

    ctx.save();
    ctx.fillStyle = isPlaying ? '#083A33' : st.fill;
    roundRect(ctx, bx, by, bw, bh, 12);
    ctx.fill();

    ctx.fillStyle = isPlaying ? '#34D399' : st.border;
    roundRect(ctx, bx, by, 12, bh, 6);
    ctx.fill();

    ctx.strokeStyle = isPlaying ? '#34D399' : st.border;
    ctx.lineWidth = isPlaying ? 4.5 : 3.2;
    roundRect(ctx, bx, by, bw, bh, 12);
    ctx.stroke();

    ctx.fillStyle = P.white;
    ctx.font = `800 25px ${F.heading}`;
    ctx.textAlign = 'left';
    ctx.fillText(
      extendProgress > 0.45
        ? 'BK-208 • Sedang Main • +1 Jam'
        : isPlaying
          ? 'BK-208 • Sedang Main'
          : 'Online • BK-208',
      bx + 24,
      by + bh * 0.35
    );

    ctx.fillStyle = isPlaying ? '#A7F3D0' : st.text;
    ctx.font = `700 19px ${F.body}`;
    ctx.fillText(
      extendProgress > 0.45
        ? `20:00 – 22:00 • Waktu main 00:${secStr}`
        : isPlaying
          ? `Waktu main tercatat • 00:${secStr}`
          : 'Pelanggan baru • DP Lunas',
      bx + 24,
      by + bh * 0.72
    );

    if (isPlaying) {
      const dotAlpha = 0.65 + 0.35 * Math.sin(frame * 0.25);
      ctx.fillStyle = `rgba(52, 211, 153, ${dotAlpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(bx + bw - 26, by + bh / 2, 10, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // MOVING BOOKING BK-211 (starts at Unit 5 21:00–22:00 -> lifts cleanly during extend -> snaps to Unit 4 21:00–22:00)
  {
    const st = CHANNEL_STYLE.online;
    const row5Y = rowStartY + 4 * (rowH + rowGap);
    const row4Y = rowStartY + 3 * (rowH + rowGap);
    const bx = slotsLeft + 6 * colW + 6;
    const bw = 2 * colW - 12;
    const bh = rowH - 16;

    // Lift slightly above row 4..5 seam while extendProgress is active so zero overlap ever happens, then settle cleanly in row 4
    const preLift = extendProgress * (1 - moveProgress);
    const currY =
      row5Y + 8 + (row4Y - row5Y) * moveProgress - preLift * (rowH * 0.58);
    const scale = 1 + preLift * 0.03 + Math.sin(moveProgress * Math.PI) * 0.04;

    ctx.save();
    const cx = bx + bw / 2;
    const cy = currY + bh / 2;
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    ctx.translate(-cx, -cy);

    ctx.fillStyle = moveProgress > 0.5 ? '#1B3A5C' : st.fill;
    roundRect(ctx, bx, currY, bw, bh, 12);
    ctx.fill();

    const accent = moveProgress > 0.35 || preLift > 0.2 ? '#FB923C' : st.border;
    ctx.fillStyle = accent;
    roundRect(ctx, bx, currY, 12, bh, 6);
    ctx.fill();

    ctx.strokeStyle = moveProgress > 0.85 ? '#34D399' : accent;
    ctx.lineWidth = moveProgress > 0.1 || preLift > 0.1 ? 4.2 : 2.5;
    roundRect(ctx, bx, currY, bw, bh, 12);
    ctx.stroke();

    ctx.fillStyle = P.white;
    ctx.font = `800 24px ${F.heading}`;
    ctx.textAlign = 'left';
    ctx.fillText(
      moveProgress > 0.55
        ? 'BK-211 • Pindah Unit'
        : preLift > 0.2
          ? 'BK-211 • Pindah ke Unit 4'
          : 'Online • BK-211',
      bx + 24,
      currY + bh * 0.35
    );

    ctx.fillStyle = moveProgress > 0.55 ? '#FDE68A' : st.text;
    ctx.font = `700 18px ${F.body}`;
    ctx.fillText(
      moveProgress > 0.55
        ? 'Unit 5 → Unit 4 (Setipe)'
        : preLift > 0.2
          ? 'Menggeser ke unit setipe'
          : 'Booking 21:00 – 22:00',
      bx + 24,
      currY + bh * 0.72
    );
    ctx.restore();
  }

  // Current Time Line at 20:06
  const nowX = slotsLeft + 4 * colW + colW * 0.2;
  ctx.strokeStyle = 'rgba(34, 211, 238, 0.75)';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(nowX, headerY + headerH);
  ctx.lineTo(nowX, rowStartY + 8 * (rowH + rowGap) - rowGap);
  ctx.stroke();

  // Shoot 2 Clear Summary Card placed on top-left past slots (18:00–19:30, Units 1–3) so ALL 20:00–22:00 slots stay 100% visible!
  if (shoot2Focus > 0.02) {
    const popX = slotsLeft + 8;
    const popW = 3.85 * colW;
    const popY = rowStartY + 6;
    const popH = 2.65 * rowH;

    ctx.save();
    ctx.globalAlpha = shoot2Focus;

    ctx.fillStyle = 'rgba(7, 17, 36, 0.96)';
    roundRect(ctx, popX, popY, popW, popH, 20);
    ctx.fill();
    ctx.strokeStyle = moveProgress > 0.65 ? '#34D399' : '#22D3EE';
    ctx.lineWidth = 3.5;
    ctx.stroke();

    ctx.fillStyle = moveProgress > 0.65 ? '#34D399' : '#22D3EE';
    ctx.font = `800 21px ${F.heading}`;
    ctx.textAlign = 'left';
    ctx.fillText(
      moveProgress > 0.65 ? 'KALENDER MENYESUAIKAN' : 'TAMBAH DURASI',
      popX + 24,
      popY + 38
    );

    ctx.fillStyle = P.white;
    ctx.font = `800 32px ${F.heading}`;
    ctx.fillText(
      moveProgress > 0.65
        ? 'Tambah durasi & pindah unit'
        : 'Unit 5 tambah durasi +1 Jam',
      popX + 24,
      popY + 86
    );

    ctx.fillStyle = '#A7F3D0';
    ctx.font = `700 22px ${F.body}`;
    ctx.fillText('• Unit 5 (BK-208): 20:00 – 22:00', popX + 24, popY + 142);

    ctx.fillStyle = moveProgress > 0.45 ? '#FDE68A' : '#CBD5E1';
    ctx.fillText(
      moveProgress > 0.45
        ? '• BK-211 pindah ke Unit 4 (Setipe)'
        : '• BK-211 antre pindah ke Unit 4',
      popX + 24,
      popY + 182
    );

    ctx.fillStyle = '#34D399';
    ctx.font = `800 22px ${F.heading}`;
    ctx.fillText('Tanpa tumpang tindih • Bentrok: 0', popX + 24, popY + popH - 28);
    ctx.restore();
  }

  // Smooth continuity fade-out of Scene 3's right-side callout card (frames 0..14)
  if (scene3Fade > 0.01) {
    const popX = slotsLeft + 6 * colW + 4;
    const popW = w - 48 - popX;
    const popY = rowStartY + 3 * (rowH + rowGap) + 4;
    const popH = 3 * rowH + 2 * rowGap - 8;

    ctx.save();
    ctx.globalAlpha = scene3Fade;

    ctx.fillStyle = 'rgba(7, 17, 36, 0.96)';
    roundRect(ctx, popX, popY, popW, popH, 20);
    ctx.fill();
    ctx.strokeStyle = '#34D399';
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.fillStyle = '#34D399';
    ctx.font = `800 22px ${F.heading}`;
    ctx.textAlign = 'left';
    ctx.fillText('SLOT TERISI LAGI', popX + 22, popY + 42);

    ctx.fillStyle = P.white;
    ctx.font = `800 32px ${F.heading}`;
    ctx.fillText('BK-208 • Online', popX + 22, popY + 92);

    ctx.fillStyle = '#A7F3D0';
    ctx.font = `700 22px ${F.body}`;
    ctx.fillText('Unit 5 • 20:00 – 21:00', popX + 22, popY + 138);

    ctx.fillStyle = '#072E25';
    roundRect(ctx, popX + 18, popY + 178, popW - 36, 84, 16);
    ctx.fill();
    ctx.strokeStyle = '#34D399';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.fillStyle = '#34D399';
    ctx.font = `800 24px ${F.heading}`;
    ctx.fillText('Diambil pelanggan lain', popX + 34, popY + 210);
    ctx.fillStyle = '#E2E8F0';
    ctx.font = `700 20px ${F.body}`;
    ctx.fillText('DP Lunas • Bentrok 0', popX + 34, popY + 242);
    ctx.restore();
  }
}

export interface Scene4CashierTabletParams {
  clickProgress: number; // 0..1 tap ripple on Mulai Main
  started: number; // 0..1 after Mulai Main clicked
  elapsedSeconds: number;
  extended: boolean;
  moved: boolean;
}

export function drawScene4CashierTabletCanvas(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  params: Scene4CashierTabletParams
): void {
  const { clickProgress, started, elapsedSeconds, extended, moved } = params;

  ctx.fillStyle = '#071124';
  ctx.fillRect(0, 0, w, h);

  // Header
  ctx.fillStyle = '#0D1E3A';
  ctx.fillRect(0, 0, w, 96);
  ctx.fillStyle = 'rgba(52, 211, 153, 0.45)';
  ctx.fillRect(0, 94, w, 3);

  ctx.fillStyle = '#34D399';
  roundRect(ctx, 34, 22, 52, 52, 12);
  ctx.fill();
  ctx.fillStyle = '#071124';
  ctx.font = `800 26px ${F.heading}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('PS', 60, 49);

  ctx.fillStyle = P.white;
  ctx.font = `800 32px ${F.heading}`;
  ctx.textAlign = 'left';
  ctx.fillText('KASIR RENTAL PS', 106, 48);

  // Bentrok 0 pill
  ctx.fillStyle = '#072E25';
  roundRect(ctx, w - 250, 20, 216, 56, 28);
  ctx.fill();
  ctx.strokeStyle = '#34D399';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.fillStyle = '#34D399';
  ctx.font = `800 26px ${F.heading}`;
  ctx.textAlign = 'center';
  ctx.fillText('Bentrok: 0', w - 142, 49);

  // Left Booking Detail Card
  ctx.fillStyle = '#0D1B35';
  roundRect(ctx, 34, 128, 510, h - 164, 22);
  ctx.fill();
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.28)';
  ctx.lineWidth = 2;
  ctx.stroke();

  const rows = [
    { label: 'Unit Dipilih', val: 'Unit 5 • Kursi Gaming' },
    { label: 'Kode Booking', val: 'BK-208 • Online • DP Lunas' },
    {
      label: 'Durasi Jadwal',
      val: extended ? '20:00 – 22:00 WIB (+1 Jam)' : '20:00 – 21:00 WIB (1 Jam)',
    },
    {
      label: 'Penyesuaian',
      val: moved ? 'BK-211 pindah ke Unit 4' : 'Pelanggan datang di meja kasir',
    },
  ];
  rows.forEach((r, idx) => {
    const ry = 166 + idx * 116;
    ctx.fillStyle = '#94A3B8';
    ctx.font = `700 21px ${F.heading}`;
    ctx.textAlign = 'left';
    ctx.fillText(r.label, 62, ry);

    ctx.fillStyle = idx === 2 && extended ? '#34D399' : P.white;
    ctx.font = `800 30px ${F.heading}`;
    ctx.fillText(r.val, 62, ry + 42);

    if (idx < rows.length - 1) {
      ctx.fillStyle = 'rgba(148, 163, 184, 0.14)';
      ctx.fillRect(62, ry + 78, 454, 2);
    }
  });

  // Right Action & Running Time Panel
  const rx = 572;
  const rw = w - rx - 34;

  const btnPress = clickProgress > 0.05 && clickProgress < 0.7 ? 0.95 : 1;
  const bx = rx;
  const by = 128;
  const bw = rw;
  const bh = 148;

  ctx.save();
  ctx.translate(bx + bw / 2, by + bh / 2);
  ctx.scale(btnPress, btnPress);
  ctx.translate(-(bx + bw / 2), -(by + bh / 2));

  ctx.fillStyle = started > 0.2 ? '#059669' : '#0EA5E9';
  roundRect(ctx, bx, by, bw, bh, 24);
  ctx.fill();
  ctx.strokeStyle = started > 0.2 ? '#6EE7B7' : '#38BDF8';
  ctx.lineWidth = 3.5;
  ctx.stroke();

  ctx.fillStyle = P.white;
  ctx.font = `800 38px ${F.heading}`;
  ctx.textAlign = 'center';
  ctx.fillText(
    started > 0.2 ? 'Sedang Main ✓' : 'Mulai Main',
    bx + bw / 2,
    by + bh / 2
  );
  ctx.restore();

  if (clickProgress > 0.01 && clickProgress < 0.98) {
    ctx.save();
    ctx.strokeStyle = `rgba(255, 255, 255, ${(1 - clickProgress).toFixed(2)})`;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(bx + bw / 2, by + bh / 2, 18 + clickProgress * 60, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Bottom live play-time readout
  const cy = 304;
  const ch = h - 340;
  ctx.fillStyle = started > 0.2 ? '#072E25' : '#0D1B35';
  roundRect(ctx, rx, cy, rw, ch, 24);
  ctx.fill();
  ctx.strokeStyle = started > 0.2 ? '#34D399' : 'rgba(148, 163, 184, 0.24)';
  ctx.lineWidth = started > 0.2 ? 3.5 : 2;
  ctx.stroke();

  const secStr = String(Math.max(1, elapsedSeconds)).padStart(2, '0');
  if (started > 0.2) {
    ctx.fillStyle = '#A7F3D0';
    ctx.font = `800 22px ${F.heading}`;
    ctx.textAlign = 'center';
    ctx.fillText('WAKTU MAIN TERCATAT', rx + rw / 2, cy + 56);

    ctx.fillStyle = '#34D399';
    ctx.font = `800 84px ${F.heading}`;
    ctx.fillText(`00:${secStr}`, rx + rw / 2, cy + 150);

    ctx.fillStyle = P.white;
    ctx.font = `700 23px ${F.body}`;
    ctx.fillText('Unit 5 aktif • Masuk kalender', rx + rw / 2, cy + 236);
  } else {
    ctx.fillStyle = '#93C5FD';
    ctx.font = `800 24px ${F.heading}`;
    ctx.textAlign = 'center';
    ctx.fillText('SIAP DIMULAI', rx + rw / 2, cy + 96);

    ctx.fillStyle = '#CBD5E1';
    ctx.font = `600 24px ${F.body}`;
    ctx.fillText('Klik Mulai Main saat', rx + rw / 2, cy + 156);
    ctx.fillText('pelanggan tiba di kasir', rx + rw / 2, cy + 194);
  }
}

export interface OwnerPhoneDrawParams {
  buttonPress: number; // 0..1 thumb tap on "Jadwal Malam Ini"
  scheduleOpen: number; // 0..1 instant display of updated evening schedule (no reload)
  frame: number;
}

export function drawOwnerPhoneCanvas(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  params: OwnerPhoneDrawParams
): void {
  const { buttonPress, scheduleOpen, frame } = params;

  ctx.fillStyle = '#071124';
  ctx.fillRect(0, 0, w, h);

  // Header
  ctx.fillStyle = '#0D1C38';
  ctx.fillRect(0, 0, w, 148);
  ctx.fillStyle = '#94A3B8';
  ctx.font = `700 26px ${F.heading}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('20:07', 48, 52);

  ctx.fillStyle = P.orange;
  roundRect(ctx, 44, 84, 46, 46, 12);
  ctx.fill();
  ctx.fillStyle = P.white;
  ctx.font = `800 24px ${F.heading}`;
  ctx.textAlign = 'center';
  ctx.fillText('PS', 67, 108);

  ctx.fillStyle = P.white;
  ctx.font = `800 32px ${F.heading}`;
  ctx.textAlign = 'left';
  ctx.fillText('HP Pemilik', 108, 107);

  // Bentrok: 0 pill
  ctx.fillStyle = '#063B2D';
  roundRect(ctx, w - 232, 82, 190, 48, 24);
  ctx.fill();
  ctx.strokeStyle = '#34D399';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.fillStyle = '#34D399';
  ctx.font = `800 23px ${F.heading}`;
  ctx.textAlign = 'center';
  ctx.fillText('BENTROK: 0', w - 137, 107);

  if (scheduleOpen < 0.15) {
    // Home screen before thumb taps "Jadwal Malam Ini"
    ctx.fillStyle = '#0E203E';
    roundRect(ctx, 44, 188, w - 88, 280, 26);
    ctx.fill();
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.5)';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = '#22D3EE';
    ctx.font = `800 24px ${F.heading}`;
    ctx.textAlign = 'left';
    ctx.fillText('RINGKASAN RENTAL', 76, 236);

    ctx.fillStyle = P.white;
    ctx.font = `800 44px ${F.heading}`;
    ctx.fillText('8 Unit Berjalan Rapi', 76, 304);

    ctx.fillStyle = '#A7F3D0';
    ctx.font = `700 26px ${F.body}`;
    ctx.fillText('Unit 5 sedang main • Tanpa bentrok', 76, 368);

    ctx.fillStyle = '#93C5FD';
    ctx.font = `600 24px ${F.body}`;
    ctx.fillText('Ketuk untuk buka jadwal malam ini', 76, 422);

    // Recent Changes Preview Card
    ctx.fillStyle = '#0B1830';
    roundRect(ctx, 44, 506, w - 88, 420, 26);
    ctx.fill();
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.28)';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.fillStyle = '#CBD5E1';
    ctx.font = `800 24px ${F.heading}`;
    ctx.fillText('CATATAN KASIR BARU', 76, 558);

    const items = [
      { dot: '#34D399', title: 'Unit 5 • Mulai Main', sub: 'BK-208 • Waktu main berjalan' },
      { dot: '#22D3EE', title: 'Unit 5 • Tambah Durasi', sub: 'Slot memanjang 20:00 – 22:00' },
      { dot: '#FB923C', title: 'Unit 4 • Pindah Unit', sub: 'BK-211 masuk slot setipe kosong' },
    ];
    items.forEach((it, idx) => {
      const iy = 626 + idx * 98;
      ctx.fillStyle = it.dot;
      ctx.beginPath();
      ctx.arc(88, iy + 8, 11, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = P.white;
      ctx.font = `800 28px ${F.heading}`;
      ctx.fillText(it.title, 118, iy);

      ctx.fillStyle = '#94A3B8';
      ctx.font = `600 22px ${F.body}`;
      ctx.fillText(it.sub, 118, iy + 38);
    });

    // Primary CTA Button aligned at y = 1005..1145 (center y = 1075, matches ForegroundPhone3D tapTarget)
    const btnScale = 1 - buttonPress * 0.04;
    const btnW = w - 112;
    const btnH = 140;
    const btnX = 56;
    const btnY = 1005;
    const cx = w / 2;
    const cy = btnY + btnH / 2;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(btnScale, btnScale);
    ctx.translate(-cx, -cy);

    ctx.fillStyle = '#0EA5E9';
    roundRect(ctx, btnX, btnY, btnW, btnH, 28);
    ctx.fill();
    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 3.5;
    ctx.stroke();

    ctx.fillStyle = P.white;
    ctx.font = `800 38px ${F.heading}`;
    ctx.textAlign = 'center';
    ctx.fillText('Jadwal Malam Ini', cx, cy);
    ctx.restore();
    return;
  }

  // Instant Updated Schedule View on Owner's HP (NO reload, NO loading spinner!)
  ctx.save();
  ctx.globalAlpha = scheduleOpen;

  // Sub-header bar inside phone
  ctx.fillStyle = '#0B1830';
  roundRect(ctx, 36, 174, w - 72, 92, 20);
  ctx.fill();
  ctx.strokeStyle = '#34D399';
  ctx.lineWidth = 3;
  ctx.stroke();

  const dotPulse = 0.65 + 0.35 * Math.sin(frame * 0.2);
  ctx.fillStyle = `rgba(52, 211, 153, ${dotPulse.toFixed(2)})`;
  ctx.beginPath();
  ctx.arc(72, 220, 10, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = P.white;
  ctx.font = `800 30px ${F.heading}`;
  ctx.textAlign = 'left';
  ctx.fillText('Jadwal Malam Ini', 98, 208);

  ctx.fillStyle = '#A7F3D0';
  ctx.font = `700 20px ${F.body}`;
  ctx.fillText('Berubah langsung • Tanpa muat ulang', 98, 240);

  // Mobile schedule matrix (Units 1..8 across 20:00, 20:30, 21:00, 21:30)
  const gridLeft = 36;
  const gridW = w - 72;
  const unitW = 136;
  const colsLeft = gridLeft + unitW;
  const colsW = gridW - unitW;
  const colW = colsW / 4;
  const times = ['20:00', '20:30', '21:00', '21:30'];

  const headY = 286;
  ctx.fillStyle = '#0D1C36';
  roundRect(ctx, gridLeft, headY, gridW, 50, 12);
  ctx.fill();

  ctx.fillStyle = '#94A3B8';
  ctx.font = `700 20px ${F.heading}`;
  ctx.textAlign = 'center';
  ctx.fillText('UNIT', gridLeft + unitW / 2, headY + 26);

  times.forEach((t, idx) => {
    ctx.fillStyle = '#22D3EE';
    ctx.font = `800 22px ${F.heading}`;
    ctx.fillText(t, colsLeft + idx * colW + colW / 2, headY + 26);
  });

  const rowStartY = 346;
  const rowH = 118;
  const rowGap = 10;

  interface MobileSlot {
    unit: number;
    startCol: number; // 0..3 (20:00..21:30)
    span: number;
    channel: BookingChannel;
    title: string;
    sub: string;
    highlight?: 'extend' | 'move';
  }

  const mobileSlots: MobileSlot[] = [
    { unit: 0, startCol: 0, span: 2, channel: 'chat', title: 'Chat', sub: 'Booking' },
    { unit: 0, startCol: 2, span: 2, channel: 'online', title: 'Online', sub: 'DP Lunas' },

    { unit: 1, startCol: 0, span: 1, channel: 'datang', title: 'Datang', sub: 'Main' },
    { unit: 1, startCol: 1, span: 3, channel: 'online', title: 'Online', sub: 'Booking' },

    { unit: 2, startCol: 0, span: 2, channel: 'online', title: 'Online', sub: 'DP Lunas' },
    { unit: 2, startCol: 2, span: 2, channel: 'chat', title: 'Chat', sub: 'Booking' },

    // Unit 4: BK-204 + MOVED BK-211!
    { unit: 3, startCol: 0, span: 2, channel: 'online', title: 'BK-204', sub: 'Main' },
    {
      unit: 3,
      startCol: 2,
      span: 2,
      channel: 'online',
      title: 'BK-211 • Pindah',
      sub: 'Dari Unit 5',
      highlight: 'move',
    },

    // Unit 5: EXTENDED BK-208 (full 20:00–22:00)!
    {
      unit: 4,
      startCol: 0,
      span: 4,
      channel: 'datang',
      title: 'BK-208 • Sedang Main • +1 Jam',
      sub: 'Durasi diperpanjang 20:00 – 22:00',
      highlight: 'extend',
    },

    { unit: 5, startCol: 0, span: 2, channel: 'datang', title: 'BK-206', sub: 'Main' },
    { unit: 5, startCol: 2, span: 2, channel: 'chat', title: 'Chat', sub: 'Booking' },

    { unit: 6, startCol: 0, span: 2, channel: 'online', title: 'Online', sub: 'Main' },
    { unit: 6, startCol: 2, span: 2, channel: 'chat', title: 'Chat', sub: 'Booking' },

    { unit: 7, startCol: 0, span: 2, channel: 'datang', title: 'Datang', sub: 'Main' },
    { unit: 7, startCol: 2, span: 2, channel: 'online', title: 'Online', sub: 'Booking' },
  ];

  for (let u = 0; u < 8; u++) {
    const ry = rowStartY + u * (rowH + rowGap);
    ctx.fillStyle = u % 2 === 0 ? '#0B172E' : '#0E1C36';
    roundRect(ctx, gridLeft, ry, gridW, rowH, 14);
    ctx.fill();

    const isUpdatedUnit = u === 3 || u === 4;
    ctx.fillStyle = isUpdatedUnit ? '#1B3A6B' : '#13274B';
    roundRect(ctx, gridLeft + 6, ry + 6, unitW - 12, rowH - 12, 10);
    ctx.fill();

    ctx.fillStyle = P.white;
    ctx.font = `800 24px ${F.heading}`;
    ctx.textAlign = 'center';
    ctx.fillText(`Unit ${u + 1}`, gridLeft + unitW / 2, ry + rowH / 2);
  }

  mobileSlots.forEach((s) => {
    const st = CHANNEL_STYLE[s.channel];
    const ry = rowStartY + s.unit * (rowH + rowGap);
    const bx = colsLeft + s.startCol * colW + 5;
    const bw = s.span * colW - 10;
    const by = ry + 10;
    const bh = rowH - 20;

    ctx.fillStyle =
      s.highlight === 'extend'
        ? '#083A33'
        : s.highlight === 'move'
          ? '#1B3A5C'
          : st.fill;
    roundRect(ctx, bx, by, bw, bh, 12);
    ctx.fill();

    const borderColor =
      s.highlight === 'extend'
        ? '#34D399'
        : s.highlight === 'move'
          ? '#FB923C'
          : st.border;

    ctx.fillStyle = borderColor;
    roundRect(ctx, bx, by, 9, bh, 4);
    ctx.fill();

    ctx.strokeStyle = borderColor;
    ctx.lineWidth = s.highlight ? 4 : 2;
    roundRect(ctx, bx, by, bw, bh, 12);
    ctx.stroke();

    ctx.fillStyle = P.white;
    ctx.font = `800 ${s.highlight ? 22 : 21}px ${F.heading}`;
    ctx.textAlign = 'left';
    ctx.fillText(s.title, bx + 18, by + bh * 0.36);

    ctx.fillStyle =
      s.highlight === 'extend'
        ? '#A7F3D0'
        : s.highlight === 'move'
          ? '#FDE68A'
          : st.text;
    ctx.font = `700 17px ${F.body}`;
    ctx.fillText(s.sub, bx + 18, by + bh * 0.72);
  });

  // Bottom instant confirmation bar
  ctx.fillStyle = '#072E25';
  roundRect(ctx, 36, 1388, w - 72, 138, 22);
  ctx.fill();
  ctx.strokeStyle = '#34D399';
  ctx.lineWidth = 3.5;
  ctx.stroke();

  ctx.fillStyle = '#34D399';
  ctx.font = `800 26px ${F.heading}`;
  ctx.textAlign = 'center';
  ctx.fillText('JADWAL BERUBAH LANGSUNG', w / 2, 1436);

  ctx.fillStyle = P.white;
  ctx.font = `700 22px ${F.body}`;
  ctx.fillText('Unit 5 (+1 Jam) • Unit 4 (Pindah Unit) • Bentrok: 0', w / 2, 1484);

  ctx.restore();
}
