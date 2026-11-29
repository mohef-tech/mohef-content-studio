import React, { useId } from 'react';
import { useCurrentFrame } from 'remotion';

export type LaptopBodyVariant = 'dark' | 'silver';

export interface LaptopRigProps {
  width?: number;
  variant?: LaptopBodyVariant;
  screen?: React.ReactNode;
  screenPower?: number;
  handsVisible?: number;
  tapIntensity?: number;
  sleeveColor?: string;
  skinColor?: string;
  ambientTint?: 'warm' | 'cool';
  ghostKeyPulse?: number;
}

const DESIGN_W = 800;
const DESIGN_H = 600;

const PALETTES = {
  dark: {
    lidTop: '#353B46',
    lidBottom: '#1A1E25',
    lidStroke: '#464E5C',
    deckTop: '#343A45',
    deckMid: '#262B34',
    deckBottom: '#1B1F26',
    deckStroke: '#495262',
    lipEdge: '#181C22',
    lipMid: '#2A303A',
    lipHi: '#353B46',
    well: '#101318',
    wellStroke: '#1F252F',
    key: '#222730',
    keyPressed: '#12151B',
    keyStroke: '#343B47',
    pad: '#1D222B',
    padStroke: '#3A4250',
    hinge: '#14181F',
    side: '#171B22',
  },
  silver: {
    lidTop: '#E8EBEF',
    lidBottom: '#BCC3CB',
    lidStroke: '#9EA7B2',
    deckTop: '#F1F3F6',
    deckMid: '#D9DEE3',
    deckBottom: '#BFC6CE',
    deckStroke: '#A3ACB6',
    lipEdge: '#A7AFB8',
    lipMid: '#C9CFD6',
    lipHi: '#E3E7EB',
    well: '#C3CAD1',
    wellStroke: '#AEB6BF',
    key: '#FAFBFC',
    keyPressed: '#D7DCE2',
    keyStroke: '#A9B2BC',
    pad: '#DDE2E7',
    padStroke: '#B2BAC3',
    hinge: '#9AA3AE',
    side: '#AEB6BF',
  },
} as const;

const KEY_ROWS = [
  { y: 426, h: 9.5, count: 14, leftX: 158, rightX: 642 },
  { y: 439, h: 10.5, count: 14, leftX: 150, rightX: 650 },
  { y: 453, h: 11, count: 13, leftX: 142, rightX: 658 },
  { y: 467.5, h: 11.5, count: 12, leftX: 134, rightX: 666 },
  { y: 482.5, h: 11.5, count: 9, leftX: 126, rightX: 674 },
];

