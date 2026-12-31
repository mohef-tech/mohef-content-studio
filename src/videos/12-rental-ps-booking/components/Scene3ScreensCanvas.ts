import { CCTV_FONTS as F, CCTV_PALETTE as P } from '../../09-cctv/timeline';
import {
  BookingChannel,
  CHANNEL_STYLE,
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

// Continues Scene 2's packed calendar; Unit 4 21:00-22:00 is open for next-available-slot redirect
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

  // Unit 4 (index 3): 20:00-21:00 filled by BK-204; 21:00-22:00 is empty next slot
  { unit: 3, startSlot: 0, span: 2, channel: 'online', tag: 'DP Lunas' },
  { unit: 3, startSlot: 2, span: 2, channel: 'chat', tag: 'Main' },

  // Unit 5 (index 4): 20:00-21:00 is BK-205 (edge case)
  { unit: 4, startSlot: 0, span: 2, channel: 'datang', tag: 'Datang' },
  { unit: 4, startSlot: 2, span: 2, channel: 'online', tag: 'Main' },
  { unit: 4, startSlot: 6, span: 2, channel: 'online', tag: 'Booking' },

  // Unit 6 (index 5): 20:00-21:00 filled by BK-206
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

export interface Scene3ScheduleBoardParams {
  frame: number;
  scene2Fade: number; // 1 -> 0 fade-out of Scene 2 ending overlay
  rejectFocus: number; // 0..1 highlight Unit 4 20:00 rejection
  nextGlow: number; // 0..1 highlight Unit 4 21:00 next empty slot
  edgeFocus: number; // 0..1 highlight Unit 5 edge case
  countdownRatio: number; // 1 -> 0 remaining grace countdown
  countdownSeconds: number; // 3, 2, 1, 0
  releasedProgress: number; // 0..1 Unit 5 cleared to "Slot dilepas"
  refillProgress: number; // 0..1 new booking BK-208 fills Unit 5
}

export function drawScene3ScheduleBoardCanvas(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  params: Scene3ScheduleBoardParams
): void {
  const {
    frame,
    scene2Fade,
    rejectFocus,
    nextGlow,
    edgeFocus,
    countdownRatio,
    countdownSeconds,
    releasedProgress,
    refillProgress,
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
  ctx.fillText('20:05 WIB', w - 284, 68);

  // Channel Legend Strip + Prominent Bentrok 0 Counter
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

  // Always-visible prominent BENTROK: 0 counter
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
    const isPeak = colIdx === 4 || colIdx === 5;
    const isNext = nextGlow > 0.1 && (colIdx === 6 || colIdx === 7);
    if (isPeak) {
      ctx.fillStyle = 'rgba(34, 211, 238, 0.14)';
      roundRect(ctx, slotsLeft + colIdx * colW + 4, headerY + 6, colW - 8, headerH - 12, 8);
      ctx.fill();
    } else if (isNext) {
      ctx.fillStyle = `rgba(52, 211, 153, ${(0.22 * nextGlow).toFixed(2)})`;
      roundRect(ctx, slotsLeft + colIdx * colW + 4, headerY + 6, colW - 8, headerH - 12, 8);
      ctx.fill();
    }
    ctx.fillStyle = isNext ? '#34D399' : isPeak ? '#22D3EE' : '#E2E8F0';
    ctx.font = `800 25px ${F.heading}`;
    ctx.fillText(time, cx, headerY + headerH / 2);
  });

  // Unit Rows
  for (let u = 0; u < 8; u++) {
    const ry = rowStartY + u * (rowH + rowGap);
    ctx.fillStyle = u % 2 === 0 ? '#0B172E' : '#0E1C36';
    roundRect(ctx, gridLeft, ry, gridRight - gridLeft, rowH, 12);
    ctx.fill();

    const isHighlightedUnit =
      (rejectFocus > 0.2 && u === 3) || (edgeFocus > 0.2 && u === 4);
    ctx.fillStyle = isHighlightedUnit ? '#1B3A6B' : '#13274B';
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

  const dimBackground = Math.max(rejectFocus * 0.42, edgeFocus * 0.42);

  // Base bookings
  BASE_BOOKINGS.forEach((b) => {
    const st = CHANNEL_STYLE[b.channel];
    const ry = rowStartY + b.unit * (rowH + rowGap);
    const bx = slotsLeft + b.startSlot * colW + 6;
    const bw = b.span * colW - 12;
    const by = ry + 8;
    const bh = rowH - 16;

    ctx.save();
    ctx.globalAlpha = 0.88 - dimBackground;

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

  // Unit 4 (index 3) 20:00–21:00: Online BK-204 (locked)
  {
    const st = CHANNEL_STYLE.online;
    const ry = rowStartY + 3 * (rowH + rowGap);
    const bx = slotsLeft + 4 * colW + 6;
    const bw = 2 * colW - 12;
    const by = ry + 8;
    const bh = rowH - 16;

    ctx.save();
    ctx.globalAlpha = edgeFocus > 0.1 ? 0.88 - edgeFocus * 0.42 : 1;

    ctx.fillStyle = st.fill;
    roundRect(ctx, bx, by, bw, bh, 12);
    ctx.fill();

    ctx.fillStyle = st.border;
    roundRect(ctx, bx, by, 12, bh, 6);
    ctx.fill();

    ctx.strokeStyle = rejectFocus > 0.1 ? '#F87171' : st.border;
    ctx.lineWidth = rejectFocus > 0.1 ? 5 : 3.5;
    roundRect(ctx, bx, by, bw, bh, 12);
    ctx.stroke();

    ctx.fillStyle = P.white;
    ctx.font = `800 25px ${F.heading}`;
    ctx.textAlign = 'left';
    ctx.fillText('Online', bx + 24, by + bh * 0.35);

    ctx.fillStyle = rejectFocus > 0.1 ? '#FCA5A5' : st.text;
    ctx.font = `700 20px ${F.body}`;
    ctx.fillText(
      rejectFocus > 0.1 ? 'BK-204 • Slot sudah terisi' : 'BK-204 • DP Lunas',
      bx + 24,
      by + bh * 0.72
    );
    ctx.restore();
  }

  // Unit 4 (index 3) 21:00–22:00: Empty Next Slot (glows brightly when redirected!)
  {
    const ry = rowStartY + 3 * (rowH + rowGap);
    const bx = slotsLeft + 6 * colW + 6;
    const bw = 2 * colW - 12;
    const by = ry + 8;
    const bh = rowH - 16;
    const glowPulse = 0.78 + 0.22 * Math.sin(frame * 0.25);

    ctx.save();
    if (nextGlow > 0.05) {
      ctx.fillStyle = `rgba(16, 185, 129, ${(0.28 * nextGlow * glowPulse).toFixed(2)})`;
      roundRect(ctx, bx - 4, by - 4, bw + 8, bh + 8, 15);
      ctx.fill();
    }

    ctx.setLineDash(nextGlow > 0.1 ? [] : [10, 8]);
    ctx.strokeStyle =
      nextGlow > 0.1
        ? `rgba(52, 211, 153, ${(0.95 * glowPulse).toFixed(2)})`
        : 'rgba(148, 163, 184, 0.45)';
    ctx.lineWidth = nextGlow > 0.1 ? 4.5 : 2.5;
    roundRect(ctx, bx, by, bw, bh, 12);
    ctx.stroke();
    ctx.setLineDash([]);

    if (nextGlow > 0.1) {
      ctx.fillStyle = '#34D399';
      ctx.font = `800 22px ${F.heading}`;
      ctx.textAlign = 'center';
      ctx.fillText('21:00 KOSONG', bx + bw / 2, by + bh * 0.36);

      ctx.fillStyle = '#E2E8F0';
      ctx.font = `700 18px ${F.body}`;
      ctx.fillText('Jam kosong berikutnya', bx + bw / 2, by + bh * 0.72);
    } else {
      ctx.fillStyle = 'rgba(148, 163, 184, 0.7)';
      ctx.font = `700 21px ${F.body}`;
      ctx.textAlign = 'center';
      ctx.fillText('Slot 21:00 Kosong', bx + bw / 2, by + bh / 2);
    }
    ctx.restore();
  }

  // Unit 6 (index 5) 20:00–21:00: Datang langsung BK-206
  {
    const st = CHANNEL_STYLE.datang;
    const ry = rowStartY + 5 * (rowH + rowGap);
    const bx = slotsLeft + 4 * colW + 6;
    const bw = 2 * colW - 12;
    const by = ry + 8;
    const bh = rowH - 16;

    ctx.save();
    ctx.globalAlpha = 0.9 - dimBackground;

    ctx.fillStyle = st.fill;
    roundRect(ctx, bx, by, bw, bh, 12);
    ctx.fill();

    ctx.fillStyle = st.border;
    roundRect(ctx, bx, by, 12, bh, 6);
    ctx.fill();

    ctx.strokeStyle = st.border;
    ctx.lineWidth = 3;
    roundRect(ctx, bx, by, bw, bh, 12);
    ctx.stroke();

    ctx.fillStyle = P.white;
    ctx.font = `800 25px ${F.heading}`;
    ctx.textAlign = 'left';
    ctx.fillText('Datang langsung', bx + 24, by + bh * 0.35);

    ctx.fillStyle = st.text;
    ctx.font = `700 20px ${F.body}`;
    ctx.fillText('BK-206 • DP Lunas', bx + 24, by + bh * 0.72);
    ctx.restore();
  }

  // Unit 5 (index 4) 20:00–21:00: Hero Edge Case Slot (BK-205 DP -> Countdown -> Slot dilepas -> BK-208)
  {
    const ry = rowStartY + 4 * (rowH + rowGap);
    const bx = slotsLeft + 4 * colW + 6;
    const bw = 2 * colW - 12;
    const by = ry + 8;
    const bh = rowH - 16;

    // 1) Before release: Chat BK-205 with amber countdown badge
    if (releasedProgress < 0.98) {
      const st = CHANNEL_STYLE.chat;
      ctx.save();
      ctx.globalAlpha = (1 - releasedProgress) * (rejectFocus > 0.1 ? 0.62 : 1);

      ctx.fillStyle = st.fill;
      roundRect(ctx, bx, by, bw, bh, 12);
      ctx.fill();

      ctx.fillStyle = edgeFocus > 0.1 ? '#FBBF24' : st.border;
      roundRect(ctx, bx, by, 12, bh, 6);
      ctx.fill();

      ctx.strokeStyle = edgeFocus > 0.1 ? '#FBBF24' : st.border;
      ctx.lineWidth = edgeFocus > 0.1 ? 4.5 : 3.2;
      roundRect(ctx, bx, by, bw, bh, 12);
      ctx.stroke();

      ctx.fillStyle = P.white;
      ctx.font = `800 24px ${F.heading}`;
      ctx.textAlign = 'left';
      ctx.fillText('Chat • BK-205', bx + 24, by + bh * 0.35);

      ctx.fillStyle = edgeFocus > 0.1 ? '#FDE68A' : st.text;
      ctx.font = `700 19px ${F.body}`;
      ctx.fillText(
        edgeFocus > 0.1
          ? `Sudah DP • Tenggang 00:0${countdownSeconds}`
          : 'BK-205 • DP Lunas',
        bx + 24,
        by + bh * 0.72
      );
      ctx.restore();
    }

    // 2) Released empty state: dashed emerald slot labeled "Slot dilepas"
    if (releasedProgress > 0.02 && refillProgress < 0.98) {
      const emptyAlpha = releasedProgress * (1 - refillProgress);
      ctx.save();
      ctx.globalAlpha = emptyAlpha;

      ctx.fillStyle = 'rgba(16, 185, 129, 0.14)';
      roundRect(ctx, bx, by, bw, bh, 12);
      ctx.fill();

      ctx.setLineDash([10, 7]);
      ctx.strokeStyle = '#34D399';
      ctx.lineWidth = 4;
      roundRect(ctx, bx, by, bw, bh, 12);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = '#34D399';
      ctx.font = `800 25px ${F.heading}`;
      ctx.textAlign = 'center';
      ctx.fillText('Slot dilepas', bx + bw / 2, by + bh * 0.36);

      ctx.fillStyle = '#D1FAE5';
      ctx.font = `700 19px ${F.body}`;
      ctx.fillText('Kosong • Bisa dibooking', bx + bw / 2, by + bh * 0.73);
      ctx.restore();
    }

    // 3) Refilled by new customer booking (BK-208 Online)
    if (refillProgress > 0.01) {
      const st = CHANNEL_STYLE.online;
      const scale = 0.88 + 0.12 * refillProgress;
      const cx = bx + bw / 2;
      const cy = by + bh / 2;

      ctx.save();
      ctx.globalAlpha = refillProgress;
      ctx.translate(cx, cy);
      ctx.scale(scale, scale);
      ctx.translate(-cx, -cy);

      ctx.fillStyle = st.fill;
      roundRect(ctx, bx, by, bw, bh, 12);
      ctx.fill();

      ctx.fillStyle = st.border;
      roundRect(ctx, bx, by, 12, bh, 6);
      ctx.fill();

      ctx.strokeStyle = '#34D399';
      ctx.lineWidth = 4.5;
      roundRect(ctx, bx, by, bw, bh, 12);
      ctx.stroke();

      ctx.fillStyle = P.white;
      ctx.font = `800 25px ${F.heading}`;
      ctx.textAlign = 'left';
      ctx.fillText('Online • BK-208', bx + 24, by + bh * 0.35);

      ctx.fillStyle = '#A7F3D0';
      ctx.font = `700 19px ${F.body}`;
      ctx.fillText('Pelanggan baru • DP Lunas', bx + 24, by + bh * 0.72);

      // Checkmark
      ctx.fillStyle = '#34D399';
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
  }

  // Current Time Line at 20:00
  const nowX = slotsLeft + 4 * colW;
  ctx.strokeStyle = 'rgba(34, 211, 238, 0.75)';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(nowX, headerY + headerH);
  ctx.lineTo(nowX, rowStartY + 8 * (rowH + rowGap) - rowGap);
  ctx.stroke();

  // Shoot 1 Board Callout (below Unit 4 in columns 6-7 area, never obscuring Unit 4 row!)
  if (rejectFocus > 0.02) {
    const popX = slotsLeft + 6 * colW + 4;
    const popW = w - 48 - popX;
    const popY = rowStartY + 4 * (rowH + rowGap) + 4;
    const popH = 3 * rowH + 2 * rowGap - 8;

    ctx.save();
    ctx.globalAlpha = rejectFocus;

    ctx.fillStyle = 'rgba(7, 17, 36, 0.96)';
    roundRect(ctx, popX, popY, popW, popH, 20);
    ctx.fill();
    ctx.strokeStyle = nextGlow > 0.3 ? '#34D399' : '#F87171';
    ctx.lineWidth = 3.5;
    ctx.stroke();

    ctx.fillStyle = '#F87171';
    ctx.font = `800 22px ${F.heading}`;
    ctx.textAlign = 'left';
    ctx.fillText('UJI BENTROK', popX + 22, popY + 38);

    ctx.fillStyle = P.white;
    ctx.font = `800 30px ${F.heading}`;
    ctx.fillText('Slot sudah terisi', popX + 22, popY + 84);

    ctx.fillStyle = '#CBD5E1';
    ctx.font = `600 20px ${F.body}`;
    ctx.fillText('Unit 4 • 20:00 ditolak', popX + 22, popY + 122);

    if (nextGlow > 0.08) {
      ctx.save();
      ctx.globalAlpha = rejectFocus * nextGlow;
      ctx.fillStyle = '#072E25';
      roundRect(ctx, popX + 18, popY + 150, popW - 36, 94, 16);
      ctx.fill();
      ctx.strokeStyle = '#34D399';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      ctx.fillStyle = '#34D399';
      ctx.font = `800 19px ${F.heading}`;
      ctx.fillText('DIALIHKAN KE JAM KOSONG', popX + 34, popY + 180);

      ctx.fillStyle = P.white;
      ctx.font = `800 24px ${F.heading}`;
      ctx.fillText('Unit 4 • 21:00 – 22:00', popX + 34, popY + 216);
      ctx.restore();
    } else {
      ctx.fillStyle = '#34D399';
      ctx.font = `800 24px ${F.heading}`;
      ctx.fillText('Bentrok tetap 0', popX + 22, popY + popH - 36);
    }

    ctx.restore();
  }

  // Shoot 2 Live Status Card right beside Unit 5 (columns 6-7, leaving Unit 5 20:00 unobstructed)
  if (edgeFocus > 0.02) {
    const popX = slotsLeft + 6 * colW + 4;
    const popW = w - 48 - popX;
    const popY = rowStartY + 3 * (rowH + rowGap) + 4;
    const popH = 3 * rowH + 2 * rowGap - 8;

    const isRefilled = refillProgress > 0.45;
    const isReleased = releasedProgress > 0.35 && !isRefilled;

    ctx.save();
    ctx.globalAlpha = edgeFocus;

    ctx.fillStyle = 'rgba(7, 17, 36, 0.96)';
    roundRect(ctx, popX, popY, popW, popH, 20);
    ctx.fill();
    ctx.strokeStyle = isRefilled ? '#34D399' : isReleased ? '#22D3EE' : '#FBBF24';
    ctx.lineWidth = 4;
    ctx.stroke();

    if (isRefilled) {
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
    } else if (isReleased) {
      ctx.fillStyle = '#22D3EE';
      ctx.font = `800 22px ${F.heading}`;
      ctx.textAlign = 'left';
      ctx.fillText('TENGGANG HABIS • 00:00', popX + 22, popY + 42);

      ctx.fillStyle = '#34D399';
      ctx.font = `800 42px ${F.heading}`;
      ctx.fillText('Slot dilepas', popX + 22, popY + 102);

      ctx.fillStyle = P.white;
      ctx.font = `700 22px ${F.body}`;
      ctx.fillText('Unit 5 • 20:00 berubah kosong', popX + 22, popY + 154);

      ctx.fillStyle = '#0D2B3E';
      roundRect(ctx, popX + 18, popY + 190, popW - 36, 72, 16);
      ctx.fill();
      ctx.strokeStyle = '#22D3EE';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      ctx.fillStyle = '#CFFAFE';
      ctx.font = `800 22px ${F.heading}`;
      ctx.textAlign = 'center';
      ctx.fillText('Siap dibooking orang lain', popX + popW / 2, popY + 226);
    } else {
      ctx.fillStyle = '#FBBF24';
      ctx.font = `800 21px ${F.heading}`;
      ctx.textAlign = 'left';
      ctx.fillText('SUDAH DP • BELUM DATANG', popX + 22, popY + 40);

      ctx.fillStyle = P.white;
      ctx.font = `700 24px ${F.body}`;
      ctx.fillText('Tenggang kedatangan:', popX + 22, popY + 84);

      ctx.fillStyle = countdownSeconds <= 1 ? '#F87171' : '#FBBF24';
      ctx.font = `800 72px ${F.heading}`;
      ctx.fillText(`00:0${countdownSeconds}`, popX + 22, popY + 158);

      // Countdown progress track
      const barX = popX + 22;
      const barY = popY + 216;
      const barW = popW - 44;
      ctx.fillStyle = '#1E293B';
      roundRect(ctx, barX, barY, barW, 18, 9);
      ctx.fill();

      const fillW = Math.max(12, barW * Math.max(0, Math.min(1, countdownRatio)));
      ctx.fillStyle = countdownSeconds <= 1 ? '#F87171' : '#FBBF24';
      roundRect(ctx, barX, barY, fillW, 18, 9);
      ctx.fill();

      ctx.fillStyle = '#94A3B8';
      ctx.font = `600 19px ${F.body}`;
      ctx.fillText('Unit 5 • BK-205 menunggu', popX + 22, popY + 258);
    }

    ctx.restore();
  }

  // Smooth continuity fade-out of Scene 2's right callout card (frames 0..14)
  if (scene2Fade > 0.01) {
    const fx = slotsLeft + 4 * colW - 2;
    const fy = rowStartY + 3 * (rowH + rowGap) - 2;
    const fw = 2 * colW + 4;
    const fh = 3 * rowH + 2 * rowGap + 4;

    ctx.save();
    ctx.globalAlpha = scene2Fade;

    ctx.strokeStyle = '#34D399';
    ctx.lineWidth = 6;
    roundRect(ctx, fx, fy, fw, fh, 18);
    ctx.stroke();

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
}

export interface NegativePhoneDrawParams {
  buttonPress: number; // 0..1 tap press
  rejected: number; // 0..1 rejection state "Slot sudah terisi"
  nextGlow: number; // 0..1 highlight next empty slot 21:00
  frame: number;
}

export function drawNegativeTestPhoneCanvas(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  params: NegativePhoneDrawParams
): void {
  const { buttonPress, rejected, nextGlow, frame } = params;

  ctx.fillStyle = '#071124';
  ctx.fillRect(0, 0, w, h);

  // Header
  ctx.fillStyle = '#0D1C38';
  ctx.fillRect(0, 0, w, 148);
  ctx.fillStyle = '#94A3B8';
  ctx.font = `700 26px ${F.heading}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('20:01', 48, 52);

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

  // Always-visible Bentrok 0 pill in phone header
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

  // Selected Unit & Slot Card (trying to take Unit 4 20:00)
  ctx.fillStyle = '#0E203E';
  roundRect(ctx, 44, 182, w - 88, 210, 26);
  ctx.fill();
  ctx.strokeStyle = rejected > 0.1 ? '#F87171' : '#22D3EE';
  ctx.lineWidth = 3.5;
  ctx.stroke();

  ctx.fillStyle = rejected > 0.1 ? '#FCA5A5' : '#22D3EE';
  ctx.font = `800 24px ${F.heading}`;
  ctx.textAlign = 'left';
  ctx.fillText('PELANGGAN LAIN • PILIH SLOT', 76, 224);

  ctx.fillStyle = P.white;
  ctx.font = `800 40px ${F.heading}`;
  ctx.fillText('Unit 4  •  20:00 – 21:00', 76, 282);

  ctx.fillStyle = '#CBD5E1';
  ctx.font = `700 26px ${F.body}`;
  ctx.fillText('Fajar  •  0813-4421-9088', 76, 342);

  // Middle Area: Before tap shows DP info; on rejection shows unmistakable "Slot sudah terisi" card
  if (rejected < 0.05) {
    ctx.fillStyle = '#0C1A33';
    roundRect(ctx, 44, 434, w - 88, 220, 24);
    ctx.fill();
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.fillStyle = '#93C5FD';
    ctx.font = `700 25px ${F.heading}`;
    ctx.fillText('Ringkasan Booking', 76, 484);

    ctx.fillStyle = P.white;
    ctx.font = `800 34px ${F.heading}`;
    ctx.fillText('1 Jam Main  •  DP Rp 20.000', 76, 544);

    ctx.fillStyle = '#CBD5E1';
    ctx.font = `600 25px ${F.body}`;
    ctx.fillText('Cek ketersediaan jam 20:00', 76, 602);
  } else {
    ctx.save();
    ctx.globalAlpha = rejected;
    const shake =
      rejected < 0.7 ? Math.sin(frame * 1.4) * (1 - rejected / 0.7) * 8 : 0;

    ctx.fillStyle = '#3B0F19';
    roundRect(ctx, 44 + shake, 430, w - 88, 390, 28);
    ctx.fill();
    ctx.strokeStyle = '#F87171';
    ctx.lineWidth = 5;
    ctx.stroke();

    // Red X badge
    ctx.fillStyle = '#EF4444';
    ctx.beginPath();
    ctx.arc(w / 2 + shake, 514, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = P.white;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(w / 2 + shake - 16, 498);
    ctx.lineTo(w / 2 + shake + 16, 530);
    ctx.moveTo(w / 2 + shake + 16, 498);
    ctx.lineTo(w / 2 + shake - 16, 530);
    ctx.stroke();

    ctx.fillStyle = '#FCA5A5';
    ctx.font = `800 26px ${F.heading}`;
    ctx.textAlign = 'center';
    ctx.fillText('DITOLAK SISTEM', w / 2 + shake, 594);

    ctx.fillStyle = P.white;
    ctx.font = `800 54px ${F.heading}`;
    ctx.fillText('Slot sudah terisi', w / 2 + shake, 668);

    ctx.fillStyle = '#FECACA';
    ctx.font = `700 26px ${F.body}`;
    ctx.fillText('Unit 4 jam 20:00 terkunci (BK-204)', w / 2 + shake, 738);

    ctx.fillStyle = '#34D399';
    ctx.font = `800 24px ${F.heading}`;
    ctx.fillText('Bentrok 0 • Tidak bisa ganda', w / 2 + shake, 786);
    ctx.restore();
  }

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

  ctx.fillStyle = rejected > 0.2 ? '#991B1B' : '#0EA5E9';
  roundRect(ctx, btnX, btnY, btnW, btnH, 28);
  ctx.fill();
  ctx.strokeStyle = rejected > 0.2 ? '#F87171' : '#38BDF8';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = P.white;
  ctx.font = `800 36px ${F.heading}`;
  ctx.textAlign = 'center';
  ctx.fillText(
    rejected > 0.2 ? 'Ditolak • Slot sudah terisi' : 'Booking Unit 4 (20:00)',
    cx,
    cy
  );
  ctx.restore();

  // Next Empty Glowing Slot Redirect Card (appears below button after hold on rejection)
  if (nextGlow > 0.02) {
    ctx.save();
    ctx.globalAlpha = nextGlow;
    const cardY = 1185 + (1 - nextGlow) * 24;
    const glowPulse = 0.78 + 0.22 * Math.sin(frame * 0.25);

    ctx.fillStyle = '#072E25';
    roundRect(ctx, 44, cardY, w - 88, 320, 28);
    ctx.fill();
    ctx.strokeStyle = `rgba(52, 211, 153, ${glowPulse.toFixed(2)})`;
    ctx.lineWidth = 5;
    ctx.stroke();

    ctx.fillStyle = '#34D399';
    ctx.font = `800 25px ${F.heading}`;
    ctx.textAlign = 'center';
    ctx.fillText('JAM KOSONG BERIKUTNYA', w / 2, cardY + 60);

    ctx.fillStyle = P.white;
    ctx.font = `800 54px ${F.heading}`;
    ctx.fillText('21:00 – 22:00', w / 2, cardY + 142);

    ctx.fillStyle = '#A7F3D0';
    ctx.font = `700 28px ${F.body}`;
    ctx.fillText('Unit 4 • Slot tersedia', w / 2, cardY + 210);

    ctx.fillStyle = '#10B981';
    roundRect(ctx, 132, cardY + 242, w - 264, 52, 26);
    ctx.fill();
    ctx.fillStyle = '#042119';
    ctx.font = `800 24px ${F.heading}`;
    ctx.fillText('Pilih Jam Kosong Ini', w / 2, cardY + 269);
    ctx.restore();
  }
}

export interface Scene3CashierTabletParams {
  phase: 'reject' | 'countdown' | 'released' | 'refilled';
  countdownSeconds: number;
}

export function drawScene3CashierTabletCanvas(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  params: Scene3CashierTabletParams
): void {
  const { phase, countdownSeconds } = params;

  ctx.fillStyle = '#071124';
  ctx.fillRect(0, 0, w, h);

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

  // Status Card on tablet
  ctx.fillStyle = '#0D1B35';
  roundRect(ctx, 34, 128, w - 68, h - 162, 24);
  ctx.fill();
  ctx.strokeStyle =
    phase === 'reject'
      ? '#F87171'
      : phase === 'countdown'
        ? '#FBBF24'
        : phase === 'released'
          ? '#22D3EE'
          : '#34D399';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.textAlign = 'left';
  if (phase === 'reject') {
    ctx.fillStyle = '#FCA5A5';
    ctx.font = `800 26px ${F.heading}`;
    ctx.fillText('UNIT 4 • 20:00', 76, 200);
    ctx.fillStyle = P.white;
    ctx.font = `800 54px ${F.heading}`;
    ctx.fillText('Slot sudah terisi', 76, 276);
    ctx.fillStyle = '#34D399';
    ctx.font = `700 32px ${F.body}`;
    ctx.fillText('Jam kosong berikutnya: 21:00', 76, 356);
  } else if (phase === 'countdown') {
    ctx.fillStyle = '#FBBF24';
    ctx.font = `800 26px ${F.heading}`;
    ctx.fillText('UNIT 5 • BK-205 • SUDAH DP', 76, 200);
    ctx.fillStyle = P.white;
    ctx.font = `800 52px ${F.heading}`;
    ctx.fillText(`Tenggang 00:0${countdownSeconds}`, 76, 276);
    ctx.fillStyle = '#CBD5E1';
    ctx.font = `700 30px ${F.body}`;
    ctx.fillText('Menunggu kedatangan pelanggan', 76, 356);
  } else if (phase === 'released') {
    ctx.fillStyle = '#22D3EE';
    ctx.font = `800 26px ${F.heading}`;
    ctx.fillText('UNIT 5 • 20:00 – 21:00', 76, 200);
    ctx.fillStyle = '#34D399';
    ctx.font = `800 62px ${F.heading}`;
    ctx.fillText('Slot dilepas', 76, 282);
    ctx.fillStyle = P.white;
    ctx.font = `700 30px ${F.body}`;
    ctx.fillText('Kosong • Bisa dibooking orang lain', 76, 362);
  } else {
    ctx.fillStyle = '#34D399';
    ctx.font = `800 26px ${F.heading}`;
    ctx.fillText('UNIT 5 • 20:00 – 21:00', 76, 200);
    ctx.fillStyle = P.white;
    ctx.font = `800 56px ${F.heading}`;
    ctx.fillText('Terisi: BK-208', 76, 280);
    ctx.fillStyle = '#A7F3D0';
    ctx.font = `700 30px ${F.body}`;
    ctx.fillText('Online • DP Lunas • Bentrok 0', 76, 360);
  }
}
