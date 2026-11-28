import React, { useId } from 'react';
import { MOHEF_COLORS, SERVIS_FONTS } from '../constants';

export interface ServiceBenchStageProps {
  width?: number;
  height?: number;
  hideScrewdriver?: boolean;
  hidePasteSyringe?: boolean;
  children?: React.ReactNode;
}

export const ServiceBenchStage: React.FC<ServiceBenchStageProps> = ({
  width = 1080,
  height = 1920,
  hideScrewdriver = false,
  hidePasteSyringe = false,
  children,
}) => {
  const uid = useId().replace(/:/g, '');
  const benchWallGradId = `${uid}-benchWallGrad`;
  const studioKeyLightId = `${uid}-studioKeyLight`;
  const tableSurfaceGradId = `${uid}-tableSurfaceGrad`;
  const esdMatGradId = `${uid}-esdMatGrad`;
  const mohefStripGlowId = `${uid}-mohefStripGlow`;

  return (
    <div
      style={{
        position: 'relative',
        width,
        height,
        overflow: 'hidden',
        backgroundColor: MOHEF_COLORS.workshopWallTop,
      }}
    >
      <svg
        width={width}
        height={height}
        viewBox="0 0 1080 1920"
        style={{ position: 'absolute', inset: 0 }}
      >
        <defs>
          <linearGradient id={benchWallGradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={MOHEF_COLORS.workshopWallTop} />
            <stop offset="52%" stopColor={MOHEF_COLORS.workshopWallMid} />
            <stop offset="100%" stopColor={MOHEF_COLORS.workshopWallGlow} />
          </linearGradient>

          <radialGradient id={studioKeyLightId} cx="50%" cy="16%" r="64%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.2} />
            <stop offset="38%" stopColor="#38BDF8" stopOpacity={0.11} />
            <stop offset="100%" stopColor="#0A2A35" stopOpacity={0} />
          </radialGradient>

          <linearGradient id={tableSurfaceGradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#262B32" />
            <stop offset="22%" stopColor={MOHEF_COLORS.charcoal} />
            <stop offset="100%" stopColor="#12151A" />
          </linearGradient>

          <linearGradient id={esdMatGradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0D3644" />
            <stop offset="50%" stopColor={MOHEF_COLORS.darkBlue} />
            <stop offset="100%" stopColor="#071F28" />
          </linearGradient>

          <linearGradient id={mohefStripGlowId} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={MOHEF_COLORS.blue} stopOpacity={0.2} />
            <stop offset="22%" stopColor={MOHEF_COLORS.blue} stopOpacity={1} />
            <stop offset="50%" stopColor="#38BDF8" stopOpacity={1} />
            <stop offset="78%" stopColor={MOHEF_COLORS.blue} stopOpacity={1} />
            <stop offset="100%" stopColor={MOHEF_COLORS.blue} stopOpacity={0.2} />
          </linearGradient>
        </defs>

        <rect x={0} y={0} width={1080} height={1064} fill={`url(#${benchWallGradId})`} />

        {[24, 58, 92, 126, 954, 988, 1022, 1056].map((x) => (
          <rect
            key={x}
            x={x}
            y={0}
            width={14}
            height={1055}
            fill="rgba(5, 16, 22, 0.36)"
          />
        ))}

        <g opacity={0.14}>
          <rect
            x={168}
            y={560}
            width={220}
            height={360}
            rx={12}
            fill="#06141B"
            stroke="#60A5FA"
            strokeWidth={1.5}
          />
          <rect
            x={692}
            y={560}
            width={220}
            height={360}
            rx={12}
            fill="#06141B"
            stroke="#60A5FA"
            strokeWidth={1.5}
          />
          {[0, 1, 2, 3, 4].map((row) =>
            [0, 1, 2, 3, 4].map((col) => (
              <g key={`${row}-${col}`}>
                <circle cx={196 + col * 40} cy={600 + row * 64} r={3.5} fill="#93C5FD" />
                <circle cx={720 + col * 40} cy={600 + row * 64} r={3.5} fill="#93C5FD" />
              </g>
            ))
          )}
        </g>

        <rect x={230} y={102} width={620} height={18} rx={9} fill="#141A21" stroke="#334155" strokeWidth={1.5} />
        <rect x={246} y={114} width={588} height={8} rx={4} fill="#FFFFFF" opacity={0.92} />
        <path
          d="M 246 122 L 834 122 L 1060 1120 L 20 1120 Z"
          fill={`url(#${studioKeyLightId})`}
        />

        <rect x={0} y={1044} width={1080} height={8} fill={`url(#${mohefStripGlowId})`} />
        <rect x={0} y={1052} width={1080} height={10} fill="#08131B" />

        <rect x={0} y={1060} width={1080} height={860} fill={`url(#${tableSurfaceGradId})`} />

        <rect
          x={44}
          y={1100}
          width={992}
          height={672}
          rx={22}
          fill={`url(#${esdMatGradId})`}
          stroke={MOHEF_COLORS.blue}
          strokeWidth={3}
        />
        <rect
          x={58}
          y={1114}
          width={964}
          height={644}
          rx={14}
          fill="none"
          stroke="rgba(147, 197, 253, 0.22)"
          strokeWidth={1.5}
        />

        <g opacity={0.78}>
          {[0, 1, 2].map((i) => (
            <rect
              key={`L-${i}`}
              x={78 + i * 48}
              y={1130}
              width={40}
              height={46}
              rx={7}
              fill="#07202A"
              stroke="rgba(96, 165, 250, 0.34)"
              strokeWidth={1.4}
            />
          ))}
          {[0, 1, 2].map((i) => (
            <rect
              key={`R-${i}`}
              x={866 + i * 48}
              y={1130}
              width={40}
              height={46}
              rx={7}
              fill="#07202A"
              stroke="rgba(96, 165, 250, 0.34)"
              strokeWidth={1.4}
            />
          ))}
        </g>

        <g opacity={0.42}>
          <line x1={96} y1={1736} x2={984} y2={1736} stroke="#93C5FD" strokeWidth={1.5} />
          {Array.from({ length: 45 }, (_, i) => {
            const x = 96 + i * 20;
            const isMajor = i % 5 === 0;
            return (
              <line
                key={i}
                x1={x}
                y1={1736}
                x2={x}
                y2={isMajor ? 1718 : 1726}
                stroke="#93C5FD"
                strokeWidth={isMajor ? 1.8 : 1.1}
              />
            );
          })}
        </g>

        <g transform="translate(82, 1682)" opacity={0.62}>
          <rect x={0} y={0} width={22} height={22} rx={5} fill={MOHEF_COLORS.blue} />
          <path
            d="M 6 11.2 L 9.5 14.8 L 16 7.8"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth={2.3}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <text
            x={32}
            y={16}
            fill="#BAE6FD"
            fontFamily={SERVIS_FONTS.mono}
            fontSize={14}
            fontWeight={700}
            letterSpacing={1.4}
          >
            MOHEF TECH • ESD WORKBENCH
          </text>
        </g>

        <g transform="translate(88, 1272)">
          {!hideScrewdriver && (
            <g>
              <rect x={10} y={8} width={20} height={238} rx={10} fill="rgba(0,0,0,0.34)" />
              <rect
                x={4}
                y={0}
                width={22}
                height={128}
                rx={11}
                fill={MOHEF_COLORS.blue}
                stroke="#60A5FA"
                strokeWidth={1.4}
              />
              <rect x={4} y={38} width={22} height={58} rx={3} fill={MOHEF_COLORS.charcoal} />
              {[46, 56, 66, 76, 86].map((gy) => (
                <line key={gy} x1={7} y1={gy} x2={23} y2={gy} stroke="#475569" strokeWidth={1.6} />
              ))}
              <rect x={12} y={128} width={6} height={96} fill="#CBD5E1" />
              <polygon points="12,224 18,224 16.5,240 13.5,240" fill="#94A3B8" />
            </g>
          )}

          <rect x={44} y={34} width={11} height={192} rx={5.5} fill="#1F242D" stroke="#475569" strokeWidth={1.2} />
          <polygon points="45,34 54,34 52,18 47,18" fill="#334155" />
        </g>

        <g transform="translate(932, 1268)">
          {!hidePasteSyringe && (
            <g>
              <rect x={8} y={8} width={24} height={212} rx={8} fill="rgba(0,0,0,0.34)" />
              <rect x={11} y={0} width={10} height={44} rx={3} fill="#94A3B8" />
              <rect x={4} y={0} width={24} height={8} rx={4} fill="#CBD5E1" />
              <rect
                x={5}
                y={44}
                width={22}
                height={132}
                rx={5}
                fill="#E2E8F0"
                stroke="#94A3B8"
                strokeWidth={1.5}
              />
              <rect x={6} y={66} width={20} height={74} fill={MOHEF_COLORS.blue} />
              <rect x={9} y={76} width={14} height={4} rx={2} fill="#FFFFFF" opacity={0.85} />
              <rect x={9} y={86} width={10} height={3} rx={1.5} fill="#BAE6FD" opacity={0.85} />
              <polygon points="10,176 22,176 18,208 14,208" fill="#334155" />
            </g>
          )}

          <path
            d="M 46 28 L 54 28 L 52 204 L 49 214 L 46 204 Z"
            fill="#1F242D"
            stroke="#64748B"
            strokeWidth={1.2}
          />
        </g>

        <g transform="translate(988, 1212)">
          <circle cx={0} cy={0} r={12} fill="#1F242D" stroke="#60A5FA" strokeWidth={2} />
          <circle cx={0} cy={0} r={5} fill="#94A3B8" />
          <path
            d="M 12 0 C 38 4, 46 24, 92 26"
            fill="none"
            stroke="#0F172A"
            strokeWidth={4}
            strokeDasharray="6 4"
          />
        </g>
      </svg>

      {children}
    </div>
  );
};
