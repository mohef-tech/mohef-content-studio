import { CCTV_FONTS as F, CCTV_PALETTE as P } from '../../09-cctv/timeline';

export const SCHEDULE_W = 1680;
export const SCHEDULE_H = 1120;

export const GAME_SCREEN_W = 512;
export const GAME_SCREEN_H = 288;

export type BookingChannel = 'online' | 'chat' | 'datang';

export const CHANNEL_STYLE: Record<
  BookingChannel,
  { label: string; short: string; fill: string; border: string; glow: string; text: string }
> = {
  online: {
    label: 'Online',
    short: 'Online',
    fill: '#0D3B56',
    border: '#22D3EE',
    glow: 'rgba(34, 211, 238, 0.35)',
    text: '#CFFAFE',
  },
  chat: {
    label: 'Chat',
    short: 'Chat',
    fill: '#4C2412',
    border: '#FB923C',
    glow: 'rgba(251, 146, 60, 0.35)',
    text: '#FFEDD5',
  },
  datang: {
    label: 'Datang langsung',
    short: 'Datang',
    fill: '#0D3E33',
    border: '#34D399',
    glow: 'rgba(52, 211, 153, 0.35)',
    text: '#D1FAE5',
  },
};

interface SlotBooking {
  unit: number; // 0..7
  startSlot: number; // 0..7 (each = 30 min: 18:00..21:30)
  span: number; // 1..3
  channel: BookingChannel;
  tag: string;
  contested?: boolean;
}

const TIME_SLOTS = ['18:00', '18:30', '19:00', '19:30', '20:00', '20:30', '21:00', '21:30'];

// Packed colorful 30-minute schedule across all 8 units and all 3 channels
const SCHEDULE_BOOKINGS: SlotBooking[] = [
  // Unit 1
  { unit: 0, startSlot: 0, span: 2, channel: 'online', tag: 'DP Lunas' },
  { unit: 0, startSlot: 2, span: 2, channel: 'datang', tag: 'Main' },
  { unit: 0, startSlot: 4, span: 2, channel: 'chat', tag: 'Booking' },
  { unit: 0, startSlot: 6, span: 2, channel: 'online', tag: 'DP Lunas' },
  // Unit 2
  { unit: 1, startSlot: 0, span: 2, channel: 'chat', tag: 'DP Lunas' },
  { unit: 1, startSlot: 2, span: 2, channel: 'online', tag: 'Main' },
  { unit: 1, startSlot: 4, span: 1, channel: 'datang', tag: 'Datang' },
  { unit: 1, startSlot: 5, span: 3, channel: 'online', tag: 'Booking' },
  // Unit 3
  { unit: 2, startSlot: 0, span: 1, channel: 'datang', tag: 'Datang' },
  { unit: 2, startSlot: 1, span: 3, channel: 'online', tag: 'Main' },
  { unit: 2, startSlot: 4, span: 2, channel: 'online', tag: 'DP Lunas' },
  { unit: 2, startSlot: 6, span: 2, channel: 'chat', tag: 'Booking' },
  // Unit 4 (Unit 4, 20:00–20:30 is the contested peak slot!)
  { unit: 3, startSlot: 0, span: 2, channel: 'online', tag: 'DP Lunas' },
  { unit: 3, startSlot: 2, span: 2, channel: 'chat', tag: 'Main' },
  { unit: 3, startSlot: 4, span: 2, channel: 'online', tag: 'DP Terkunci', contested: true },
  { unit: 3, startSlot: 6, span: 2, channel: 'datang', tag: 'Datang' },
  // Unit 5
  { unit: 4, startSlot: 0, span: 2, channel: 'datang', tag: 'Datang' },
  { unit: 4, startSlot: 2, span: 2, channel: 'online', tag: 'Main' },
  { unit: 4, startSlot: 4, span: 2, channel: 'chat', tag: 'DP Lunas' },
  { unit: 4, startSlot: 6, span: 2, channel: 'online', tag: 'Booking' },
  // Unit 6
  { unit: 5, startSlot: 0, span: 3, channel: 'chat', tag: 'DP Lunas' },
  { unit: 5, startSlot: 3, span: 2, channel: 'datang', tag: 'Main' },
  { unit: 5, startSlot: 5, span: 2, channel: 'online', tag: 'Booking' },
  { unit: 5, startSlot: 7, span: 1, channel: 'chat', tag: 'Chat' },
  // Unit 7
  { unit: 6, startSlot: 0, span: 2, channel: 'online', tag: 'Booking' },
  { unit: 6, startSlot: 2, span: 2, channel: 'datang', tag: 'Main' },
  { unit: 6, startSlot: 4, span: 2, channel: 'online', tag: 'DP Lunas' },
  { unit: 6, startSlot: 6, span: 2, channel: 'chat', tag: 'Booking' },
  // Unit 8
  { unit: 7, startSlot: 0, span: 2, channel: 'chat', tag: 'DP Lunas' },
  { unit: 7, startSlot: 2, span: 2, channel: 'online', tag: 'Main' },
  { unit: 7, startSlot: 4, span: 2, channel: 'datang', tag: 'Datang' },
  { unit: 7, startSlot: 6, span: 2, channel: 'online', tag: 'Booking' },
];

