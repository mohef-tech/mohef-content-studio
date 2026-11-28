import React, { useId } from 'react';
import { useCurrentFrame } from 'remotion';
import { MOHEF_COLORS, SCENE1_WORLD } from '../constants';

export interface StudyRoomStageProps {
  behindDesk?: React.ReactNode;
  onDesk?: React.ReactNode;
  laptopHeatGlow?: number;
}

export const StudyRoomStage: React.FC<StudyRoomStageProps> = ({
  behindDesk,
  onDesk,
  laptopHeatGlow = 0,
}) => {
  const frame = useCurrentFrame();
  const uid = useId().replace(/:/g, '');
  const width = SCENE1_WORLD.studyZoneWidth;
  const height = SCENE1_WORLD.height;

  const studyWallGradId = `${uid}-studyWallGrad`;
  const wallWarmHaloId = `${uid}-wallWarmHalo`;
  const nightSkyGradId = `${uid}-nightSkyGrad`;
  const woodDeskTopId = `${uid}-woodDeskTop`;
  const deskLampPoolId = `${uid}-deskLampPool`;
  const lampBeamGradId = `${uid}-lampBeamGrad`;
  const deskHeatSpillId = `${uid}-deskHeatSpill`;
  const softLampConeBlurId = `${uid}-softLampConeBlur`;

  const lampFlicker = 0.96 + 0.04 * Math.sin(frame * 0.14);

  const steamStreams = [
    { offsetX: -14, speed: 0.015, phase: 0.0, amp: 7 },
    { offsetX: 2, speed: 0.018, phase: 0.36, amp: 9 },
    { offsetX: 16, speed: 0.014, phase: 0.72, amp: 6 },
  ];

  return (
    <div
      style={{
        position: 'relative',
        width,
        height,
        overflow: 'hidden',
        backgroundColor: MOHEF_COLORS.warmWallTop,
      }}
    >
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        style={{ position: 'absolute', inset: 0 }}
      >
        <defs>
          <linearGradient id={studyWallGradId} x1="0" y1="0" x2="0.2" y2="1">
            <stop offset="0%" stopColor={MOHEF_COLORS.warmWallTop} />
            <stop offset="48%" stopColor={MOHEF_COLORS.warmWallMid} />
            <stop offset="100%" stopColor={MOHEF_COLORS.warmWallGlow} />
          </linearGradient>

          <radialGradient id={wallWarmHaloId} cx="24%" cy="46%" r="54%">
            <stop offset="0%" stopColor="#F5B96B" stopOpacity={0.34} />
            <stop offset="52%" stopColor="#B86E3E" stopOpacity={0.14} />
            <stop offset="100%" stopColor="#1A1E2B" stopOpacity={0} />
          </radialGradient>

          <linearGradient id={nightSkyGradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0C1B33" />
            <stop offset="65%" stopColor="#173154" />
            <stop offset="100%" stopColor="#26476E" />
          </linearGradient>

          <linearGradient id={woodDeskTopId} x1="0" y1="0" x2="1" y2="0.25">
            <stop offset="0%" stopColor="#AE7A4E" />
            <stop offset="42%" stopColor={MOHEF_COLORS.woodTop} />
            <stop offset="100%" stopColor="#6E4629" />
          </linearGradient>

          <radialGradient id={deskLampPoolId} cx="28%" cy="52%" r="48%">
            <stop offset="0%" stopColor="#FFE3A3" stopOpacity={0.42} />
            <stop offset="55%" stopColor="#F5B35C" stopOpacity={0.14} />
            <stop offset="100%" stopColor="#8A5D3B" stopOpacity={0} />
          </radialGradient>

          <linearGradient id={lampBeamGradId} x1="0.2" y1="0" x2="0.7" y2="1">
            <stop offset="0%" stopColor="#FFF0BA" stopOpacity={0.38} />
            <stop offset="55%" stopColor="#FBBF24" stopOpacity={0.12} />
            <stop offset="100%" stopColor="#F59E0B" stopOpacity={0} />
          </linearGradient>

          <radialGradient id={deskHeatSpillId} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#EF4444" stopOpacity={0.42} />
            <stop offset="100%" stopColor="#EF4444" stopOpacity={0} />
          </radialGradient>

          <filter id={softLampConeBlurId} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="22" />
          </filter>
        </defs>

        <rect x={0} y={0} width={width} height={1165} fill={`url(#${studyWallGradId})`} />
        <rect
          x={0}
          y={0}
          width={width}
          height={1165}
          fill={`url(#${wallWarmHaloId})`}
          opacity={lampFlicker.toFixed(3)}
        />

        <rect x={0} y={965} width={width} height={10} fill="rgba(255, 224, 153, 0.08)" />
        <rect x={0} y={975} width={width} height={190} fill="rgba(22, 16, 18, 0.24)" />

        <g transform="translate(690, 445)">
          <rect
            x={-12}
            y={-12}
            width={394}
            height={424}
            rx={12}
            fill="#2A242D"
            stroke="#473B42"
            strokeWidth={3}
          />
          <rect x={0} y={0} width={370} height={400} rx={6} fill={`url(#${nightSkyGradId})`} />
          <circle cx={292} cy={74} r={22} fill="#FEF3C7" opacity={0.85} />
          <circle cx={302} cy={68} r={20} fill="#122746" />
          <circle cx={82} cy={62} r={2.2} fill="#E0F2FE" opacity={0.75} />
          <circle cx={148} cy={44} r={1.8} fill="#E0F2FE" opacity={0.6} />
          <circle cx={216} cy={92} r={2.1} fill="#E0F2FE" opacity={0.68} />
          <rect x={0} y={295} width={112} height={105} fill="#0D192B" />
          <rect x={98} y={255} width={118} height={145} fill="#0A1424" />
          <rect x={208} y={280} width={162} height={120} fill="#0E1B2E" />
          {[
            [24, 322],
            [56, 322],
            [126, 286],
            [158, 286],
            [126, 324],
            [246, 314],
            [284, 314],
            [318, 342],
          ].map(([bx, by], i) => (
            <rect
              key={i}
              x={bx}
              y={by}
              width={14}
              height={16}
              rx={2}
              fill="#FCD34D"
              opacity={0.45 + 0.12 * Math.sin(frame * 0.04 + i)}
            />
          ))}
          <rect x={180} y={0} width={10} height={400} fill="#362C34" />
          <rect x={0} y={214} width={370} height={10} fill="#362C34" />
          <path
            d="M 326 -8 L 382 -8 L 388 416 L 316 416 Q 336 220 326 -8 Z"
            fill="#1F2C3D"
            stroke="#32445C"
            strokeWidth={2}
          />
          <rect x={-22} y={404} width={414} height={18} rx={6} fill="#463532" />
        </g>

        <g transform="translate(68, 520)">
          <rect x={8} y={24} width={396} height={14} rx={5} fill="rgba(0,0,0,0.28)" />
          <rect x={26} y={-88} width={28} height={92} rx={3} fill={MOHEF_COLORS.blue} />
          <rect x={58} y={-102} width={24} height={106} rx={3} fill="#D97757" />
          <rect x={86} y={-82} width={30} height={86} rx={3} fill="#E6DFD3" />
          <rect x={122} y={-92} width={22} height={96} rx={3} fill="#3D5A80" transform="rotate(-7 122 4)" />
          <g transform="translate(278, -56)">
            <ellipse cx={16} cy={12} rx={12} ry={22} fill="#2E7D5A" transform="rotate(-18 16 12)" />
            <ellipse cx={30} cy={10} rx={12} ry={24} fill="#3B9A6E" transform="rotate(14 30 10)" />
            <ellipse cx={23} cy={8} rx={11} ry={25} fill="#48B280" />
            <path d="M 6 20 L 40 20 L 35 60 L 11 60 Z" fill="#C4795B" />
            <rect x={4} y={16} width={38} height={8} rx={3} fill="#D68C6E" />
          </g>
          <rect x={0} y={0} width={402} height={20} rx={5} fill="#7B5236" stroke="#9B6B49" strokeWidth={1.5} />
        </g>
      </svg>

      {behindDesk}

      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
      >
        <rect x={0} y={1148} width={width} height={402} fill={`url(#${woodDeskTopId})`} />
        {[1185, 1236, 1295, 1362, 1434, 1496].map((gy, idx) => (
          <path
            key={gy}
            d={`M 0 ${gy} Q 340 ${gy + (idx % 2 === 0 ? 5 : -5)} 740 ${gy + 2} T ${width} ${gy - 2}`}
            fill="none"
            stroke="rgba(68, 39, 20, 0.24)"
            strokeWidth={2.2}
          />
        ))}
        <ellipse
          cx={360}
          cy={1275}
          rx={380}
          ry={155}
          fill={`url(#${deskLampPoolId})`}
          opacity={lampFlicker.toFixed(3)}
        />
        {laptopHeatGlow > 0.02 && (
          <ellipse
            cx={688}
            cy={1312}
            rx={280}
            ry={92}
            fill={`url(#${deskHeatSpillId})`}
            opacity={laptopHeatGlow.toFixed(3)}
          />
        )}

        <rect x={0} y={1546} width={width} height={44} fill={MOHEF_COLORS.woodEdge} />
        <rect x={0} y={1546} width={width} height={6} fill="#BD8B5E" opacity={0.45} />
        <rect x={0} y={1590} width={width} height={330} fill="#141012" />
        <rect x={0} y={1590} width={width} height={42} fill="rgba(0,0,0,0.48)" />

        <g>
          <ellipse cx={78} cy={1188} rx={64} ry={15} fill="rgba(35, 20, 10, 0.44)" />
          <ellipse cx={76} cy={1180} rx={54} ry={14} fill="#1E2C36" stroke="#3B5160" strokeWidth={2} />
          <rect x={60} y={1142} width={32} height={34} rx={8} fill="#253642" />
          <line x1={76} y1={1148} x2={34} y2={882} stroke="#2B3D4A" strokeWidth={13} strokeLinecap="round" />
          <line x1={34} y1={882} x2={136} y2={628} stroke="#314654" strokeWidth={11} strokeLinecap="round" />
          <circle cx={34} cy={882} r={12} fill="#D4A359" stroke="#7A5622" strokeWidth={2} />
          <circle cx={136} cy={628} r={10} fill="#D4A359" stroke="#7A5622" strokeWidth={2} />
          <g transform="translate(152, 650) rotate(36)">
            <ellipse cx={0} cy={46} rx={48} ry={16} fill="#FFF2B8" opacity={(0.94 * lampFlicker).toFixed(3)} />
            <circle cx={0} cy={44} r={18} fill="#FFFFFF" opacity={0.92} />
            <path
              d="M -22 -12 L 22 -12 L 54 44 Q 0 54 -54 44 Z"
              fill={MOHEF_COLORS.darkBlue}
              stroke="#2C5E70"
              strokeWidth={2.5}
            />
            <rect x={-16} y={-24} width={32} height={16} rx={7} fill="#D4A359" />
          </g>
        </g>

        <g transform="translate(36, 1188)">
          <ellipse cx={102} cy={104} rx={114} ry={20} fill="rgba(36, 20, 10, 0.42)" />
          <rect x={0} y={62} width={202} height={38} rx={5} fill="#0E3B75" stroke="#2563EB" strokeWidth={1.5} />
          <rect x={16} y={68} width={174} height={24} rx={2} fill="#F3EFE6" />
          <line x1={22} y1={76} x2={184} y2={76} stroke="#CBD5E1" strokeWidth={1.6} />
          <line x1={22} y1={84} x2={184} y2={84} stroke="#CBD5E1" strokeWidth={1.6} />
          <rect x={14} y={28} width={182} height={34} rx={5} fill="#3B5E4E" stroke="#5E8B76" strokeWidth={1.4} />
          <rect x={28} y={34} width={156} height={20} rx={2} fill="#F7F3EA" />
          <rect x={24} y={-2} width={156} height={30} rx={5} fill="#9F4636" stroke="#C76856" strokeWidth={1.4} />
          <rect x={36} y={4} width={132} height={17} rx={2} fill="#FAF6EE" />
          <path d="M 136 28 L 146 28 L 146 58 L 141 51 L 136 58 Z" fill="#FBBF24" />
        </g>

        <g transform="translate(218, 1304)">
          <ellipse cx={46} cy={88} rx={54} ry={14} fill="rgba(34, 18, 8, 0.42)" />
          <ellipse cx={46} cy={84} rx={48} ry={11} fill="#6E4A2D" stroke="#8C623E" strokeWidth={1.5} />
          <path
            d="M 80 20 C 106 20, 108 62, 78 64"
            fill="none"
            stroke="#E7DFD3"
            strokeWidth={10}
            strokeLinecap="round"
          />
          <path
            d="M 10 12 L 82 12 L 77 74 Q 75 84 46 84 Q 17 84 15 74 Z"
            fill="#F3ECE2"
            stroke="#D6C9B8"
            strokeWidth={2}
          />
          <path d="M 13 42 Q 46 48 79 42 L 78 52 Q 46 58 14 52 Z" fill={MOHEF_COLORS.blue} opacity={0.85} />
          <ellipse cx={46} cy={12} rx={36} ry={10} fill="#E7DFD3" stroke="#D6C9B8" strokeWidth={1.5} />
          <ellipse cx={46} cy={13} rx={30} ry={7} fill="#3B2314" />

          {steamStreams.map((stream, i) => {
            const p = (frame * stream.speed + stream.phase) % 1;
            const y = 4 - p * 84;
            const alpha = Math.sin(p * Math.PI) * 0.48;
            const sway = Math.sin(frame * 0.08 + i * 2) * stream.amp;
            return (
              <path
                key={i}
                d={`M ${46 + stream.offsetX} ${y + 28} Q ${46 + stream.offsetX + sway} ${y + 12} ${46 + stream.offsetX - sway * 0.6} ${y - 12}`}
                fill="none"
                stroke="#FFF5E4"
                strokeWidth={3.6}
                strokeLinecap="round"
                opacity={alpha.toFixed(3)}
              />
            );
          })}
        </g>

        <g transform="translate(888, 1378) rotate(-8)">
          <rect x={6} y={8} width={152} height={96} rx={6} fill="rgba(32, 18, 8, 0.34)" />
          <rect x={0} y={0} width={152} height={96} rx={6} fill="#F8F5EE" stroke="#D6CFC2" strokeWidth={1.8} />
          {[22, 38, 54, 70].map((ly) => (
            <line key={ly} x1={16} y1={ly} x2={132} y2={ly} stroke="#CBD5E1" strokeWidth={2} />
          ))}
          <rect x={28} y={62} width={132} height={9} rx={4.5} fill={MOHEF_COLORS.blue} transform="rotate(11 28 62)" />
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
          points="116,698 188,672 620,1410 12,1390"
          fill={`url(#${lampBeamGradId})`}
          filter={`url(#${softLampConeBlurId})`}
          opacity={(0.46 * lampFlicker).toFixed(3)}
        />
      </svg>
    </div>
  );
};
