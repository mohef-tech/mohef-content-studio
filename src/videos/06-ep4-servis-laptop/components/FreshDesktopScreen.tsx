import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { MOHEF_COLORS, SERVIS_FONTS } from '../constants';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

export interface DesktopAppSpec {
  id: string;
  label: string;
  category: string;
  bg: string;
  accent: string;
  glyph: 'doc' | 'sheet' | 'slide' | 'design' | 'video' | 'pdf' | 'browser' | 'code' | 'meet';
}

export const FRESH_DESKTOP_APPS: DesktopAppSpec[] = [
  { id: 'docs', label: 'Office Docs', category: 'Kerja', bg: '#1D4ED8', accent: '#93C5FD', glyph: 'doc' },
  { id: 'sheets', label: 'Spreadsheets', category: 'Kerja', bg: '#15803D', accent: '#86EFAC', glyph: 'sheet' },
  { id: 'slides', label: 'Presentasi', category: 'Kuliah', bg: '#C2410C', accent: '#FDBA74', glyph: 'slide' },
  { id: 'design', label: 'Desain Pro', category: 'Desain', bg: '#6D28D9', accent: '#DDD6FE', glyph: 'design' },
  { id: 'video', label: 'Video Edit', category: 'Desain', bg: '#4338CA', accent: '#A5B4FC', glyph: 'video' },
  { id: 'pdf', label: 'PDF Suite', category: 'Kuliah', bg: '#B91C1C', accent: '#FCA5A5', glyph: 'pdf' },
  { id: 'browser', label: 'Web Browser', category: 'Kerja', bg: '#0369A1', accent: '#7DD3FC', glyph: 'browser' },
  { id: 'code', label: 'Code Studio', category: 'Kuliah', bg: '#0F766E', accent: '#5EEAD4', glyph: 'code' },
  { id: 'meet', label: 'Online Meet', category: 'Kerja', bg: '#0E7490', accent: '#67E8F9', glyph: 'meet' },
];