export function roundRect(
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

export interface ScheduleBoardDrawParams {
  frame: number;
  channelHighlight: number; // 0..1 highlight on 3 channels
  contestedFocus: number; // 0..1 focus on contested slot (Unit 4 20:00)
  zeroReveal: number; // 0..1 Bentrok 0 prominent counter reveal
}

export function drawScheduleBoardCanvas(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  params: ScheduleBoardDrawParams
): void {
  const { frame, channelHighlight, contestedFocus, zeroReveal } = params;

  // Deep crisp dark navy dashboard surface
  ctx.fillStyle = '#071124';
  ctx.fillRect(0, 0, w, h);

  // Subtle radial ambient glow top-center
  const bgGlow = ctx.createRadialGradient(w * 0.5, 90, 40, w * 0.5, 220, w * 0.62);
  bgGlow.addColorStop(0, 'rgba(34, 211, 238, 0.12)');
  bgGlow.addColorStop(0.55, 'rgba(17, 34, 64, 0.08)');
  bgGlow.addColorStop(1, 'rgba(7, 17, 36, 0)');
  ctx.fillStyle = bgGlow;
  ctx.fillRect(0, 0, w, h);

  // Top Header Bar
  ctx.fillStyle = '#0D1C38';
  ctx.fillRect(0, 0, w, 134);
  ctx.fillStyle = 'rgba(34, 211, 238, 0.32)';
  ctx.fillRect(0, 132, w, 3);

  // Brand dot / icon
  ctx.fillStyle = P.orange;
  roundRect(ctx, 44, 34, 66, 66, 16);
  ctx.fill();
  ctx.fillStyle = P.white;
  ctx.font = `800 34px ${F.heading}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('PS', 77, 68);

  // Main Header Title
  ctx.fillStyle = P.white;
  ctx.font = `800 44px ${F.heading}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('JADWAL BOOKING RENTAL PS', 132, 54);

  ctx.fillStyle = '#93C5FD';
  ctx.font = `600 24px ${F.body}`;
  ctx.fillText('8 Unit Aktif  •  Slot per 30 Menit  •  Malam Ini', 132, 96);

  // Right status pill: Jam 20:00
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

  // Channel Legend Strip (Online, Chat, Datang langsung)
  const legendY = 154;
  const legendH = 78;
  ctx.fillStyle = '#0B1830';
  roundRect(ctx, 40, legendY, w - 80, legendH, 18);
  ctx.fill();
  ctx.strokeStyle =
    channelHighlight > 0.05
      ? `rgba(34, 211, 238, ${(0.3 + channelHighlight * 0.6).toFixed(2)})`
      : 'rgba(148, 163, 184, 0.24)';
  ctx.lineWidth = channelHighlight > 0.05 ? 3.5 : 2;
  ctx.stroke();

  ctx.fillStyle = '#CBD5E1';
  ctx.font = `800 24px ${F.heading}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('3 JALUR BOOKING:', 64, legendY + legendH / 2);

  const channels: BookingChannel[] = ['online', 'chat', 'datang'];
  const pillSpecs = [
    { key: 'online' as BookingChannel, x: 326, w: 204 },
    { key: 'chat' as BookingChannel, x: 548, w: 184 },
    { key: 'datang' as BookingChannel, x: 750, w: 332 },
  ];

  pillSpecs.forEach((spec, idx) => {
    const st = CHANNEL_STYLE[spec.key];
    const wave =
      channelHighlight > 0.05
        ? Math.max(0, Math.sin(frame * 0.16 - idx * 0.9) * 0.5 + 0.5) * channelHighlight
        : 0;
    ctx.fillStyle = st.fill;
    roundRect(ctx, spec.x, legendY + 13, spec.w, 52, 26);
    ctx.fill();
    ctx.strokeStyle = st.border;
    ctx.lineWidth = 2.5 + wave * 2.5;
    ctx.stroke();

    ctx.fillStyle = st.border;
    ctx.beginPath();
    ctx.arc(spec.x + 26, legendY + 39, 10 + wave * 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = P.white;
    ctx.font = `800 26px ${F.heading}`;
    ctx.textAlign = 'left';
    ctx.fillText(st.label, spec.x + 48, legendY + 40);
  });

  // Right side of legend bar: inline Bentrok badge
  const badgeX = w - 348;
  ctx.fillStyle = zeroReveal > 0.1 ? '#072E25' : '#0E203D';
  roundRect(ctx, badgeX, legendY + 11, 290, 56, 16);
  ctx.fill();
  ctx.strokeStyle = zeroReveal > 0.1 ? '#34D399' : 'rgba(148, 163, 184, 0.35)';
  ctx.lineWidth = zeroReveal > 0.1 ? 3.5 : 2;
  ctx.stroke();

  ctx.fillStyle = zeroReveal > 0.1 ? '#A7F3D0' : '#94A3B8';
  ctx.font = `800 24px ${F.heading}`;
  ctx.textAlign = 'left';
  ctx.fillText('BENTROK:', badgeX + 22, legendY + 40);

  ctx.fillStyle = zeroReveal > 0.1 ? '#34D399' : P.white;
  ctx.font = `800 38px ${F.heading}`;
  ctx.textAlign = 'right';
  ctx.fillText('0', badgeX + 264, legendY + 40);

  // Schedule Grid Layout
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
    const isPeak = colIdx === 4;
    if (isPeak) {
      ctx.fillStyle = 'rgba(34, 211, 238, 0.16)';
      roundRect(ctx, slotsLeft + colIdx * colW + 4, headerY + 6, colW - 8, headerH - 12, 8);
      ctx.fill();
    }
    ctx.fillStyle = isPeak ? '#22D3EE' : '#E2E8F0';
    ctx.font = `800 25px ${F.heading}`;
    ctx.fillText(time, cx, headerY + headerH / 2);
  });

  // Grid Rows for Unit 1 .. Unit 8
  for (let u = 0; u < 8; u++) {
    const ry = rowStartY + u * (rowH + rowGap);
    ctx.fillStyle = u % 2 === 0 ? '#0B172E' : '#0E1C36';
    roundRect(ctx, gridLeft, ry, gridRight - gridLeft, rowH, 12);
    ctx.fill();

    // Unit label cell
    ctx.fillStyle = '#13274B';
    roundRect(ctx, gridLeft + 6, ry + 6, unitColW - 14, rowH - 12, 10);
    ctx.fill();
    ctx.fillStyle = P.white;
    ctx.font = `800 26px ${F.heading}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`Unit ${u + 1}`, gridLeft + unitColW / 2 - 1, ry + rowH / 2);

    // Subtle vertical slot dividers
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

  // Draw Booking Blocks
  SCHEDULE_BOOKINGS.forEach((b) => {
    const st = CHANNEL_STYLE[b.channel];
    const ry = rowStartY + b.unit * (rowH + rowGap);
    const bx = slotsLeft + b.startSlot * colW + 6;
    const bw = b.span * colW - 12;
    const by = ry + 8;
    const bh = rowH - 16;

    const dimOthers = contestedFocus > 0.05 && !b.contested ? 1 - contestedFocus * 0.42 : 1;
    ctx.save();
    ctx.globalAlpha = dimOthers;

    ctx.fillStyle = st.fill;
    roundRect(ctx, bx, by, bw, bh, 12);
    ctx.fill();

    // Left color accent bar
    ctx.fillStyle = st.border;
    roundRect(ctx, bx, by, 10, bh, 5);
    ctx.fill();

    ctx.strokeStyle = st.border;
    ctx.lineWidth = b.contested && contestedFocus > 0.05 ? 4.5 : 2.2;
    roundRect(ctx, bx, by, bw, bh, 12);
    ctx.stroke();

    // Block texts
    ctx.fillStyle = P.white;
    ctx.font = `800 24px ${F.heading}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(st.short, bx + 22, by + bh * 0.36);

    ctx.fillStyle = st.text;
    ctx.font = `600 19px ${F.body}`;
    ctx.fillText(b.tag, bx + 22, by + bh * 0.72);

    ctx.restore();
  });

  // Current Time Line at 20:00 (slot index 4)
  const nowX = slotsLeft + 4 * colW;
  ctx.strokeStyle = 'rgba(34, 211, 238, 0.72)';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(nowX, headerY + headerH);
  ctx.lineTo(nowX, rowStartY + 8 * (rowH + rowGap) - rowGap);
  ctx.stroke();

  // Contested Slot Highlight Callout (Unit 4, 20:00–20:30)
  if (contestedFocus > 0.02) {
    const ry = rowStartY + 3 * (rowH + rowGap);
    const bx = slotsLeft + 4 * colW + 4;
    const bw = 2 * colW - 8;
    const by = ry + 4;
    const bh = rowH - 8;

    const ringPulse = 0.7 + 0.3 * Math.sin(frame * 0.22);
    ctx.save();
    ctx.globalAlpha = contestedFocus;

    // Outer highlight glow
    ctx.strokeStyle = `rgba(251, 146, 60, ${(0.85 * ringPulse).toFixed(2)})`;
    ctx.lineWidth = 7;
    roundRect(ctx, bx - 4, by - 4, bw + 8, bh + 8, 16);
    ctx.stroke();

    // Floating badge right beside the contested slot (clamped cleanly inside right margin)
    const popW = 350;
    const popH = 140;
    const popX = Math.min(bx + bw + 14, w - popW - 48);
    const popY = by - 26;

    ctx.fillStyle = 'rgba(7, 17, 36, 0.96)';
    roundRect(ctx, popX, popY, popW, popH, 18);
    ctx.fill();
    ctx.strokeStyle = '#FB923C';
    ctx.lineWidth = 3.5;
    ctx.stroke();

    ctx.fillStyle = '#FB923C';
    ctx.font = `800 22px ${F.heading}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('1 SLOT DIPEREBUTKAN', popX + 22, popY + 34);

    ctx.fillStyle = P.white;
    ctx.font = `700 21px ${F.body}`;
    ctx.fillText('Unit 4 • 20:00 – 21:00', popX + 22, popY + 68);

    // Three tiny channel pills inside callout
    channels.forEach((ch, ci) => {
      const st = CHANNEL_STYLE[ch];
      const cx = popX + 20 + ci * 106;
      ctx.fillStyle = st.fill;
      roundRect(ctx, cx, popY + 92, 98, 30, 15);
      ctx.fill();
      ctx.strokeStyle = st.border;
      ctx.lineWidth = 1.8;
      ctx.stroke();
      ctx.fillStyle = P.white;
      ctx.font = `700 16px ${F.heading}`;
      ctx.textAlign = 'center';
      ctx.fillText(st.short, cx + 49, popY + 108);
    });
    ctx.restore();
  }

  // Big Centered "BENTROK 0" Display Card on the Schedule Board
  if (zeroReveal > 0.02) {
    ctx.save();
    ctx.globalAlpha = zeroReveal;

    // Soft dark scrim over middle of schedule so the giant counter pops unmistakably
    ctx.fillStyle = `rgba(5, 11, 24, ${(0.74 * zeroReveal).toFixed(2)})`;
    ctx.fillRect(0, 244, w, h - 244);

    const cardW = 860;
    const cardH = 490;
    const cardX = (w - cardW) / 2;
    const cardY = 256 + (h - 256 - cardH) / 2;

    // Emerald glow behind card
    const glow = ctx.createRadialGradient(
      w / 2,
      cardY + cardH / 2,
      50,
      w / 2,
      cardY + cardH / 2,
      480
    );
    glow.addColorStop(0, 'rgba(52, 211, 153, 0.36)');
    glow.addColorStop(0.6, 'rgba(34, 211, 238, 0.14)');
    glow.addColorStop(1, 'rgba(7, 17, 36, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(cardX - 120, cardY - 100, cardW + 240, cardH + 200);

    // Card surface
    ctx.fillStyle = '#0B1C36';
    roundRect(ctx, cardX, cardY, cardW, cardH, 38);
    ctx.fill();
    ctx.strokeStyle = '#34D399';
    ctx.lineWidth = 7;
    ctx.stroke();

    // Inner accent top bar
    ctx.fillStyle = '#34D399';
    roundRect(ctx, cardX + 310, cardY + 28, 240, 9, 5);
    ctx.fill();

    // Label: BENTROK
    ctx.fillStyle = '#A7F3D0';
    ctx.font = `800 66px ${F.heading}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('BENTROK', w / 2, cardY + 122);

    // Giant "0"
    ctx.fillStyle = '#34D399';
    ctx.font = `800 248px ${F.heading}`;
    ctx.fillText('0', w / 2, cardY + 296);

    // Clean subtitle inside card
    ctx.fillStyle = '#E2E8F0';
    ctx.font = `700 30px ${F.body}`;
    ctx.fillText('Semua slot 30 menit terkunci rapi', w / 2, cardY + 436);

    ctx.restore();
  }
}

export function drawGameplayScreen(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  variant: number,
  frame: number
): void {
  const t = frame / 30;
  if (variant === 0) {
    // Football night stadium match
    const pitchGrad = ctx.createLinearGradient(0, 0, 0, h);
    pitchGrad.addColorStop(0, '#0D2A1A');
    pitchGrad.addColorStop(0.25, '#16532D');
    pitchGrad.addColorStop(1, '#1E6F3D');
    ctx.fillStyle = pitchGrad;
    ctx.fillRect(0, 0, w, h);

    // Stadium crowd strip at top
    ctx.fillStyle = '#0F1B33';
    ctx.fillRect(0, 0, w, 58);
    for (let i = 0; i < 18; i++) {
      ctx.fillStyle = i % 3 === 0 ? '#22D3EE' : i % 3 === 1 ? '#FB923C' : '#F8FAFC';
      ctx.globalAlpha = 0.32;
      ctx.fillRect(10 + i * 28, 18 + (i % 2) * 14, 18, 6);
    }
    ctx.globalAlpha = 1;

    // Pitch stripes
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    for (let s = 0; s < 6; s++) {
      if (s % 2 === 0) ctx.fillRect(s * (w / 6), 58, w / 6, h - 58);
    }

    // Center circle & line
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(w / 2, 58);
    ctx.lineTo(w / 2, h);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(w / 2, h * 0.6, 56, 34, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Moving players
    const ballX = w * 0.5 + Math.sin(t * 2.1) * 125;
    const ballY = h * 0.58 + Math.cos(t * 2.7) * 48;
    for (let p = 0; p < 8; p++) {
      const teamA = p < 4;
      const px =
        w * (teamA ? 0.32 : 0.68) +
        Math.sin(t * (1.2 + p * 0.23) + p) * 68 +
        (teamA ? 18 : -18);
      const py = 96 + (p % 4) * 44 + Math.cos(t * 1.6 + p) * 16;
      ctx.fillStyle = teamA ? '#22D3EE' : '#F97316';
      ctx.beginPath();
      ctx.arc(px, py, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    // Ball
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(ballX, ballY, 6, 0, Math.PI * 2);
    ctx.fill();

    // Score HUD
    ctx.fillStyle = 'rgba(7, 15, 32, 0.85)';
    roundRect(ctx, 18, 14, 156, 34, 8);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `800 18px ${F.heading}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('BLU  2 - 1  ORG', 96, 31);
  } else if (variant === 1) {
    // Neon night street racing
    const skyGrad = ctx.createLinearGradient(0, 0, 0, h * 0.5);
    skyGrad.addColorStop(0, '#090D24');
    skyGrad.addColorStop(1, '#1E1B4B');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, w, h * 0.52);

    // Neon skyline
    ctx.fillStyle = '#111834';
    for (let i = 0; i < 12; i++) {
      const bh = 30 + ((i * 37) % 62);
      ctx.fillRect(i * 44, h * 0.52 - bh, 38, bh);
    }
    // Horizon glow
    const hor = ctx.createLinearGradient(0, h * 0.44, 0, h * 0.58);
    hor.addColorStop(0, 'rgba(34, 211, 238, 0)');
    hor.addColorStop(0.5, 'rgba(249, 115, 22, 0.5)');
    hor.addColorStop(1, 'rgba(34, 211, 238, 0)');
    ctx.fillStyle = hor;
    ctx.fillRect(0, h * 0.44, w, h * 0.14);

    // Perspective road
    ctx.fillStyle = '#141B2D';
    ctx.fillRect(0, h * 0.52, w, h * 0.48);

    const shift = (t * 4.5) % 1;
    ctx.strokeStyle = '#22D3EE';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(w * 0.5 - 32, h * 0.52);
    ctx.lineTo(28, h);
    ctx.moveTo(w * 0.5 + 32, h * 0.52);
    ctx.lineTo(w - 28, h);
    ctx.stroke();

    // Dashed center stripes moving fast
    ctx.fillStyle = '#FB923C';
    for (let i = 0; i < 6; i++) {
      const d = (i + shift) / 6;
      const y = h * 0.52 + d * d * (h * 0.48);
      const sw = 4 + d * 12;
      const sh = 6 + d * 24;
      ctx.fillRect(w * 0.5 - sw / 2, y, sw, sh);
    }

    // Player sports car rear silhouette + red tail-light bar
    const carX = w * 0.5 + Math.sin(t * 2.4) * 38;
    ctx.fillStyle = '#0F172A';
    roundRect(ctx, carX - 52, h * 0.72, 104, 48, 12);
    ctx.fill();
    ctx.fillStyle = '#EF4444';
    ctx.fillRect(carX - 44, h * 0.78, 88, 10);
    ctx.fillStyle = '#38BDF8';
    ctx.fillRect(carX - 36, h * 0.73, 72, 14);

    // Speed HUD
    ctx.fillStyle = '#22D3EE';
    ctx.font = `800 22px ${F.heading}`;
    ctx.textAlign = 'right';
    ctx.fillText(`${232 + Math.round(Math.sin(t * 3) * 14)} KM/H`, w - 22, h - 22);
  } else if (variant === 2) {
    // Esports Fighting Arena
    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, '#1A103D');
    bg.addColorStop(0.5, '#0F1F42');
    bg.addColorStop(1, '#2D142C');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Arena floor
    ctx.fillStyle = '#182442';
    ctx.fillRect(0, h * 0.72, w, h * 0.28);
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.45)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, h * 0.72);
    ctx.lineTo(w, h * 0.72);
    ctx.stroke();

    // Dual HP bars
    ctx.fillStyle = '#0B162C';
    ctx.fillRect(24, 18, 196, 20);
    ctx.fillRect(w - 220, 18, 196, 20);
    ctx.fillStyle = '#22D3EE';
    ctx.fillRect(26, 20, 152, 16);
    ctx.fillStyle = '#FB923C';
    ctx.fillRect(w - 218 + 34, 20, 160, 16);

    // Two energetic stylized fighters
    const clash = Math.sin(t * 4.5);
    const f1x = w * 0.36 + clash * 18;
    const f2x = w * 0.64 - clash * 18;

    ctx.fillStyle = '#38BDF8';
    roundRect(ctx, f1x - 20, h * 0.42, 40, 86, 14);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(f1x, h * 0.36, 16, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FB923C';
    roundRect(ctx, f2x - 20, h * 0.42, 40, 86, 14);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(f2x, h * 0.36, 16, 0, Math.PI * 2);
    ctx.fill();

    // Energy spark in middle
    const sparkR = 18 + Math.abs(clash) * 26;
    const spark = ctx.createRadialGradient(w * 0.5, h * 0.5, 4, w * 0.5, h * 0.5, sparkR);
    spark.addColorStop(0, '#FFFFFF');
    spark.addColorStop(0.45, 'rgba(34, 211, 238, 0.85)');
    spark.addColorStop(1, 'rgba(251, 146, 60, 0)');
    ctx.fillStyle = spark;
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.5, sparkR, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Indoor Basketball Court
    ctx.fillStyle = '#18243E';
    ctx.fillRect(0, 0, w, 64);
    const wood = ctx.createLinearGradient(0, 64, 0, h);
    wood.addColorStop(0, '#9E6B3B');
    wood.addColorStop(1, '#B8814D');
    ctx.fillStyle = wood;
    ctx.fillRect(0, 64, w, h - 64);

    // Court key & arc
    ctx.fillStyle = '#1D3563';
    ctx.fillRect(0, h * 0.38, 128, 108);
    ctx.fillRect(w - 128, h * 0.38, 128, 108);
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.56, 40, 0, Math.PI * 2);
    ctx.stroke();

    // Moving players
    for (let i = 0; i < 6; i++) {
      const px = w * 0.25 + (i % 3) * 120 + Math.sin(t * 2.2 + i) * 34;
      const py = h * 0.44 + Math.floor(i / 3) * 70 + Math.cos(t * 2.5 + i) * 20;
      ctx.fillStyle = i < 3 ? '#F97316' : '#38BDF8';
      ctx.beginPath();
      ctx.arc(px, py, 10, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(11, 22, 44, 0.85)';
    roundRect(ctx, w / 2 - 78, 12, 156, 36, 8);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `800 18px ${F.heading}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Q4  68 - 65', w / 2, 30);
  }
}

export function drawUnitPlaqueCanvas(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  unitNumber: number,
  accentHex: string
): void {
  ctx.fillStyle = '#091429';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 8;
  roundRect(ctx, 8, 8, w - 16, h - 16, 18);
  ctx.stroke();

  ctx.fillStyle = accentHex;
  ctx.beginPath();
  ctx.arc(44, h / 2, 12, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = `800 44px ${F.heading}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`UNIT ${unitNumber}`, w / 2 + 12, h / 2 + 2);
}