export const LaptopRig: React.FC<LaptopRigProps> = ({
  width = 760,
  variant = 'dark',
  screen,
  screenPower = 1,
  ambientTint = 'cool',
  ghostKeyPulse = 0,
}) => {
  const frame = useCurrentFrame();
  const uid = useId().replace(/:/g, '');
  const p = PALETTES[variant];
  const lidGradId = `${uid}-lid`;
  const deckGradId = `${uid}-deck`;
  const lipGradId = `${uid}-lip`;
  const glareGradId = `${uid}-glare`;
  const scale = width / DESIGN_W;
  const height = DESIGN_H * scale;
  const power = Math.min(1, Math.max(0, screenPower));
  const rimHighlight = ambientTint === 'warm' ? '#FFF1D0' : '#E0F2FE';
  const kPress = ghostKeyPulse > 0.02 ? Math.max(0, Math.sin(frame * 1.45)) * ghostKeyPulse : 0;

  return (
    <div style={{ position: 'relative', width, height }}>
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: DESIGN_W,
          height: DESIGN_H,
          transformOrigin: '0 0',
          transform: `scale(${scale.toFixed(4)})`,
        }}
      >
        <svg width={DESIGN_W} height={DESIGN_H} viewBox="0 0 800 600" style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
          <defs>
            <linearGradient id={lidGradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={p.lidTop} />
              <stop offset="100%" stopColor={p.lidBottom} />
            </linearGradient>
            <linearGradient id={deckGradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={p.deckTop} />
              <stop offset="55%" stopColor={p.deckMid} />
              <stop offset="100%" stopColor={p.deckBottom} />
            </linearGradient>
            <linearGradient id={lipGradId} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor={p.lipEdge} />
              <stop offset="18%" stopColor={p.lipHi} />
              <stop offset="50%" stopColor={p.lipMid} />
              <stop offset="82%" stopColor={p.lipHi} />
              <stop offset="100%" stopColor={p.lipEdge} />
            </linearGradient>
          </defs>

          <ellipse cx={400} cy={584} rx={388} ry={22} fill="rgba(0, 0, 0, 0.32)" />
          <ellipse cx={400} cy={580} rx={346} ry={12} fill="rgba(0, 0, 0, 0.4)" />

          <rect x={108} y={18} width={584} height={380} rx={20} fill={`url(#${lidGradId})`} stroke={p.lidStroke} strokeWidth={2} />
          <path d="M 128 20 L 672 20" stroke={rimHighlight} strokeOpacity={0.5} strokeWidth={2.2} strokeLinecap="round" />
          <rect x={120} y={30} width={560} height={354} rx={11} fill="#0A0E14" stroke="#1F2530" strokeWidth={1.5} />
          <circle cx={400} cy={42} r={3.6} fill="#1E293B" stroke="#334155" strokeWidth={1} />
          <circle cx={400} cy={42} r={1.4} fill="#38BDF8" opacity={(0.75 * power).toFixed(2)} />

          <rect x={184} y={390} width={432} height={18} rx={5} fill={p.hinge} stroke={p.deckStroke} strokeWidth={1.2} />
          <path d="M 108 404 L 692 404 L 764 558 L 36 558 Z" fill={`url(#${deckGradId})`} stroke={p.deckStroke} strokeWidth={1.8} strokeLinejoin="round" />
          <path d="M 692 404 L 698 406 L 770 558 L 762 576 L 758 577 L 764 558 Z" fill={p.side} strokeLinejoin="round" />
          <path d="M 744 515 L 754 536 L 759 538 L 749 517 Z" fill="#070A0F" stroke="#475569" strokeWidth={1.1} />
          <path d="M 36 558 L 764 558 L 758 577 Q 755 583 746 583 L 54 583 Q 45 583 42 577 Z" fill={`url(#${lipGradId})`} stroke={p.lipEdge} strokeWidth={1.5} />
          <path d="M 352 558 L 448 558 L 442 567 Q 400 570 358 567 Z" fill={p.lipEdge} />
          <rect x={692} y={567} width={16} height={3.2} rx={1.6} fill={power > 0.15 ? '#E2E8F0' : '#334155'} />

          <path d="M 146 420 L 654 420 L 686 500 L 114 500 Z" fill={p.well} stroke={p.wellStroke} strokeWidth={1.5} />
          {KEY_ROWS.map((row, rowIdx) => {
            const gap = 4.6;
            const keyW = (row.rightX - row.leftX - gap * (row.count - 1)) / row.count;
            return (
              <g key={rowIdx}>
                {Array.from({ length: row.count }, (_, colIdx) => {
                  if (rowIdx === 4 && (colIdx === 3 || colIdx === 5)) return null;
                  const isSpace = rowIdx === 4 && colIdx === 4;
                  const isGhostK = rowIdx === 2 && colIdx === 8;
                  const press = isGhostK ? kPress : 0;
                  const x = row.leftX + colIdx * (keyW + gap);
                  return (
                    <rect
                      key={colIdx}
                      x={isSpace ? x - keyW * 0.22 : x}
                      y={row.y + press * 2.2}
                      width={isSpace ? keyW * 1.45 : keyW}
                      height={row.h - press * 1.4}
                      rx={2.5}
                      fill={press > 0.35 ? p.keyPressed : p.key}
                      stroke={p.keyStroke}
                      strokeWidth={0.9}
                    />
                  );
                })}
              </g>
            );
          })}
          <path d="M 312 509 L 488 509 L 500 547 L 300 547 Z" fill={p.pad} stroke={p.padStroke} strokeWidth={1.4} />
          <path d="M 322 512 L 478 512" stroke={rimHighlight} strokeOpacity={0.3} strokeWidth={1.2} />
        </svg>

        <div
          style={{
            position: 'absolute',
            left: 136,
            top: 54,
            width: 528,
            height: 314,
            borderRadius: 5,
            overflow: 'hidden',
            backgroundColor: '#05090E',
          }}
        >
          <div style={{ position: 'absolute', inset: 0, opacity: power }}>{screen}</div>
          <svg width={528} height={314} viewBox="0 0 528 314" style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
            <defs>
              <linearGradient id={glareGradId} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.08} />
                <stop offset="42%" stopColor="#FFFFFF" stopOpacity={0} />
              </linearGradient>
            </defs>
            <rect x={0} y={0} width={528} height={314} fill={`url(#${glareGradId})`} />
          </svg>
        </div>
      </div>
    </div>
  );
};

