import React, { useId } from 'react';
import { Easing, interpolate, useCurrentFrame } from 'remotion';
import { MOHEF_COLORS, SERVIS_FONTS } from '../constants';

export interface TaskManagerScreenProps {
  revealProgress: number;
  diskFocus: number;
  ramFocus: number;
}

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

export const TaskManagerScreen: React.FC<TaskManagerScreenProps> = ({
  revealProgress,
  diskFocus,
  ramFocus,
}) => {
  const frame = useCurrentFrame();
  const uid = useId().replace(/:/g, '');
  const diskFillId = `${uid}-tmDiskRedFill`;
  const ramFillId = `${uid}-tmRamAmberFill`;
  const pulse = 0.72 + 0.28 * Math.sin(frame * 0.28);

  const diskPct = Math.round(
    interpolate(revealProgress, [0, 0.35, 1], [86, 100, 100], {
      ...clamp,
      easing: Easing.out(Easing.cubic),
    })
  );
  const ramGb = interpolate(revealProgress, [0, 0.45, 1], [3.4, 3.9, 3.9], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const cpuPct = Math.round(78 + Math.sin(frame * 0.19) * 8);

  const diskGraphPoints = Array.from({ length: 24 }, (_, i) => {
    const x = (i / 23) * 196;
    const jitter =
      Math.sin(frame * 0.24 + i * 0.9) * 2.1 +
      Math.cos(frame * 0.17 + i * 1.6) * 1.4;
    const y = Math.max(2, Math.min(14, 4.5 + jitter));
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });

  const diskAreaPath = `M 0,68 L ${diskGraphPoints.join(' L ')} L 196,68 Z`;
  const diskLinePoints = diskGraphPoints.join(' ');

  const ramGraphPoints = Array.from({ length: 24 }, (_, i) => {
    const x = (i / 23) * 196;
    const drift =
      Math.sin(frame * 0.14 + i * 0.55) * 1.8 +
      Math.cos(frame * 0.11 + i * 1.2) * 1.1;
    const baseY = interpolate(ramFocus, [0, 1], [11, 6.5], clamp);
    const y = Math.max(3, Math.min(18, baseY + drift));
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });

  const ramAreaPath = `M 0,68 L ${ramGraphPoints.join(' L ')} L 196,68 Z`;
  const ramLinePoints = ramGraphPoints.join(' ');

  const cpuSparkPoints = Array.from({ length: 12 }, (_, i) => {
    const x = i * 7.4;
    const y = 10 + Math.sin(frame * 0.22 + i * 0.85) * 5;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(' ');

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        background: 'linear-gradient(160deg, #091721 0%, #0D222E 58%, #07141D 100%)',
        fontFamily: SERVIS_FONTS.body,
        color: MOHEF_COLORS.white,
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        userSelect: 'none',
      }}
    >
      <div
        style={{
          height: 30,
          padding: '0 12px',
          backgroundColor: '#0E1C28',
          borderBottom: '1px solid rgba(96, 165, 250, 0.24)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexShrink: 0,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
          <svg width={14} height={14} viewBox="0 0 16 16">
            <rect x={1} y={2} width={14} height={12} rx={2.5} fill={MOHEF_COLORS.blue} />
            <polyline
              points="3,10 6,10 7.5,5.5 9.8,11.5 11.4,8.5 13,8.5"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth={1.6}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span
            style={{
              fontFamily: SERVIS_FONTS.heading,
              fontSize: 10.5,
              fontWeight: 800,
              color: '#F8FAFC',
              letterSpacing: 0.2,
            }}
          >
            Task Manager — Performance
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span
            style={{
              padding: '2px 7px',
              borderRadius: 4,
              backgroundColor: 'rgba(239, 68, 68, 0.26)',
              border: '1px solid rgba(248, 113, 113, 0.72)',
              fontFamily: SERVIS_FONTS.mono,
              fontSize: 8.5,
              fontWeight: 700,
              color: '#FCA5A5',
              opacity: pulse,
            }}
          >
            BOTTLENECK
          </span>
          <div style={{ display: 'flex', gap: 4 }}>
            <div style={{ width: 6.5, height: 6.5, borderRadius: 3.5, backgroundColor: '#64748B' }} />
            <div style={{ width: 6.5, height: 6.5, borderRadius: 3.5, backgroundColor: '#64748B' }} />
            <div style={{ width: 6.5, height: 6.5, borderRadius: 3.5, backgroundColor: '#EF4444' }} />
          </div>
        </div>
      </div>

      <div
        style={{
          flex: 1,
          display: 'flex',
          minHeight: 0,
        }}
      >
        <div
          style={{
            width: 106,
            backgroundColor: 'rgba(6, 16, 24, 0.78)',
            borderRight: '1px solid rgba(148, 163, 184, 0.16)',
            padding: '8px 6px',
            display: 'flex',
            flexDirection: 'column',
            gap: 7,
            flexShrink: 0,
          }}
        >
          <div
            style={{
              padding: '6px 7px',
              borderRadius: 6,
              backgroundColor: 'rgba(30, 41, 59, 0.48)',
              border: '1px solid rgba(148, 163, 184, 0.14)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 8.5, fontWeight: 700, color: '#CBD5E1' }}>CPU</span>
              <span style={{ fontFamily: SERVIS_FONTS.mono, fontSize: 8.5, color: MOHEF_COLORS.blueSky }}>
                {cpuPct}%
              </span>
            </div>
            <svg width="100%" height={20} viewBox="0 0 84 20" style={{ marginTop: 3 }}>
              <polyline
                points={cpuSparkPoints}
                fill="none"
                stroke={MOHEF_COLORS.blueSky}
                strokeWidth={1.6}
              />
            </svg>
          </div>

          <div
            style={{
              padding: '6px 7px',
              borderRadius: 6,
              backgroundColor:
                diskFocus > 0.3
                  ? 'rgba(239, 68, 68, 0.22)'
                  : 'rgba(239, 68, 68, 0.12)',
              border: `1.5px solid ${
                diskFocus > 0.3 ? MOHEF_COLORS.heatRed : 'rgba(239, 68, 68, 0.45)'
              }`,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 8.5, fontWeight: 800, color: '#FFFFFF' }}>Disk 0</span>
              <span style={{ fontFamily: SERVIS_FONTS.mono, fontSize: 8.5, fontWeight: 700, color: '#FCA5A5' }}>
                {diskPct}%
              </span>
            </div>
            <span style={{ fontSize: 7.5, color: '#FCA5A5', fontWeight: 600 }}>HDD</span>
            <div
              style={{
                marginTop: 4,
                width: '100%',
                height: 6,
                borderRadius: 3,
                backgroundColor: 'rgba(127, 29, 29, 0.6)',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  width: `${diskPct}%`,
                  height: '100%',
                  backgroundColor: MOHEF_COLORS.heatRed,
                }}
              />
            </div>
          </div>

          <div
            style={{
              padding: '6px 7px',
              borderRadius: 6,
              backgroundColor:
                ramFocus > 0.3
                  ? 'rgba(249, 115, 22, 0.24)'
                  : 'rgba(249, 115, 22, 0.1)',
              border: `1.5px solid ${
                ramFocus > 0.3 ? MOHEF_COLORS.heatOrange : 'rgba(249, 115, 22, 0.42)'
              }`,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 8.5, fontWeight: 800, color: '#FFFFFF' }}>Memory</span>
              <span style={{ fontFamily: SERVIS_FONTS.mono, fontSize: 8.5, fontWeight: 700, color: '#FDBA74' }}>
                97%
              </span>
            </div>
            <span style={{ fontSize: 7.5, color: '#FED7AA', fontWeight: 600 }}>
              {ramGb.toFixed(1)}/4.0 GB
            </span>
            <div
              style={{
                marginTop: 4,
                width: '100%',
                height: 6,
                borderRadius: 3,
                backgroundColor: 'rgba(124, 45, 18, 0.6)',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  width: `${Math.round((ramGb / 4) * 100)}%`,
                  height: '100%',
                  backgroundColor: MOHEF_COLORS.heatOrange,
                }}
              />
            </div>
          </div>
        </div>

        <div
          style={{
            flex: 1,
            padding: '10px 10px 8px',
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
            minWidth: 0,
          }}
        >
          <div style={{ display: 'flex', gap: 9, flex: 1, minHeight: 0 }}>
            <div
              style={{
                flex: 1,
                borderRadius: 9,
                padding: '9px 10px',
                backgroundColor: 'rgba(12, 22, 32, 0.92)',
                border: `1.8px solid ${
                  diskFocus > 0.25 ? MOHEF_COLORS.heatRed : 'rgba(239, 68, 68, 0.5)'
                }`,
                boxShadow:
                  diskFocus > 0.25
                    ? `0 0 18px rgba(239, 68, 68, ${(0.36 * pulse).toFixed(2)})`
                    : 'none',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                transform: `scale(${(1 + diskFocus * 0.025).toFixed(4)})`,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span
                  style={{
                    fontFamily: SERVIS_FONTS.mono,
                    fontSize: 9,
                    fontWeight: 700,
                    color: '#FECACA',
                  }}
                >
                  Disk 0 (HDD)
                </span>
                <span
                  style={{
                    fontFamily: SERVIS_FONTS.mono,
                    fontSize: 8,
                    fontWeight: 700,
                    color: '#FFFFFF',
                    backgroundColor: MOHEF_COLORS.heatRed,
                    padding: '1.5px 5px',
                    borderRadius: 3,
                  }}
                >
                  FULL
                </span>
              </div>

              <div style={{ display: 'flex', alignItems: 'baseline', gap: 5 }}>
                <span
                  style={{
                    fontFamily: SERVIS_FONTS.heading,
                    fontSize: 30,
                    fontWeight: 800,
                    lineHeight: 1,
                    color: MOHEF_COLORS.heatRed,
                  }}
                >
                  {diskPct}%
                </span>
                <span style={{ fontSize: 8.5, color: '#FCA5A5', fontWeight: 700 }}>
                  Active Time
                </span>
              </div>

              <svg
                width="100%"
                height={68}
                viewBox="0 0 196 68"
                style={{
                  borderRadius: 5,
                  backgroundColor: 'rgba(40, 12, 16, 0.72)',
                  border: '1px solid rgba(239, 68, 68, 0.45)',
                }}
              >
                <defs>
                  <linearGradient id={diskFillId} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#EF4444" stopOpacity={0.85} />
                    <stop offset="100%" stopColor="#991B1B" stopOpacity={0.35} />
                  </linearGradient>
                </defs>
                {[17, 34, 51].map((gy) => (
                  <line
                    key={gy}
                    x1={0}
                    y1={gy}
                    x2={196}
                    y2={gy}
                    stroke="rgba(248, 113, 113, 0.22)"
                    strokeWidth={0.8}
                  />
                ))}
                {[49, 98, 147].map((gx) => (
                  <line
                    key={gx}
                    x1={gx}
                    y1={0}
                    x2={gx}
                    y2={68}
                    stroke="rgba(248, 113, 113, 0.18)"
                    strokeWidth={0.8}
                  />
                ))}
                <path d={diskAreaPath} fill={`url(#${diskFillId})`} />
                <polyline
                  points={diskLinePoints}
                  fill="none"
                  stroke="#FF5252"
                  strokeWidth={2.4}
                  strokeLinejoin="round"
                />
              </svg>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontFamily: SERVIS_FONTS.mono,
                  fontSize: 8,
                  color: '#CBD5E1',
                }}
              >
                <span>HDD 5400 RPM</span>
                <span style={{ color: '#FCA5A5', fontWeight: 700 }}>420 ms</span>
              </div>
            </div>

            <div
              style={{
                flex: 1,
                borderRadius: 9,
                padding: '9px 10px',
                backgroundColor: 'rgba(12, 22, 32, 0.92)',
                border: `1.8px solid ${
                  ramFocus > 0.25 ? MOHEF_COLORS.heatOrange : 'rgba(249, 115, 22, 0.45)'
                }`,
                boxShadow:
                  ramFocus > 0.25
                    ? `0 0 18px rgba(249, 115, 22, ${(0.38 * pulse).toFixed(2)})`
                    : 'none',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                transform: `scale(${(1 + ramFocus * 0.025).toFixed(4)})`,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span
                  style={{
                    fontFamily: SERVIS_FONTS.mono,
                    fontSize: 9,
                    fontWeight: 700,
                    color: '#FED7AA',
                  }}
                >
                  Memory
                </span>
                <span
                  style={{
                    fontFamily: SERVIS_FONTS.mono,
                    fontSize: 8,
                    fontWeight: 700,
                    color: '#FFFFFF',
                    backgroundColor: MOHEF_COLORS.heatOrange,
                    padding: '1.5px 5px',
                    borderRadius: 3,
                  }}
                >
                  97%
                </span>
              </div>

              <div style={{ display: 'flex', alignItems: 'baseline', gap: 4 }}>
                <span
                  style={{
                    fontFamily: SERVIS_FONTS.heading,
                    fontSize: 24,
                    fontWeight: 800,
                    lineHeight: 1.1,
                    color: MOHEF_COLORS.heatAmber,
                  }}
                >
                  {ramGb.toFixed(1)}/4.0 GB
                </span>
              </div>

              <svg
                width="100%"
                height={68}
                viewBox="0 0 196 68"
                style={{
                  borderRadius: 5,
                  backgroundColor: 'rgba(40, 22, 10, 0.68)',
                  border: '1px solid rgba(249, 115, 22, 0.42)',
                }}
              >
                <defs>
                  <linearGradient id={ramFillId} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#F97316" stopOpacity={0.78} />
                    <stop offset="100%" stopColor="#9A3412" stopOpacity={0.28} />
                  </linearGradient>
                </defs>
                {[17, 34, 51].map((gy) => (
                  <line
                    key={gy}
                    x1={0}
                    y1={gy}
                    x2={196}
                    y2={gy}
                    stroke="rgba(251, 146, 60, 0.22)"
                    strokeWidth={0.8}
                  />
                ))}
                {[49, 98, 147].map((gx) => (
                  <line
                    key={gx}
                    x1={gx}
                    y1={0}
                    x2={gx}
                    y2={68}
                    stroke="rgba(251, 146, 60, 0.16)"
                    strokeWidth={0.8}
                  />
                ))}
                <path d={ramAreaPath} fill={`url(#${ramFillId})`} />
                <polyline
                  points={ramLinePoints}
                  fill="none"
                  stroke="#FB923C"
                  strokeWidth={2.4}
                  strokeLinejoin="round"
                />
              </svg>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontFamily: SERVIS_FONTS.mono,
                  fontSize: 8,
                  color: '#CBD5E1',
                }}
              >
                <span>Slots: 1 of 2</span>
                <span style={{ color: '#FDBA74', fontWeight: 700 }}>Avail: 0.1 GB</span>
              </div>
            </div>
          </div>

          <div
            style={{
              height: 30,
              borderRadius: 6,
              padding: '0 10px',
              backgroundColor: 'rgba(7, 20, 28, 0.92)',
              border: '1px solid rgba(96, 165, 250, 0.2)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              fontFamily: SERVIS_FONTS.mono,
              fontSize: 8.5,
              flexShrink: 0,
            }}
          >
            <span style={{ color: MOHEF_COLORS.blueIce }}>
              STATUS: <strong style={{ color: '#FCA5A5' }}>HDD 100% &amp; RAM PENUH</strong>
            </span>
            <span style={{ color: MOHEF_COLORS.heatAmber, fontWeight: 700 }}>
              REKOMENDASI: SSD + RAM
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
