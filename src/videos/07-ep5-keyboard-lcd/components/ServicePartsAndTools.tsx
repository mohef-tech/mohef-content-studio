import React, { useId } from 'react';
import { Easing, interpolate } from 'remotion';
import { EP5_COLORS, EP5_FONTS } from '../constants';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

export interface ReplacementPartBoxProps {
  variant: 'keyboard' | 'lcd';
  enterProgress: number;
  fadeOut?: number;
}

export const ReplacementPartBox: React.FC<ReplacementPartBoxProps> = ({
  variant,
  enterProgress,
  fadeOut = 0,
}) => {
  const uid = useId().replace(/:/g, '');
  const boxGradId = `${uid}-boxGrad`;
  const sealGradId = `${uid}-sealGrad`;
  const alpha = enterProgress * (1 - fadeOut);
  if (alpha <= 0.01) return null;

  const isKb = variant === 'keyboard';
  const dropY = interpolate(enterProgress, [0, 1], [-28, 0], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });

  return (
    <div
      style={{
        width: 162,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 8,
        opacity: alpha,
        transform: `translate3d(0, ${dropY.toFixed(1)}px, 0) scale(${(0.92 + enterProgress * 0.08).toFixed(3)})`,
        pointerEvents: 'none',
      }}
    >
      <svg width={162} height={206} viewBox="0 0 162 206" style={{ overflow: 'visible' }}>
        <defs>
          <linearGradient id={boxGradId} x1="0" y1="0" x2="0.4" y2="1">
            <stop offset="0%" stopColor={isKb ? '#1A3447' : '#1E3A5F'} />
            <stop offset="100%" stopColor="#091B26" />
          </linearGradient>
          <linearGradient id={sealGradId} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={EP5_COLORS.blue} />
            <stop offset="100%" stopColor={EP5_COLORS.blueBright} />
          </linearGradient>
        </defs>

        <ellipse cx={81} cy={196} rx={72} ry={10} fill="rgba(0, 0, 0, 0.42)" />
        <rect
          x={10}
          y={10}
          width={142}
          height={182}
          rx={14}
          fill={`url(#${boxGradId})`}
          stroke={EP5_COLORS.blueBright}
          strokeWidth={2.2}
        />
        <rect x={10} y={10} width={142} height={36} rx={12} fill={`url(#${sealGradId})`} />
        <text
          x={81}
          y={33}
          textAnchor="middle"
          fill={EP5_COLORS.white}
          fontFamily={EP5_FONTS.mono}
          fontSize={12.5}
          fontWeight={700}
          letterSpacing={0.6}
        >
          PART BARU ORI
        </text>

        {isKb ? (
          <g transform="translate(24, 62)">
            <rect x={0} y={0} width={114} height={68} rx={7} fill="#0F172A" stroke="#475569" strokeWidth={1.6} />
            {[0, 1, 2, 3].map((row) =>
              [0, 1, 2, 3, 4, 5, 6].map((col) => (
                <rect
                  key={`${row}-${col}`}
                  x={7 + col * 14.5}
                  y={9 + row * 13}
                  width={11.5}
                  height={9}
                  rx={1.8}
                  fill="#334155"
                />
              ))
            )}
            <rect x={44} y={68} width={26} height={10} rx={2} fill="#D97706" />
          </g>
        ) : (
          <g transform="translate(24, 60)">
            <rect x={0} y={0} width={114} height={74} rx={6} fill="#0B192C" stroke="#60A5FA" strokeWidth={1.8} />
            <rect x={7} y={7} width={100} height={60} rx={3} fill="#1E3A5F" />
            <path d="M 12 12 L 58 12 L 24 62 L 12 62 Z" fill="#FFFFFF" opacity={0.14} />
            <rect x={36} y={74} width={42} height={7} rx={2} fill="#F59E0B" />
          </g>
        )}

        <rect x={22} y={150} width={118} height={28} rx={7} fill="rgba(34, 197, 94, 0.16)" stroke={EP5_COLORS.healthy} strokeWidth={1.4} />
        <text
          x={81}
          y={168}
          textAnchor="middle"
          fill="#86EFAC"
          fontFamily={EP5_FONTS.mono}
          fontSize={11.5}
          fontWeight={700}
        >
          {isKb ? 'KEYBOARD TANAM' : 'PANEL LCD ORI'}
        </text>
      </svg>

      <div
        style={{
          padding: '6px 12px',
          borderRadius: 10,
          backgroundColor: 'rgba(10, 42, 53, 0.94)',
          border: `1.8px solid ${EP5_COLORS.blueBright}`,
          fontFamily: EP5_FONTS.heading,
          fontSize: 15,
          fontWeight: 800,
          color: EP5_COLORS.white,
          textAlign: 'center',
        }}
      >
        {isKb ? 'Siap: Milik A' : 'Siap: Milik B'}
      </div>
    </div>
  );
};