export function drawWallSignCanvas(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.fillStyle = '#081226';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = 'rgba(34, 211, 238, 0.55)';
  ctx.lineWidth = 4;
  roundRect(ctx, 6, 6, w - 12, h - 12, 16);
  ctx.stroke();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = `800 46px ${F.heading}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('JADWAL BOOKING • 8 UNIT PS', w / 2, h / 2);
}

export function drawGamePosterCanvas(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  variant: number
): void {
  const palettes = [
    { top: '#0D3B2E', bot: '#071B2C', accent: '#34D399', title: 'PRO SOCCER', sub: 'TURNOIR 26' },
    { top: '#3B1547', bot: '#0D132B', accent: '#FB923C', title: 'NIGHT DRIFT', sub: 'APEX EDITION' },
    { top: '#112D54', bot: '#081020', accent: '#22D3EE', title: 'CYBER CLASH', sub: '2P VERSUS' },
    { top: '#472210', bot: '#0E172A', accent: '#FBBF24', title: 'HOOPS PRO', sub: 'CITY LEAGUE' },
  ];
  const pal = palettes[variant % palettes.length];

  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, pal.top);
  grad.addColorStop(1, pal.bot);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Graphic geometric emblem
  ctx.fillStyle = pal.accent;
  ctx.globalAlpha = 0.22;
  ctx.beginPath();
  ctx.arc(w * 0.5, h * 0.42, w * 0.34, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  ctx.strokeStyle = pal.accent;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(w * 0.5, h * 0.42, w * 0.24, 0, Math.PI * 2);
  ctx.stroke();

  // Diagonal dynamic stripes
  ctx.fillStyle = pal.accent;
  ctx.fillRect(28, 28, w - 56, 10);
  ctx.fillRect(28, h - 38, w - 56, 10);

  // Title & Subtitle
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `800 34px ${F.heading}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(pal.title, w / 2, h * 0.72);

  ctx.fillStyle = pal.accent;
  ctx.font = `700 20px ${F.heading}`;
  ctx.fillText(pal.sub, w / 2, h * 0.81);
}
