import React, { useId } from 'react';
import { useCurrentFrame } from 'remotion';
import { EP5_FONTS } from '../constants';

const SCREEN_W = 528;
const SCREEN_H = 314;

export interface GhostTypingScreenProps {
  typedProgress: number;
  ghostProgress: number;
  freezeFrame?: number;
}

const BASE_LINE = 'Perkembangan teknologi informasi saat ini sangat pesat sehingga';

export const GhostTypingScreen: React.FC<GhostTypingScreenProps> = ({ typedProgress, ghostProgress, freezeFrame }) => {
  const liveFrame = useCurrentFrame();
  const frame = freezeFrame ?? liveFrame;
  const typedCount = Math.round(Math.min(1, Math.max(0, typedProgress)) * BASE_LINE.length);
  const ghostCount = Math.round(Math.min(1, Math.max(0, ghostProgress)) * 520);
  const ghostText = 'k'.repeat(ghostCount);
  const lineCount = Math.floor(ghostCount / 46);
  const scrollY = Math.max(0, lineCount - 3) * 15;
  const cursorOn = Math.floor(frame / 8) % 2 === 0;
  const wordCount = 1284 + Math.floor(typedCount / 6) + Math.floor(ghostCount / 7);

  return (
    <div
      style={{
        position: 'relative',
        width: SCREEN_W,
        height: SCREEN_H,
        backgroundColor: '#E9EDF2',
        fontFamily: EP5_FONTS.body,
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          height: 24,
          backgroundColor: '#2B579A',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 10px',
          color: '#FFFFFF',
          fontSize: 11,
          fontWeight: 700,
        }}
      >
        <span>Tugas_Makalah_Jaringan.docx</span>
        <div style={{ display: 'flex', gap: 10, opacity: 0.85 }}>
          <span>—</span>
          <span>▢</span>
          <span>✕</span>
        </div>
      </div>
      <div
        style={{
          height: 26,
          backgroundColor: '#F8FAFC',
          borderBottom: '1px solid #CBD5E1',
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          padding: '0 10px',
        }}
      >
        {['B', 'I', 'U'].map((label) => (
          <span key={label} style={{ fontSize: 11, fontWeight: 800, color: '#334155', width: 14, textAlign: 'center' }}>
            {label}
          </span>
        ))}
        {[42, 30, 54, 26, 38].map((w, i) => (
          <div key={i} style={{ width: w, height: 8, borderRadius: 3, backgroundColor: '#CBD5E1' }} />
        ))}
      </div>
      <div
        style={{
          position: 'absolute',
          top: 58,
          left: 52,
          width: 424,
          bottom: 22,
          backgroundColor: '#FFFFFF',
          boxShadow: '0 2px 10px rgba(15, 23, 42, 0.18)',
          overflow: 'hidden',
        }}
      >
        <div style={{ padding: '14px 26px', transform: `translate3d(0, ${-scrollY}px, 0)` }}>
          <div style={{ fontSize: 13, fontWeight: 800, color: '#0F172A', textAlign: 'center', marginBottom: 8 }}>
            BAB I PENDAHULUAN
          </div>
          <div style={{ fontSize: 11, fontWeight: 800, color: '#0F172A', marginBottom: 6 }}>1.1 Latar Belakang</div>
          {[100, 96, 98, 64].map((w, i) => (
            <div key={i} style={{ width: `${w}%`, height: 6, borderRadius: 3, backgroundColor: '#CBD5E1', marginBottom: 6 }} />
          ))}
          <div
            style={{
              fontFamily: EP5_FONTS.mono,
              fontSize: 11.5,
              lineHeight: '15px',
              color: '#0F172A',
              wordBreak: 'break-all',
            }}
          >
            {BASE_LINE.slice(0, typedCount)}
            {ghostCount > 0 && <span style={{ color: '#111827', fontWeight: 700 }}> {ghostText}</span>}
            <span
              style={{
                display: 'inline-block',
                width: 1.5,
                height: 13,
                marginLeft: 1,
                verticalAlign: 'middle',
                backgroundColor: cursorOn ? '#0F172A' : 'transparent',
              }}
            />
          </div>
        </div>
      </div>
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: 18,
          backgroundColor: '#2B579A',
          color: '#DBEAFE',
          fontSize: 9,
          fontWeight: 600,
          display: 'flex',
          alignItems: 'center',
          padding: '0 10px',
          gap: 14,
        }}
      >
        <span>Halaman 1 dari 4</span>
        <span>{wordCount.toLocaleString('id-ID')} kata</span>
      </div>
    </div>
  );
};

export interface BrokenLcdScreenProps {
  intensity: number;
  freezeFrame?: number;
}

const RAINBOW = ['#FF1F5A', '#22FF7A', '#2F80FF', '#FFE600', '#FF2FE6', '#00E5FF', '#FFFFFF'];

const VERTICAL_LINES = [
  { x: 62, w: 3, c: 0 },
  { x: 118, w: 6, c: 1 },
  { x: 124, w: 2, c: 2 },
  { x: 201, w: 4, c: 3 },
  { x: 236, w: 2, c: 4 },
  { x: 288, w: 7, c: 5 },
  { x: 297, w: 2, c: 0 },
  { x: 352, w: 3, c: 6 },
  { x: 404, w: 5, c: 2 },
  { x: 446, w: 2, c: 3 },
  { x: 471, w: 4, c: 1 },
  { x: 502, w: 3, c: 4 },
];

