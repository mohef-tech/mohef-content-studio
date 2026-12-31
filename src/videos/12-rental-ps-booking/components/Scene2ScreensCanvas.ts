import { CCTV_FONTS as F, CCTV_PALETTE as P } from '../../09-cctv/timeline';
import {
  BookingChannel,
  CHANNEL_STYLE,
  roundRect,
} from './RentalScreensCanvas';

export const PHONE_W = 765;
export const PHONE_H = 1590;

export const TABLET_W = 1024;
export const TABLET_H = 660;

const TIME_SLOTS = ['18:00', '18:30', '19:00', '19:30', '20:00', '20:30', '21:00', '21:30'];

interface BaseSlot {
  unit: number; // 0..7
  startSlot: number; // 0..7
  span: number;
  channel: BookingChannel;
  tag: string;
}

// Surrounding evening bookings (Units 4, 5, 6 at 20:00–21:00 are left open for Scene 2's 3 channels)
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

  // Unit 4 (index 3): 20:00–21:00 reserved for Slot 1 (Online)
  { unit: 3, startSlot: 0, span: 2, channel: 'online', tag: 'DP Lunas' },
  { unit: 3, startSlot: 2, span: 2, channel: 'chat', tag: 'Main' },
  { unit: 3, startSlot: 6, span: 2, channel: 'datang', tag: 'Datang' },

  // Unit 5 (index 4): 20:00–21:00 reserved for Slot 2 (Chat)
  { unit: 4, startSlot: 0, span: 2, channel: 'datang', tag: 'Datang' },
  { unit: 4, startSlot: 2, span: 2, channel: 'online', tag: 'Main' },
  { unit: 4, startSlot: 6, span: 2, channel: 'online', tag: 'Booking' },

  // Unit 6 (index 5): 20:00–21:00 reserved for Slot 3 (Datang langsung)
  { unit: 5, startSlot: 0, span: 3, channel: 'chat', tag: 'DP Lunas' },
  { unit: 5, startSlot: 3, span: 1, channel: 'online', tag: 'Main' },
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

export interface Scene2ScheduleBoardParams {
  frame: number;
  scene1ZeroFade: number; // 1 -> 0 fade-out of Scene 1 closing card
  slot1Progress: number; // 0..1 Online (Unit 4, 20:00)
  slot2Progress: number; // 0..1 Chat (Unit 5, 20:00)
  slot3Progress: number; // 0..1 Datang langsung (Unit 6, 20:00)
  activeChannel: BookingChannel | null;
  compareFocus: number; // 0..1 highlight 3 adjacent colored slots
}

