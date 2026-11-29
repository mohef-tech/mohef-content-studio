import React, { useId } from 'react';
import { useCurrentFrame } from 'remotion';
import { EP5_COLORS, OFFICE_DESK_TOP_Y, OFFICE_FLOOR_Y } from '../constants';

export interface OfficeRoomStageProps {
  chairShiftX?: number;
  cableLaptopX: number;
  cableLaptopY: number;
  cableSnagX: number;
  cableSnagY: number;
  cableTension?: number;
  impactDust?: number;
  impactX?: number;
  behindFurniture?: React.ReactNode;
  onDesk?: React.ReactNode;
  foreground?: React.ReactNode;
  width?: number;
  height?: number;
}

export const OfficeRoomStage: React.FC<OfficeRoomStageProps> = ({
  chairShiftX = 0,
  cableLaptopX,
  cableLaptopY,
  cableSnagX,
  cableSnagY,
  cableTension = 0,
  impactDust = 0,
  impactX = 560,
  behindFurniture,
  onDesk,
  foreground,
  width = 1080,
  height = 1920,
}) => {
  const frame = useCurrentFrame();
  const uid = useId().replace(/:/g, '');
  const wallGradId = `${uid}-wall`;
  const skyGradId = `${uid}-sky`;
  const floorGradId = `${uid}-floor`;
  const deskGradId = `${uid}-desk`;
  const lightBeamId = `${uid}-beam`;
  const beamBlurId = `${uid}-blur`;

  const cloudDrift = (frame * 0.22) % 520;
  const outletX = 52;
  const outletY = 1612;
  const brickX = 148;
  const brickY = 1732;

  const midCtrlX = (cableSnagX + cableLaptopX) / 2 - (1 - cableTension) * 34;
  const midCtrlY = (cableSnagY + cableLaptopY) / 2 + (1 - cableTension) * 95;
  const brickCtrlX = (brickX + cableSnagX) / 2;
  const brickCtrlY = Math.max(brickY, cableSnagY) + (1 - cableTension) * 26;

  return (
    <div style={{ position: 'relative', width, height, overflow: 'hidden', backgroundColor: '#EAF1F8' }}>
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ position: 'absolute', inset: 0 }}>
        <defs>
          <linearGradient id={wallGradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F5F9FD" />
            <stop offset="55%" stopColor="#E9F1F8" />
            <stop offset="100%" stopColor="#DCE7F2" />
          </linearGradient>
          <linearGradient id={skyGradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#4EA8EC" />
            <stop offset="58%" stopColor="#9CD4FA" />
            <stop offset="100%" stopColor="#E6F4FE" />
          </linearGradient>
          <linearGradient id={floorGradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#DFD2BC" />
            <stop offset="48%" stopColor="#D3C2A6" />
            <stop offset="100%" stopColor="#BFA988" />
          </linearGradient>
          <linearGradient id={deskGradId} x1="0" y1="0" x2="1" y2="0.2">
            <stop offset="0%" stopColor="#FAFBFD" />
            <stop offset="55%" stopColor="#ECEFF4" />
            <stop offset="100%" stopColor="#DCE2EA" />
          </linearGradient>
          <linearGradient id={lightBeamId} x1="0.8" y1="0" x2="0.2" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.5} />
            <stop offset="65%" stopColor="#E0F2FE" stopOpacity={0.14} />
            <stop offset="100%" stopColor="#E0F2FE" stopOpacity={0} />
          </linearGradient>
          <filter id={beamBlurId} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="20" />
          </filter>
        </defs>

        <rect x={0} y={0} width={width} height={1492} fill={`url(#${wallGradId})`} />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <rect key={i} x={32 + i * 24} y={0} width={10} height={1492} fill="#D1DFEC" opacity={0.35} />
        ))}

        <g transform="translate(460, 320)">
          <rect x={-14} y={-14} width={578} height={630} rx={12} fill="#FFFFFF" stroke="#C7D6E4" strokeWidth={4} />
          <rect x={0} y={0} width={550} height={602} rx={6} fill={`url(#${skyGradId})`} />
          {[0, 1].map((i) => {
            const cx = ((i * 260 + cloudDrift) % 620) - 60;
            return (
              <g key={i} opacity={0.9}>
                <ellipse cx={cx} cy={90 + i * 74} rx={58} ry={18} fill="#FFFFFF" />
                <ellipse cx={cx + 30} cy={78 + i * 74} rx={36} ry={20} fill="#FFFFFF" />
                <ellipse cx={cx - 28} cy={84 + i * 74} rx={28} ry={14} fill="#FFFFFF" />
              </g>
            );
          })}
          <rect x={12} y={330} width={96} height={272} fill="#8FB5D4" />
          <rect x={122} y={248} width={118} height={354} fill="#7CA7CA" />
          <rect x={256} y={292} width={106} height={310} fill="#95BAD8" />
          <rect x={378} y={220} width={148} height={382} fill="#75A0C4" />
          {[0, 1, 2, 3, 4].map((row) => (
            <g key={row} opacity={0.48}>
              <rect x={136} y={270 + row * 48} width={90} height={14} rx={2} fill="#E0F2FE" />
              <rect x={394} y={246 + row * 54} width={114} height={16} rx={2} fill="#E0F2FE" />
            </g>
          ))}
          <rect x={270} y={0} width={12} height={602} fill="#E2EBF3" />
          <rect x={0} y={310} width={550} height={10} fill="#E2EBF3" />
          {[0, 1, 2, 3, 4].map((b) => (
            <rect key={b} x={0} y={b * 18} width={550} height={11} fill="#F8FAFC" stroke="#CBD5E1" strokeWidth={1} />
          ))}
        </g>

        <g transform="translate(86, 468)">
          <rect x={6} y={8} width={320} height={240} rx={12} fill="rgba(15, 23, 42, 0.08)" />
          <rect x={0} y={0} width={320} height={240} rx={12} fill="#FFFFFF" stroke="#CBD5E1" strokeWidth={3} />
          <rect x={22} y={24} width={120} height={14} rx={5} fill={EP5_COLORS.blue} opacity={0.85} />
          <rect x={22} y={50} width={220} height={8} rx={4} fill="#CBD5E1" />
          {[64, 96, 122, 84, 144].map((h, i) => (
            <rect
              key={i}
              x={34 + i * 52}
              y={210 - h * 0.78}
              width={32}
              height={h * 0.78}
              rx={5}
              fill={i === 4 ? EP5_COLORS.blueBright : '#93C5FD'}
            />
          ))}
          <rect x={24} y={222} width={272} height={5} rx={2.5} fill="#E2E8F0" />
        </g>

        <g transform="translate(246, 344)">
          <circle cx={0} cy={0} r={46} fill="#FFFFFF" stroke="#CBD5E1" strokeWidth={5} />
          <line x1={0} y1={0} x2={0} y2={-28} stroke="#1E293B" strokeWidth={5} strokeLinecap="round" />
          <line x1={0} y1={0} x2={14} y2={22} stroke="#1E293B" strokeWidth={4.5} strokeLinecap="round" />
          <circle cx={0} cy={0} r={4} fill={EP5_COLORS.blue} />
        </g>

        <rect x={0} y={1492} width={width} height={428} fill={`url(#${floorGradId})`} />
        <rect x={0} y={1482} width={width} height={16} fill="#FFFFFF" stroke="#CBD5E1" strokeWidth={1.5} />
        {[1570, 1655, 1752, 1848].map((fy) => (
          <line key={fy} x1={0} y1={fy} x2={width} y2={fy} stroke="rgba(120, 96, 66, 0.14)" strokeWidth={2} />
        ))}

        <g transform="translate(30, 1280)">
          <ellipse cx={62} cy={312} rx={58} ry={14} fill="rgba(70, 50, 30, 0.18)" />
          <ellipse cx={36} cy={146} rx={28} ry={66} fill="#2E7D5A" transform="rotate(-24 36 146)" />
          <ellipse cx={86} cy={142} rx={28} ry={70} fill="#3B9A6E" transform="rotate(22 86 142)" />
          <ellipse cx={62} cy={126} rx={26} ry={76} fill="#48B280" />
          <path d="M 22 204 L 102 204 L 92 308 L 32 308 Z" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth={3} />
          <rect x={16} y={196} width={92} height={14} rx={5} fill="#F1F5F9" stroke="#CBD5E1" strokeWidth={2} />
        </g>

        <g transform={`translate(${outletX - 24}, ${outletY - 28})`}>
          <rect x={0} y={0} width={48} height={56} rx={6} fill="#FFFFFF" stroke="#CBD5E1" strokeWidth={2} />
          <circle cx={24} cy={28} r={14} fill="#F1F5F9" stroke="#CBD5E1" strokeWidth={1.5} />
          <rect x={16} y={20} width={16} height={16} rx={4} fill="#1E293B" />
        </g>

        <g transform={`translate(${250 + chairShiftX}, 1150)`}>
          <ellipse cx={58} cy={602} rx={104} ry={16} fill="rgba(40, 30, 20, 0.18)" />
          <rect x={48} y={320} width={20} height={240} rx={6} fill="#475569" />
          <path d="M 58 552 L -32 590 M 58 552 L 58 594 M 58 552 L 146 590" stroke="#334155" strokeWidth={13} strokeLinecap="round" />
          <circle cx={-32} cy={596} r={11} fill="#1E293B" />
          <circle cx={58} cy={600} r={11} fill="#1E293B" />
          <circle cx={146} cy={596} r={11} fill="#1E293B" />
          <rect x={-16} y={294} width={148} height={32} rx={14} fill="#334155" stroke="#475569" strokeWidth={2} />
          <rect x={-26} y={24} width={52} height={284} rx={24} fill="#1E293B" stroke="#334155" strokeWidth={3} />
          <rect x={-12} y={50} width={24} height={224} rx={12} fill="#2B3B52" />
        </g>

        <g>
          <ellipse cx={675} cy={OFFICE_FLOOR_Y + 4} rx={310} ry={18} fill="rgba(45, 35, 22, 0.2)" />
          <rect x={392} y={OFFICE_DESK_TOP_Y + 24} width={22} height={OFFICE_FLOOR_Y - OFFICE_DESK_TOP_Y - 24} fill="#475569" />
          <rect x={914} y={OFFICE_DESK_TOP_Y + 24} width={22} height={OFFICE_FLOOR_Y - OFFICE_DESK_TOP_Y - 24} fill="#475569" />
          <rect x={414} y={OFFICE_DESK_TOP_Y + 26} width={500} height={14} fill="#64748B" />
          <path
            d={`M 380 ${OFFICE_DESK_TOP_Y - 46} L 948 ${OFFICE_DESK_TOP_Y - 46} L 966 ${OFFICE_DESK_TOP_Y} L 362 ${OFFICE_DESK_TOP_Y} Z`}
            fill={`url(#${deskGradId})`}
            stroke="#CBD5E1"
            strokeWidth={2}
          />
          <rect x={362} y={OFFICE_DESK_TOP_Y} width={604} height={26} rx={4} fill="#CBD5E1" stroke="#94A3B8" strokeWidth={1.5} />

          <g transform={`translate(838, ${OFFICE_DESK_TOP_Y - 82})`}>
            <rect x={0} y={14} width={44} height={54} rx={8} fill="#FFFFFF" stroke="#CBD5E1" strokeWidth={2} />
            <path d="M 44 26 C 60 26, 60 54, 44 54" fill="none" stroke="#CBD5E1" strokeWidth={6} strokeLinecap="round" />
            <rect x={4} y={32} width={36} height={12} fill={EP5_COLORS.blue} opacity={0.8} />
          </g>
          <g transform={`translate(402, ${OFFICE_DESK_TOP_Y - 76})`}>
            <rect x={0} y={24} width={66} height={38} rx={4} fill="#3B82F6" />
            <rect x={6} y={28} width={54} height={12} rx={2} fill="#FFFFFF" opacity={0.9} />
            <rect x={8} y={6} width={52} height={18} rx={4} fill="#F59E0B" />
          </g>
        </g>
      </svg>

      {behindFurniture}
      {onDesk}
      {foreground}

      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
      >
        <path
          d={`M ${outletX} ${outletY} Q ${outletX + 36} ${outletY + 115} ${brickX - 24} ${brickY}`}
          fill="none"
          stroke="#1E293B"
          strokeWidth={7}
          strokeLinecap="round"
        />
        <rect x={brickX - 28} y={brickY - 12} width={56} height={24} rx={6} fill="#1E293B" stroke="#475569" strokeWidth={2} />
        <circle cx={brickX + 14} cy={brickY} r={3} fill="#22C55E" />
        <path
          d={`M ${brickX + 26} ${brickY} Q ${brickCtrlX.toFixed(1)} ${brickCtrlY.toFixed(1)} ${cableSnagX.toFixed(1)} ${cableSnagY.toFixed(1)} Q ${midCtrlX.toFixed(1)} ${midCtrlY.toFixed(1)} ${cableLaptopX.toFixed(1)} ${cableLaptopY.toFixed(1)}`}
          fill="none"
          stroke="#0F172A"
          strokeWidth={6.5}
          strokeLinecap="round"
        />
        <circle cx={cableLaptopX} cy={cableLaptopY} r={6} fill="#334155" />

        {cableTension > 0.35 && (
          <g opacity={Math.min(1, (cableTension - 0.35) * 1.8).toFixed(3)}>
            {[0, 1, 2].map((i) => {
              const ang = -0.8 + i * 0.7;
              const x1 = cableSnagX + Math.cos(ang) * 16;
              const y1 = cableSnagY + Math.sin(ang) * 16;
              const x2 = cableSnagX + Math.cos(ang) * 38;
              const y2 = cableSnagY + Math.sin(ang) * 38;
              return (
                <line
                  key={i}
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke="#F97316"
                  strokeWidth={4.5}
                  strokeLinecap="round"
                />
              );
            })}
          </g>
        )}

        {impactDust > 0.02 && (
          <g opacity={impactDust.toFixed(3)}>
            {[-120, -70, 0, 75, 130].map((dx, i) => {
              const spread = (1 - impactDust) * 56;
              return (
                <g key={i}>
                  <line
                    x1={impactX + dx * 0.55}
                    y1={OFFICE_FLOOR_Y - 12}
                    x2={impactX + dx + (dx < 0 ? -spread : spread)}
                    y2={OFFICE_FLOOR_Y - 48 - (i % 2) * 28 - spread * 0.5}
                    stroke="#F59E0B"
                    strokeWidth={5.5}
                    strokeLinecap="round"
                  />
                  <circle
                    cx={impactX + dx * 0.8 + (dx < 0 ? -spread * 0.6 : spread * 0.6)}
                    cy={OFFICE_FLOOR_Y - 14 - spread * 0.35}
                    r={12 + (1 - impactDust) * 18}
                    fill="#F8FAFC"
                    opacity={0.7}
                  />
                </g>
              );
            })}
          </g>
        )}

        <polygon
          points="500,320 990,320 680,1620 140,1620"
          fill={`url(#${lightBeamId})`}
          filter={`url(#${beamBlurId})`}
          opacity={0.38}
        />
      </svg>
    </div>
  );
};