export interface SideProfileLaptopProps {
  width?: number;
  screenGlow?: number;
}

export const SideProfileLaptop: React.FC<SideProfileLaptopProps> = ({ width = 460, screenGlow = 1 }) => {
  const frame = useCurrentFrame();
  const uid = useId().replace(/:/g, '');
  const backLidGradId = `${uid}-backLid`;
  const baseGradId = `${uid}-base`;
  const spillGradId = `${uid}-spill`;
  const sheenGradId = `${uid}-sheen`;

  const scale = width / 460;
  const height = 340 * scale;
  const flicker = 0.88 + 0.12 * Math.sin(frame * 0.25);

  return (
    <svg width={width} height={height} viewBox="0 0 460 340" style={{ overflow: 'visible' }}>
      <defs>
        <linearGradient id={backLidGradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#3B4352" />
          <stop offset="52%" stopColor="#262C37" />
          <stop offset="100%" stopColor="#181C24" />
        </linearGradient>
        <linearGradient id={baseGradId} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#2D3340" />
          <stop offset="60%" stopColor="#232833" />
          <stop offset="100%" stopColor="#171B22" />
        </linearGradient>
        <linearGradient id={spillGradId} x1="1" y1="0.4" x2="0" y2="0.6">
          <stop offset="0%" stopColor="#DBEAFE" stopOpacity={0.55} />
          <stop offset="55%" stopColor="#93C5FD" stopOpacity={0.18} />
          <stop offset="100%" stopColor="#93C5FD" stopOpacity={0} />
        </linearGradient>
        <linearGradient id={sheenGradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFF5DB" stopOpacity={0.28} />
          <stop offset="50%" stopColor="#FFFFFF" stopOpacity={0.04} />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity={0} />
        </linearGradient>
      </defs>

      {screenGlow > 0.02 && (
        <polygon
          points="324,38 260,262 -40,210 10,-20"
          fill={`url(#${spillGradId})`}
          opacity={(screenGlow * flicker * 0.72).toFixed(3)}
        />
      )}

      <ellipse cx={210} cy={314} rx={216} ry={18} fill="rgba(45, 25, 12, 0.36)" />
      <ellipse cx={216} cy={310} rx={182} ry={10} fill="rgba(20, 12, 6, 0.44)" />

      <polygon points="18,284 268,266 370,294 106,312" fill="#1F242E" stroke="#394150" strokeWidth={1.6} strokeLinejoin="round" />
      <path d="M 18 284 L 106 312 L 106 322 Q 108 326 116 326 L 368 308 Q 374 307 374 300 L 370 294 L 106 312 Z" fill={`url(#${baseGradId})`} stroke="#14181F" strokeWidth={1.5} />

      {[0, 1, 2, 3].map((row) => (
        <g key={row}>
          {[0, 1, 2, 3, 4, 5, 6].map((col) => {
            const x = 68 + col * 24 + row * 12;
            const y = 285 - col * 1.4 + row * 5.2;
            return (
              <polygon
                key={col}
                points={`${x},${y} ${x + 18},${y - 1.2} ${x + 22},${y + 2.8} ${x + 4},${y + 4}`}
                fill="#141820"
                stroke="#323946"
                strokeWidth={0.7}
              />
            );
          })}
        </g>
      ))}

      <polygon points="256,266 326,34 342,38 272,272" fill="#0B0F17" stroke="#2B3340" strokeWidth={1.4} />
      <polygon points="326,34 440,56 372,296 272,272" fill={`url(#${backLidGradId})`} stroke="#4B5568" strokeWidth={2.2} strokeLinejoin="round" />
      <polygon points="328,36 438,58 408,166 298,144" fill={`url(#${sheenGradId})`} />
      <line x1={326} y1={34} x2={440} y2={56} stroke="#FFF0CC" strokeOpacity={0.5} strokeWidth={2.5} strokeLinecap="round" />
      <ellipse cx={366} cy={164} rx={14} ry={18} transform="rotate(14 366 164)" fill="#475569" opacity={0.45} />
      <rect x={266} y={266} width={104} height={14} rx={5} transform="rotate(13 266 266)" fill="#151922" stroke="#363E4D" strokeWidth={1.4} />
    </svg>
  );
};