export function drawScene2ScheduleBoardCanvas(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  params: Scene2ScheduleBoardParams
): void {
  const {
    frame,
    scene1ZeroFade,
    slot1Progress,
    slot2Progress,
    slot3Progress,
    activeChannel,
    compareFocus,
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
  ctx.fillText('20:00 WIB', w - 284, 68);

  // Channel Legend Strip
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
    const isActive = activeChannel === spec.key || compareFocus > 0.25;
    ctx.fillStyle = st.fill;
    roundRect(ctx, spec.x, legendY + 13, spec.w, 52, 26);
    ctx.fill();
    ctx.strokeStyle = st.border;
    ctx.lineWidth = isActive ? 4 : 2.2;
    ctx.stroke();

    ctx.fillStyle = st.border;
    ctx.beginPath();
    ctx.arc(spec.x + 26, legendY + 39, isActive ? 11 : 9, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = P.white;
    ctx.font = `800 26px ${F.heading}`;
    ctx.textAlign = 'left';
    ctx.fillText(st.label, spec.x + 48, legendY + 40);
  });

  // Bentrok 0 badge
  const badgeX = w - 348;
  ctx.fillStyle = '#072E25';
  roundRect(ctx, badgeX, legendY + 11, 290, 56, 16);
  ctx.fill();
  ctx.strokeStyle = '#34D399';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = '#A7F3D0';
  ctx.font = `800 24px ${F.heading}`;
  ctx.textAlign = 'left';
  ctx.fillText('BENTROK:', badgeX + 22, legendY + 40);

  ctx.fillStyle = '#34D399';
  ctx.font = `800 38px ${F.heading}`;
  ctx.textAlign = 'right';
  ctx.fillText('0', badgeX + 264, legendY + 40);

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
    const isPeak = colIdx === 4 || colIdx === 5;
    if (isPeak) {
      ctx.fillStyle = 'rgba(34, 211, 238, 0.14)';
      roundRect(ctx, slotsLeft + colIdx * colW + 4, headerY + 6, colW - 8, headerH - 12, 8);
      ctx.fill();
    }
    ctx.fillStyle = isPeak ? '#22D3EE' : '#E2E8F0';
    ctx.font = `800 25px ${F.heading}`;
    ctx.fillText(time, cx, headerY + headerH / 2);
  });

  // Unit Rows
  for (let u = 0; u < 8; u++) {
    const ry = rowStartY + u * (rowH + rowGap);
    ctx.fillStyle = u % 2 === 0 ? '#0B172E' : '#0E1C36';
    roundRect(ctx, gridLeft, ry, gridRight - gridLeft, rowH, 12);
    ctx.fill();

    ctx.fillStyle = '#13274B';
    roundRect(ctx, gridLeft + 6, ry + 6, unitColW - 14, rowH - 12, 10);
    ctx.fill();
    ctx.fillStyle = P.white;
    ctx.font = `800 26px ${F.heading}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`Unit ${u + 1}`, gridLeft + unitColW / 2 - 1, ry + rowH / 2);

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

  // Draw Base Bookings
  BASE_BOOKINGS.forEach((b) => {
    const st = CHANNEL_STYLE[b.channel];
    const ry = rowStartY + b.unit * (rowH + rowGap);
    const bx = slotsLeft + b.startSlot * colW + 6;
    const bw = b.span * colW - 12;
    const by = ry + 8;
    const bh = rowH - 16;

    const dim = compareFocus > 0.05 ? 1 - compareFocus * 0.42 : 0.86;
    ctx.save();
    ctx.globalAlpha = dim;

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
    ctx.font = `600 19px ${F.body}`;
    ctx.fillText(b.tag, bx + 22, by + bh * 0.72);
    ctx.restore();
  });

  // Three Target Slots (Unit 4, 5, 6 at 20:00–21:00)
  const targetSlots: Array<{
    unit: number;
    channel: BookingChannel;
    code: string;
    progress: number;
  }> = [
    { unit: 3, channel: 'online', code: 'BK-204', progress: slot1Progress },
    { unit: 4, channel: 'chat', code: 'BK-205', progress: slot2Progress },
    { unit: 5, channel: 'datang', code: 'BK-206', progress: slot3Progress },
  ];

  targetSlots.forEach((slot) => {
    const st = CHANNEL_STYLE[slot.channel];
    const ry = rowStartY + slot.unit * (rowH + rowGap);
    const bx = slotsLeft + 4 * colW + 6;
    const bw = 2 * colW - 12;
    const by = ry + 8;
    const bh = rowH - 16;

    // Empty dashed slot guide before fill
    if (slot.progress < 0.98) {
      ctx.save();
      ctx.setLineDash([10, 8]);
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.42)';
      ctx.lineWidth = 2.5;
      roundRect(ctx, bx, by, bw, bh, 12);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = 'rgba(148, 163, 184, 0.65)';
      ctx.font = `700 22px ${F.body}`;
      ctx.textAlign = 'center';
      ctx.fillText('Slot 20:00 Kosong', bx + bw / 2, by + bh / 2);
      ctx.restore();
    }

    if (slot.progress > 0.01) {
      const p = Math.min(1, Math.max(0, slot.progress));
      const scale = 0.88 + 0.12 * p;
      const cx = bx + bw / 2;
      const cy = by + bh / 2;

      ctx.save();
      ctx.globalAlpha = p;
      ctx.translate(cx, cy);
      ctx.scale(scale, scale);
      ctx.translate(-cx, -cy);

      ctx.fillStyle = st.fill;
      roundRect(ctx, bx, by, bw, bh, 12);
      ctx.fill();

      ctx.fillStyle = st.border;
      roundRect(ctx, bx, by, 12, bh, 6);
      ctx.fill();

      ctx.strokeStyle = st.border;
      ctx.lineWidth = compareFocus > 0.1 ? 4.5 : 3.5;
      roundRect(ctx, bx, by, bw, bh, 12);
      ctx.stroke();

      ctx.fillStyle = P.white;
      ctx.font = `800 25px ${F.heading}`;
      ctx.textAlign = 'left';
      ctx.fillText(`${st.label}`, bx + 24, by + bh * 0.35);

      ctx.fillStyle = st.text;
      ctx.font = `700 20px ${F.body}`;
      ctx.fillText(`${slot.code} • DP Lunas`, bx + 24, by + bh * 0.72);

      // Right check pill
      ctx.fillStyle = st.border;
      ctx.beginPath();
      ctx.arc(bx + bw - 28, by + bh / 2, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#071124';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(bx + bw - 34, by + bh / 2);
      ctx.lineTo(bx + bw - 29, by + bh / 2 + 5);
      ctx.lineTo(bx + bw - 21, by + bh / 2 - 5);
      ctx.stroke();

      ctx.restore();
    }
  });

  // Current Time Line at 20:00
  const nowX = slotsLeft + 4 * colW;
  ctx.strokeStyle = 'rgba(34, 211, 238, 0.75)';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(nowX, headerY + headerH);
  ctx.lineTo(nowX, rowStartY + 8 * (rowH + rowGap) - rowGap);
  ctx.stroke();

  // Compare Focus Highlight around the 3 stacked 20:00 channels
  if (compareFocus > 0.02) {
    const fx = slotsLeft + 4 * colW - 2;
    const fy = rowStartY + 3 * (rowH + rowGap) - 2;
    const fw = 2 * colW + 4;
    const fh = 3 * rowH + 2 * rowGap + 4;

    ctx.save();
    ctx.globalAlpha = compareFocus;

    ctx.strokeStyle = '#34D399';
    ctx.lineWidth = 6;
    roundRect(ctx, fx, fy, fw, fh, 18);
    ctx.stroke();

    // Right callout card: 3 JALUR • 1 KALENDER
    const popX = fx + fw + 16;
    const popW = w - 48 - popX;
    const popH = fh;
    const popY = fy;

    ctx.fillStyle = 'rgba(7, 17, 36, 0.96)';
    roundRect(ctx, popX, popY, popW, popH, 20);
    ctx.fill();
    ctx.strokeStyle = '#34D399';
    ctx.lineWidth = 3.5;
    ctx.stroke();

    ctx.fillStyle = '#34D399';
    ctx.font = `800 22px ${F.heading}`;
    ctx.textAlign = 'left';
    ctx.fillText('1 KALENDER YANG SAMA', popX + 22, popY + 42);

    ctx.fillStyle = P.white;
    ctx.font = `800 34px ${F.heading}`;
    ctx.fillText('3 Jalur Masuk Rapi', popX + 22, popY + 92);

    // 3 Mini Color Legend Rows inside callout
    const rows: Array<{ ch: BookingChannel; label: string }> = [
      { ch: 'online', label: 'Unit 4 • Online • BK-204' },
      { ch: 'chat', label: 'Unit 5 • Chat • BK-205' },
      { ch: 'datang', label: 'Unit 6 • Datang • BK-206' },
    ];
    rows.forEach((r, idx) => {
      const st = CHANNEL_STYLE[r.ch];
      const iy = popY + 144 + idx * 42;
      ctx.fillStyle = st.border;
      ctx.beginPath();
      ctx.arc(popX + 32, iy, 9, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#E2E8F0';
      ctx.font = `700 21px ${F.body}`;
      ctx.fillText(r.label, popX + 52, iy + 1);
    });

    ctx.fillStyle = '#A7F3D0';
    ctx.font = `800 22px ${F.heading}`;
    ctx.fillText('Bentrok 0 • Tanpa tumpang tindih', popX + 22, popY + popH - 28);

    ctx.restore();
  }

  // Smooth Scene 1 end continuity fade-out (first ~14 frames)
  if (scene1ZeroFade > 0.01) {
    ctx.save();
    ctx.globalAlpha = scene1ZeroFade;

    ctx.fillStyle = `rgba(5, 11, 24, ${(0.74 * scene1ZeroFade).toFixed(2)})`;
    ctx.fillRect(0, 244, w, h - 244);

    const cardW = 860;
    const cardH = 490;
    const cardX = (w - cardW) / 2;
    const cardY = 256 + (h - 256 - cardH) / 2;

    ctx.fillStyle = '#0B1C36';
    roundRect(ctx, cardX, cardY, cardW, cardH, 38);
    ctx.fill();
    ctx.strokeStyle = '#34D399';
    ctx.lineWidth = 7;
    ctx.stroke();

    ctx.fillStyle = '#34D399';
    roundRect(ctx, cardX + 310, cardY + 28, 240, 9, 5);
    ctx.fill();

    ctx.fillStyle = '#A7F3D0';
    ctx.font = `800 66px ${F.heading}`;
    ctx.textAlign = 'center';
    ctx.fillText('BENTROK', w / 2, cardY + 122);

    ctx.fillStyle = '#34D399';
    ctx.font = `800 248px ${F.heading}`;
    ctx.fillText('0', w / 2, cardY + 296);

    ctx.fillStyle = '#E2E8F0';
    ctx.font = `700 30px ${F.body}`;
    ctx.fillText('Semua slot 30 menit terkunci rapi', w / 2, cardY + 436);

    ctx.restore();
  }
}

export interface OnlinePhoneDrawParams {
  fillProgress: number; // 0..1 filling nama & WA
  buttonPress: number; // 0..1 button press
  confirmed: number; // 0..1 kode booking reveal
}

export function drawOnlineBookingPhoneCanvas(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  params: OnlinePhoneDrawParams
): void {
  const { fillProgress, buttonPress, confirmed } = params;

  ctx.fillStyle = '#071124';
  ctx.fillRect(0, 0, w, h);

  // Status bar
  ctx.fillStyle = '#0D1C38';
  ctx.fillRect(0, 0, w, 148);
  ctx.fillStyle = '#94A3B8';
  ctx.font = `700 26px ${F.heading}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('19:58', 48, 52);

  // Page header
  ctx.fillStyle = '#22D3EE';
  roundRect(ctx, 44, 84, 46, 46, 12);
  ctx.fill();
  ctx.fillStyle = '#071124';
  ctx.font = `800 24px ${F.heading}`;
  ctx.textAlign = 'center';
  ctx.fillText('PS', 67, 108);

  ctx.fillStyle = P.white;
  ctx.font = `800 32px ${F.heading}`;
  ctx.textAlign = 'left';
  ctx.fillText('Booking Online', 108, 107);

  // Selected Unit & Slot Summary Card
  ctx.fillStyle = '#0E203E';
  roundRect(ctx, 44, 182, w - 88, 210, 26);
  ctx.fill();
  ctx.strokeStyle = '#22D3EE';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = '#22D3EE';
  ctx.font = `800 24px ${F.heading}`;
  ctx.fillText('PILIHAN UNIT & SLOT', 76, 224);

  ctx.fillStyle = P.white;
  ctx.font = `800 40px ${F.heading}`;
  ctx.fillText('Unit 4  •  20:00 – 21:00', 76, 282);

  ctx.fillStyle = '#A7F3D0';
  ctx.font = `700 26px ${F.body}`;
  ctx.fillText('DP Rp 20.000  •  1 Jam Main', 76, 342);

  // Field 1: Nama
  const namaFull = 'Raka Pratama';
  const namaLen = Math.round(namaFull.length * Math.min(1, fillProgress * 1.4));
  const namaText = namaFull.slice(0, namaLen);

  ctx.fillStyle = '#CBD5E1';
  ctx.font = `700 26px ${F.heading}`;
  ctx.fillText('Nama Pemesan', 48, 446);

  ctx.fillStyle = '#0C1A33';
  roundRect(ctx, 44, 476, w - 88, 118, 20);
  ctx.fill();
  ctx.strokeStyle = namaLen > 0 ? '#22D3EE' : 'rgba(148, 163, 184, 0.35)';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = P.white;
  ctx.font = `700 34px ${F.body}`;
  ctx.fillText(namaText, 76, 536);

  // Field 2: Nomor WhatsApp
  const waFull = '0812-3456-7890';
  const waFrac = Math.max(0, Math.min(1, (fillProgress - 0.35) / 0.65));
  const waLen = Math.round(waFull.length * waFrac);
  const waText = waFull.slice(0, waLen);

  ctx.fillStyle = '#CBD5E1';
  ctx.font = `700 26px ${F.heading}`;
  ctx.fillText('Nomor WhatsApp', 48, 650);

  ctx.fillStyle = '#0C1A33';
  roundRect(ctx, 44, 680, w - 88, 118, 20);
  ctx.fill();
  ctx.strokeStyle = waLen > 0 ? '#22D3EE' : 'rgba(148, 163, 184, 0.35)';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = P.white;
  ctx.font = `700 34px ${F.body}`;
  ctx.fillText(waText, 76, 740);

  // DP badge row
  ctx.fillStyle = '#0D2B3E';
  roundRect(ctx, 44, 836, w - 88, 100, 20);
  ctx.fill();
  ctx.fillStyle = '#93C5FD';
  ctx.font = `700 26px ${F.body}`;
  ctx.fillText('Status DP', 76, 886);
  ctx.fillStyle = '#34D399';
  ctx.font = `800 28px ${F.heading}`;
  ctx.textAlign = 'right';
  ctx.fillText('Siap Konfirmasi', w - 76, 886);
  ctx.textAlign = 'left';

  // Primary CTA Button aligned at y = 1005..1145 (center y = 1075)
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

  ctx.fillStyle = confirmed > 0.2 ? '#10B981' : '#0EA5E9';
  roundRect(ctx, btnX, btnY, btnW, btnH, 28);
  ctx.fill();

  ctx.fillStyle = P.white;
  ctx.font = `800 38px ${F.heading}`;
  ctx.textAlign = 'center';
  ctx.fillText(
    confirmed > 0.2 ? 'Booking Terkirim ✓' : 'Booking Sekarang',
    cx,
    cy
  );
  ctx.restore();

  // Kode Booking Reveal Card (appears right below button when clicked)
  if (confirmed > 0.02) {
    ctx.save();
    ctx.globalAlpha = confirmed;
    const cardY = 1190 + (1 - confirmed) * 28;

    ctx.fillStyle = '#072E25';
    roundRect(ctx, 44, cardY, w - 88, 310, 28);
    ctx.fill();
    ctx.strokeStyle = '#34D399';
    ctx.lineWidth = 4.5;
    ctx.stroke();

    ctx.fillStyle = '#A7F3D0';
    ctx.font = `800 26px ${F.heading}`;
    ctx.textAlign = 'center';
    ctx.fillText('KODE BOOKING', w / 2, cardY + 62);

    ctx.fillStyle = '#34D399';
    ctx.font = `800 84px ${F.heading}`;
    ctx.fillText('BK-204', w / 2, cardY + 158);

    ctx.fillStyle = P.white;
    ctx.font = `700 26px ${F.body}`;
    ctx.fillText('Slot Unit 4 (20:00) masuk kalender', w / 2, cardY + 246);
    ctx.restore();
  }
}

