import React, { useId } from 'react';
import { MOHEF_COLORS } from '../constants';

export interface TechnicianHandToolProps {
  tipX: number;
  tipY: number;
  tiltDeg?: number;
  spinPhase?: number;
  isUnscrewing?: boolean;
  opacity?: number;
}

export const TechnicianHandTool: React.FC<TechnicianHandToolProps> = ({
  tipX,
  tipY,
  tiltDeg = 28,
  spinPhase = 0,
  isUnscrewing = false,
  opacity = 1,
}) => {
  const uid = useId().replace(/:/g, '');
  const techSkinGradId = `${uid}-techSkinGrad`;
  const techSleeveGradId = `${uid}-techSleeveGrad`;

  if (opacity <= 0.01) return null;

  const knurlOffset = ((spinPhase * 12) % 10);
  const handTwist = isUnscrewing ? Math.sin(spinPhase * 6.2) * 3.5 : 0;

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
      }}
    >
      <defs>
        <linearGradient id={techSkinGradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F0BC96" />
          <stop offset="65%" stopColor="#DE9F77" />
          <stop offset="100%" stopColor="#C9875E" />
        </linearGradient>
        <linearGradient id={techSleeveGradId} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#0E2A38" />
          <stop offset="50%" stopColor="#163C4F" />
          <stop offset="100%" stopColor="#0A1E28" />
        </linearGradient>
      </defs>

      {isUnscrewing && (
        <g transform={`translate(${tipX.toFixed(1)}, ${tipY.toFixed(1)})`}>
          <circle
            cx={0}
            cy={0}
            r={22}
            fill="none"
            stroke="#38BDF8"
            strokeWidth={2.8}
            strokeDasharray="24 18"
            transform={`rotate(${(-spinPhase * 320).toFixed(1)})`}
            opacity={0.85}
          />
          <circle
            cx={0}
            cy={0}
            r={12}
            fill="rgba(56, 189, 248, 0.22)"
          />
        </g>
      )}

      <g
        transform={`translate(${tipX.toFixed(1)}, ${tipY.toFixed(1)}) rotate(${(tiltDeg + handTwist).toFixed(2)})`}
      >
        <ellipse cx={6} cy={4} rx={10} ry={4} fill="rgba(0, 0, 0, 0.35)" />

        <polygon points="-2.4,0 2.4,0 3.6,-18 -3.6,-18" fill="#94A3B8" />
        <rect x={-3.5} y={-114} width={7} height={96} fill="#CBD5E1" />
        <line x1={-1.2} y1={-112} x2={-1.2} y2={-18} stroke="#F8FAFC" strokeWidth={1.6} opacity={0.85} />

        <rect
          x={-13}
          y={-244}
          width={26}
          height={132}
          rx={12}
          fill={MOHEF_COLORS.blue}
          stroke="#60A5FA"
          strokeWidth={1.6}
        />
        <rect x={-13} y={-206} width={26} height={60} rx={3} fill={MOHEF_COLORS.charcoal} />
        {[-198, -188, -178, -168, -158].map((gy) => (
          <line
            key={gy}
            x1={-10}
            y1={gy + knurlOffset * 0.4}
            x2={10}
            y2={gy + knurlOffset * 0.4}
            stroke="#64748B"
            strokeWidth={1.8}
          />
        ))}
        <circle cx={0} cy={-236} r={6} fill="#1E293B" stroke="#93C5FD" strokeWidth={1.4} />

        <g transform="translate(8, -188)">
          <rect
            x={-28}
            y={-54}
            width={58}
            height={78}
            rx={24}
            fill={`url(#${techSkinGradId})`}
            stroke="#B97B55"
            strokeWidth={1.8}
          />
          <rect x={-32} y={-16} width={34} height={15} rx={7.5} fill="#E9B28B" stroke="#BA7D57" strokeWidth={1.3} />
          <rect x={-34} y={2} width={36} height={15} rx={7.5} fill="#E4AA82" stroke="#BA7D57" strokeWidth={1.3} />
          <rect x={-30} y={20} width={32} height={14} rx={7} fill="#DC9F77" stroke="#BA7D57" strokeWidth={1.3} />
          <path
            d="M 10 -24 Q 34 -12 24 20 Q 12 34 -2 18 Z"
            fill="#F0BC96"
            stroke="#BA7D57"
            strokeWidth={1.4}
          />

          <rect
            x={-16}
            y={-228}
            width={64}
            height={186}
            rx={22}
            fill={`url(#${techSleeveGradId})`}
            stroke="#2B5B73"
            strokeWidth={2}
            transform="rotate(14 14 -60)"
          />
          <rect
            x={-10}
            y={-64}
            width={52}
            height={14}
            rx={5}
            fill={MOHEF_COLORS.blue}
            stroke="#7DD3FC"
            strokeWidth={1.4}
            transform="rotate(14 14 -60)"
          />
        </g>
      </g>
    </svg>
  );
};