const HORIZONTAL_LINES = [
  { y: 46, h: 3, c: 5 },
  { y: 132, h: 2, c: 0 },
  { y: 188, h: 5, c: 3 },
  { y: 251, h: 2, c: 2 },
];

const CRACKS = [
  'M 372 104 L 410 62 L 438 50 L 470 8',
  'M 372 104 L 420 118 L 468 112 L 528 132',
  'M 372 104 L 396 160 L 388 214 L 410 314',
  'M 372 104 L 330 138 L 270 150 L 214 196',
  'M 372 104 L 342 70 L 300 52 L 262 0',
  'M 372 104 L 352 168 L 300 230 L 280 314',
  'M 410 62 L 446 92 L 468 112',
  'M 330 138 L 352 168 L 396 160',
  'M 420 118 L 396 160',
  'M 342 70 L 330 138',
];

export const BrokenLcdScreen: React.FC<BrokenLcdScreenProps> = ({ intensity, freezeFrame }) => {
  const liveFrame = useCurrentFrame();
  const frame = freezeFrame ?? liveFrame;
  const uid = useId().replace(/:/g, '');
  const blotGradId = `${uid}-blot`;
  const blotBlurId = `${uid}-blotBlur`;
  const wallGradId = `${uid}-wall`;
  const k = Math.min(1, Math.max(0, intensity));
  const flicker = (seed: number) => 0.55 + 0.45 * Math.abs(Math.sin(frame * 0.9 + seed * 2.3));
  const jitter = Math.sin(frame * 1.7) * 1.4 * k;

  return (
    <svg width={SCREEN_W} height={SCREEN_H} viewBox={`0 0 ${SCREEN_W} ${SCREEN_H}`} style={{ display: 'block' }}>
      <defs>
        <linearGradient id={wallGradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#1E5AA8" />
          <stop offset="60%" stopColor="#163E78" />
          <stop offset="100%" stopColor="#0E2A52" />
        </linearGradient>
        <radialGradient id={blotGradId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#000000" stopOpacity={1} />
          <stop offset="62%" stopColor="#020205" stopOpacity={0.96} />
          <stop offset="100%" stopColor="#000000" stopOpacity={0} />
        </radialGradient>
        <filter id={blotBlurId} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="5" />
        </filter>
      </defs>

      <rect x={0} y={0} width={SCREEN_W} height={SCREEN_H} fill={`url(#${wallGradId})`} />
      <rect x={0} y={SCREEN_H - 22} width={SCREEN_W} height={22} fill="rgba(15, 23, 42, 0.85)" />
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x={12 + i * 26} y={SCREEN_H - 17} width={16} height={12} rx={3} fill="#93C5FD" opacity={0.75} />
      ))}
      {[0, 1, 2].map((i) => (
        <rect key={i} x={18} y={18 + i * 46} width={28} height={28} rx={5} fill="#E2E8F0" opacity={0.7} />
      ))}

      <g opacity={k}>
        <g filter={`url(#${blotBlurId})`}>
          <path d="M 300 40 C 360 10, 470 30, 480 110 C 492 190, 420 230, 360 200 C 300 172, 250 90, 300 40 Z" fill="#000000" />
          <ellipse cx={420} cy={240} rx={70} ry={48} fill={`url(#${blotGradId})`} />
          <ellipse cx={170} cy={86} rx={54} ry={36} fill={`url(#${blotGradId})`} />
          <path d="M 330 196 C 350 236, 300 290, 250 300 C 220 304, 240 250, 280 228 Z" fill="#000000" opacity={0.92} />
        </g>
        <ellipse cx={372} cy={104} rx={22} ry={18} fill="#000000" />

        {VERTICAL_LINES.map((line, i) => (
          <rect
            key={`v-${i}`}
            x={line.x + jitter * (i % 2 === 0 ? 1 : -1)}
            y={0}
            width={line.w}
            height={SCREEN_H}
            fill={RAINBOW[line.c]}
            opacity={(flicker(i) * 0.95).toFixed(3)}
          />
        ))}
        {HORIZONTAL_LINES.map((line, i) => (
          <rect
            key={`h-${i}`}
            x={0}
            y={line.y + jitter}
            width={SCREEN_W}
            height={line.h}
            fill={RAINBOW[line.c]}
            opacity={(flicker(i + 7) * 0.85).toFixed(3)}
          />
        ))}
        <rect x={286} y={0} width={14} height={SCREEN_H} fill="#FFFFFF" opacity={0.18 + 0.12 * flicker(3)} />

        {CRACKS.map((d, i) => (
          <g key={`c-${i}`}>
            <path d={d} fill="none" stroke="rgba(0,0,0,0.75)" strokeWidth={3.4} strokeLinejoin="round" />
            <path d={d} fill="none" stroke="#E2E8F0" strokeWidth={1.4} strokeLinejoin="round" opacity={0.92} />
          </g>
        ))}
      </g>
    </svg>
  );
};