export interface ChatPhoneDrawParams {
  frame: number;
  msg1Progress: number; // 0..1 incoming customer message
  msg2Progress: number; // 0..1 reply with kode booking
}

export function drawChatBookingPhoneCanvas(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  params: ChatPhoneDrawParams
): void {
  const { frame, msg1Progress, msg2Progress } = params;

  ctx.fillStyle = '#091426';
  ctx.fillRect(0, 0, w, h);

  // Subtle chat pattern dots
  ctx.fillStyle = 'rgba(148, 163, 184, 0.05)';
  for (let gx = 32; gx < w; gx += 64) {
    for (let gy = 200; gy < h - 100; gy += 64) {
      ctx.beginPath();
      ctx.arc(gx, gy, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Chat Header
  ctx.fillStyle = '#0F2240';
  ctx.fillRect(0, 0, w, 178);
  ctx.fillStyle = 'rgba(251, 146, 60, 0.45)';
  ctx.fillRect(0, 176, w, 3);

  ctx.fillStyle = '#94A3B8';
  ctx.font = `700 26px ${F.heading}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('19:59', 48, 50);

  // Avatar circle
  ctx.fillStyle = '#FB923C';
  ctx.beginPath();
  ctx.arc(82, 118, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#091426';
  ctx.font = `800 26px ${F.heading}`;
  ctx.textAlign = 'center';
  ctx.fillText('PS', 82, 119);

  ctx.fillStyle = P.white;
  ctx.font = `800 32px ${F.heading}`;
  ctx.textAlign = 'left';
  ctx.fillText('Rental PS Official', 136, 102);

  ctx.fillStyle = '#34D399';
  ctx.font = `700 22px ${F.body}`;
  ctx.fillText('Chat Booking', 136, 140);

  // Incoming Customer Chat Bubble (left)
  if (msg1Progress > 0.02) {
    ctx.save();
    ctx.globalAlpha = msg1Progress;
    const by = 246 + (1 - msg1Progress) * 24;
    const bx = 42;
    const bw = 590;
    const bh = 315;

    ctx.fillStyle = '#152A4E';
    roundRect(ctx, bx, by, bw, bh, 26);
    ctx.fill();
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.fillStyle = '#93C5FD';
    ctx.font = `800 24px ${F.heading}`;
    ctx.fillText('Dimas • 0857-9910-2231', bx + 30, by + 44);

    ctx.fillStyle = P.white;
    ctx.font = `600 31px ${F.body}`;
    ctx.fillText('Halo min, booking PS jam', bx + 30, by + 104);
    ctx.fillText('20.00 – 21.00 untuk 1 unit.', bx + 30, by + 150);
    ctx.fillText('DP sudah ditransfer ya.', bx + 30, by + 196);

    ctx.fillStyle = '#94A3B8';
    ctx.font = `600 22px ${F.body}`;
    ctx.textAlign = 'right';
    ctx.fillText('19:59', bx + bw - 28, by + bh - 30);
    ctx.restore();
  }

  // Typing Indicator briefly before reply
  if (msg1Progress > 0.9 && msg2Progress < 0.25) {
    ctx.fillStyle = '#2B1E18';
    roundRect(ctx, w - 210, 608, 168, 72, 24);
    ctx.fill();
    ctx.strokeStyle = '#FB923C';
    ctx.lineWidth = 2;
    ctx.stroke();
    for (let i = 0; i < 3; i++) {
      const bounce = Math.sin(frame * 0.35 - i * 0.9) * 5;
      ctx.fillStyle = '#FB923C';
      ctx.beginPath();
      ctx.arc(w - 156 + i * 30, 644 + bounce, 7, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Admin Reply Bubble with Kode Booking (right)
  if (msg2Progress > 0.02) {
    ctx.save();
    ctx.globalAlpha = msg2Progress;
    const by = 610 + (1 - msg2Progress) * 26;
    const bw = 616;
    const bh = 496;
    const bx = w - bw - 42;

    ctx.fillStyle = '#2D1A12';
    roundRect(ctx, bx, by, bw, bh, 26);
    ctx.fill();
    ctx.strokeStyle = '#FB923C';
    ctx.lineWidth = 3.5;
    ctx.stroke();

    ctx.fillStyle = '#FDBA74';
    ctx.font = `800 24px ${F.heading}`;
    ctx.textAlign = 'left';
    ctx.fillText('Balasan Booking', bx + 30, by + 46);

    ctx.fillStyle = P.white;
    ctx.font = `700 31px ${F.body}`;
    ctx.fillText('Siap kak Dimas! Slot sudah', bx + 30, by + 104);
    ctx.fillText('dikunci di Unit 5 (20:00).', bx + 30, by + 150);

    // Highlighted Kode Booking box inside chat reply
    ctx.fillStyle = '#072E25';
    roundRect(ctx, bx + 28, by + 198, bw - 56, 198, 22);
    ctx.fill();
    ctx.strokeStyle = '#34D399';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = '#A7F3D0';
    ctx.font = `800 24px ${F.heading}`;
    ctx.textAlign = 'center';
    ctx.fillText('KODE BOOKING', bx + bw / 2, by + 244);

    ctx.fillStyle = '#34D399';
    ctx.font = `800 72px ${F.heading}`;
    ctx.fillText('BK-205', bx + bw / 2, by + 318);

    ctx.fillStyle = '#E2E8F0';
    ctx.font = `700 22px ${F.body}`;
    ctx.fillText('DP Lunas • Masuk kalender', bx + bw / 2, by + 368);

    ctx.fillStyle = '#34D399';
    ctx.font = `700 22px ${F.body}`;
    ctx.textAlign = 'right';
    ctx.fillText('19:59  ✓✓', bx + bw - 28, by + bh - 32);
    ctx.restore();
  }

  // Bottom chat composer bar
  ctx.fillStyle = '#0D1C36';
  ctx.fillRect(0, h - 124, w, 124);
  ctx.fillStyle = '#152A4E';
  roundRect(ctx, 40, h - 98, w - 168, 72, 36);
  ctx.fill();
  ctx.fillStyle = '#64748B';
  ctx.font = `600 26px ${F.body}`;
  ctx.textAlign = 'left';
  ctx.fillText('Tulis pesan booking...', 76, h - 62);

  ctx.fillStyle = '#FB923C';
  ctx.beginPath();
  ctx.arc(w - 76, h - 62, 34, 0, Math.PI * 2);
  ctx.fill();
}

export interface CashierTabletDrawParams {
  clickProgress: number; // 0..1 on-screen button press ripple
  confirmed: number; // 0..1 confirmed BK-206
}

export function drawCashierTabletCanvas(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  params: CashierTabletDrawParams
): void {
  const { clickProgress, confirmed } = params;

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

  // Channel pill: Datang langsung
  ctx.fillStyle = '#0D3E33';
  roundRect(ctx, w - 310, 20, 276, 56, 28);
  ctx.fill();
  ctx.strokeStyle = '#34D399';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.fillStyle = '#34D399';
  ctx.beginPath();
  ctx.arc(w - 280, 48, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = P.white;
  ctx.font = `800 24px ${F.heading}`;
  ctx.fillText('Datang langsung', w - 258, 49);

  // Left Info Card
  ctx.fillStyle = '#0D1B35';
  roundRect(ctx, 34, 128, 520, h - 164, 22);
  ctx.fill();
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.28)';
  ctx.lineWidth = 2;
  ctx.stroke();

  const rows = [
    { label: 'Unit Dipilih', val: 'Unit 6' },
    { label: 'Slot Waktu', val: '20:00 – 21:00 WIB' },
    { label: 'Nama Pelanggan', val: 'Bagas' },
    { label: 'Jalur & Bayar', val: 'Datang langsung • DP Lunas' },
  ];
  rows.forEach((r, idx) => {
    const ry = 166 + idx * 116;
    ctx.fillStyle = '#94A3B8';
    ctx.font = `700 22px ${F.heading}`;
    ctx.textAlign = 'left';
    ctx.fillText(r.label, 62, ry);

    ctx.fillStyle = P.white;
    ctx.font = `800 32px ${F.heading}`;
    ctx.fillText(r.val, 62, ry + 42);

    if (idx < rows.length - 1) {
      ctx.fillStyle = 'rgba(148, 163, 184, 0.14)';
      ctx.fillRect(62, ry + 78, 464, 2);
    }
  });

  // Right Action & Confirmation Panel
  const rx = 582;
  const rw = w - rx - 34;

  // Action button
  const btnPress = clickProgress > 0.05 && clickProgress < 0.7 ? 0.96 : 1;
  const bx = rx;
  const by = 128;
  const bw = rw;
  const bh = 136;

  ctx.save();
  ctx.translate(bx + bw / 2, by + bh / 2);
  ctx.scale(btnPress, btnPress);
  ctx.translate(-(bx + bw / 2), -(by + bh / 2));

  ctx.fillStyle = confirmed > 0.2 ? '#10B981' : '#059669';
  roundRect(ctx, bx, by, bw, bh, 22);
  ctx.fill();
  ctx.strokeStyle = '#6EE7B7';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = P.white;
  ctx.font = `800 32px ${F.heading}`;
  ctx.textAlign = 'center';
  ctx.fillText(
    confirmed > 0.2 ? 'Tercatat di Kalender ✓' : 'Catat ke Kalender',
    bx + bw / 2,
    by + bh / 2
  );
  ctx.restore();

  // On-screen tap ripple inside tablet button (clean UI feedback, no disembodied hand)
  if (clickProgress > 0.01 && clickProgress < 0.98) {
    ctx.save();
    ctx.strokeStyle = `rgba(255, 255, 255, ${(1 - clickProgress).toFixed(2)})`;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(bx + bw / 2, by + bh / 2, 16 + clickProgress * 56, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Confirmed Kode Booking Box
  if (confirmed > 0.02) {
    ctx.save();
    ctx.globalAlpha = confirmed;
    const cy = 294 + (1 - confirmed) * 20;
    const ch = h - 330;

    ctx.fillStyle = '#072E25';
    roundRect(ctx, rx, cy, rw, ch, 24);
    ctx.fill();
    ctx.strokeStyle = '#34D399';
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.fillStyle = '#A7F3D0';
    ctx.font = `800 24px ${F.heading}`;
    ctx.textAlign = 'center';
    ctx.fillText('KODE BOOKING', rx + rw / 2, cy + 64);

    ctx.fillStyle = '#34D399';
    ctx.font = `800 84px ${F.heading}`;
    ctx.fillText('BK-206', rx + rw / 2, cy + 162);

    ctx.fillStyle = '#E2E8F0';
    ctx.font = `700 24px ${F.body}`;
    ctx.fillText('Unit 6 (20:00) masuk kalender', rx + rw / 2, cy + 248);
    ctx.restore();
  } else {
    ctx.fillStyle = '#0D1B35';
    roundRect(ctx, rx, 294, rw, h - 330, 24);
    ctx.fill();
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#94A3B8';
    ctx.font = `700 24px ${F.body}`;
    ctx.textAlign = 'center';
    ctx.fillText('Siap dicatat ke kalender', rx + rw / 2, 460);
  }
}