export interface OldPartReturnTrayProps {
  variant: 'keyboard' | 'lcd';
  enterProgress: number;
}

export const OldPartReturnTray: React.FC<OldPartReturnTrayProps> = ({ variant, enterProgress }) => {
  const uid = useId().replace(/:/g, '');
  const trayGradId = `${uid}-trayGrad`;
  const glassGradId = `${uid}-lcdGlass`;
  if (enterProgress <= 0.01) return null;

  const isKb = variant === 'keyboard';
  const slideX = interpolate(enterProgress, [0, 1], [isKb ? -36 : 36, 0], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });

  return (
    <div
      style={{
        width: 162,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 8,
        opacity: enterProgress,
        transform: `translate3d(${slideX.toFixed(1)}px, 0, 0) scale(${(0.92 + enterProgress * 0.08).toFixed(3)})`,
        pointerEvents: 'none',
      }}
    >
      <svg width={162} height={206} viewBox="0 0 162 206" style={{ overflow: 'visible' }}>
        <defs>
          <linearGradient id={trayGradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1B2A36" />
            <stop offset="100%" stopColor="#0D1821" />
          </linearGradient>
          <linearGradient id={glassGradId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#1E293B" />
            <stop offset="100%" stopColor="#0F172A" />
          </linearGradient>
        </defs>

        <ellipse cx={81} cy={196} rx={72} ry={10} fill="rgba(0, 0, 0, 0.44)" />
        <rect
          x={8}
          y={8}
          width={146}
          height={186}
          rx={14}
          fill={`url(#${trayGradId})`}
          stroke={EP5_COLORS.amber}
          strokeWidth={2.2}
          strokeDasharray="6 4"
        />

        <rect x={18} y={18} width={126} height={26} rx={6} fill="rgba(251, 191, 36, 0.18)" stroke={EP5_COLORS.amber} strokeWidth={1.3} />
        <text
          x={81}
          y={35}
          textAnchor="middle"
          fill="#FDE68A"
          fontFamily={EP5_FONTS.mono}
          fontSize={11}
          fontWeight={700}
        >
          KOMPONEN BEKAS
        </text>

        {isKb ? (
          <g transform="translate(22, 58)">
            <rect x={0} y={0} width={118} height={74} rx={7} fill="#14181F" stroke="#475569" strokeWidth={1.6} />
            {[0, 1, 2, 3].map((row) =>
              [0, 1, 2, 3, 4, 5, 6].map((col) => {
                const isFault = (row === 2 && col === 4) || (row === 1 && col === 1) || (row === 1 && col === 2);
                return (
                  <rect
                    key={`${row}-${col}`}
                    x={8 + col * 14.8}
                    y={10 + row * 14}
                    width={11.8}
                    height={10}
                    rx={1.8}
                    fill={isFault ? '#DC2626' : '#27303D'}
                  />
                );
              })
            )}
            <path d="M 46 74 L 72 74 L 68 85 L 50 85 Z" fill="#B45309" />
          </g>
        ) : (
          <g transform="translate(20, 56)">
            <rect x={0} y={0} width={122} height={82} rx={6} fill={`url(#${glassGradId})`} stroke="#94A3B8" strokeWidth={1.8} />
            <rect x={18} y={4} width={4} height={74} fill="#FF1F5A" opacity={0.85} />
            <rect x={44} y={4} width={3} height={74} fill="#22FF7A" opacity={0.8} />
            <rect x={82} y={4} width={5} height={74} fill="#38BDF8" opacity={0.85} />
            <ellipse cx={86} cy={30} rx={18} ry={14} fill="#000000" />
            <path
              d="M 86 30 L 112 10 M 86 30 L 118 46 M 86 30 L 60 56 M 86 30 L 42 18 M 86 30 L 76 76"
              stroke="#E2E8F0"
              strokeWidth={1.6}
              strokeLinecap="round"
            />
          </g>
        )}

        <rect x={18} y={152} width={126} height={30} rx={8} fill={EP5_COLORS.white} />
        <text
          x={81}
          y={171}
          textAnchor="middle"
          fill={EP5_COLORS.darkBlue}
          fontFamily={EP5_FONTS.heading}
          fontSize={13.5}
          fontWeight={800}
        >
          {isKb ? 'Keyboard Lama' : 'LCD Retak Lama'}
        </text>
      </svg>

      <div
        style={{
          padding: '6px 12px',
          borderRadius: 10,
          backgroundColor: 'rgba(10, 42, 53, 0.96)',
          border: `1.8px solid ${EP5_COLORS.amber}`,
          fontFamily: EP5_FONTS.mono,
          fontSize: 12.5,
          fontWeight: 700,
          color: '#FDE68A',
          textAlign: 'center',
        }}
      >
        {isKb ? 'RETUR • MILIK A' : 'RETUR • MILIK B'}
      </div>
    </div>
  );
};

export const CleanHealthyScreen: React.FC<{ variant: 'dark' | 'silver' }> = ({ variant }) => {
  const uid = useId().replace(/:/g, '');
  const wallId = `${uid}-cleanWall`;
  const glowId = `${uid}-cleanGlow`;

  return (
    <svg width={528} height={314} viewBox="0 0 528 314" style={{ display: 'block' }}>
      <defs>
        <linearGradient id={wallId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={variant === 'dark' ? '#0B3558' : '#0E4C75'} />
          <stop offset="55%" stopColor="#0A2A35" />
          <stop offset="100%" stopColor="#071B23" />
        </linearGradient>
        <radialGradient id={glowId} cx="50%" cy="44%" r="52%">
          <stop offset="0%" stopColor="#38BDF8" stopOpacity={0.34} />
          <stop offset="100%" stopColor="#0A2A35" stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect x={0} y={0} width={528} height={314} fill={`url(#${wallId})`} />
      <rect x={0} y={0} width={528} height={314} fill={`url(#${glowId})`} />
      <circle cx={264} cy={136} r={44} fill="rgba(34, 197, 94, 0.18)" stroke={EP5_COLORS.healthy} strokeWidth={3} />
      <path
        d="M 245 137 L 258 150 L 284 122"
        fill="none"
        stroke="#86EFAC"
        strokeWidth={6}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <text
        x={264}
        y={212}
        textAnchor="middle"
        fill={EP5_COLORS.white}
        fontFamily={EP5_FONTS.heading}
        fontSize={22}
        fontWeight={800}
      >
        {variant === 'dark' ? 'Keyboard Baru Normal' : 'Panel LCD Baru Normal'}
      </text>
      <rect x={0} y={288} width={528} height={26} fill="rgba(7, 27, 35, 0.88)" />
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x={198 + i * 36} y={294} width={22} height={14} rx={3} fill="#60A5FA" opacity={0.85} />
      ))}
    </svg>
  );
};
