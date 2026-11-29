import React, { useId } from 'react';
import { Easing, interpolate, useCurrentFrame } from 'remotion';
import { EP5_COLORS, EP5_FONTS } from '../constants';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

export interface RearAngleLaptopProps {
  width?: number;
  variant: 'dark' | 'silver';
  orientation: 'away-left' | 'away-right' | 'profile-facing-right' | 'profile-facing-left';
  screenGlow?: number;
  unitTag?: 'Milik A' | 'Milik B';
}

const REAR_PALETTES = {
  dark: {
    lidTop: '#3C4555',
    lidMid: '#262D38',
    lidBottom: '#161A22',
    lidStroke: '#4F5A6D',
    lidRim: '#93C5FD',
    emblem: '#64748B',
    bezelEdge: '#0B0F17',
    deckTop: '#242A35',
    deckSide: '#171C24',
    deckStroke: '#3D4759',
    keyFill: '#13171F',
    keyStroke: '#313947',
    hinge: '#12161E',
  },
  silver: {
    lidTop: '#F3F6FA',
    lidMid: '#D6DCE4',
    lidBottom: '#B0B9C4',
    lidStroke: '#8E99A8',
    lidRim: '#FFFFFF',
    emblem: '#7C8898',
    bezelEdge: '#1E2530',
    deckTop: '#DFE4EB',
    deckSide: '#AAB4C0',
    deckStroke: '#8D98A6',
    keyFill: '#2B3340',
    keyStroke: '#64748B',
    hinge: '#8793A2',
  },
} as const;

