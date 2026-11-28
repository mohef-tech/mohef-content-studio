import React from 'react';
import { spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { MOHEF_COLORS, SERVIS_FONTS } from '../constants';
import { FreshDesktopView } from './FreshDesktopScreen';

export interface FinalQcScreenProps {
  windowScale: number;
  checkStartFrame: number;
  checkStagger?: number;
  warrantyStampScale: number;
}

const QC_ITEMS = ['Keyboard', 'Layar', 'Baterai', 'Kipas'] as const;

export const FinalQcScreen: React.FC<FinalQcScreenProps> = ({
  windowScale,
  checkStartFrame,
  checkStagger = 16,
  warrantyStampScale,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const wavePoints = Array.from({ length: 20 }, (_, i) => {
    const x = (i / 19) * 184;
    const y = 18 + Math.sin(frame * 0.18 + i * 0.65) * 2.2;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(' ');

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden' }}>
      <FreshDesktopView showGratisBadge={windowScale < 0.35} gratisBadgeScale={1} />

      {windowScale > 0.01 && (
        <div
          style={{
            position: 'absolute',
            left: 20,
            right: 20,
            top: 14,
            bottom: 34,
            borderRadius: 11,
            backgroundColor: 'rgba(6, 20, 30, 0.96)',
            border: `1.8px solid ${MOHEF_COLORS.blueBright}`,
            boxShadow: '0 14px 34px rgba(0, 0, 0, 0.62)',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            fontFamily: SERVIS_FONTS.body,
            color: MOHEF_COLORS.white,
            opacity: Math.min(1, windowScale * 1.25),
            transform: `scale(${(0.86 + windowScale * 0.14).toFixed(4)})`,
          }}
        >
          <div
            style={{
              height: 30,
              padding: '0 12px',
              backgroundColor: 'rgba(0, 86, 210, 0.32)',
              borderBottom: `1.2px solid ${MOHEF_COLORS.blue}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexShrink: 0,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
              <svg width={14} height={14} viewBox="0 0 16 16">
                <rect x={1} y={1} width={14} height={14} rx={3.5} fill={MOHEF_COLORS.blue} />
                <path
                  d="M4.2 8.2 L6.8 10.8 L11.8 5.4"
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth={1.8}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span
                style={{
                  fontFamily: SERVIS_FONTS.heading,
                  fontSize: 10.5,
                  fontWeight: 800,
                  letterSpacing: 0.3,
                }}
              >
                STRESS TEST &amp; HARDWARE CHECK
              </span>
            </div>
            <span
              style={{
                fontFamily: SERVIS_FONTS.mono,
                fontSize: 8.5,
                fontWeight: 700,
                color: '#86EFAC',
                backgroundColor: 'rgba(34, 197, 94, 0.2)',
                padding: '2px 7px',
                borderRadius: 4,
              }}
            >
              NORMAL &amp; AMAN
            </span>
          </div>

          <div
            style={{
              flex: 1,
              padding: '11px 12px',
              display: 'flex',
              gap: 12,
              minHeight: 0,
            }}
          >
            <div
              style={{
                flex: 1.08,
                borderRadius: 9,
                padding: '10px 11px',
                backgroundColor: 'rgba(10, 30, 42, 0.85)',
                border: '1.4px solid rgba(56, 189, 248, 0.36)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span
                  style={{
                    fontFamily: SERVIS_FONTS.mono,
                    fontSize: 9,
                    fontWeight: 700,
                    color: MOHEF_COLORS.blueIce,
                  }}
                >
                  SUHU &amp; PERFORMA
                </span>
                <span
                  style={{
                    fontFamily: SERVIS_FONTS.mono,
                    fontSize: 8.5,
                    fontWeight: 700,
                    color: '#86EFAC',
                  }}
                >
                  STABIL
                </span>
              </div>

              <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
                <span
                  style={{
                    fontFamily: SERVIS_FONTS.heading,
                    fontSize: 28,
                    fontWeight: 800,
                    lineHeight: 1,
                    color: '#38BDF8',
                  }}
                >
                  46°C
                </span>
                <span style={{ fontSize: 10.5, fontWeight: 700, color: '#86EFAC' }}>
                  • Normal
                </span>
              </div>

              <svg
                width="100%"
                height={36}
                viewBox="0 0 184 36"
                style={{
                  borderRadius: 5,
                  backgroundColor: 'rgba(6, 18, 28, 0.72)',
                  border: '1px solid rgba(56, 189, 248, 0.25)',
                }}
              >
                <polyline
                  points={wavePoints}
                  fill="none"
                  stroke="#38BDF8"
                  strokeWidth={2.3}
                  strokeLinecap="round"
                />
              </svg>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                {[
                  { label: 'SSD SATA', val: 'Optimal 100%', color: '#38BDF8' },
                  { label: 'Dual RAM', val: 'Optimal 100%', color: MOHEF_COLORS.healthy },
                ].map((bar) => (
                  <div key={bar.label} style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        fontFamily: SERVIS_FONTS.mono,
                        fontSize: 8,
                      }}
                    >
                      <span style={{ color: '#CBD5E1' }}>{bar.label}</span>
                      <span style={{ color: bar.color, fontWeight: 700 }}>{bar.val}</span>
                    </div>
                    <div
                      style={{
                        width: '100%',
                        height: 5,
                        borderRadius: 3,
                        backgroundColor: 'rgba(148, 163, 184, 0.2)',
                        overflow: 'hidden',
                      }}
                    >
                      <div
                        style={{
                          width: '100%',
                          height: '100%',
                          backgroundColor: bar.color,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div
              style={{
                flex: 0.95,
                borderRadius: 9,
                padding: '10px 11px',
                backgroundColor: 'rgba(10, 30, 42, 0.85)',
                border: '1.4px solid rgba(34, 197, 94, 0.35)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              <span
                style={{
                  fontFamily: SERVIS_FONTS.mono,
                  fontSize: 9,
                  fontWeight: 700,
                  color: '#BBF7D0',
                }}
              >
                CEK FUNGSI UNIT
              </span>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {QC_ITEMS.map((item, idx) => {
                  const tick = spring({
                    frame: frame - (checkStartFrame + idx * checkStagger),
                    fps,
                    config: { damping: 14, stiffness: 210, mass: 0.65 },
                  });
                  const checked = tick > 0.2;

                  return (
                    <div
                      key={item}
                      style={{
                        padding: '5.5px 9px',
                        borderRadius: 7,
                        backgroundColor: checked
                          ? 'rgba(34, 197, 94, 0.18)'
                          : 'rgba(15, 23, 42, 0.6)',
                        border: `1.2px solid ${
                          checked ? MOHEF_COLORS.healthy : 'rgba(148, 163, 184, 0.22)'
                        }`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                      }}
                    >
                      <span
                        style={{
                          fontSize: 10.5,
                          fontWeight: 700,
                          color: checked ? '#FFFFFF' : '#94A3B8',
                        }}
                      >
                        {item}
                      </span>
                      <svg
                        width={15}
                        height={15}
                        viewBox="0 0 16 16"
                        style={{
                          transform: `scale(${(0.5 + tick * 0.5).toFixed(3)})`,
                          opacity: Math.max(0.25, tick),
                        }}
                      >
                        <circle
                          cx={8}
                          cy={8}
                          r={7}
                          fill={checked ? MOHEF_COLORS.healthy : '#334155'}
                        />
                        {checked && (
                          <path
                            d="M 4.4 8.2 L 7 10.8 L 11.6 5.4"
                            fill="none"
                            stroke="#052E16"
                            strokeWidth={2}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        )}
                      </svg>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {warrantyStampScale > 0.02 && (
            <div
              style={{
                position: 'absolute',
                inset: 0,
                backgroundColor: 'rgba(4, 14, 22, 0.56)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                opacity: Math.min(1, warrantyStampScale * 1.2),
              }}
            >
              <div
                style={{
                  padding: '12px 24px',
                  borderRadius: 14,
                  background: 'linear-gradient(135deg, #065F46 0%, #0056D2 100%)',
                  border: '2.5px solid #86EFAC',
                  boxShadow: '0 14px 36px rgba(34, 197, 94, 0.52)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  transform: `scale(${(0.72 + warrantyStampScale * 0.28).toFixed(4)}) rotate(-2deg)`,
                }}
              >
                <svg width={30} height={30} viewBox="0 0 28 28">
                  <path
                    d="M14 2 L24 6.5 V13.5 C24 19.8 19.6 24.4 14 26 C8.4 24.4 4 19.8 4 13.5 V6.5 Z"
                    fill={MOHEF_COLORS.healthy}
                  />
                  <path
                    d="M9.5 14.2 L12.6 17.4 L19 10.6"
                    fill="none"
                    stroke="#052E16"
                    strokeWidth={2.8}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                  <span
                    style={{
                      fontFamily: SERVIS_FONTS.heading,
                      fontSize: 18,
                      fontWeight: 800,
                      color: '#FFFFFF',
                      letterSpacing: 0.4,
                    }}
                  >
                    LOLOS UJI &amp; BERGARANSI
                  </span>
                  <span
                    style={{
                      fontFamily: SERVIS_FONTS.mono,
                      fontSize: 9.5,
                      fontWeight: 700,
                      color: '#DCFCE7',
                    }}
                  >
                    MOHEF TECH QUALITY ASSURED
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export const HappyFastWorkScreen: React.FC = () => {
  const frame = useCurrentFrame();
  const activeLineWidth = 38 + ((frame * 2.4) % 52);

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden' }}>
      <FreshDesktopView showGratisBadge={false} clockText="20:15" />

      <div
        style={{
          position: 'absolute',
          top: 16,
          left: 118,
          right: 18,
          bottom: 36,
          borderRadius: 9,
          backgroundColor: '#F8FAFC',
          border: '1.5px solid #38BDF8',
          boxShadow: '0 10px 26px rgba(0, 0, 0, 0.42)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          fontFamily: SERVIS_FONTS.body,
        }}
      >
        <div
          style={{
            height: 26,
            backgroundColor: '#E0F2FE',
            borderBottom: '1px solid #BAE6FD',
            padding: '0 10px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <div
              style={{
                width: 9,
                height: 9,
                borderRadius: 2,
                backgroundColor: MOHEF_COLORS.blue,
              }}
            />
            <span style={{ fontSize: 9.5, fontWeight: 800, color: '#0F172A' }}>
              Tugas_Akhir_Final.docx — Lancar
            </span>
          </div>
          <span
            style={{
              padding: '1.5px 6px',
              borderRadius: 4,
              backgroundColor: '#DCFCE7',
              color: '#15803D',
              fontFamily: SERVIS_FONTS.mono,
              fontSize: 8,
              fontWeight: 700,
            }}
          >
            45°C • NGEBUT
          </span>
        </div>

        <div
          style={{
            flex: 1,
            padding: '14px 16px',
            display: 'flex',
            flexDirection: 'column',
            gap: 9,
          }}
        >
          <div style={{ width: '62%', height: 11, borderRadius: 3, backgroundColor: '#1E293B' }} />
          <div style={{ width: '92%', height: 7, borderRadius: 2, backgroundColor: '#64748B' }} />
          <div style={{ width: '88%', height: 7, borderRadius: 2, backgroundColor: '#64748B' }} />
          <div style={{ width: '94%', height: 7, borderRadius: 2, backgroundColor: '#64748B' }} />
          <div style={{ width: '78%', height: 7, borderRadius: 2, backgroundColor: '#64748B' }} />
          <div style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
            <div
              style={{
                width: `${activeLineWidth.toFixed(1)}%`,
                height: 7,
                borderRadius: 2,
                backgroundColor: MOHEF_COLORS.blue,
              }}
            />
            <div
              style={{
                width: 2.5,
                height: 12,
                backgroundColor: MOHEF_COLORS.blue,
                opacity: frame % 16 < 9 ? 1 : 0.15,
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
