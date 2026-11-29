import React, { useId } from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { EP5_COLORS, EP5_FONTS } from '../constants';
import { BrokenLcdScreen } from './LaptopScreens';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

const SCREEN_W = 528;
const SCREEN_H = 314;

const KEY_MATRIX_ROWS = [
  ['ESC', 'F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7', 'F8', 'F9', 'DEL'],
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P', 'BS'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', ';', 'ENT'],
  ['Z', 'X', 'C', 'V', 'B', 'N', 'M', ',', '.', '/', 'SHF'],
];

const DEAD_KEYS = new Set(['W', 'E', 'S', 'D', 'G', 'N']);

export interface KeyboardDiagScreenProps {
  activeProgress: number;
}

export const KeyboardDiagScreen: React.FC<KeyboardDiagScreenProps> = ({ activeProgress }) => {
  const frame = useCurrentFrame();
  const k = Math.min(1, Math.max(0, activeProgress));
  const scanRow = Math.floor((frame / 5) % 4);
  const ghostLen = Math.min(44, Math.floor(k * 18 + ((frame * 2) % 28)));
  const ghostStream = 'k'.repeat(Math.max(8, ghostLen));
  const pulseRed = 0.55 + 0.45 * Math.abs(Math.sin(frame * 0.55));

  return (
    <div
      style={{
        position: 'relative',
        width: SCREEN_W,
        height: SCREEN_H,
        backgroundColor: '#091520',
        fontFamily: EP5_FONTS.mono,
        overflow: 'hidden',
        padding: '12px 14px',
        display: 'flex',
        flexDirection: 'column',
        gap: 9,
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: '1px solid rgba(96, 165, 250, 0.25)',
          paddingBottom: 6,
        }}
      >
        <span style={{ fontSize: 12, fontWeight: 700, color: EP5_COLORS.blueIce }}>
          MOHEF KEYBOARD TESTER v2.4
        </span>
        <span
          style={{
            padding: '2px 8px',
            borderRadius: 5,
            backgroundColor: 'rgba(239, 68, 68, 0.25)',
            border: '1px solid #EF4444',
            fontSize: 10.5,
            fontWeight: 700,
            color: '#FCA5A5',
          }}
        >
          SHORT / GHOST INPUT
        </span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
        {KEY_MATRIX_ROWS.map((row, rIdx) => (
          <div key={rIdx} style={{ display: 'flex', gap: 5 }}>
            {row.map((keyCap) => {
              const isStuckK = keyCap === 'K';
              const isDead = DEAD_KEYS.has(keyCap);
              const isScanning = rIdx === scanRow && k > 0.1;
              let bg = '#122638';
              let border = '#26445E';
              let color = '#93C5FD';
              if (isStuckK) {
                bg = `rgba(239, 68, 68, ${(0.45 + 0.45 * pulseRed).toFixed(2)})`;
                border = '#F87171';
                color = '#FFFFFF';
              } else if (isDead && k > 0.2) {
                bg = 'rgba(245, 158, 11, 0.28)';
                border = '#F59E0B';
                color = '#FDE68A';
              } else if (isScanning) {
                bg = 'rgba(0, 86, 210, 0.48)';
                border = '#60A5FA';
                color = '#FFFFFF';
              }
              return (
                <div
                  key={keyCap}
                  style={{
                    flex: 1,
                    height: 30,
                    borderRadius: 5,
                    backgroundColor: bg,
                    border: `1.4px solid ${border}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 10.5,
                    fontWeight: 700,
                    color,
                  }}
                >
                  {keyCap}
                </div>
              );
            })}
          </div>
        ))}
      </div>

      <div
        style={{
          marginTop: 2,
          padding: '8px 10px',
          borderRadius: 7,
          backgroundColor: '#050C12',
          border: '1.5px solid rgba(239, 68, 68, 0.6)',
          display: 'flex',
          flexDirection: 'column',
          gap: 4,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, fontWeight: 700 }}>
          <span style={{ color: '#FCA5A5' }}>INPUT LOG (AUTO-REPEAT):</span>
          <span style={{ color: '#FBBF24' }}>6 TOMBOL MATI</span>
        </div>
        <div style={{ fontSize: 13.5, fontWeight: 700, color: '#FFFFFF', letterSpacing: 0.8, overflow: 'hidden', whiteSpace: 'nowrap' }}>
          &gt; {ghostStream}_
        </div>
      </div>

      <div
        style={{
          marginTop: 'auto',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '6px 10px',
          borderRadius: 6,
          backgroundColor: 'rgba(239, 68, 68, 0.22)',
          border: '1px solid rgba(248, 113, 113, 0.55)',
          fontSize: 11,
          fontWeight: 700,
          color: '#FECACA',
        }}
      >
        <span>JALUR MATRIX: KONSLET</span>
        <span style={{ color: '#FFFFFF' }}>GANTI KEYBOARD</span>
      </div>
    </div>
  );
};

export interface LcdDiagScreenProps {
  scanProgress: number;
}

export const LcdDiagScreen: React.FC<LcdDiagScreenProps> = ({ scanProgress }) => {
  const frame = useCurrentFrame();
  const uid = useId().replace(/:/g, '');
  const scanGradId = `${uid}-lcdScan`;
  const k = Math.min(1, Math.max(0, scanProgress));
  const scanX = interpolate((frame % 48) / 48, [0, 1], [-40, SCREEN_W + 40], clamp);
  const blink = 0.55 + 0.45 * Math.abs(Math.sin(frame * 0.45));

  return (
    <div style={{ position: 'relative', width: SCREEN_W, height: SCREEN_H, overflow: 'hidden' }}>
      <BrokenLcdScreen intensity={1} />

      <svg
        width={SCREEN_W}
        height={SCREEN_H}
        viewBox={`0 0 ${SCREEN_W} ${SCREEN_H}`}
        style={{ position: 'absolute', inset: 0, opacity: k }}
      >
        <defs>
          <linearGradient id={scanGradId} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#38BDF8" stopOpacity={0} />
            <stop offset="50%" stopColor="#38BDF8" stopOpacity={0.55} />
            <stop offset="100%" stopColor="#38BDF8" stopOpacity={0} />
          </linearGradient>
        </defs>

        <rect x={scanX - 24} y={0} width={48} height={SCREEN_H} fill={`url(#${scanGradId})`} />
        <line x1={scanX} y1={0} x2={scanX} y2={SCREEN_H} stroke="#7DD3FC" strokeWidth={2} />

        <rect
          x={268}
          y={28}
          width={220}
          height={186}
          rx={8}
          fill="rgba(239, 68, 68, 0.14)"
          stroke="#EF4444"
          strokeWidth={2.4}
          strokeDasharray="8 5"
          opacity={blink}
        />
        <rect x={274} y={34} width={164} height={24} rx={5} fill="rgba(127, 29, 29, 0.92)" />
        <text x={284} y={50} fill="#FFFFFF" fontFamily={EP5_FONTS.mono} fontSize={11.5} fontWeight={700}>
          PANEL RETAK FISIK
        </text>

        <rect x={12} y={266} width={504} height={38} rx={7} fill="rgba(7, 27, 35, 0.92)" stroke="#38BDF8" strokeWidth={1.5} />
        <circle cx={30} cy={285} r={5.5} fill={EP5_COLORS.healthy} />
        <text x={44} y={289} fill="#86EFAC" fontFamily={EP5_FONTS.mono} fontSize={11.5} fontWeight={700}>
          FLEKSIBEL eDP: OK
        </text>
        <line x1={222} y1={274} x2={222} y2={296} stroke="rgba(148, 163, 184, 0.45)" strokeWidth={1.4} />
        <circle cx={240} cy={285} r={5.5} fill={EP5_COLORS.alert} />
        <text x={254} y={289} fill="#FCA5A5" fontFamily={EP5_FONTS.mono} fontSize={11.5} fontWeight={700}>
          LCD MATRIX: RUSAK FISIK
        </text>
      </svg>
    </div>
  );
};

export interface FlexConnectorCalloutProps {
  visible: number;
}

export const FlexConnectorCallout: React.FC<FlexConnectorCalloutProps> = ({ visible }) => {
  const uid = useId().replace(/:/g, '');
  const ribbonGradId = `${uid}-edpRib`;
  if (visible <= 0.01) return null;

  return (
    <div
      style={{
        position: 'absolute',
        left: 240,
        top: 1398,
        width: 600,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        pointerEvents: 'none',
        opacity: visible,
        transform: `translate3d(0, ${((1 - visible) * 14).toFixed(1)}px, 0)`,
        zIndex: 28,
      }}
    >
      <div
        style={{
          padding: '12px 18px',
          borderRadius: 15,
          backgroundColor: 'rgba(7, 27, 35, 0.95)',
          border: `2px solid ${EP5_COLORS.blueSky}`,
          boxShadow: '0 14px 32px rgba(0, 0, 0, 0.5)',
          display: 'flex',
          alignItems: 'center',
          gap: 14,
        }}
      >
        <svg width={58} height={42} viewBox="0 0 58 42">
          <defs>
            <linearGradient id={ribbonGradId} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#D97706" />
              <stop offset="50%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#B45309" />
            </linearGradient>
          </defs>
          <rect x={2} y={8} width={16} height={26} rx={3} fill="#334155" stroke="#94A3B8" strokeWidth={1.4} />
          <path d="M 18 14 L 40 14 L 40 28 L 18 28 Z" fill={`url(#${ribbonGradId})`} />
          {[17, 21, 25].map((y) => (
            <line key={y} x1={20} y1={y} x2={38} y2={y} stroke="#FEF3C7" strokeWidth={1.1} opacity={0.8} />
          ))}
          <rect x={40} y={8} width={16} height={26} rx={3} fill="#1E293B" stroke="#22C55E" strokeWidth={1.8} />
          <path d="M 44 21 L 47 24 L 52 18" fill="none" stroke="#4ADE80" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <span style={{ fontFamily: EP5_FONTS.mono, fontSize: 13.5, fontWeight: 700, color: '#86EFAC' }}>
            JALUR KONEKTOR FLEKSIBEL: NORMAL
          </span>
          <span style={{ fontFamily: EP5_FONTS.body, fontSize: 16, fontWeight: 700, color: EP5_COLORS.white }}>
            Terkonfirmasi kerusakan fisik pada panel LCD
          </span>
        </div>
      </div>
    </div>
  );
};

export interface DiagVerdictCardProps {
  unitLabel: 'Milik A' | 'Milik B';
  subtitle: string;
  checks: { text: string; ok: boolean }[];
  verdict: 'Perlu Ganti Keyboard' | 'Perlu Ganti Panel LCD';
  triggerFrame: number;
  fadeOut: number;
}

export const DiagVerdictCard: React.FC<DiagVerdictCardProps> = ({
  unitLabel,
  subtitle,
  checks,
  verdict,
  triggerFrame,
  fadeOut,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({
    frame: frame - triggerFrame,
    fps,
    config: { damping: 15, stiffness: 195, mass: 0.72 },
  });
  const visibility = enter * (1 - fadeOut);
  if (visibility <= 0.01) return null;

  return (
    <div
      style={{
        position: 'absolute',
        top: 432,
        left: 78,
        right: 78,
        padding: '20px 24px',
        borderRadius: 22,
        backgroundColor: 'rgba(7, 24, 32, 0.95)',
        border: `2.5px solid ${EP5_COLORS.alert}`,
        boxShadow: '0 20px 48px rgba(0, 0, 0, 0.5)',
        display: 'flex',
        flexDirection: 'column',
        gap: 14,
        opacity: visibility,
        transform: `translate3d(0, ${((1 - enter) * 22).toFixed(1)}px, 0) scale(${(0.94 + enter * 0.06).toFixed(3)})`,
        pointerEvents: 'none',
        zIndex: 32,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span
            style={{
              padding: '6px 14px',
              borderRadius: 9,
              backgroundColor: EP5_COLORS.white,
              fontFamily: EP5_FONTS.heading,
              fontSize: 20,
              fontWeight: 800,
              color: EP5_COLORS.darkBlue,
            }}
          >
            {unitLabel}
          </span>
          <span style={{ fontFamily: EP5_FONTS.mono, fontSize: 16, fontWeight: 700, color: EP5_COLORS.blueIce }}>
            {subtitle}
          </span>
        </div>
        <div
          style={{
            padding: '5px 12px',
            borderRadius: 8,
            backgroundColor: 'rgba(239, 68, 68, 0.22)',
            border: '1.5px solid rgba(248, 113, 113, 0.65)',
            fontFamily: EP5_FONTS.mono,
            fontSize: 13.5,
            fontWeight: 700,
            color: '#FCA5A5',
          }}
        >
          HASIL CEK
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {checks.map((item) => (
          <div key={item.text} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                width: 24,
                height: 24,
                borderRadius: 12,
                backgroundColor: item.ok ? 'rgba(34, 197, 94, 0.2)' : 'rgba(239, 68, 68, 0.22)',
                border: `1.5px solid ${item.ok ? EP5_COLORS.healthy : EP5_COLORS.alert}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: EP5_FONTS.mono,
                fontSize: 14,
                fontWeight: 800,
                color: item.ok ? '#86EFAC' : '#FCA5A5',
                flexShrink: 0,
              }}
            >
              {item.ok ? '✓' : '✕'}
            </div>
            <span style={{ fontFamily: EP5_FONTS.body, fontSize: 21, fontWeight: 700, color: EP5_COLORS.offWhite }}>
              {item.text}
            </span>
          </div>
        ))}
      </div>

      <div
        style={{
          marginTop: 2,
          padding: '13px 18px',
          borderRadius: 14,
          background: 'linear-gradient(90deg, rgba(239, 68, 68, 0.26) 0%, rgba(245, 158, 11, 0.22) 100%)',
          border: '2px solid #F87171',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <span style={{ fontFamily: EP5_FONTS.mono, fontSize: 15, fontWeight: 700, color: '#FECACA' }}>
          TINDAKAN:
        </span>
        <span
          style={{
            fontFamily: EP5_FONTS.heading,
            fontSize: 30,
            fontWeight: 800,
            letterSpacing: -0.4,
            color: EP5_COLORS.white,
          }}
        >
          {verdict}
        </span>
      </div>
    </div>
  );
};