export const RearAngleLaptop: React.FC<RearAngleLaptopProps> = ({
  width = 360,
  variant,
  orientation,
  screenGlow = 1,
  unitTag,
}) => {
  const frame = useCurrentFrame();
  const uid = useId().replace(/:/g, '');
  const lidGradId = `${uid}-rearLid`;
  const sheenGradId = `${uid}-rearSheen`;
  const deckGradId = `${uid}-rearDeck`;
  const glowGradId = `${uid}-rearGlow`;

  const p = REAR_PALETTES[variant];
  const flicker = 0.9 + 0.1 * Math.sin(frame * 0.18);

  if (orientation === 'away-left' || orientation === 'away-right') {
    const flipX = orientation === 'away-right' ? -1 : 1;
    const scale = width / 400;
    const height = 290 * scale;

    return (
      <svg width={width} height={height} viewBox="0 0 400 290" style={{ overflow: 'visible' }}>
        <defs>
          <linearGradient id={lidGradId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={p.lidTop} />
            <stop offset="52%" stopColor={p.lidMid} />
            <stop offset="100%" stopColor={p.lidBottom} />
          </linearGradient>
          <linearGradient id={sheenGradId} x1="0" y1="0" x2="1" y2="0.8">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity={variant === 'silver' ? 0.52 : 0.24} />
            <stop offset="55%" stopColor="#FFFFFF" stopOpacity={0.04} />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity={0} />
          </linearGradient>
          <linearGradient id={deckGradId} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={p.deckTop} />
            <stop offset="100%" stopColor={p.deckSide} />
          </linearGradient>
          <linearGradient id={glowGradId} x1="0.5" y1="1" x2="0.2" y2="0">
            <stop offset="0%" stopColor="#93C5FD" stopOpacity={0.48} />
            <stop offset="65%" stopColor="#BAE6FD" stopOpacity={0.14} />
            <stop offset="100%" stopColor="#BAE6FD" stopOpacity={0} />
          </linearGradient>
        </defs>

        <g transform={`translate(200, 0) scale(${flipX}, 1) translate(-200, 0)`}>
          {screenGlow > 0.02 && (
            <polygon
              points="76,40 318,22 252,-38 22,-22"
              fill={`url(#${glowGradId})`}
              opacity={(screenGlow * flicker * 0.65).toFixed(3)}
            />
          )}

          <ellipse cx={206} cy={262} rx={168} ry={22} fill="rgba(4, 15, 22, 0.42)" />
          <ellipse cx={204} cy={258} rx={138} ry={13} fill="rgba(4, 15, 22, 0.48)" />

          <polygon
            points="44,194 276,178 364,230 124,250"
            fill={`url(#${deckGradId})`}
            stroke={p.deckStroke}
            strokeWidth={1.8}
            strokeLinejoin="round"
          />
          <path
            d="M 44 194 L 124 250 L 124 262 Q 126 266 134 266 L 358 245 Q 365 244 365 237 L 364 230 L 124 250 Z"
            fill={p.deckSide}
            stroke={p.deckStroke}
            strokeWidth={1.5}
          />
          <rect x={144} y={248} width={16} height={3.5} rx={1.7} fill="#38BDF8" opacity={0.85} />
          <rect x={170} y={246} width={10} height={3.5} rx={1.7} fill="#94A3B8" opacity={0.7} />

          <polygon
            points="92,192 272,179 294,194 114,207"
            fill={p.bezelEdge}
            stroke={p.deckStroke}
            strokeWidth={1}
          />

          <polygon
            points="108,236 62,48 76,42 122,232"
            fill={p.bezelEdge}
            stroke={p.lidStroke}
            strokeWidth={1.4}
          />

          <polygon
            points="76,42 322,24 358,214 122,232"
            fill={`url(#${lidGradId})`}
            stroke={p.lidStroke}
            strokeWidth={2.4}
            strokeLinejoin="round"
          />
          <polygon
            points="80,46 318,28 336,120 98,138"
            fill={`url(#${sheenGradId})`}
          />
          <line
            x1={76}
            y1={42}
            x2={322}
            y2={24}
            stroke={p.lidRim}
            strokeOpacity={0.62}
            strokeWidth={2.5}
            strokeLinecap="round"
          />

          <rect
            x={164}
            y={216}
            width={142}
            height={14}
            rx={5}
            transform="rotate(-4.5 164 216)"
            fill={p.hinge}
            stroke={p.lidStroke}
            strokeWidth={1.3}
          />

          <g transform="translate(218, 128) rotate(-4.5)">
            <rect
              x={-22}
              y={-18}
              width={44}
              height={36}
              rx={9}
              fill="none"
              stroke={p.emblem}
              strokeWidth={2.2}
              opacity={0.55}
            />
            <circle cx={0} cy={0} r={6} fill={p.emblem} opacity={0.55} />
          </g>
        </g>

        {unitTag && (
          <g transform={orientation === 'away-right' ? 'translate(244, 150)' : 'translate(84, 150)'}>
            <rect
              x={0}
              y={0}
              width={78}
              height={26}
              rx={6}
              fill={EP5_COLORS.white}
              stroke={unitTag === 'Milik A' ? EP5_COLORS.blue : EP5_COLORS.darkBlue}
              strokeWidth={2}
            />
            <text
              x={39}
              y={17.5}
              textAnchor="middle"
              fill={EP5_COLORS.darkBlue}
              fontFamily={EP5_FONTS.heading}
              fontSize={13.5}
              fontWeight={800}
            >
              {unitTag}
            </text>
          </g>
        )}
      </svg>
    );
  }

  const flipProfile = orientation === 'profile-facing-right' ? -1 : 1;
  const scale = width / 460;
  const height = 340 * scale;

  return (
    <svg width={width} height={height} viewBox="0 0 460 340" style={{ overflow: 'visible' }}>
      <defs>
        <linearGradient id={lidGradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={p.lidTop} />
          <stop offset="52%" stopColor={p.lidMid} />
          <stop offset="100%" stopColor={p.lidBottom} />
        </linearGradient>
        <linearGradient id={deckGradId} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={p.deckTop} />
          <stop offset="60%" stopColor={p.lidMid} />
          <stop offset="100%" stopColor={p.deckSide} />
        </linearGradient>
        <linearGradient id={glowGradId} x1="1" y1="0.4" x2="0" y2="0.6">
          <stop offset="0%" stopColor="#DBEAFE" stopOpacity={0.56} />
          <stop offset="55%" stopColor="#93C5FD" stopOpacity={0.18} />
          <stop offset="100%" stopColor="#93C5FD" stopOpacity={0} />
        </linearGradient>
        <linearGradient id={sheenGradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity={variant === 'silver' ? 0.55 : 0.28} />
          <stop offset="50%" stopColor="#FFFFFF" stopOpacity={0.05} />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity={0} />
        </linearGradient>
      </defs>

      <g transform={`translate(230, 0) scale(${flipProfile}, 1) translate(-230, 0)`}>
        {screenGlow > 0.02 && (
          <polygon
            points="324,38 260,262 -40,210 10,-20"
            fill={`url(#${glowGradId})`}
            opacity={(screenGlow * flicker * 0.72).toFixed(3)}
          />
        )}

        <ellipse cx={210} cy={316} rx={210} ry={18} fill="rgba(7, 20, 30, 0.36)" />
        <ellipse cx={216} cy={312} rx={176} ry={10} fill="rgba(7, 20, 30, 0.44)" />

        <polygon
          points="18,284 268,266 370,294 106,312"
          fill={p.deckTop}
          stroke={p.deckStroke}
          strokeWidth={1.8}
          strokeLinejoin="round"
        />
        <path
          d="M 18 284 L 106 312 L 106 322 Q 108 326 116 326 L 368 308 Q 374 307 374 300 L 370 294 L 106 312 Z"
          fill={`url(#${deckGradId})`}
          stroke={p.deckStroke}
          strokeWidth={1.5}
        />

        {[0, 1, 2, 3].map((row) => (
          <g key={row}>
            {[0, 1, 2, 3, 4, 5, 6].map((col) => {
              const x = 68 + col * 24 + row * 12;
              const y = 285 - col * 1.4 + row * 5.2;
              return (
                <polygon
                  key={col}
                  points={`${x},${y} ${x + 18},${y - 1.2} ${x + 22},${y + 2.8} ${x + 4},${y + 4}`}
                  fill={p.keyFill}
                  stroke={p.keyStroke}
                  strokeWidth={0.75}
                />
              );
            })}
          </g>
        ))}

        <polygon
          points="256,266 326,34 342,38 272,272"
          fill={p.bezelEdge}
          stroke={p.lidStroke}
          strokeWidth={1.4}
        />
        <polygon
          points="326,34 440,56 372,296 272,272"
          fill={`url(#${lidGradId})`}
          stroke={p.lidStroke}
          strokeWidth={2.2}
          strokeLinejoin="round"
        />
        <polygon points="328,36 438,58 408,166 298,144" fill={`url(#${sheenGradId})`} />
        <line
          x1={326}
          y1={34}
          x2={440}
          y2={56}
          stroke={p.lidRim}
          strokeOpacity={0.62}
          strokeWidth={2.5}
          strokeLinecap="round"
        />
        <ellipse
          cx={366}
          cy={164}
          rx={14}
          ry={18}
          transform="rotate(14 366 164)"
          fill={p.emblem}
          opacity={0.48}
        />
        <rect
          x={266}
          y={266}
          width={104}
          height={14}
          rx={5}
          transform="rotate(13 266 266)"
          fill={p.hinge}
          stroke={p.lidStroke}
          strokeWidth={1.4}
        />
      </g>
    </svg>
  );
};

export interface HandoverCustomerProps {
  customer: 'student' | 'worker';
  enterProgress: number;
  smileBoost?: number;
}

export const HandoverCustomerStanding: React.FC<HandoverCustomerProps> = ({
  customer,
  enterProgress,
  smileBoost = 1,
}) => {
  const frame = useCurrentFrame();
  const uid = useId().replace(/:/g, '');
  const outfitGradId = `${uid}-outfit`;
  const skinGradId = `${uid}-skin`;
  const hairGradId = `${uid}-hair`;
  const tieGradId = `${uid}-tie`;
  const blushId = `${uid}-blush`;

  if (enterProgress <= 0.01) return null;

  const isStudent = customer === 'student';
  const breath = Math.sin(frame * 0.1 + (isStudent ? 0 : 1.4)) * 2.4;
  const nod = Math.sin(frame * 0.08 + (isStudent ? 0.4 : 2.1)) * 1.6;
  const slideX = interpolate(enterProgress, [0, 1], [isStudent ? -48 : 48, 0], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const blinkPhase = (frame + (isStudent ? 12 : 44)) % 88;
  const blink = blinkPhase >= 78 && blinkPhase <= 84 ? Math.max(0.12, Math.abs(blinkPhase - 81) / 3) : 1;

  return (
    <div
      style={{
        opacity: enterProgress,
        transform: `translate3d(${slideX.toFixed(1)}px, 0, 0)`,
        pointerEvents: 'none',
      }}
    >
      <svg width={360} height={470} viewBox="0 0 360 470" style={{ overflow: 'visible' }}>
        <defs>
          {isStudent ? (
            <linearGradient id={outfitGradId} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#2F5A86" />
              <stop offset="55%" stopColor="#24476C" />
              <stop offset="100%" stopColor="#1A3552" />
            </linearGradient>
          ) : (
            <linearGradient id={outfitGradId} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="60%" stopColor="#E6F0FA" />
              <stop offset="100%" stopColor="#CFE0F2" />
            </linearGradient>
          )}
          <linearGradient id={skinGradId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={isStudent ? '#F6C8A6' : '#F4C29C'} />
            <stop offset="70%" stopColor={isStudent ? '#E9AF88' : '#E5A97F'} />
            <stop offset="100%" stopColor={isStudent ? '#D8966F' : '#D39066'} />
          </linearGradient>
          <linearGradient id={hairGradId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={isStudent ? '#2A2F3D' : '#3B2F2A'} />
            <stop offset="55%" stopColor={isStudent ? '#181B24' : '#261E1B'} />
            <stop offset="100%" stopColor={isStudent ? '#101219' : '#171210'} />
          </linearGradient>
          <linearGradient id={tieGradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1E3A8A" />
            <stop offset="100%" stopColor="#0F2557" />
          </linearGradient>
          <radialGradient id={blushId} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FB7185" stopOpacity={0.34} />
            <stop offset="100%" stopColor="#FB7185" stopOpacity={0} />
          </radialGradient>
        </defs>

        <g transform={`translate(180, ${(22 + breath).toFixed(2)})`}>
          <path
            d="M -78 232 Q -102 310 -106 436"
            fill="none"
            stroke={isStudent ? '#3E6A96' : '#B6CBE0'}
            strokeWidth={42}
            strokeLinecap="round"
          />
          <path
            d="M -78 232 Q -102 310 -106 436"
            fill="none"
            stroke={isStudent ? '#24476C' : '#E6F0FA'}
            strokeWidth={37}
            strokeLinecap="round"
          />

          <path
            d="M 78 232 Q 102 310 106 436"
            fill="none"
            stroke={isStudent ? '#3E6A96' : '#B6CBE0'}
            strokeWidth={42}
            strokeLinecap="round"
          />
          <path
            d="M 78 232 Q 102 310 106 436"
            fill="none"
            stroke={isStudent ? '#2F5A86' : '#FFFFFF'}
            strokeWidth={37}
            strokeLinecap="round"
          />

          <path
            d="M -94 446 L -88 260 Q -84 214 -30 206 L 30 206 Q 84 214 88 260 L 94 446 Z"
            fill={`url(#${outfitGradId})`}
            stroke={isStudent ? '#3E6A96' : '#B6CBE0'}
            strokeWidth={2.4}
          />

          {isStudent ? (
            <g>
              <path d="M -52 206 Q 0 242 52 206 Q 42 194 0 198 Q -42 194 -52 206 Z" fill="#1A3552" />
              <path d="M -18 232 Q -22 272 -18 302" fill="none" stroke="#E2E8F0" strokeWidth={3.6} strokeLinecap="round" />
              <path d="M 18 232 Q 22 270 17 300" fill="none" stroke="#E2E8F0" strokeWidth={3.6} strokeLinecap="round" />
            </g>
          ) : (
            <g>
              <polygon points="-9,220 9,220 5,240 -5,240" fill="#1E3A8A" />
              <polygon points="-5,240 5,240 13,388 0,406 -13,388" fill={`url(#${tieGradId})`} />
              <polygon points="-32,206 -4,238 -38,246" fill="#FFFFFF" stroke="#B6CBE0" strokeWidth={2} />
              <polygon points="32,206 4,238 38,246" fill="#FFFFFF" stroke="#B6CBE0" strokeWidth={2} />
              <rect x={28} y={272} width={30} height={34} rx={5} fill="#DCE8F5" stroke="#B6CBE0" strokeWidth={1.5} />
              <rect x={35} y={264} width={5} height={18} rx={2.5} fill={EP5_COLORS.blue} />
            </g>
          )}

          <rect x={-22} y={162} width={44} height={54} rx={18} fill={isStudent ? '#DFA47F' : '#DCA07B'} />

          <g transform={`translate(0, 114) rotate(${nod.toFixed(2)})`}>
            <ellipse cx={-60} cy={8} rx={12} ry={18} fill={isStudent ? '#E3A47D' : '#DF9F78'} />
            <ellipse cx={60} cy={8} rx={12} ry={18} fill={isStudent ? '#E3A47D' : '#DF9F78'} />

            {isStudent && (
              <path d="M -68 -12 Q -72 -76 0 -84 Q 72 -84 68 -12 Q 70 16 58 26 L -58 26 Z" fill={`url(#${hairGradId})`} />
            )}

            <path
              d="M -56 -34 Q -56 -72 0 -72 Q 56 -72 56 -16 Q 56 38 32 58 Q 14 70 0 70 Q -14 70 -32 58 Q -56 38 -56 -34 Z"
              fill={`url(#${skinGradId})`}
            />

            <ellipse cx={-30} cy={22} rx={14} ry={8} fill={`url(#${blushId})`} opacity={smileBoost} />
            <ellipse cx={30} cy={22} rx={14} ry={8} fill={`url(#${blushId})`} opacity={smileBoost} />

            {[
              { x: -22, pupilX: isStudent ? 2 : -2 },
              { x: 22, pupilX: isStudent ? 2 : -2 },
            ].map((eye, idx) => (
              <g key={idx} transform={`translate(${eye.x}, -2) scale(1, ${blink.toFixed(3)})`}>
                <ellipse cx={0} cy={0} rx={9.5} ry={10.5} fill="#FFFFFF" />
                <circle cx={eye.pupilX} cy={2.5} r={5} fill="#1A1D26" />
                <circle cx={eye.pupilX + 1.5} cy={0.5} r={1.8} fill="#FFFFFF" />
              </g>
            ))}

            {!isStudent && (
              <g stroke="#1E293B" strokeWidth={2.8} fill="rgba(219, 234, 254, 0.25)">
                <rect x={-39} y={-14} width={33} height={22} rx={6} />
                <rect x={6} y={-14} width={33} height={22} rx={6} />
                <line x1={-6} y1={-4} x2={6} y2={-4} />
                <line x1={-39} y1={-4} x2={-56} y2={-2} />
                <line x1={39} y1={-4} x2={56} y2={-2} />
              </g>
            )}

            <path d="M -36 -20 Q -22 -26 -9 -20" fill="none" stroke={isStudent ? '#181B24' : '#261E1B'} strokeWidth={4.2} strokeLinecap="round" />
            <path d="M 9 -20 Q 22 -26 36 -20" fill="none" stroke={isStudent ? '#181B24' : '#261E1B'} strokeWidth={4.2} strokeLinecap="round" />

            <path d="M 0 4 Q 5 14 0 21" fill="none" stroke="#C2815D" strokeWidth={2.8} strokeLinecap="round" />

            <path
              d={`M -16 37 Q 0 ${(48 + smileBoost * 5).toFixed(1)} 16 37`}
              fill="none"
              stroke="#8C4738"
              strokeWidth={3.8}
              strokeLinecap="round"
            />

            {isStudent ? (
              <path
                d="M -62 -22 Q -62 -82 2 -86 Q 62 -86 64 -24 Q 48 -42 26 -38 Q 4 -58 -24 -42 Q -46 -30 -62 -22 Z"
                fill={`url(#${hairGradId})`}
              />
            ) : (
              <path
                d="M -60 -18 Q -60 -80 0 -84 Q 60 -84 60 -22 Q 44 -44 16 -46 Q -18 -46 -44 -28 Q -54 -22 -60 -18 Z"
                fill={`url(#${hairGradId})`}
              />
            )}
          </g>
        </g>
      </svg>
    </div>
  );
};

export interface WarrantyCardProps {
  enterProgress: number;
  stampProgress: number;
}

export const WarrantyCardAndStamp: React.FC<WarrantyCardProps> = ({ enterProgress, stampProgress }) => {
  const uid = useId().replace(/:/g, '');
  const cardGradId = `${uid}-warCard`;
  const headerGradId = `${uid}-warHead`;
  const sealGradId = `${uid}-warSeal`;

  if (enterProgress <= 0.01) return null;

  const slideY = interpolate(enterProgress, [0, 1], [72, 0], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const stampScale = interpolate(stampProgress, [0, 0.55, 1], [2.05, 0.92, 1], clamp);
  const stampOpacity = interpolate(stampProgress, [0, 0.28, 1], [0, 1, 1], clamp);
  const shockScale = interpolate(stampProgress, [0.35, 1], [0.7, 1.48], clamp);
  const shockOpacity = interpolate(stampProgress, [0.35, 0.55, 1], [0, 0.55, 0], clamp);

  return (
    <div
      style={{
        position: 'relative',
        width: 500,
        height: 236,
        opacity: enterProgress,
        transform: `translate3d(0, ${slideY.toFixed(1)}px, 0) scale(${(0.92 + enterProgress * 0.08).toFixed(3)})`,
        pointerEvents: 'none',
      }}
    >
      <svg width={500} height={236} viewBox="0 0 500 236" style={{ overflow: 'visible' }}>
        <defs>
          <linearGradient id={cardGradId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#EDF5FD" />
          </linearGradient>
          <linearGradient id={headerGradId} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={EP5_COLORS.darkBlue} />
            <stop offset="65%" stopColor={EP5_COLORS.blue} />
            <stop offset="100%" stopColor="#1D6FE2" />
          </linearGradient>
          <linearGradient id={sealGradId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#0056D2" />
            <stop offset="100%" stopColor="#15803D" />
          </linearGradient>
        </defs>

        <rect x={8} y={12} width={484} height={218} rx={18} fill="rgba(4, 15, 22, 0.42)" />
        <rect
          x={4}
          y={4}
          width={492}
          height={224}
          rx={18}
          fill={`url(#${cardGradId})`}
          stroke={EP5_COLORS.blue}
          strokeWidth={3}
        />

        <path
          d="M 4 22 Q 4 4 22 4 L 478 4 Q 496 4 496 22 L 496 58 L 4 58 Z"
          fill={`url(#${headerGradId})`}
        />

        <rect x={20} y={14} width={34} height={34} rx={8} fill={EP5_COLORS.white} />
        <path
          d="M 28 40 L 28 22 L 33 22 L 37 29 L 41 22 L 46 22 L 46 40 L 41.5 40 L 41.5 29.5 L 38 35.5 L 36 35.5 L 32.5 29.5 L 32.5 40 Z"
          fill={EP5_COLORS.blue}
        />

        <text x={66} y={31} fill={EP5_COLORS.white} fontFamily={EP5_FONTS.heading} fontSize={19} fontWeight={800}>
          KARTU GARANSI SERVIS
        </text>
        <text x={66} y={48} fill={EP5_COLORS.blueIce} fontFamily={EP5_FONTS.mono} fontSize={11.5} fontWeight={700} letterSpacing={1.1}>
          MOHEF TECH • SERVICE CENTER RESMI
        </text>

        <rect x={22} y={72} width={296} height={38} rx={9} fill="#F1F5F9" stroke="#CBD5E1" strokeWidth={1.3} />
        <circle cx={38} cy={91} r={6} fill={EP5_COLORS.blue} />
        <text x={52} y={88} fill={EP5_COLORS.darkBlue} fontFamily={EP5_FONTS.heading} fontSize={14} fontWeight={800}>
          Milik A • Keyboard Tanam Ori
        </text>
        <text x={52} y={103} fill="#475569" fontFamily={EP5_FONTS.mono} fontSize={10.5} fontWeight={700}>
          PART BEKAS DIKEMBALIKAN ✓
        </text>

        <rect x={22} y={118} width={296} height={38} rx={9} fill="#F1F5F9" stroke="#CBD5E1" strokeWidth={1.3} />
        <circle cx={38} cy={137} r={6} fill={EP5_COLORS.darkBlue} />
        <text x={52} y={134} fill={EP5_COLORS.darkBlue} fontFamily={EP5_FONTS.heading} fontSize={14} fontWeight={800}>
          Milik B • Panel LCD Original
        </text>
        <text x={52} y={149} fill="#475569" fontFamily={EP5_FONTS.mono} fontSize={10.5} fontWeight={700}>
          PART BEKAS DIKEMBALIKAN ✓
        </text>

        <rect x={22} y={168} width={296} height={42} rx={10} fill="rgba(0, 86, 210, 0.09)" stroke="rgba(0, 86, 210, 0.35)" strokeWidth={1.4} />
        <text x={36} y={187} fill={EP5_COLORS.blue} fontFamily={EP5_FONTS.mono} fontSize={11.5} fontWeight={700}>
          TRANSPARAN • CEK BERSAMA DI TOKO
        </text>
        <text x={36} y={203} fill={EP5_COLORS.darkBlue} fontFamily={EP5_FONTS.heading} fontSize={13.5} fontWeight={800}>
          Lolos QC &amp; Bergaransi Resmi Mohef Tech
        </text>

        {stampProgress > 0.01 && (
          <g transform="translate(406, 142)">
            {shockOpacity > 0.01 && (
              <circle
                cx={0}
                cy={0}
                r={58}
                fill="none"
                stroke={EP5_COLORS.blue}
                strokeWidth={3}
                opacity={shockOpacity.toFixed(3)}
                transform={`scale(${shockScale.toFixed(3)})`}
              />
            )}
            <g opacity={stampOpacity.toFixed(3)} transform={`rotate(-11) scale(${stampScale.toFixed(3)})`}>
              <circle cx={0} cy={0} r={62} fill="rgba(0, 86, 210, 0.08)" stroke={`url(#${sealGradId})`} strokeWidth={4.2} />
              <circle cx={0} cy={0} r={53} fill="none" stroke={`url(#${sealGradId})`} strokeWidth={1.6} strokeDasharray="5 3" />
              <rect x={-48} y={-14} width={96} height={28} rx={6} fill={EP5_COLORS.blue} />
              <text
                x={0}
                y={5}
                textAnchor="middle"
                fill={EP5_COLORS.white}
                fontFamily={EP5_FONTS.heading}
                fontSize={13.5}
                fontWeight={800}
                letterSpacing={0.6}
              >
                BERGARANSI
              </text>
              <text
                x={0}
                y={-22}
                textAnchor="middle"
                fill={EP5_COLORS.darkBlue}
                fontFamily={EP5_FONTS.mono}
                fontSize={10}
                fontWeight={700}
                letterSpacing={0.6}
              >
                MOHEF TECH
              </text>
              <text
                x={0}
                y={30}
                textAnchor="middle"
                fill="#15803D"
                fontFamily={EP5_FONTS.mono}
                fontSize={9.5}
                fontWeight={700}
                letterSpacing={0.4}
              >
                SERVIS RESMI ✓
              </text>
            </g>
          </g>
        )}
      </svg>
    </div>
  );
};

export const ShopCounterSplitBackdrop: React.FC<{
  height: number;
  counterTopY: number;
  matSide: 'left' | 'right';
  signAlign: 'left' | 'right';
  counterHeight?: number;
}> = ({ height, counterTopY, matSide, signAlign, counterHeight = 148 }) => {
  const uid = useId().replace(/:/g, '');
  const wallId = `${uid}-spWall`;
  const lightId = `${uid}-spLight`;
  const topId = `${uid}-spTop`;
  const frontId = `${uid}-spFront`;
  const stripId = `${uid}-spStrip`;

  const frontTopY = counterTopY + counterHeight;
  const matHeight = Math.max(66, counterHeight - 28);
  const signY = Math.max(24, counterTopY - 196);

  return (
    <svg width={1080} height={height} viewBox={`0 0 1080 ${height}`} style={{ position: 'absolute', inset: 0 }}>
      <defs>
        <linearGradient id={wallId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#071B23" />
          <stop offset="55%" stopColor={EP5_COLORS.darkBlue} />
          <stop offset="100%" stopColor="#123E4F" />
        </linearGradient>
        <radialGradient id={lightId} cx="50%" cy="8%" r="72%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.18} />
          <stop offset="52%" stopColor="#60A5FA" stopOpacity={0.1} />
          <stop offset="100%" stopColor={EP5_COLORS.darkBlue} stopOpacity={0} />
        </radialGradient>
        <linearGradient id={topId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F1F5F9" />
          <stop offset="52%" stopColor="#DCE4EE" />
          <stop offset="100%" stopColor="#B8C4D4" />
        </linearGradient>
        <linearGradient id={frontId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#143C4B" />
          <stop offset="35%" stopColor={EP5_COLORS.darkBlue} />
          <stop offset="100%" stopColor="#051319" />
        </linearGradient>
        <linearGradient id={stripId} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={EP5_COLORS.blue} stopOpacity={0.35} />
          <stop offset="50%" stopColor="#60A5FA" stopOpacity={1} />
          <stop offset="100%" stopColor={EP5_COLORS.blue} stopOpacity={0.35} />
        </linearGradient>
      </defs>

      <rect x={0} y={0} width={1080} height={counterTopY} fill={`url(#${wallId})`} />
      <rect x={0} y={0} width={1080} height={counterTopY} fill={`url(#${lightId})`} />

      {[24, 54, 84, 982, 1012, 1042].map((x) => (
        <rect key={x} x={x} y={0} width={14} height={counterTopY} fill="rgba(4, 14, 20, 0.4)" />
      ))}

      <g transform={`translate(${signAlign === 'left' ? 120 : 610}, ${signY})`} opacity={0.4}>
        <rect x={0} y={0} width={348} height={82} rx={14} fill="#08202A" stroke="rgba(96, 165, 250, 0.45)" strokeWidth={1.8} />
        <rect x={16} y={17} width={48} height={48} rx={11} fill={EP5_COLORS.blue} />
        <path
          d="M 28 52 L 28 30 L 35 30 L 40 38 L 45 30 L 52 30 L 52 52 L 46 52 L 46 39 L 41.5 46 L 38.5 46 L 34 39 L 34 52 Z"
          fill={EP5_COLORS.white}
        />
        <text x={78} y={44} fill={EP5_COLORS.white} fontFamily={EP5_FONTS.heading} fontSize={26} fontWeight={800}>
          MOHEF TECH
        </text>
        <text x={78} y={64} fill={EP5_COLORS.blueIce} fontFamily={EP5_FONTS.mono} fontSize={11.5} fontWeight={700} letterSpacing={1.4}>
          AREA KONTER SERVICE
        </text>
      </g>

      <rect x={0} y={counterTopY - 6} width={1080} height={6} fill={`url(#${stripId})`} />
      <rect x={0} y={counterTopY} width={1080} height={counterHeight} fill={`url(#${topId})`} />
      <line x1={0} y1={counterTopY + 1} x2={1080} y2={counterTopY + 1} stroke={EP5_COLORS.white} strokeWidth={2} opacity={0.85} />

      <rect
        x={matSide === 'left' ? 210 : 340}
        y={counterTopY + 14}
        width={520}
        height={matHeight}
        rx={14}
        fill={EP5_COLORS.charcoal}
        stroke={EP5_COLORS.blue}
        strokeWidth={2.2}
        opacity={0.94}
      />

      <rect x={0} y={frontTopY} width={1080} height={14} fill={EP5_COLORS.charcoal} />
      <rect x={0} y={frontTopY + 14} width={1080} height={6} fill={`url(#${stripId})`} />
      <rect x={0} y={frontTopY + 20} width={1080} height={Math.max(0, height - frontTopY - 20)} fill={`url(#${frontId})`} />

      {Array.from({ length: 18 }, (_, i) => (
        <rect
          key={i}
          x={32 + i * 58}
          y={frontTopY + 34}
          width={18}
          height={Math.max(0, height - frontTopY - 46)}
          rx={4}
          fill="rgba(4, 15, 22, 0.34)"
        />
      ))}
    </svg>
  );
};

export interface StandingCheckCharacterProps {
  sighProgress: number;
  typing?: number;
  part: 'body' | 'arms';
}

export const StandingCheckStudent: React.FC<StandingCheckCharacterProps> = ({
  sighProgress,
  typing = 1,
  part,
}) => {
  const frame = useCurrentFrame();
  const uid = useId().replace(/:/g, '');
  const hoodieGradId = `${uid}-stHoodie`;
  const skinGradId = `${uid}-stSkin`;
  const hairGradId = `${uid}-stHair`;
  const blushId = `${uid}-stBlush`;

  const sighLift = Math.sin(sighProgress * Math.PI) * -9;
  const relaxDrop = sighProgress * 6;
  const breath = Math.sin(frame * 0.11) * 2.5 + sighLift + relaxDrop;
  const headTilt = mix(-5, 3, sighProgress) + Math.sin(frame * 0.08) * 1.1;
  const tapL = typing > 0.05 ? Math.sin(frame * 0.72) * 3.5 * typing * (1 - sighProgress * 0.55) : 0;
  const tapR = typing > 0.05 ? Math.cos(frame * 0.85) * 3.5 * typing * (1 - sighProgress * 0.55) : 0;

  const happyEyes = sighProgress > 0.45;
  const blinkPhase = frame % 84;
  const blink = blinkPhase >= 74 && blinkPhase <= 80 ? Math.max(0.12, Math.abs(blinkPhase - 77) / 3) : 1;

  const wispAlpha = interpolate(sighProgress, [0.1, 0.38, 0.88, 1], [0, 0.85, 0.35, 0], clamp);
  const wispShift = interpolate(sighProgress, [0.1, 1], [0, 32], clamp);

  return (
    <svg width={440} height={540} viewBox="0 0 440 540" style={{ overflow: 'visible' }}>
      <defs>
        <linearGradient id={hoodieGradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#2F5A86" />
          <stop offset="55%" stopColor="#24476C" />
          <stop offset="100%" stopColor="#1A3552" />
        </linearGradient>
        <linearGradient id={skinGradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F6C8A6" />
          <stop offset="70%" stopColor="#E9AF88" />
          <stop offset="100%" stopColor="#D8966F" />
        </linearGradient>
        <linearGradient id={hairGradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#2A2F3D" />
          <stop offset="55%" stopColor="#181B24" />
          <stop offset="100%" stopColor="#101219" />
        </linearGradient>
        <radialGradient id={blushId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FB7185" stopOpacity={0.38} />
          <stop offset="100%" stopColor="#FB7185" stopOpacity={0} />
        </radialGradient>
      </defs>

      {part === 'body' && (
        <g transform="translate(220, 0) scale(-1, 1) translate(-220, 0)">
          <g transform={`translate(0, ${breath.toFixed(2)})`}>
            <path
              d="M 114 600 L 128 312 Q 134 252 192 240 L 268 240 Q 326 252 332 312 L 348 600 Z"
              fill={`url(#${hoodieGradId})`}
              stroke="#3E6A96"
              strokeWidth={2.5}
            />
            <path d="M 172 240 Q 230 282 288 240 Q 276 226 230 232 Q 184 226 172 240 Z" fill="#1A3552" />
            <path d="M 210 264 Q 206 308 210 338" fill="none" stroke="#E2E8F0" strokeWidth={3.8} strokeLinecap="round" />
            <path d="M 250 264 Q 254 306 248 336" fill="none" stroke="#E2E8F0" strokeWidth={3.8} strokeLinecap="round" />
          </g>

          <g transform={`translate(0, ${(breath * 0.7).toFixed(2)})`}>
            <rect x={206} y={190} width={48} height={60} rx={20} fill="#DFA47F" />
          </g>

          <g transform={`translate(232, ${(142 + breath * 0.65).toFixed(2)}) rotate(${headTilt.toFixed(2)})`}>
            <ellipse cx={-66} cy={8} rx={13} ry={20} fill="#E3A47D" />
            <path d="M -74 -12 Q -80 -78 -8 -88 Q 62 -88 76 -28 Q 78 4 66 24 L -64 24 Z" fill={`url(#${hairGradId})`} />
            <path
              d="M -60 -38 Q -60 -76 2 -76 Q 66 -76 68 -14 Q 68 38 42 60 Q 18 74 -10 68 Q -50 60 -58 20 Z"
              fill={`url(#${skinGradId})`}
            />

            <ellipse cx={-16} cy={22} rx={16} ry={9} fill={`url(#${blushId})`} opacity={0.4 + sighProgress * 0.6} />
            <ellipse cx={46} cy={22} rx={15} ry={9} fill={`url(#${blushId})`} opacity={0.4 + sighProgress * 0.6} />

            <path d="M 28 0 Q 38 12 30 22 Q 25 24 21 21" fill="none" stroke="#C2815D" strokeWidth={3} strokeLinecap="round" />

            {happyEyes ? (
              <g>
                <path d="M -18 0 Q -8 -10 2 0" fill="none" stroke="#1A1D26" strokeWidth={4} strokeLinecap="round" />
                <path d="M 32 0 Q 41 -10 50 0" fill="none" stroke="#1A1D26" strokeWidth={4} strokeLinecap="round" />
              </g>
            ) : (
              [
                { x: -8, rx: 10, ry: 11.5 },
                { x: 40, rx: 9.5, ry: 11 },
              ].map((eye, idx) => (
                <g key={idx} transform={`translate(${eye.x}, -2) scale(1, ${blink.toFixed(3)})`}>
                  <ellipse cx={0} cy={0} rx={eye.rx} ry={eye.ry} fill="#FFFFFF" />
                  <circle cx={3.2} cy={2.4} r={5.4} fill="#1A1D26" />
                  <circle cx={4.8} cy={-0.4} r={1.9} fill="#FFFFFF" />
                </g>
              ))
            )}

            <path d="M -22 -20 Q -8 -26 6 -20" fill="none" stroke="#181B24" strokeWidth={4.6} strokeLinecap="round" />
            <path d="M 28 -20 Q 40 -26 52 -20" fill="none" stroke="#181B24" strokeWidth={4.6} strokeLinecap="round" />

            {sighProgress > 0.3 ? (
              <path
                d="M 4 38 Q 22 57 40 38"
                fill="#FFFFFF"
                stroke="#8C4738"
                strokeWidth={3.6}
                strokeLinejoin="round"
              />
            ) : (
              <path d="M 6 41 Q 22 51 38 41" fill="none" stroke="#8C4738" strokeWidth={3.8} strokeLinecap="round" />
            )}

            <path
              d="M -68 -24 Q -64 -84 6 -88 Q 62 -88 76 -38 Q 60 -48 42 -42 Q 26 -64 -6 -48 Q -28 -38 -44 -22 Q -56 -10 -68 -24 Z"
              fill={`url(#${hairGradId})`}
            />

            {wispAlpha > 0.02 && (
              <g opacity={wispAlpha.toFixed(3)} transform={`translate(${(54 + wispShift).toFixed(1)}, 38)`}>
                <path d="M 0 0 Q 12 -6 22 0" fill="none" stroke="#E0F2FE" strokeWidth={3.2} strokeLinecap="round" />
                <path d="M 4 10 Q 16 6 26 11" fill="none" stroke="#BAE6FD" strokeWidth={2.4} strokeLinecap="round" />
              </g>
            )}
          </g>
        </g>
      )}

      {part === 'arms' && (
        <g transform={`translate(0, ${(breath * 0.45).toFixed(2)})`}>
          <path
            d={`M 152 276 Q 126 352 96 404 L 54 ${(414 + tapL).toFixed(1)}`}
            fill="none"
            stroke="#1D3A59"
            strokeWidth={36}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <ellipse cx={46} cy={416 + tapL} rx={21} ry={12.5} fill={`url(#${skinGradId})`} />

          <path
            d={`M 284 282 Q 248 362 182 418 L 104 ${(424 + tapR).toFixed(1)}`}
            fill="none"
            stroke="#3E6A96"
            strokeWidth={44}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d={`M 284 282 Q 248 362 182 418 L 104 ${(424 + tapR).toFixed(1)}`}
            fill="none"
            stroke="#2F5A86"
            strokeWidth={39}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <ellipse cx={96} cy={426 + tapR} rx={22} ry={13} fill={`url(#${skinGradId})`} />
        </g>
      )}
    </svg>
  );
};

export const StandingCheckWorker: React.FC<StandingCheckCharacterProps> = ({
  sighProgress,
  typing = 1,
  part,
}) => {
  const frame = useCurrentFrame();
  const uid = useId().replace(/:/g, '');
  const shirtGradId = `${uid}-wkShirt`;
  const skinGradId = `${uid}-wkSkin`;
  const hairGradId = `${uid}-wkHair`;
  const tieGradId = `${uid}-wkTie`;
  const blushId = `${uid}-wkBlush`;

  const sighLift = Math.sin(sighProgress * Math.PI) * -9;
  const relaxDrop = sighProgress * 6;
  const breath = Math.sin(frame * 0.11 + 1.2) * 2.4 + sighLift + relaxDrop;
  const headTilt = mix(5, -2, sighProgress) + Math.sin(frame * 0.08 + 1) * 1.1;
  const tapL = typing > 0.05 ? Math.sin(frame * 0.65) * 3.0 * typing * (1 - sighProgress * 0.55) : 0;
  const tapR = typing > 0.05 ? Math.cos(frame * 0.78) * 3.0 * typing * (1 - sighProgress * 0.55) : 0;

  const happyEyes = sighProgress > 0.45;
  const blinkPhase = (frame + 28) % 86;
  const blink = blinkPhase >= 76 && blinkPhase <= 82 ? Math.max(0.12, Math.abs(blinkPhase - 79) / 3) : 1;

  const wispAlpha = interpolate(sighProgress, [0.1, 0.38, 0.88, 1], [0, 0.85, 0.35, 0], clamp);
  const wispShift = interpolate(sighProgress, [0.1, 1], [0, 32], clamp);

  return (
    <svg width={440} height={540} viewBox="0 0 440 540" style={{ overflow: 'visible' }}>
      <defs>
        <linearGradient id={shirtGradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="60%" stopColor="#E6F0FA" />
          <stop offset="100%" stopColor="#CFE0F2" />
        </linearGradient>
        <linearGradient id={skinGradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F4C29C" />
          <stop offset="70%" stopColor="#E5A97F" />
          <stop offset="100%" stopColor="#D39066" />
        </linearGradient>
        <linearGradient id={hairGradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#3B2F2A" />
          <stop offset="55%" stopColor="#261E1B" />
          <stop offset="100%" stopColor="#171210" />
        </linearGradient>
        <linearGradient id={tieGradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1E3A8A" />
          <stop offset="100%" stopColor="#0F2557" />
        </linearGradient>
        <radialGradient id={blushId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FB7185" stopOpacity={0.32} />
          <stop offset="100%" stopColor="#FB7185" stopOpacity={0} />
        </radialGradient>
      </defs>

      {part === 'body' && (
        <g transform={`translate(210, ${(520 + breath).toFixed(2)})`}>
          <path d="M -86 12 L 88 12 L 90 64 L -88 64 Z" fill="#1C2533" stroke="#2D3A4E" strokeWidth={2} />
          <path
            d="M -86 18 L -76 -222 Q -70 -264 -16 -272 L 20 -272 Q 72 -264 80 -222 L 88 18 Z"
            fill={`url(#${shirtGradId})`}
            stroke="#B6CBE0"
            strokeWidth={2.5}
          />
          <rect x={-82} y={-10} width={166} height={28} rx={6} fill="#1E293B" />
          <rect x={-14} y={-7} width={28} height={22} rx={4} fill="#CBD5E1" stroke="#64748B" strokeWidth={2} />

          <polygon points="-10,-254 12,-254 6,-232 -4,-232" fill="#1E3A8A" />
          <polygon points="-4,-232 6,-232 16,-50 1,-28 -14,-50" fill={`url(#${tieGradId})`} />
          <polygon points="-38,-272 -4,-236 -44,-226" fill="#FFFFFF" stroke="#B6CBE0" strokeWidth={2} />
          <polygon points="40,-272 6,-236 46,-226" fill="#FFFFFF" stroke="#B6CBE0" strokeWidth={2} />
          <rect x={26} y={-182} width={34} height={38} rx={5} fill="#DCE8F5" stroke="#B6CBE0" strokeWidth={1.5} />
          <rect x={34} y={-190} width={6} height={20} rx={3} fill={EP5_COLORS.blue} />

          <rect x={-22} y={-314} width={44} height={52} rx={18} fill="#DCA07B" />

          <g transform={`translate(2, -366) rotate(${headTilt.toFixed(1)})`}>
            <ellipse cx={-62} cy={6} rx={12} ry={18} fill="#DF9F78" />
            <path
              d="M -56 -36 Q -56 -74 4 -74 Q 62 -74 64 -14 Q 64 36 38 58 Q 16 72 -10 66 Q -48 58 -56 18 Z"
              fill={`url(#${skinGradId})`}
            />
            <ellipse cx={-12} cy={18} rx={14} ry={8} fill={`url(#${blushId})`} opacity={0.35 + sighProgress * 0.65} />
            <ellipse cx={42} cy={18} rx={14} ry={8} fill={`url(#${blushId})`} opacity={0.35 + sighProgress * 0.65} />

            <path
              d="M -64 -18 Q -66 -86 4 -90 Q 64 -90 70 -36 Q 52 -54 22 -52 Q -10 -50 -36 -30 Q -50 -20 -64 -18 Z"
              fill={`url(#${hairGradId})`}
            />
            <path d="M -28 -68 Q 6 -78 44 -66" fill="none" stroke="#604E46" strokeWidth={4} strokeLinecap="round" opacity={0.55} />

            {happyEyes ? (
              <g>
                <path d="M -16 -3 Q -6 -12 4 -3" fill="none" stroke="#1A1D26" strokeWidth={3.6} strokeLinecap="round" />
                <path d="M 28 -3 Q 38 -12 48 -3" fill="none" stroke="#1A1D26" strokeWidth={3.6} strokeLinecap="round" />
              </g>
            ) : (
              [
                { x: -6, rx: 9.5, ry: 11 },
                { x: 38, rx: 9, ry: 10.5 },
              ].map((eye, idx) => (
                <g key={idx} transform={`translate(${eye.x}, -4) scale(1, ${blink.toFixed(3)})`}>
                  <ellipse cx={0} cy={0} rx={eye.rx} ry={eye.ry} fill="#FFFFFF" />
                  <circle cx={3} cy={1.8} r={5.2} fill="#1A1D26" />
                  <circle cx={4.4} cy={-0.8} r={1.8} fill="#FFFFFF" />
                </g>
              ))
            )}

            <g stroke="#1E293B" strokeWidth={3} fill="rgba(219, 234, 254, 0.25)">
              <rect x={-23} y={-17} width={34} height={24} rx={6} />
              <rect x={21} y={-17} width={33} height={24} rx={6} />
              <line x1={11} y1={-6} x2={21} y2={-6} />
              <line x1={-23} y1={-6} x2={-54} y2={-2} />
            </g>

            <path d="M -20 -24 Q -6 -30 8 -24" fill="none" stroke="#261E1B" strokeWidth={4.4} strokeLinecap="round" />
            <path d="M 24 -24 Q 38 -30 50 -24" fill="none" stroke="#261E1B" strokeWidth={4.4} strokeLinecap="round" />
            <path d="M 24 0 Q 32 12 24 20" fill="none" stroke="#C2815D" strokeWidth={2.8} strokeLinecap="round" />

            {sighProgress > 0.3 ? (
              <path
                d="M 1 34 Q 17 51 34 34"
                fill="#FFFFFF"
                stroke="#8C4738"
                strokeWidth={3.4}
                strokeLinejoin="round"
              />
            ) : (
              <path d="M 2 37 Q 17 46 32 37" fill="none" stroke="#8C4738" strokeWidth={3.6} strokeLinecap="round" />
            )}

            {wispAlpha > 0.02 && (
              <g opacity={wispAlpha.toFixed(3)} transform={`translate(${(52 + wispShift).toFixed(1)}, 34)`}>
                <path d="M 0 0 Q 12 -6 22 0" fill="none" stroke="#E0F2FE" strokeWidth={3.2} strokeLinecap="round" />
                <path d="M 4 10 Q 16 6 26 11" fill="none" stroke="#BAE6FD" strokeWidth={2.4} strokeLinecap="round" />
              </g>
            )}
          </g>
        </g>
      )}

      {part === 'arms' && (
        <g transform={`translate(0, ${(breath * 0.45).toFixed(2)})`}>
          <path
            d={`M 272 274 Q 308 350 356 408 L 402 ${(420 + tapL).toFixed(1)}`}
            fill="none"
            stroke="#B6CBE0"
            strokeWidth={39}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d={`M 272 274 Q 308 350 356 408 L 402 ${(420 + tapL).toFixed(1)}`}
            fill="none"
            stroke="#DCE8F5"
            strokeWidth={34}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <ellipse cx={410} cy={422 + tapL} rx={20} ry={12} fill={`url(#${skinGradId})`} />

          <path
            d={`M 146 280 Q 194 364 274 422 L 354 ${(432 + tapR).toFixed(1)}`}
            fill="none"
            stroke="#B6CBE0"
            strokeWidth={42}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d={`M 146 280 Q 194 364 274 422 L 354 ${(432 + tapR).toFixed(1)}`}
            fill="none"
            stroke="#FFFFFF"
            strokeWidth={37}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <rect x={320} y={419 + tapR} width={12} height={26} rx={4} fill="#334155" />
          <ellipse cx={362} cy={434 + tapR} rx={21} ry={12.5} fill={`url(#${skinGradId})`} />
        </g>
      )}
    </svg>
  );
};

export interface SpeechCalloutBubbleProps {
  text: string;
  tailSide: 'left' | 'right';
  enterProgress: number;
  maxWidth?: number;
  compact?: boolean;
}

export const SpeechCalloutBubble: React.FC<SpeechCalloutBubbleProps> = ({
  text,
  tailSide,
  enterProgress,
  maxWidth = 510,
  compact = false,
}) => {
  if (enterProgress <= 0.01) return null;

  const slideX = interpolate(enterProgress, [0, 1], [tailSide === 'right' ? 24 : -24, 0], clamp);
  const scale = interpolate(enterProgress, [0, 1], [0.86, 1], clamp);

  return (
    <div
      style={{
        position: 'relative',
        maxWidth,
        opacity: enterProgress,
        transformOrigin: tailSide === 'right' ? 'right center' : 'left center',
        transform: `translate3d(${slideX.toFixed(1)}px, 0, 0) scale(${scale.toFixed(3)})`,
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          position: 'relative',
          padding: compact ? '13px 20px' : '20px 26px',
          borderRadius: compact ? 20 : 24,
          backgroundColor: EP5_COLORS.white,
          border: `3px solid ${EP5_COLORS.blue}`,
          boxShadow: '0 16px 36px rgba(4, 15, 22, 0.46), 0 0 0 3px rgba(0, 86, 210, 0.16)',
          display: 'flex',
          alignItems: 'center',
          gap: compact ? 12 : 16,
        }}
      >
        <div
          style={{
            position: 'absolute',
            [tailSide]: compact ? -11 : -14,
            top: '54%',
            marginTop: compact ? -10 : -12,
            width: compact ? 20 : 24,
            height: compact ? 20 : 24,
            backgroundColor: EP5_COLORS.white,
            borderRight: tailSide === 'right' ? `3px solid ${EP5_COLORS.blue}` : 'none',
            borderTop: tailSide === 'right' ? `3px solid ${EP5_COLORS.blue}` : 'none',
            borderLeft: tailSide === 'left' ? `3px solid ${EP5_COLORS.blue}` : 'none',
            borderBottom: tailSide === 'left' ? `3px solid ${EP5_COLORS.blue}` : 'none',
            transform: 'rotate(45deg)',
          }}
        />

        <div
          style={{
            width: compact ? 38 : 48,
            height: compact ? 38 : 48,
            borderRadius: 24,
            backgroundColor: '#E0F2FE',
            border: `2.2px solid ${EP5_COLORS.blue}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <svg width={compact ? 24 : 30} height={compact ? 24 : 30} viewBox="0 0 30 30">
            <circle cx={15} cy={15} r={14} fill={EP5_COLORS.blue} />
            <path
              d="M 8.5 15.5 L 13 20 L 21.8 10.6"
              fill="none"
              stroke={EP5_COLORS.white}
              strokeWidth={3}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        <div
          style={{
            fontFamily: EP5_FONTS.heading,
            fontSize: compact ? 23.5 : 27,
            fontWeight: 800,
            lineHeight: 1.24,
            letterSpacing: -0.3,
            color: EP5_COLORS.darkBlue,
          }}
        >
          &ldquo;{text}&rdquo;
        </div>
      </div>
    </div>
  );
};

export const AdminHandoverHands: React.FC<{ progress: number }> = ({ progress }) => {
  const uid = useId().replace(/:/g, '');
  const sleeveId = `${uid}-admSleeve`;
  const skinId = `${uid}-admSkin`;

  if (progress <= 0.01) return null;

  const pushY = interpolate(progress, [0, 1], [150, 0], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });

  return (
    <svg
      width={1080}
      height={320}
      viewBox="0 0 1080 320"
      style={{
        position: 'absolute',
        left: 0,
        bottom: 0,
        pointerEvents: 'none',
        opacity: progress,
        transform: `translate3d(0, ${pushY.toFixed(1)}px, 0)`,
        zIndex: 22,
      }}
    >
      <defs>
        <linearGradient id={sleeveId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={EP5_COLORS.blue} />
          <stop offset="100%" stopColor={EP5_COLORS.darkBlue} />
        </linearGradient>
        <linearGradient id={skinId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F0BD99" />
          <stop offset="100%" stopColor="#D79A73" />
        </linearGradient>
      </defs>

      <g transform="translate(148, 42) rotate(14)">
        <rect x={0} y={76} width={92} height={240} rx={36} fill={`url(#${sleeveId})`} stroke="#60A5FA" strokeWidth={2.5} />
        <rect x={8} y={66} width={76} height={24} rx={8} fill={EP5_COLORS.charcoal} />
        <ellipse cx={46} cy={46} rx={34} ry={40} fill={`url(#${skinId})`} />
        <rect x={16} y={6} width={14} height={38} rx={7} fill="#E5AC85" />
        <rect x={34} y={0} width={15} height={42} rx={7.5} fill="#E5AC85" />
        <rect x={53} y={6} width={14} height={38} rx={7} fill="#E5AC85" />
      </g>

      <g transform="translate(840, 42) rotate(-14)">
        <rect x={0} y={76} width={92} height={240} rx={36} fill={`url(#${sleeveId})`} stroke="#60A5FA" strokeWidth={2.5} />
        <rect x={8} y={66} width={76} height={24} rx={8} fill={EP5_COLORS.charcoal} />
        <ellipse cx={46} cy={46} rx={34} ry={40} fill={`url(#${skinId})`} />
        <rect x={25} y={6} width={14} height={38} rx={7} fill="#E5AC85" />
        <rect x={43} y={0} width={15} height={42} rx={7.5} fill="#E5AC85" />
        <rect x={62} y={6} width={14} height={38} rx={7} fill="#E5AC85" />
      </g>
    </svg>
  );
};
