import React, { useId } from 'react';
import { useCurrentFrame } from 'remotion';
import { EP5_COLORS } from '../constants';

export interface StudyRoomStageProps {
  behindDesk?: React.ReactNode;
  onDesk?: React.ReactNode;
  width?: number;
  height?: number;
}

export const StudyRoomStage: React.FC<StudyRoomStageProps> = ({ behindDesk, onDesk, width = 1080, height = 1920 }) => {
  const frame = useCurrentFrame();
  const uid = useId().replace(/:/g, '');
  const wallGradId = `${uid}-wall`;
  const sunHaloId = `${uid}-sunHalo`;
  const skyGradId = `${uid}-sky`;
  const deskGradId = `${uid}-desk`;
  const sunPoolId = `${uid}-sunPool`;
  const beamGradId = `${uid}-beam`;
  const beamBlurId = `${uid}-beamBlur`;
  const sunGlowId = `${uid}-sunGlow`;

  const beamBreath = 0.9 + 0.1 * Math.sin(frame * 0.05);
  const cloudDrift = (frame * 0.18) % 420;
  const winX = 600;
  const winY = 430;

  return (
    <div style={{ position: 'relative', width, height, overflow: 'hidden', backgroundColor: '#F3E6D2' }}>
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ position: 'absolute', inset: 0 }}>
        <defs>
          <linearGradient id={wallGradId} x1="0" y1="0" x2="0.2" y2="1">
            <stop offset="0%" stopColor="#F7EBDA" />
            <stop offset="55%" stopColor="#F1DDC2" />
            <stop offset="100%" stopColor="#E7CBA8" />
          </linearGradient>
          <radialGradient id={sunHaloId} cx="72%" cy="34%" r="60%">
            <stop offset="0%" stopColor="#FFF7DF" stopOpacity={0.85} />
            <stop offset="45%" stopColor="#FFE9B8" stopOpacity={0.32} />
            <stop offset="100%" stopColor="#F1DDC2" stopOpacity={0} />
          </radialGradient>
          <linearGradient id={skyGradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#7CC2F0" />
            <stop offset="58%" stopColor="#BFE3FA" />
            <stop offset="100%" stopColor="#FDE8C4" />
          </linearGradient>
          <radialGradient id={sunGlowId} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFFBEA" stopOpacity={1} />
            <stop offset="40%" stopColor="#FFE7A0" stopOpacity={0.8} />
            <stop offset="100%" stopColor="#FFE7A0" stopOpacity={0} />
          </radialGradient>
          <linearGradient id={deskGradId} x1="0" y1="0" x2="1" y2="0.25">
            <stop offset="0%" stopColor="#C08A5A" />
            <stop offset="45%" stopColor="#A87449" />
            <stop offset="100%" stopColor="#875A36" />
          </linearGradient>
          <radialGradient id={sunPoolId} cx="62%" cy="40%" r="56%">
            <stop offset="0%" stopColor="#FFF4D2" stopOpacity={0.55} />
            <stop offset="60%" stopColor="#FFE2A6" stopOpacity={0.16} />
            <stop offset="100%" stopColor="#FFE2A6" stopOpacity={0} />
          </radialGradient>
          <linearGradient id={beamGradId} x1="0.9" y1="0" x2="0.2" y2="1">
            <stop offset="0%" stopColor="#FFF6D8" stopOpacity={0.6} />
            <stop offset="60%" stopColor="#FFE8B0" stopOpacity={0.16} />
            <stop offset="100%" stopColor="#FFE8B0" stopOpacity={0} />
          </linearGradient>
          <filter id={beamBlurId} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="18" />
          </filter>
        </defs>

        <rect x={0} y={0} width={width} height={1165} fill={`url(#${wallGradId})`} />
        <rect x={0} y={0} width={width} height={1165} fill={`url(#${sunHaloId})`} />
        <rect x={0} y={975} width={width} height={190} fill="rgba(160, 112, 70, 0.12)" />
        <rect x={0} y={965} width={width} height={10} fill="#FFFFFF" opacity={0.4} />

        <g transform={`translate(${winX}, ${winY})`}>
          <rect x={-14} y={-14} width={398} height={428} rx={12} fill="#FFFFFF" stroke="#E2CDB1" strokeWidth={3} />
          <rect x={0} y={0} width={370} height={400} rx={6} fill={`url(#${skyGradId})`} />
          <circle cx={258} cy={128} r={90} fill={`url(#${sunGlowId})`} />
          <circle cx={258} cy={128} r={30} fill="#FFF3C4" />
          {[0, 1].map((i) => {
            const cx = ((i * 210 + cloudDrift) % 470) - 60;
            return (
              <g key={i} opacity={0.92}>
                <ellipse cx={cx} cy={62 + i * 64} rx={46} ry={15} fill="#FFFFFF" />
                <ellipse cx={cx + 26} cy={52 + i * 64} rx={30} ry={17} fill="#FFFFFF" />
                <ellipse cx={cx - 24} cy={57 + i * 64} rx={24} ry={12} fill="#FFFFFF" />
              </g>
            );
          })}
          <rect x={0} y={292} width={112} height={108} fill="#9FB7CB" />
          <rect x={98} y={252} width={118} height={148} fill="#88A3BA" />
          <rect x={208} y={278} width={162} height={122} fill="#A9C0D2" />
          {[
            [24, 316],
            [56, 316],
            [126, 282],
            [158, 282],
            [126, 322],
            [246, 308],
            [284, 308],
            [318, 340],
          ].map(([bx, by], i) => (
            <rect key={i} x={bx} y={by} width={14} height={16} rx={2} fill="#E8F2FA" opacity={0.75} />
          ))}
          <rect x={180} y={0} width={10} height={400} fill="#FFFFFF" />
          <rect x={0} y={214} width={370} height={10} fill="#FFFFFF" />
          <path d="M 330 -10 L 392 -10 L 396 418 L 322 418 Q 344 220 330 -10 Z" fill="#F7D9A8" stroke="#E5BE82" strokeWidth={2} />
          <rect x={-24} y={404} width={418} height={18} rx={6} fill="#E8D3B5" />
        </g>

        <g transform="translate(68, 520)">
          <rect x={8} y={24} width={396} height={14} rx={5} fill="rgba(120, 80, 40, 0.18)" />
          <rect x={26} y={-88} width={28} height={92} rx={3} fill={EP5_COLORS.blue} />
          <rect x={58} y={-102} width={24} height={106} rx={3} fill="#D97757" />
          <rect x={86} y={-82} width={30} height={86} rx={3} fill="#FFFFFF" />
          <rect x={122} y={-92} width={22} height={96} rx={3} fill="#3D5A80" transform="rotate(-7 122 4)" />
          <g transform="translate(278, -56)">
            <ellipse cx={16} cy={12} rx={12} ry={22} fill="#2E7D5A" transform="rotate(-18 16 12)" />
            <ellipse cx={30} cy={10} rx={12} ry={24} fill="#3B9A6E" transform="rotate(14 30 10)" />
            <ellipse cx={23} cy={8} rx={11} ry={25} fill="#48B280" />
            <path d="M 6 20 L 40 20 L 35 60 L 11 60 Z" fill="#C4795B" />
            <rect x={4} y={16} width={38} height={8} rx={3} fill="#D68C6E" />
          </g>
          <rect x={0} y={0} width={402} height={20} rx={5} fill="#B98457" stroke="#D3A274" strokeWidth={1.5} />
        </g>

        <g transform="translate(470, 120)">
          <circle cx={0} cy={0} r={46} fill="#FFFFFF" stroke="#D6BFA0" strokeWidth={5} />
          <line x1={0} y1={0} x2={0} y2={-30} stroke="#334155" strokeWidth={5} strokeLinecap="round" />
          <line x1={0} y1={0} x2={22} y2={10} stroke="#334155" strokeWidth={5} strokeLinecap="round" />
          <circle cx={0} cy={0} r={4} fill={EP5_COLORS.alert} />
        </g>
      </svg>

      {behindDesk}

      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
      >
        <rect x={0} y={1148} width={width} height={402} fill={`url(#${deskGradId})`} />
        {[1185, 1236, 1295, 1362, 1434, 1496].map((gy, idx) => (
          <path
            key={gy}
            d={`M 0 ${gy} Q 340 ${gy + (idx % 2 === 0 ? 5 : -5)} 740 ${gy + 2} T ${width} ${gy - 2}`}
            fill="none"
            stroke="rgba(90, 52, 26, 0.2)"
            strokeWidth={2.2}
          />
        ))}
        <ellipse cx={640} cy={1270} rx={460} ry={170} fill={`url(#${sunPoolId})`} />
        <rect x={0} y={1546} width={width} height={44} fill={EP5_COLORS.woodEdge} />
        <rect x={0} y={1546} width={width} height={6} fill="#D9A877" opacity={0.5} />
        <rect x={0} y={1590} width={width} height={330} fill="#4A3628" />
        <rect x={0} y={1590} width={width} height={42} fill="rgba(0,0,0,0.25)" />

        <g transform="translate(36, 1188)">
          <ellipse cx={102} cy={104} rx={114} ry={20} fill="rgba(80, 48, 20, 0.28)" />
          <rect x={0} y={62} width={202} height={38} rx={5} fill="#0E3B75" stroke="#2563EB" strokeWidth={1.5} />
          <rect x={16} y={68} width={174} height={24} rx={2} fill="#F3EFE6" />
          <rect x={14} y={28} width={182} height={34} rx={5} fill="#3B5E4E" stroke="#5E8B76" strokeWidth={1.4} />
          <rect x={28} y={34} width={156} height={20} rx={2} fill="#F7F3EA" />
          <rect x={24} y={-2} width={156} height={30} rx={5} fill="#9F4636" stroke="#C76856" strokeWidth={1.4} />
          <rect x={36} y={4} width={132} height={17} rx={2} fill="#FAF6EE" />
        </g>

        <g transform="translate(232, 1330)">
          <ellipse cx={46} cy={88} rx={54} ry={14} fill="rgba(80, 48, 20, 0.28)" />
          <path d="M 80 20 C 106 20, 108 62, 78 64" fill="none" stroke="#F1EAE0" strokeWidth={10} strokeLinecap="round" />
          <path d="M 10 12 L 82 12 L 77 74 Q 75 84 46 84 Q 17 84 15 74 Z" fill="#FFFFFF" stroke="#E2D6C6" strokeWidth={2} />
          <path d="M 13 42 Q 46 48 79 42 L 78 52 Q 46 58 14 52 Z" fill={EP5_COLORS.blue} opacity={0.85} />
          <ellipse cx={46} cy={12} rx={36} ry={10} fill="#F1EAE0" stroke="#E2D6C6" strokeWidth={1.5} />
          <ellipse cx={46} cy={13} rx={30} ry={7} fill="#5B3A22" />
          {[0, 1, 2].map((i) => {
            const pr = (frame * 0.016 + i * 0.33) % 1;
            const y = 4 - pr * 80;
            const sway = Math.sin(frame * 0.08 + i * 2) * 7;
            return (
              <path
                key={i}
                d={`M ${32 + i * 14} ${y + 28} Q ${32 + i * 14 + sway} ${y + 12} ${32 + i * 14 - sway * 0.6} ${y - 12}`}
                fill="none"
                stroke="#FFFFFF"
                strokeWidth={3.4}
                strokeLinecap="round"
                opacity={(Math.sin(pr * Math.PI) * 0.6).toFixed(3)}
              />
            );
          })}
        </g>
      </svg>

      {onDesk}

      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
      >
        <polygon
          points={`${winX + 40},${winY + 20} ${winX + 360},${winY + 20} ${winX + 120},1500 ${winX - 520},1500`}
          fill={`url(#${beamGradId})`}
          filter={`url(#${beamBlurId})`}
          opacity={(0.42 * beamBreath).toFixed(3)}
        />
      </svg>
    </div>
  );
};
