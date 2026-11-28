import React from 'react';
import { MOHEF_COLORS } from '../constants';

export interface CleaningBrushToolProps {
  tipX: number;
  tipY: number;
  tiltDeg?: number;
  opacity?: number;
  sweepPhase?: number;
}

export const CleaningBrushTool: React.FC<CleaningBrushToolProps> = ({
  tipX,
  tipY,
  tiltDeg = 32,
  opacity = 1,
  sweepPhase = 0,
}) => {
  if (opacity <= 0.01) return null;
  const bristleFlex = Math.sin(sweepPhase * 6) * 5;

  return (
    <svg
      width={1080}
      height={1920}
      viewBox="0 0 1080 1920"
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        overflow: 'visible',
        opacity,
        zIndex: 42,
      }}
    >
      <g transform={`translate(${tipX.toFixed(1)}, ${tipY.toFixed(1)}) rotate(${tiltDeg.toFixed(1)})`}>
        <path
          d={`M -22 -48 L 22 -48 L ${(25 + bristleFlex).toFixed(1)} 4 L ${(-25 + bristleFlex).toFixed(1)} 4 Z`}
          fill="#E2E8F0"
          stroke="#94A3B8"
          strokeWidth={1.5}
        />
        {[-16, -8, 0, 8, 16].map((bx) => (
          <line
            key={bx}
            x1={bx}
            y1={-46}
            x2={bx + bristleFlex}
            y2={2}
            stroke="#64748B"
            strokeWidth={1.4}
          />
        ))}
        <rect x={-24} y={-68} width={48} height={22} rx={4} fill="#CBD5E1" stroke="#64748B" strokeWidth={1.4} />
        <rect
          x={-16}
          y={-216}
          width={32}
          height={152}
          rx={14}
          fill={MOHEF_COLORS.blue}
          stroke="#60A5FA"
          strokeWidth={1.6}
        />
        <rect x={-16} y={-164} width={32} height={64} rx={3} fill={MOHEF_COLORS.charcoal} />
        <rect x={-8} y={-204} width={16} height={14} rx={7} fill="#0F172A" />

        <g transform="translate(12, -168)">
          <rect x={-26} y={-44} width={56} height={74} rx={22} fill="#E6AE86" stroke="#BA7D57" strokeWidth={1.6} />
          <rect x={-30} y={-12} width={34} height={14} rx={7} fill="#EAB48D" stroke="#BA7D57" strokeWidth={1.2} />
          <rect x={-32} y={5} width={36} height={14} rx={7} fill="#E2A880" stroke="#BA7D57" strokeWidth={1.2} />
          <rect x={-28} y={22} width={32} height={13} rx={6.5} fill="#DA9E76" stroke="#BA7D57" strokeWidth={1.2} />
          <rect
            x={-14}
            y={-218}
            width={62}
            height={180}
            rx={22}
            fill="#123545"
            stroke="#2B5B73"
            strokeWidth={2}
            transform="rotate(14 14 -55)"
          />
        </g>
      </g>
    </svg>
  );
};

export interface TissueWipeToolProps {
  centerX: number;
  centerY: number;
  smudgeAmount?: number;
  tiltDeg?: number;
  opacity?: number;
}