const AppGlyphIcon: React.FC<{ glyph: DesktopAppSpec['glyph']; accent: string }> = ({ glyph, accent }) => {
  if (glyph === 'doc') {
    return (
      <svg width={20} height={20} viewBox="0 0 20 20">
        <rect x={4} y={3} width={12} height={14} rx={2} fill="none" stroke="#FFFFFF" strokeWidth={1.6} />
        <line x1={7} y1={7} x2={13} y2={7} stroke={accent} strokeWidth={1.6} strokeLinecap="round" />
        <line x1={7} y1={10} x2={13} y2={10} stroke={accent} strokeWidth={1.6} strokeLinecap="round" />
        <line x1={7} y1={13} x2={11} y2={13} stroke={accent} strokeWidth={1.6} strokeLinecap="round" />
      </svg>
    );
  }
  if (glyph === 'sheet') {
    return (
      <svg width={20} height={20} viewBox="0 0 20 20">
        <rect x={3} y={4} width={14} height={12} rx={2} fill="none" stroke="#FFFFFF" strokeWidth={1.6} />
        <line x1={3} y1={8.5} x2={17} y2={8.5} stroke={accent} strokeWidth={1.3} />
        <line x1={8.5} y1={4} x2={8.5} y2={16} stroke={accent} strokeWidth={1.3} />
      </svg>
    );
  }
  if (glyph === 'slide') {
    return (
      <svg width={20} height={20} viewBox="0 0 20 20">
        <rect x={3} y={4} width={14} height={10} rx={2} fill="none" stroke="#FFFFFF" strokeWidth={1.6} />
        <circle cx={8} cy={9} r={2.4} fill={accent} />
        <line x1={10} y1={14} x2={10} y2={17} stroke="#FFFFFF" strokeWidth={1.6} />
        <line x1={7} y1={17} x2={13} y2={17} stroke="#FFFFFF" strokeWidth={1.6} strokeLinecap="round" />
      </svg>
    );
  }
  if (glyph === 'design') {
    return (
      <svg width={20} height={20} viewBox="0 0 20 20">
        <polygon points="10,3 16,15 10,12.5 4,15" fill="none" stroke="#FFFFFF" strokeWidth={1.6} strokeLinejoin="round" />
        <circle cx={10} cy={9.5} r={1.8} fill={accent} />
      </svg>
    );
  }
  if (glyph === 'video') {
    return (
      <svg width={20} height={20} viewBox="0 0 20 20">
        <rect x={3} y={4} width={14} height={12} rx={2} fill="none" stroke="#FFFFFF" strokeWidth={1.6} />
        <polygon points="8.5,7.5 13.5,10 8.5,12.5" fill={accent} />
      </svg>
    );
  }
  if (glyph === 'pdf') {
    return (
      <svg width={20} height={20} viewBox="0 0 20 20">
        <path d="M5 3 H12 L15 6 V17 H5 Z" fill="none" stroke="#FFFFFF" strokeWidth={1.6} strokeLinejoin="round" />
        <rect x={7} y={10} width={6} height={4} rx={1} fill={accent} />
      </svg>
    );
  }
  if (glyph === 'browser') {
    return (
      <svg width={20} height={20} viewBox="0 0 20 20">
        <circle cx={10} cy={10} r={6.5} fill="none" stroke="#FFFFFF" strokeWidth={1.6} />
        <ellipse cx={10} cy={10} rx={3} ry={6.5} fill="none" stroke={accent} strokeWidth={1.3} />
        <line x1={3.5} y1={10} x2={16.5} y2={10} stroke={accent} strokeWidth={1.3} />
      </svg>
    );
  }
  if (glyph === 'code') {
    return (
      <svg width={20} height={20} viewBox="0 0 20 20">
        <polyline points="7.5,6.5 4,10 7.5,13.5" fill="none" stroke="#FFFFFF" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" />
        <polyline points="12.5,6.5 16,10 12.5,13.5" fill="none" stroke="#FFFFFF" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" />
        <line x1={11} y1={5.5} x2={9} y2={14.5} stroke={accent} strokeWidth={1.5} strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg width={20} height={20} viewBox="0 0 20 20">
      <rect x={3} y={6} width={10} height={8} rx={2} fill="none" stroke="#FFFFFF" strokeWidth={1.6} />
      <polygon points="13,8.5 17,6.5 17,13.5 13,11.5" fill={accent} />
    </svg>
  );
};

export interface FreshDesktopViewProps {
  visibleAppCount?: number;
  appRevealStartFrame?: number;
  appRevealStagger?: number;
  showGratisBadge?: boolean;
  gratisBadgeScale?: number;
  clockText?: string;
}

export const FreshDesktopView: React.FC<FreshDesktopViewProps> = ({
  visibleAppCount = FRESH_DESKTOP_APPS.length,
  appRevealStartFrame,
  appRevealStagger = 7,
  showGratisBadge = true,
  gratisBadgeScale = 1,
  clockText = '14:20',
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        background:
          'radial-gradient(circle at 74% 26%, #1D4ED8 0%, #0D3559 42%, #071D2E 82%, #04131E 100%)',
        fontFamily: SERVIS_FONTS.body,
        color: MOHEF_COLORS.white,
        overflow: 'hidden',
        userSelect: 'none',
      }}
    >
      <svg
        width={528}
        height={314}
        viewBox="0 0 528 314"
        style={{ position: 'absolute', inset: 0, opacity: 0.42, pointerEvents: 'none' }}
      >
        <path
          d="M -20 240 Q 150 155 310 198 T 560 110 L 560 320 L -20 320 Z"
          fill="#0056D2"
          opacity={0.32}
        />
        <path
          d="M 140 -20 Q 320 96 540 36 L 540 -20 Z"
          fill="#38BDF8"
          opacity={0.22}
        />
      </svg>

      <div
        style={{
          position: 'absolute',
          top: 14,
          left: 16,
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 86px)',
          gap: '10px 10px',
        }}
      >
        {FRESH_DESKTOP_APPS.slice(0, visibleAppCount).map((app, idx) => {
          const pop =
            appRevealStartFrame !== undefined
              ? spring({
                  frame: frame - (appRevealStartFrame + idx * appRevealStagger),
                  fps,
                  config: { damping: 14, stiffness: 210, mass: 0.65 },
                })
              : 1;

          if (pop <= 0.01) return <div key={app.id} style={{ width: 86, height: 68 }} />;

          return (
            <div
              key={app.id}
              style={{
                width: 86,
                padding: '7px 5px 6px',
                borderRadius: 9,
                backgroundColor: 'rgba(8, 22, 34, 0.56)',
                border: '1px solid rgba(186, 230, 253, 0.22)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 4,
                opacity: pop,
                transform: `scale(${(0.7 + pop * 0.3).toFixed(3)}) translate3d(0, ${((1 - pop) * 12).toFixed(1)}px, 0)`,
              }}
            >
              <div
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 8,
                  backgroundColor: app.bg,
                  border: `1.2px solid ${app.accent}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 4px 10px rgba(0, 0, 0, 0.35)',
                }}
              >
                <AppGlyphIcon glyph={app.glyph} accent={app.accent} />
              </div>
              <span
                style={{
                  fontSize: 8.5,
                  fontWeight: 700,
                  color: '#F1F5F9',
                  textAlign: 'center',
                  lineHeight: 1.1,
                  whiteSpace: 'nowrap',
                }}
              >
                {app.label}
              </span>
            </div>
          );
        })}
      </div>

      <div
        style={{
          position: 'absolute',
          top: 16,
          right: 16,
          width: 194,
          padding: '12px 13px',
          borderRadius: 12,
          backgroundColor: 'rgba(7, 22, 34, 0.84)',
          border: '1.5px solid rgba(56, 189, 248, 0.45)',
          boxShadow: '0 10px 24px rgba(0, 0, 0, 0.4)',
          display: 'flex',
          flexDirection: 'column',
          gap: 8,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span
            style={{
              fontFamily: SERVIS_FONTS.mono,
              fontSize: 8.5,
              fontWeight: 700,
              color: MOHEF_COLORS.blueIce,
            }}
          >
            SYSTEM STATUS
          </span>
          <span
            style={{
              padding: '1.5px 6px',
              borderRadius: 4,
              backgroundColor: 'rgba(34, 197, 94, 0.24)',
              color: '#86EFAC',
              fontFamily: SERVIS_FONTS.mono,
              fontSize: 8,
              fontWeight: 700,
            }}
          >
            FRESH OS
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
          {[
            { label: 'Backup Data', value: '100% Aman', color: '#86EFAC' },
            { label: 'Drive Utama', value: 'SSD 512GB', color: '#7DD3FC' },
            { label: 'Memori RAM', value: 'Upgraded', color: '#7DD3FC' },
          ].map((row) => (
            <div
              key={row.label}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                fontSize: 9.5,
              }}
            >
              <span style={{ color: '#CBD5E1', fontWeight: 600 }}>{row.label}</span>
              <span style={{ fontFamily: SERVIS_FONTS.mono, fontWeight: 700, color: row.color }}>
                {row.value}
              </span>
            </div>
          ))}
        </div>
      </div>

      {showGratisBadge && gratisBadgeScale > 0.02 && (
        <div
          style={{
            position: 'absolute',
            right: 16,
            bottom: 44,
            width: 194,
            padding: '10px 12px',
            borderRadius: 12,
            background: 'linear-gradient(135deg, #16A34A 0%, #0056D2 100%)',
            border: '1.8px solid #BBF7D0',
            boxShadow: '0 10px 24px rgba(22, 163, 74, 0.45)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 3,
            opacity: Math.min(1, gratisBadgeScale),
            transform: `scale(${(0.76 + gratisBadgeScale * 0.24).toFixed(3)})`,
          }}
        >
          <span
            style={{
              fontFamily: SERVIS_FONTS.heading,
              fontSize: 15,
              fontWeight: 800,
              color: '#FFFFFF',
              letterSpacing: 0.4,
            }}
          >
            GRATIS REQUEST
          </span>
          <span
            style={{
              fontFamily: SERVIS_FONTS.body,
              fontSize: 9,
              fontWeight: 700,
              color: '#DCFCE7',
            }}
          >
            Aplikasi Kerja • Kuliah • Desain
          </span>
        </div>
      )}

      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: 28,
          backgroundColor: 'rgba(6, 15, 24, 0.92)',
          borderTop: '1px solid rgba(148, 163, 184, 0.2)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 12px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
          <div
            style={{
              width: 13,
              height: 13,
              borderRadius: 3,
              backgroundColor: MOHEF_COLORS.blueBright,
            }}
          />
          {FRESH_DESKTOP_APPS.slice(0, 4).map((app) => (
            <div
              key={`pin-${app.id}`}
              style={{
                width: 12,
                height: 12,
                borderRadius: 3,
                backgroundColor: app.bg,
                border: `1px solid ${app.accent}`,
              }}
            />
          ))}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div
            style={{
              width: 7,
              height: 7,
              borderRadius: 4,
              backgroundColor: MOHEF_COLORS.healthy,
            }}
          />
          <span
            style={{
              fontFamily: SERVIS_FONTS.mono,
              fontSize: 9.5,
              fontWeight: 700,
              color: '#E2E8F0',
            }}
          >
            {clockText}
          </span>
        </div>
      </div>
    </div>
  );
};

export interface FreshOsWorkflowScreenProps {
  backupProgress: number;
  backupSafeBadge: number;
  installProgress: number;
  mode: 'backup' | 'install' | 'desktop';
  appRevealStartFrame: number;
  gratisBadgeScale: number;
}

export const FreshOsWorkflowScreen: React.FC<FreshOsWorkflowScreenProps> = ({
  backupProgress,
  backupSafeBadge,
  installProgress,
  mode,
  appRevealStartFrame,
  gratisBadgeScale,
}) => {
  const frame = useCurrentFrame();

  if (mode === 'desktop') {
    return (
      <FreshDesktopView
        visibleAppCount={FRESH_DESKTOP_APPS.length}
        appRevealStartFrame={appRevealStartFrame}
        appRevealStagger={7}
        showGratisBadge={gratisBadgeScale > 0.02}
        gratisBadgeScale={gratisBadgeScale}
      />
    );
  }

  if (mode === 'install') {
    const pct = Math.round(installProgress * 100);
    const spinDeg = (frame * 8) % 360;
    const steps = [
      { label: 'Format & Partisi SSD', done: installProgress > 0.25 },
      { label: 'Install OS Bersih & Driver', done: installProgress > 0.62 },
      { label: 'Optimasi Sistem Cepat', done: installProgress > 0.9 },
    ];

    return (
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: '100%',
          background: 'linear-gradient(155deg, #071929 0%, #0A2E47 55%, #061826 100%)',
          fontFamily: SERVIS_FONTS.body,
          color: MOHEF_COLORS.white,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '18px 26px',
          gap: 14,
          overflow: 'hidden',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <svg width={52} height={52} viewBox="0 0 52 52">
            <circle cx={26} cy={26} r={20} fill="none" stroke="rgba(148,163,184,0.22)" strokeWidth={5} />
            <circle
              cx={26}
              cy={26}
              r={20}
              fill="none"
              stroke={MOHEF_COLORS.blueBright}
              strokeWidth={5}
              strokeLinecap="round"
              strokeDasharray="44 88"
              transform={`rotate(${spinDeg} 26 26)`}
            />
            <text
              x={26}
              y={30}
              textAnchor="middle"
              fill="#FFFFFF"
              fontFamily={SERVIS_FONTS.mono}
              fontSize={12}
              fontWeight={700}
            >
              {pct}%
            </text>
          </svg>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <span
              style={{
                fontFamily: SERVIS_FONTS.mono,
                fontSize: 10,
                fontWeight: 700,
                color: MOHEF_COLORS.blueIce,
              }}
            >
              CLEAN INSTALL OS • SSD
            </span>
            <span
              style={{
                fontFamily: SERVIS_FONTS.heading,
                fontSize: 22,
                fontWeight: 800,
                lineHeight: 1.1,
              }}
            >
              Menyiapkan Sistem Fresh
            </span>
          </div>
        </div>

        <div
          style={{
            width: '100%',
            maxWidth: 410,
            height: 11,
            borderRadius: 6,
            backgroundColor: 'rgba(148, 163, 184, 0.2)',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              width: `${pct}%`,
              height: '100%',
              borderRadius: 6,
              background: `linear-gradient(90deg, ${MOHEF_COLORS.blue} 0%, #38BDF8 100%)`,
            }}
          />
        </div>

        <div style={{ display: 'flex', gap: 10, width: '100%', maxWidth: 420 }}>
          {steps.map((s) => (
            <div
              key={s.label}
              style={{
                flex: 1,
                padding: '8px 9px',
                borderRadius: 8,
                backgroundColor: s.done
                  ? 'rgba(34, 197, 94, 0.16)'
                  : 'rgba(15, 23, 42, 0.56)',
                border: `1.2px solid ${
                  s.done ? MOHEF_COLORS.healthy : 'rgba(96, 165, 250, 0.25)'
                }`,
                fontSize: 9.5,
                fontWeight: 700,
                color: s.done ? '#DCFCE7' : '#CBD5E1',
                textAlign: 'center',
                lineHeight: 1.25,
              }}
            >
              {s.label}
            </div>
          ))}
        </div>
      </div>
    );
  }

  const backupPct = Math.round(backupProgress * 100);
  const folders = ['Dokumen', 'Skripsi', 'Foto', 'Project'];

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        background: 'linear-gradient(155deg, #071923 0%, #0C2836 58%, #07151E 100%)',
        fontFamily: SERVIS_FONTS.body,
        color: MOHEF_COLORS.white,
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          height: 32,
          padding: '0 14px',
          backgroundColor: 'rgba(0, 86, 210, 0.28)',
          borderBottom: `1.5px solid ${MOHEF_COLORS.blue}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexShrink: 0,
        }}
      >
        <span
          style={{
            fontFamily: SERVIS_FONTS.heading,
            fontSize: 11.5,
            fontWeight: 800,
            color: '#FFFFFF',
          }}
        >
          MOHEF SAFE BACKUP MANAGER
        </span>
        <span
          style={{
            fontFamily: SERVIS_FONTS.mono,
            fontSize: 9.5,
            fontWeight: 700,
            color: backupPct >= 100 ? '#86EFAC' : MOHEF_COLORS.blueIce,
          }}
        >
          {backupPct >= 100 ? 'VERIFIED 100%' : 'MEMINDAHKAN FILE...'}
        </span>
      </div>

      <div
        style={{
          flex: 1,
          padding: '14px 18px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
          }}
        >
          <div
            style={{
              width: 126,
              padding: '10px 10px',
              borderRadius: 10,
              backgroundColor: 'rgba(15, 23, 42, 0.72)',
              border: '1.4px solid rgba(148, 163, 184, 0.35)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 6,
            }}
          >
            <div style={{ display: 'flex', gap: 5 }}>
              {folders.slice(0, 2).map((f) => (
                <div
                  key={f}
                  style={{
                    width: 24,
                    height: 18,
                    borderRadius: 3,
                    backgroundColor: '#FBBF24',
                    border: '1px solid #FDE68A',
                  }}
                />
              ))}
            </div>
            <span style={{ fontSize: 10, fontWeight: 800 }}>Data Pengguna</span>
            <span style={{ fontFamily: SERVIS_FONTS.mono, fontSize: 8.5, color: '#94A3B8' }}>
              Dokumen • Skripsi
            </span>
          </div>

          <div style={{ flex: 1, position: 'relative', height: 54 }}>
            <svg width="100%" height={54} viewBox="0 0 200 54">
              <line
                x1={8}
                y1={27}
                x2={192}
                y2={27}
                stroke="rgba(56, 189, 248, 0.35)"
                strokeWidth={3}
                strokeDasharray="6 5"
              />
              {backupPct < 100 &&
                [0, 1, 2].map((p) => {
                  const t = ((frame * 0.06 + p * 0.33) % 1);
                  const px = interpolate(t, [0, 1], [14, 174], clamp);
                  return (
                    <g key={p} transform={`translate(${px.toFixed(1)}, 17)`}>
                      <rect
                        x={0}
                        y={0}
                        width={22}
                        height={16}
                        rx={3}
                        fill="#FBBF24"
                        stroke="#FFFFFF"
                        strokeWidth={1.1}
                      />
                    </g>
                  );
                })}
              {backupPct >= 100 && (
                <circle cx={100} cy={27} r={14} fill={MOHEF_COLORS.healthy} />
              )}
              {backupPct >= 100 && (
                <path
                  d="M 93 27.5 L 98 32.5 L 108 22"
                  fill="none"
                  stroke="#052E16"
                  strokeWidth={2.8}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}
            </svg>
          </div>

          <div
            style={{
              width: 126,
              padding: '10px 10px',
              borderRadius: 10,
              backgroundColor: 'rgba(0, 86, 210, 0.22)',
              border: `1.5px solid ${backupPct >= 100 ? MOHEF_COLORS.healthy : MOHEF_COLORS.blueBright}`,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 6,
            }}
          >
            <svg width={28} height={22} viewBox="0 0 28 22">
              <rect x={2} y={3} width={24} height={16} rx={4} fill={MOHEF_COLORS.blue} stroke="#7DD3FC" strokeWidth={1.4} />
              <circle cx={20} cy={11} r={2.5} fill={MOHEF_COLORS.healthy} />
            </svg>
            <span style={{ fontSize: 10, fontWeight: 800 }}>Backup Aman</span>
            <span style={{ fontFamily: SERVIS_FONTS.mono, fontSize: 8.5, color: MOHEF_COLORS.blueIce }}>
              {folders.length} Folder Utama
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              fontFamily: SERVIS_FONTS.mono,
              fontSize: 10,
              fontWeight: 700,
            }}
          >
            <span style={{ color: MOHEF_COLORS.blueIce }}>Progres Pemindahan Data</span>
            <span style={{ color: backupPct >= 100 ? '#86EFAC' : '#FFFFFF' }}>{backupPct}%</span>
          </div>
          <div
            style={{
              width: '100%',
              height: 10,
              borderRadius: 5,
              backgroundColor: 'rgba(148, 163, 184, 0.2)',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: `${backupPct}%`,
                height: '100%',
                borderRadius: 5,
                background:
                  backupPct >= 100
                    ? `linear-gradient(90deg, ${MOHEF_COLORS.blueBright} 0%, ${MOHEF_COLORS.healthy} 100%)`
                    : `linear-gradient(90deg, ${MOHEF_COLORS.blue} 0%, #38BDF8 100%)`,
              }}
            />
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            opacity: backupSafeBadge,
            transform: `scale(${(0.88 + backupSafeBadge * 0.12).toFixed(3)})`,
          }}
        >
          <div
            style={{
              padding: '8px 18px',
              borderRadius: 10,
              backgroundColor: 'rgba(22, 163, 74, 0.25)',
              border: `2px solid ${MOHEF_COLORS.healthy}`,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 9,
            }}
          >
            <svg width={18} height={18} viewBox="0 0 20 20">
              <path
                d="M10 2 L17 5 V10 C17 14.2 14 17.4 10 18.5 C6 17.4 3 14.2 3 10 V5 Z"
                fill={MOHEF_COLORS.healthy}
              />
              <path
                d="M6.8 10.2 L9 12.5 L13.6 7.6"
                fill="none"
                stroke="#052E16"
                strokeWidth={2.2}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span
              style={{
                fontFamily: SERVIS_FONTS.heading,
                fontSize: 15,
                fontWeight: 800,
                color: '#DCFCE7',
                letterSpacing: 0.2,
              }}
            >
              Backup Data: 100% Aman
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