export const TissueWipeTool: React.FC<TissueWipeToolProps> = ({
  centerX,
  centerY,
  smudgeAmount = 0,
  tiltDeg = -14,
  opacity = 1,
}) => {
  if (opacity <= 0.01) return null;

  return (
    <svg
      width={1080}
      height={1920}
      viewBox="0 0 1080 1920"
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        overflow: 'visible',
        opacity,
        zIndex: 44,
      }}
    >
      <g transform={`translate(${centerX.toFixed(1)}, ${centerY.toFixed(1)}) rotate(${tiltDeg.toFixed(1)})`}>
        <path
          d="M -42 -26 Q -10 -34 32 -28 Q 48 -24 44 14 Q 36 36 -8 32 Q -46 30 -42 -26 Z"
          fill="#F8FAFC"
          stroke="#CBD5E1"
          strokeWidth={2}
        />
        <path
          d="M -28 -18 Q 2 -12 28 -16 M -26 4 Q 0 12 24 6"
          fill="none"
          stroke="#E2E8F0"
          strokeWidth={2}
          strokeLinecap="round"
        />

        {smudgeAmount > 0.04 && (
          <ellipse
            cx={-4}
            cy={4}
            rx={18}
            ry={12}
            fill="#8C8984"
            opacity={(smudgeAmount * 0.65).toFixed(3)}
          />
        )}

        <g transform="translate(26, -34) rotate(22)">
          <rect x={-16} y={-24} width={38} height={58} rx={16} fill="#E8B088" stroke="#BA7D57" strokeWidth={1.5} />
          <rect x={-26} y={4} width={28} height={14} rx={7} fill="#EEB993" stroke="#BA7D57" strokeWidth={1.2} />
          <rect x={-24} y={20} width={28} height={14} rx={7} fill="#E4AA82" stroke="#BA7D57" strokeWidth={1.2} />
          <rect
            x={-8}
            y={-196}
            width={58}
            height={178}
            rx={20}
            fill="#123545"
            stroke="#2B5B73"
            strokeWidth={2}
            transform="rotate(10 16 -40)"
          />
        </g>
      </g>
    </svg>
  );
};

export interface ThermalPasteSyringeToolProps {
  tipX: number;
  tipY: number;
  plungerPress?: number;
  tiltDeg?: number;
  opacity?: number;
}

export const ThermalPasteSyringeTool: React.FC<ThermalPasteSyringeToolProps> = ({
  tipX,
  tipY,
  plungerPress = 0,
  tiltDeg = 30,
  opacity = 1,
}) => {
  if (opacity <= 0.01) return null;
  const pressPx = Math.min(1, Math.max(0, plungerPress)) * 28;

  return (
    <svg
      width={1080}
      height={1920}
      viewBox="0 0 1080 1920"
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        overflow: 'visible',
        opacity,
        zIndex: 44,
      }}
    >
      <g transform={`translate(${tipX.toFixed(1)}, ${tipY.toFixed(1)}) rotate(${tiltDeg.toFixed(1)})`}>
        <polygon points="-4,-32 4,-32 2,0 -2,0" fill="#334155" />
        <rect
          x={-11}
          y={-164}
          width={22}
          height={132}
          rx={5}
          fill="#E2E8F0"
          stroke="#94A3B8"
          strokeWidth={1.5}
        />
        <rect x={-10} y={-142} width={20} height={74} fill={MOHEF_COLORS.blue} />
        <rect x={-7} y={-132} width={14} height={4} rx={2} fill="#FFFFFF" opacity={0.85} />
        <rect x={-7} y={-122} width={10} height={3} rx={1.5} fill="#BAE6FD" opacity={0.85} />

        <rect x={-5} y={-208 + pressPx} width={10} height={46} rx={3} fill="#94A3B8" />
        <rect x={-12} y={-208 + pressPx} width={24} height={8} rx={4} fill="#CBD5E1" />

        <g transform="translate(18, -142)">
          <rect x={-22} y={-42} width={54} height={72} rx={22} fill="#E8B088" stroke="#BA7D57" strokeWidth={1.5} />
          <rect x={-28} y={-6} width={30} height={13} rx={6.5} fill="#EEB993" stroke="#BA7D57" strokeWidth={1.2} />
          <rect x={-28} y={10} width={30} height={13} rx={6.5} fill="#E4AA82" stroke="#BA7D57" strokeWidth={1.2} />
          <rect
            x={-10}
            y={-208}
            width={60}
            height={176}
            rx={20}
            fill="#123545"
            stroke="#2B5B73"
            strokeWidth={2}
            transform="rotate(14 14 -50)"
          />
        </g>
      </g>
    </svg>
  );
};
