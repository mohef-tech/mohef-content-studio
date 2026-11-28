import React, { useId } from 'react';
import { Easing, interpolate, useCurrentFrame } from 'remotion';
import { MOHEF_COLORS, SERVIS_FONTS } from '../constants';

export type LaptopScreenMode = 'frozen-os' | 'diagnostic-scan' | 'custom';

export interface LaptopRigProps {
  width?: number;
  screenMode: LaptopScreenMode;
  heatIntensity?: number;
  fanVibration?: number;
  loadingStutter?: number;
  diagnosticProgress?: number;
  cpuScanProgress?: number;
  storageScanProgress?: number;
  ambientTint?: 'warm' | 'cool';
  customScreenContent?: React.ReactNode;
  lidCloseProgress?: number;
  screenPower?: number;
}

const DESIGN_W = 800;
const DESIGN_H = 600;
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

/** Layar OS macet ("Not Responding" + ikon loading berputar tersendat) untuk bagian awal Scene 1. */
const FrozenOsScreen: React.FC<{
  frame: number;
  loadingStutter: number;
  heatIntensity: number;
}> = ({ frame, loadingStutter, heatIntensity }) => {
  // Putaran spinner tersendat secara sengaja (bergerak lalu macet sesaat) agar terasa lemot
  const cycle = Math.floor(frame / 18);
  const sub = frame % 18;
  const activeTurn = sub < 10 ? (sub / 10) * 145 : 145;
  const stutterDeg = loadingStutter > 0.05 ? cycle * 145 + activeTurn : frame * 9;

  // Dialog sedikit bergetar saat kipas/panas meningkat
  const dialogJitterX =
    loadingStutter > 0.4 ? Math.sin(frame * 1.9) * 1.1 * loadingStutter : 0;

  const showTempToast = heatIntensity > 0.35;
  const toastSlide = interpolate(heatIntensity, [0.35, 0.75], [24, 0], clamp);
  const toastOpacity = interpolate(heatIntensity, [0.35, 0.65], [0, 1], clamp);
  const pulse = 0.72 + 0.28 * Math.sin(frame * 0.38);

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        background: 'linear-gradient(155deg, #1A2F4E 0%, #101E33 60%, #0B1524 100%)',
        fontFamily: SERVIS_FONTS.body,
        overflow: 'hidden',
        userSelect: 'none',
      }}
    >
      {/* Ikon shortcut desktop kiri */}
      <div
        style={{
          position: 'absolute',
          top: 14,
          left: 14,
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
          opacity: 0.72,
        }}
      >
        {['Tugas', 'Bahan', 'PDF'].map((label, idx) => (
          <div
            key={label}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 3,
              width: 34,
            }}
          >
            <div
              style={{
                width: 22,
                height: 18,
                borderRadius: 3,
                backgroundColor: idx === 0 ? '#60A5FA' : idx === 1 ? '#FBBF24' : '#94A3B8',
                border: '1px solid rgba(255,255,255,0.25)',
              }}
            />
            <span style={{ fontSize: 7.5, color: '#E2E8F0', fontWeight: 600 }}>{label}</span>
          </div>
        ))}
      </div>

      {/* Jendela aplikasi kerja yang membeku */}
      <div
        style={{
          position: 'absolute',
          top: 18,
          left: 58,
          right: 24,
          bottom: 38,
          borderRadius: 8,
          backgroundColor: '#F8FAFC',
          border: '1.5px solid #475569',
          boxShadow: '0 10px 26px rgba(0, 0, 0, 0.45)',
          overflow: 'hidden',
          transform: `translate3d(${dialogJitterX.toFixed(2)}px, 0, 0)`,
        }}
      >
        {/* Title bar aplikasi Not Responding */}
        <div
          style={{
            height: 26,
            backgroundColor: '#E2E8F0',
            borderBottom: '1px solid #CBD5E1',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 10px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <div
              style={{
                width: 10,
                height: 10,
                borderRadius: 2,
                backgroundColor: MOHEF_COLORS.blue,
              }}
            />
            <span
              style={{
                fontSize: 10,
                fontWeight: 700,
                color: '#1E293B',
                letterSpacing: -0.1,
              }}
            >
              Dokumen_Kerja.docx (Not Responding)
            </span>
          </div>
          <div style={{ display: 'flex', gap: 5 }}>
            <div style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: '#94A3B8' }} />
            <div style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: '#94A3B8' }} />
            <div style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: '#EF4444' }} />
          </div>
        </div>

        {/* Konten dokumen buram (efek aplikasi hang) */}
        <div
          style={{
            padding: '14px 18px',
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
            opacity: 0.32,
          }}
        >
          <div style={{ width: '58%', height: 11, borderRadius: 3, backgroundColor: '#64748B' }} />
          <div style={{ width: '92%', height: 7, borderRadius: 2, backgroundColor: '#94A3B8' }} />
          <div style={{ width: '86%', height: 7, borderRadius: 2, backgroundColor: '#94A3B8' }} />
          <div style={{ width: '95%', height: 7, borderRadius: 2, backgroundColor: '#94A3B8' }} />
          <div style={{ width: '74%', height: 7, borderRadius: 2, backgroundColor: '#94A3B8' }} />
          <div style={{ height: 8 }} />
          <div style={{ width: '90%', height: 7, borderRadius: 2, backgroundColor: '#94A3B8' }} />
          <div style={{ width: '80%', height: 7, borderRadius: 2, backgroundColor: '#94A3B8' }} />
        </div>

        {/* Lapisan kabut putih khas OS macet */}
        <div
          style={{
            position: 'absolute',
            inset: '26px 0 0 0',
            backgroundColor: 'rgba(241, 245, 249, 0.56)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {/* Kotak dialog Not Responding + spinner tersendat */}
          <div
            style={{
              width: 286,
              padding: '14px 18px',
              borderRadius: 10,
              backgroundColor: '#FFFFFF',
              border: `2px solid ${heatIntensity > 0.4 ? MOHEF_COLORS.heatRed : '#334155'}`,
              boxShadow: '0 10px 28px rgba(15, 23, 42, 0.34)',
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              {/* Ikon loading berputar tersendat */}
              <svg width={34} height={34} viewBox="0 0 36 36" style={{ flexShrink: 0 }}>
                <circle
                  cx={18}
                  cy={18}
                  r={13}
                  fill="none"
                  stroke="#E2E8F0"
                  strokeWidth={4}
                />
                <circle
                  cx={18}
                  cy={18}
                  r={13}
                  fill="none"
                  stroke={heatIntensity > 0.45 ? MOHEF_COLORS.heatRed : MOHEF_COLORS.blue}
                  strokeWidth={4}
                  strokeLinecap="round"
                  strokeDasharray="28 56"
                  transform={`rotate(${stutterDeg.toFixed(1)} 18 18)`}
                />
              </svg>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <span
                  style={{
                    fontSize: 13.5,
                    fontWeight: 800,
                    color: '#0F172A',
                    lineHeight: 1.15,
                  }}
                >
                  Not Responding
                </span>
                <span
                  style={{
                    fontSize: 10,
                    fontWeight: 600,
                    color: '#475569',
                  }}
                >
                  Memuat aplikasi... tersendat
                </span>
              </div>
            </div>

            {/* Bilah progres macet di 18% */}
            <div
              style={{
                width: '100%',
                height: 7,
                borderRadius: 4,
                backgroundColor: '#E2E8F0',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  width: `${18 + (sub < 8 ? 1.5 : 0)}%`,
                  height: '100%',
                  backgroundColor:
                    heatIntensity > 0.45 ? MOHEF_COLORS.heatOrange : MOHEF_COLORS.blue,
                  borderRadius: 4,
                }}
              />
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                fontFamily: SERVIS_FONTS.mono,
                fontSize: 9.5,
                color: '#64748B',
              }}
            >
              <span>CPU 99% • DISK 100%</span>
              <span style={{ color: MOHEF_COLORS.heatRed, fontWeight: 700 }}>MACET</span>
            </div>
          </div>
        </div>
      </div>

      {/* Peringatan panas muncul di sudut kanan atas layar saat panas meningkat */}
      {showTempToast && (
        <div
          style={{
            position: 'absolute',
            top: 10,
            right: 12,
            padding: '6px 10px',
            borderRadius: 7,
            backgroundColor: 'rgba(185, 28, 28, 0.94)',
            border: '1px solid #FCA5A5',
            boxShadow: `0 6px 18px rgba(239, 68, 68, ${(0.45 * pulse).toFixed(2)})`,
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            opacity: toastOpacity,
            transform: `translate3d(0, ${(-toastSlide).toFixed(1)}px, 0)`,
          }}
        >
          <svg width={13} height={13} viewBox="0 0 16 16">
            <path d="M8 1.5 L15 14 H1 Z" fill="#FDE047" />
            <rect x={7.2} y={5.5} width={1.6} height={4.5} rx={0.8} fill="#7F1D1D" />
            <circle cx={8} cy={11.8} r={0.95} fill="#7F1D1D" />
          </svg>
          <span
            style={{
              fontFamily: SERVIS_FONTS.mono,
              fontSize: 9.5,
              fontWeight: 700,
              color: '#FFFFFF',
              letterSpacing: 0.2,
            }}
          >
            OVERHEAT 92°C
          </span>
        </div>
      )}

      {/* Taskbar bawah OS */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: 26,
          backgroundColor: 'rgba(9, 15, 25, 0.94)',
          borderTop: '1px solid rgba(148, 163, 184, 0.22)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 12px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div
            style={{
              width: 12,
              height: 12,
              borderRadius: 2.5,
              backgroundColor: MOHEF_COLORS.blueBright,
            }}
          />
          <div
            style={{
              padding: '2px 8px',
              borderRadius: 4,
              backgroundColor: 'rgba(239, 68, 68, 0.25)',
              borderBottom: '2px solid #EF4444',
              fontSize: 8.5,
              fontWeight: 700,
              color: '#FCA5A5',
            }}
          >
            Dokumen_Kerja
          </div>
        </div>
        <span
          style={{
            fontFamily: SERVIS_FONTS.mono,
            fontSize: 9,
            color: '#CBD5E1',
          }}
        >
          22:41
        </span>
      </div>
    </div>
  );
};

/** Layar Diagnosa Awal Mohef Tech untuk bagian akhir Scene 1 & sambungan Scene 2. */
const DiagnosticScanScreen: React.FC<{
  frame: number;
  diagnosticProgress: number;
  cpuScanProgress: number;
  storageScanProgress: number;
}> = ({ frame, diagnosticProgress, cpuScanProgress, storageScanProgress }) => {
  // Garis pemindai halus menyapu dari atas ke bawah secara kontinu
  const sweepY = ((frame * 3.6) % 320) - 24;
  const cpuTempVal = Math.round(
    interpolate(cpuScanProgress, [0, 1], [62, 91], {
      ...clamp,
      easing: Easing.out(Easing.cubic),
    })
  );
  const cpuBarPct = interpolate(cpuScanProgress, [0, 1], [38, 89], clamp);
  const storageScannedBlocks = Math.round(
    interpolate(storageScanProgress, [0, 1], [0, 16], clamp)
  );
  const overallPct = Math.round(interpolate(diagnosticProgress, [0, 1], [12, 68], clamp));

  // Bentuk gelombang sensor suhu real-time 30 FPS
  const thermalPoints = Array.from({ length: 18 }, (_, i) => {
    const x = i * 11.5;
    const base = cpuScanProgress > 0.1 ? 14 : 26;
    const wave =
      Math.sin(frame * 0.22 + i * 0.65) * (cpuScanProgress > 0.1 ? 5.5 : 2) +
      Math.cos(frame * 0.14 + i * 1.1) * 2.5;
    const y = Math.max(4, Math.min(34, base + wave));
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(' ');

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        background: `linear-gradient(160deg, ${MOHEF_COLORS.deepSurface} 0%, ${MOHEF_COLORS.darkBlue} 62%, #081D27 100%)`,
        fontFamily: SERVIS_FONTS.body,
        color: MOHEF_COLORS.white,
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Header UI Diagnosa Mohef Tech */}
      <div
        style={{
          height: 36,
          padding: '0 14px',
          backgroundColor: 'rgba(0, 86, 210, 0.28)',
          borderBottom: `1.5px solid ${MOHEF_COLORS.blue}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexShrink: 0,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <svg width={16} height={16} viewBox="0 0 20 20">
            <rect x={2} y={2} width={16} height={16} rx={4} fill={MOHEF_COLORS.blue} />
            <path
              d="M6 10.2 L8.8 13 L14.2 7.2"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth={2.2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span
            style={{
              fontFamily: SERVIS_FONTS.heading,
              fontSize: 12,
              fontWeight: 800,
              letterSpacing: 0.4,
              color: '#FFFFFF',
            }}
          >
            MOHEF TECH DIAGNOSTIC
          </span>
        </div>
        <span
          style={{
            fontFamily: SERVIS_FONTS.mono,
            fontSize: 9.5,
            fontWeight: 700,
            color: MOHEF_COLORS.blueIce,
            padding: '2px 7px',
            borderRadius: 4,
            backgroundColor: 'rgba(0, 86, 210, 0.45)',
          }}
        >
          MEMINDAI SISTEM
        </span>
      </div>

      {/* Dua Panel Telemetri Utama: Suhu Prosesor & Kesehatan Penyimpanan */}
      <div
        style={{
          flex: 1,
          padding: '14px 14px 10px',
          display: 'flex',
          gap: 12,
        }}
      >
        {/* Kolom Kiri: Suhu Prosesor */}
        <div
          style={{
            flex: 1,
            borderRadius: 10,
            padding: '11px 12px',
            backgroundColor: 'rgba(7, 22, 30, 0.85)',
            border: `1.5px solid ${
              cpuScanProgress > 0.15 ? MOHEF_COLORS.heatOrange : 'rgba(96, 165, 250, 0.28)'
            }`,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span
              style={{
                fontFamily: SERVIS_FONTS.mono,
                fontSize: 9.5,
                fontWeight: 700,
                color: MOHEF_COLORS.blueIce,
                letterSpacing: 0.3,
              }}
            >
              SUHU PROSESOR
            </span>
            <span
              style={{
                fontFamily: SERVIS_FONTS.mono,
                fontSize: 9,
                fontWeight: 700,
                color: cpuScanProgress > 0.4 ? '#FCA5A5' : '#93C5FD',
              }}
            >
              {cpuScanProgress > 0.55 ? 'TINGGI' : cpuScanProgress > 0.05 ? 'CEK...' : 'SIAP'}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginTop: 2 }}>
            <span
              style={{
                fontFamily: SERVIS_FONTS.heading,
                fontSize: 34,
                fontWeight: 800,
                lineHeight: 1,
                color: cpuScanProgress > 0.45 ? MOHEF_COLORS.heatOrange : '#FFFFFF',
              }}
            >
              {cpuScanProgress > 0.02 ? `${cpuTempVal}°C` : '--°C'}
            </span>
            <span style={{ fontSize: 10, color: MOHEF_COLORS.muted, fontWeight: 600 }}>
              CPU CORE
            </span>
          </div>

          {/* Grafik gelombang termal live */}
          <svg width="100%" height={38} viewBox="0 0 200 38" style={{ overflow: 'visible' }}>
            <line
              x1={0}
              y1={14}
              x2={200}
              y2={14}
              stroke="rgba(239, 68, 68, 0.35)"
              strokeDasharray="4 4"
              strokeWidth={1}
            />
            <polyline
              points={thermalPoints}
              fill="none"
              stroke={cpuScanProgress > 0.35 ? MOHEF_COLORS.heatOrange : MOHEF_COLORS.blueSky}
              strokeWidth={2.4}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>

          {/* Bar suhu */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <div
              style={{
                width: '100%',
                height: 7,
                borderRadius: 4,
                backgroundColor: 'rgba(148, 163, 184, 0.2)',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  width: `${cpuScanProgress > 0.02 ? cpuBarPct.toFixed(1) : 12}%`,
                  height: '100%',
                  borderRadius: 4,
                  background: `linear-gradient(90deg, ${MOHEF_COLORS.blueBright} 0%, ${MOHEF_COLORS.heatOrange} 65%, ${MOHEF_COLORS.heatRed} 100%)`,
                }}
              />
            </div>
            <span style={{ fontSize: 9, color: MOHEF_COLORS.muted, fontWeight: 600 }}>
              Sensor heatsink &amp; putaran kipas
            </span>
          </div>
        </div>

        {/* Kolom Kanan: Kesehatan Penyimpanan */}
        <div
          style={{
            flex: 1,
            borderRadius: 10,
            padding: '11px 12px',
            backgroundColor: 'rgba(7, 22, 30, 0.85)',
            border: `1.5px solid ${
              storageScanProgress > 0.15 ? MOHEF_COLORS.blueBright : 'rgba(96, 165, 250, 0.28)'
            }`,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span
              style={{
                fontFamily: SERVIS_FONTS.mono,
                fontSize: 9.5,
                fontWeight: 700,
                color: MOHEF_COLORS.blueIce,
                letterSpacing: 0.3,
              }}
            >
              PENYIMPANAN
            </span>
            <span
              style={{
                fontFamily: SERVIS_FONTS.mono,
                fontSize: 9,
                fontWeight: 700,
                color: storageScanProgress > 0.5 ? MOHEF_COLORS.heatAmber : '#93C5FD',
              }}
            >
              {storageScanProgress > 0.65
                ? 'LAMBAT'
                : storageScanProgress > 0.05
                ? 'MEMINDAI'
                : 'ANTRI'}
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 2, marginTop: 2 }}>
            <span
              style={{
                fontFamily: SERVIS_FONTS.heading,
                fontSize: 20,
                fontWeight: 800,
                color: '#FFFFFF',
                lineHeight: 1.15,
              }}
            >
              {storageScanProgress > 0.2 ? 'S.M.A.R.T Cek' : 'Menunggu...'}
            </span>
            <span style={{ fontSize: 9.5, color: MOHEF_COLORS.muted, fontWeight: 600 }}>
              {storageScanProgress > 0.45 ? 'Uji baca-tulis & sektor drive' : 'Deteksi antarmuka'}
            </span>
          </div>

          {/* Grid blok sektor penyimpanan yang dipindai bertahap */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(8, 1fr)',
              gap: 4,
              marginTop: 4,
            }}
          >
            {Array.from({ length: 16 }, (_, idx) => {
              const scanned = idx < storageScannedBlocks;
              const isSlowSector = idx === 6 || idx === 11 || idx === 14;
              const isActiveCursor = idx === storageScannedBlocks && storageScanProgress > 0.02 && storageScanProgress < 0.99;
              const bg = isActiveCursor
                ? '#FFFFFF'
                : !scanned
                ? 'rgba(148, 163, 184, 0.16)'
                : isSlowSector
                ? MOHEF_COLORS.heatAmber
                : MOHEF_COLORS.blueBright;

              return (
                <div
                  key={idx}
                  style={{
                    height: 15,
                    borderRadius: 3,
                    backgroundColor: bg,
                    border: scanned
                      ? '1px solid rgba(255,255,255,0.22)'
                      : '1px solid rgba(148,163,184,0.12)',
                  }}
                />
              );
            })}
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              fontFamily: SERVIS_FONTS.mono,
              fontSize: 9,
              color: MOHEF_COLORS.blueIce,
            }}
          >
            <span>SEKTOR: {storageScannedBlocks}/16</span>
            <span>{storageScanProgress > 0.65 ? 'PERLU OPTIMASI' : 'SCANNING'}</span>
          </div>
        </div>
      </div>

      {/* Footer status scan menyeluruh */}
      <div
        style={{
          height: 36,
          padding: '0 14px',
          backgroundColor: 'rgba(6, 18, 25, 0.92)',
          borderTop: '1px solid rgba(96, 165, 250, 0.22)',
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          flexShrink: 0,
        }}
      >
        <span
          style={{
            fontFamily: SERVIS_FONTS.mono,
            fontSize: 9.5,
            fontWeight: 700,
            color: MOHEF_COLORS.blueIce,
            whiteSpace: 'nowrap',
          }}
        >
          DIAGNOSA HARDWARE
        </span>
        <div
          style={{
            flex: 1,
            height: 6,
            borderRadius: 3,
            backgroundColor: 'rgba(148, 163, 184, 0.2)',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              width: `${overallPct}%`,
              height: '100%',
              borderRadius: 3,
              backgroundColor: MOHEF_COLORS.blueBright,
            }}
          />
        </div>
        <span
          style={{
            fontFamily: SERVIS_FONTS.mono,
            fontSize: 10,
            fontWeight: 700,
            color: '#FFFFFF',
            width: 34,
            textAlign: 'right',
          }}
        >
          {overallPct}%
        </span>
      </div>

      {/* Garis sapuan scanner laser halus */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: sweepY,
          height: 26,
          pointerEvents: 'none',
          background:
            'linear-gradient(180deg, rgba(0, 86, 210, 0) 0%, rgba(56, 189, 248, 0.22) 82%, rgba(186, 230, 253, 0.72) 100%)',
        }}
      />
    </div>
  );
};

export const LaptopRig: React.FC<LaptopRigProps> = ({
  width = 760,
  screenMode,
  heatIntensity = 0,
  fanVibration = 0,
  loadingStutter = 0,
  diagnosticProgress = 0,
  cpuScanProgress = 0,
  storageScanProgress = 0,
  ambientTint = 'cool',
  customScreenContent,
  lidCloseProgress = 0,
  screenPower = 1,
}) => {
  const frame = useCurrentFrame();
  const uid = useId().replace(/:/g, '');
  const lidOuterGradId = `${uid}-lidOuterGrad`;
  const deckGradId = `${uid}-deckGrad`;
  const frontLipGradId = `${uid}-frontLipGrad`;
  const keyboardHeatGlowId = `${uid}-keyboardHeatGlow`;
  const ventHeatGlowId = `${uid}-ventHeatGlow`;
  const heatWaveGradId = `${uid}-heatWaveGrad`;
  const lidOuterFoldGradId = `${uid}-lidOuterFoldGrad`;
  const scale = width / DESIGN_W;
  const height = DESIGN_H * scale;
  const clampedLid = Math.min(1, Math.max(0, lidCloseProgress));
  const clampedPower = Math.min(1, Math.max(0, screenPower));
  const openLidRotateDeg = interpolate(clampedLid, [0, 0.72], [0, -78], {
    ...clamp,
    easing: Easing.in(Easing.cubic),
  });
  const openLidOpacity = interpolate(clampedLid, [0.56, 0.72], [1, 0], clamp);
  const closedLidT = interpolate(clampedLid, [0.5, 1], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const closedFrontY = interpolate(closedLidT, [0, 1], [414, 558], clamp);
  const closedFrontLeftX = interpolate(closedLidT, [0, 1], [104, 36], clamp);
  const closedFrontRightX = interpolate(closedLidT, [0, 1], [696, 764], clamp);
  const lidBackLiftY = interpolate(closedLidT, [0, 1], [-18, 0], clamp);

  // Mikro-getaran kipas berisik 30 FPS (halus namun terasa mekanis)
  const vibX = Math.sin(frame * 2.85) * 2.4 * fanVibration;
  const vibY = Math.cos(frame * 3.4) * 1.3 * fanVibration;
  const heatPulse = 0.8 + 0.2 * Math.sin(frame * 0.26);

  // Gelombang udara panas naik kontinu dari celah keyboard & ventilasi samping
  const heatWaves = [
    { baseX: 84, baseY: 468, height: 150, speed: 0.022, phase: 0.0, amp: 10 },
    { baseX: 60, baseY: 486, height: 125, speed: 0.025, phase: 0.45, amp: 8 },
    { baseX: 716, baseY: 468, height: 150, speed: 0.023, phase: 0.2, amp: 10 },
    { baseX: 740, baseY: 486, height: 125, speed: 0.026, phase: 0.7, amp: 8 },
    { baseX: 305, baseY: 432, height: 130, speed: 0.02, phase: 0.15, amp: 11 },
    { baseX: 400, baseY: 428, height: 145, speed: 0.024, phase: 0.52, amp: 12 },
    { baseX: 495, baseY: 432, height: 130, speed: 0.021, phase: 0.82, amp: 11 },
  ];

  // Baris tombol keyboard perspektif (5 baris)
  const keyRows = [
    { y: 426, h: 9.5, count: 14, leftX: 158, rightX: 642 },
    { y: 439, h: 10.5, count: 14, leftX: 150, rightX: 650 },
    { y: 453, h: 11, count: 13, leftX: 142, rightX: 658 },
    { y: 467.5, h: 11.5, count: 12, leftX: 134, rightX: 666 },
    { y: 482.5, h: 11.5, count: 9, leftX: 126, rightX: 674 },
  ];

  const rimHighlight = ambientTint === 'warm' ? '#FDE6B8' : '#7DD3FC';

  return (
    <div
      style={{
        position: 'relative',
        width,
        height,
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: DESIGN_W,
          height: DESIGN_H,
          transformOrigin: '0 0',
          transform: `scale(${scale.toFixed(4)}) translate3d(${vibX.toFixed(2)}px, ${vibY.toFixed(2)}px, 0)`,
        }}
      >
        <svg
          width={DESIGN_W}
          height={DESIGN_H}
          viewBox="0 0 800 600"
          style={{ position: 'absolute', inset: 0, overflow: 'visible' }}
        >
          <defs>
            <linearGradient id={lidOuterGradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#353B46" />
              <stop offset="100%" stopColor="#1A1E25" />
            </linearGradient>
            <linearGradient id={deckGradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#343A45" />
              <stop offset="55%" stopColor="#262B34" />
              <stop offset="100%" stopColor="#1B1F26" />
            </linearGradient>
            <linearGradient id={frontLipGradId} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#181C22" />
              <stop offset="18%" stopColor="#353B46" />
              <stop offset="50%" stopColor="#2A303A" />
              <stop offset="82%" stopColor="#353B46" />
              <stop offset="100%" stopColor="#15181E" />
            </linearGradient>
            <radialGradient id={keyboardHeatGlowId} cx="50%" cy="46%" r="52%">
              <stop offset="0%" stopColor="#FF3B1F" stopOpacity={0.95} />
              <stop offset="48%" stopColor="#F97316" stopOpacity={0.62} />
              <stop offset="100%" stopColor="#EF4444" stopOpacity={0} />
            </radialGradient>
            <radialGradient id={ventHeatGlowId} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FF4D2E" stopOpacity={0.9} />
              <stop offset="55%" stopColor="#F97316" stopOpacity={0.42} />
              <stop offset="100%" stopColor="#EF4444" stopOpacity={0} />
            </radialGradient>
            <linearGradient id={heatWaveGradId} x1="0" y1="1" x2="0" y2="0">
              <stop offset="0%" stopColor="#EF4444" stopOpacity={0.85} />
              <stop offset="45%" stopColor="#F97316" stopOpacity={0.55} />
              <stop offset="100%" stopColor="#FBBF24" stopOpacity={0} />
            </linearGradient>
          </defs>

          <ellipse cx={400} cy={584} rx={388} ry={22} fill="rgba(0, 0, 0, 0.48)" />
          <ellipse cx={400} cy={580} rx={346} ry={12} fill="rgba(0, 0, 0, 0.56)" />

          {heatIntensity > 0.01 && (
            <g opacity={(heatIntensity * heatPulse).toFixed(3)}>
              <ellipse cx={82} cy={476} rx={72} ry={46} fill={`url(#${ventHeatGlowId})`} />
              <ellipse cx={718} cy={476} rx={72} ry={46} fill={`url(#${ventHeatGlowId})`} />
            </g>
          )}

          {/* Gelombang akustik kipas berisik dari ventilasi kiri & kanan */}
          {fanVibration > 0.05 && (
            <g opacity={(fanVibration * 0.85).toFixed(3)}>
              {[0, 1, 2].map((ring) => {
                const t = ((frame * 0.08 + ring * 0.33) % 1);
                const rOffset = 14 + t * 52;
                const arcAlpha = (1 - t) * 0.9;
                return (
                  <g key={ring} opacity={arcAlpha.toFixed(3)}>
                    <path
                      d={`M ${62 - rOffset} ${444 - rOffset * 0.25} Q ${46 - rOffset * 1.15} 472 ${66 - rOffset} ${500 + rOffset * 0.25}`}
                      fill="none"
                      stroke={MOHEF_COLORS.heatAmber}
                      strokeWidth={3.2 - t * 1.4}
                      strokeLinecap="round"
                    />
                    <path
                      d={`M ${738 + rOffset} ${444 - rOffset * 0.25} Q ${754 + rOffset * 1.15} 472 ${734 + rOffset} ${500 + rOffset * 0.25}`}
                      fill="none"
                      stroke={MOHEF_COLORS.heatAmber}
                      strokeWidth={3.2 - t * 1.4}
                      strokeLinecap="round"
                    />
                  </g>
                );
              })}
            </g>
          )}

          <rect
            x={184}
            y={390}
            width={432}
            height={18}
            rx={5}
            fill="#14181F"
            stroke="#323946"
            strokeWidth={1.2}
          />

          <path
            d="M 108 404 L 692 404 L 764 558 L 36 558 Z"
            fill={`url(#${deckGradId})`}
            stroke="#495262"
            strokeWidth={1.8}
            strokeLinejoin="round"
          />

          <path
            d="M 692 404 L 698 406 L 770 558 L 762 576 L 758 577 L 764 558 Z"
            fill="#171B22"
            stroke="#2C3340"
            strokeWidth={1.1}
            strokeLinejoin="round"
          />

          <path
            d="M 744 515 L 754 536 L 759 538 L 749 517 Z"
            fill="#070A0F"
            stroke="#475569"
            strokeWidth={1.1}
            strokeLinejoin="round"
          />
          <line
            x1={747}
            y1={518}
            x2={755}
            y2={535}
            stroke={MOHEF_COLORS.blueBright}
            strokeWidth={1.7}
            strokeLinecap="round"
            opacity={0.78}
          />

          <path
            d="M 36 558 L 764 558 L 758 577 Q 755 583 746 583 L 54 583 Q 45 583 42 577 Z"
            fill={`url(#${frontLipGradId})`}
            stroke="#101318"
            strokeWidth={1.5}
          />
          <path
            d="M 352 558 L 448 558 L 442 567 Q 400 570 358 567 Z"
            fill="#12161C"
          />
          <rect
            x={692}
            y={567}
            width={16}
            height={3.2}
            rx={1.6}
            opacity={clampedPower > 0.15 ? 1 : 0.15}
            fill={
              clampedPower <= 0.15
                ? '#334155'
                : heatIntensity > 0.45
                ? MOHEF_COLORS.heatOrange
                : screenMode === 'diagnostic-scan'
                ? MOHEF_COLORS.blueBright
                : '#E2E8F0'
            }
          />

          {/* Ventilasi samping kiri & kanan (berpendar merah saat panas) */}
          {[0, 1, 2, 3, 4].map((slot) => {
            const y0 = 432 + slot * 15;
            const leftX = 95 - slot * 6.5;
            const rightX = 705 + slot * 6.5;
            const ventFill =
              heatIntensity > 0.08
                ? `rgba(255, ${Math.round(118 - heatIntensity * 68)}, 36, ${(
                    0.35 +
                    heatIntensity * 0.65 * heatPulse
                  ).toFixed(2)})`
                : '#0F131A';
            return (
              <g key={slot}>
                <line
                  x1={leftX}
                  y1={y0}
                  x2={leftX + 12}
                  y2={y0 + 3}
                  stroke={ventFill}
                  strokeWidth={5.2}
                  strokeLinecap="round"
                />
                <line
                  x1={rightX}
                  y1={y0}
                  x2={rightX - 12}
                  y2={y0 + 3}
                  stroke={ventFill}
                  strokeWidth={5.2}
                  strokeLinecap="round"
                />
              </g>
            );
          })}

          {/* Cekungan keyboard */}
          <path
            d="M 146 420 L 654 420 L 686 500 L 114 500 Z"
            fill="#101318"
            stroke="#1F252F"
            strokeWidth={1.5}
          />

          {heatIntensity > 0.01 && (
            <path
              d="M 148 422 L 652 422 L 684 498 L 116 498 Z"
              fill={`url(#${keyboardHeatGlowId})`}
              opacity={(heatIntensity * 0.96 * heatPulse).toFixed(3)}
            />
          )}

          {/* Deretan tuts keyboard (ada celah rapi sehingga pendar panas merah terlihat menembus) */}
          {keyRows.map((row, rowIdx) => {
            const span = row.rightX - row.leftX;
            const gap = 4.6;
            const totalGap = gap * (row.count - 1);
            const keyW = (span - totalGap) / row.count;

            return (
              <g key={rowIdx}>
                {Array.from({ length: row.count }, (_, colIdx) => {
                  const isSpacebar = rowIdx === 4 && colIdx === 4;
                  const x = row.leftX + colIdx * (keyW + gap);
                  const w = isSpacebar ? keyW * 1.45 : keyW;
                  const drawX = isSpacebar ? x - keyW * 0.22 : x;
                  if (rowIdx === 4 && (colIdx === 3 || colIdx === 5)) {
                    return null;
                  }
                  return (
                    <rect
                      key={colIdx}
                      x={drawX}
                      y={row.y}
                      width={w}
                      height={row.h}
                      rx={2.5}
                      fill="#222730"
                      stroke={
                        heatIntensity > 0.2
                          ? `rgba(255, 112, 67, ${(heatIntensity * 0.55).toFixed(2)})`
                          : '#343B47'
                      }
                      strokeWidth={0.9}
                    />
                  );
                })}
              </g>
            );
          })}

          {/* Trackpad kaca */}
          <path
            d="M 312 509 L 488 509 L 500 547 L 300 547 Z"
            fill="#1D222B"
            stroke="#3A4250"
            strokeWidth={1.4}
          />
          <path
            d="M 322 512 L 478 512"
            stroke={rimHighlight}
            strokeOpacity={0.2}
            strokeWidth={1.2}
          />

          {closedLidT > 0.005 && (
            <g opacity={Math.min(1, closedLidT * 2.4).toFixed(3)}>
              <path
                d={`M 108 ${(402 + lidBackLiftY).toFixed(1)} L 692 ${(402 + lidBackLiftY).toFixed(1)} L ${closedFrontRightX.toFixed(1)} ${closedFrontY.toFixed(1)} L ${closedFrontLeftX.toFixed(1)} ${closedFrontY.toFixed(1)} Z`}
                fill={`url(#${lidOuterGradId})`}
                stroke="#4B5565"
                strokeWidth={2}
                strokeLinejoin="round"
              />
              <path
                d={`M ${closedFrontLeftX.toFixed(1)} ${closedFrontY.toFixed(1)} L ${closedFrontRightX.toFixed(1)} ${closedFrontY.toFixed(1)} L ${(closedFrontRightX - 3).toFixed(1)} ${(closedFrontY + 9).toFixed(1)} L ${(closedFrontLeftX + 3).toFixed(1)} ${(closedFrontY + 9).toFixed(1)} Z`}
                fill="#1D222B"
                stroke="#39414E"
                strokeWidth={1.2}
              />
              <ellipse
                cx={400}
                cy={(402 + closedFrontY) / 2}
                rx={28}
                ry={Math.max(4, (closedFrontY - 402) * 0.12)}
                fill="none"
                stroke="#64748B"
                strokeWidth={1.6}
                opacity={0.45}
              />
            </g>
          )}
        </svg>

        {openLidOpacity > 0.01 && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              transformOrigin: '400px 398px',
              transform:
                clampedLid > 0.001
                  ? `perspective(1050px) rotateX(${openLidRotateDeg.toFixed(2)}deg)`
                  : 'none',
              opacity: openLidOpacity,
              pointerEvents: 'none',
            }}
          >
            <svg
              width={DESIGN_W}
              height={DESIGN_H}
              viewBox="0 0 800 600"
              style={{ position: 'absolute', inset: 0, overflow: 'visible' }}
            >
              <defs>
                <linearGradient id={lidOuterFoldGradId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#353B46" />
                  <stop offset="100%" stopColor="#1A1E25" />
                </linearGradient>
              </defs>
              <rect
                x={108}
                y={18}
                width={584}
                height={380}
                rx={20}
                fill={`url(#${lidOuterFoldGradId})`}
                stroke="#464E5C"
                strokeWidth={2}
              />
              <path
                d="M 128 20 L 672 20"
                stroke={rimHighlight}
                strokeOpacity={0.42}
                strokeWidth={2.2}
                strokeLinecap="round"
              />
              <rect
                x={120}
                y={30}
                width={560}
                height={354}
                rx={11}
                fill="#0A0E14"
                stroke="#1F2530"
                strokeWidth={1.5}
              />
              <circle cx={400} cy={42} r={3.6} fill="#1E293B" stroke="#334155" strokeWidth={1} />
              <circle
                cx={400}
                cy={42}
                r={1.4}
                fill="#38BDF8"
                opacity={(0.75 * clampedPower).toFixed(2)}
              />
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
                boxShadow:
                  clampedPower < 0.05
                    ? 'none'
                    : screenMode === 'diagnostic-scan'
                    ? `0 0 28px rgba(0, 86, 210, ${(0.35 * clampedPower).toFixed(2)})`
                    : heatIntensity > 0.3
                    ? `0 0 24px rgba(239, 68, 68, ${(0.25 * heatIntensity * clampedPower).toFixed(2)})`
                    : `0 0 18px rgba(56, 189, 248, ${(0.16 * clampedPower).toFixed(2)})`,
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  opacity: clampedPower,
                  filter: clampedPower < 0.99 ? `brightness(${(0.2 + clampedPower * 0.8).toFixed(2)})` : 'none',
                }}
              >
                {screenMode === 'frozen-os' && (
                  <FrozenOsScreen
                    frame={frame}
                    loadingStutter={loadingStutter}
                    heatIntensity={heatIntensity}
                  />
                )}
                {screenMode === 'diagnostic-scan' && (
                  <DiagnosticScanScreen
                    frame={frame}
                    diagnosticProgress={diagnosticProgress}
                    cpuScanProgress={cpuScanProgress}
                    storageScanProgress={storageScanProgress}
                  />
                )}
                {screenMode === 'custom' && customScreenContent}
              </div>

              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  pointerEvents: 'none',
                  background:
                    'linear-gradient(122deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0) 42%)',
                }}
              />
            </div>
          </div>
        )}

        {/* Gelombang Udara Panas (SVG Overlay di atas keyboard & ventilasi samping) */}
        {heatIntensity > 0.02 && (
          <svg
            width={DESIGN_W}
            height={DESIGN_H}
            viewBox="0 0 800 600"
            style={{
              position: 'absolute',
              inset: 0,
              overflow: 'visible',
              pointerEvents: 'none',
            }}
          >
            {heatWaves.map((wave, idx) => {
              const progress = (frame * wave.speed + wave.phase) % 1;
              const riseY = wave.baseY - progress * wave.height;
              const alpha =
                Math.sin(progress * Math.PI) * heatIntensity * 0.88;
              const sway = Math.sin(frame * 0.16 + idx * 1.4) * wave.amp;
              const sway2 = Math.cos(frame * 0.14 + idx * 1.9) * wave.amp;

              return (
                <g key={idx}>
                  <path
                    d={`M ${wave.baseX} ${riseY + 48} C ${wave.baseX + sway} ${riseY + 28}, ${wave.baseX - sway2} ${riseY + 12}, ${wave.baseX + sway * 0.6} ${riseY - 18}`}
                    fill="none"
                    stroke="#FF5A36"
                    strokeWidth={13}
                    strokeLinecap="round"
                    opacity={(alpha * 0.28).toFixed(3)}
                  />
                  <path
                    d={`M ${wave.baseX} ${riseY + 48} C ${wave.baseX + sway} ${riseY + 28}, ${wave.baseX - sway2} ${riseY + 12}, ${wave.baseX + sway * 0.6} ${riseY - 18}`}
                    fill="none"
                    stroke={`url(#${heatWaveGradId})`}
                    strokeWidth={5.6}
                    strokeLinecap="round"
                    opacity={Math.min(1, alpha * 1.15).toFixed(3)}
                  />
                </g>
              );
            })}
          </svg>
        )}
      </div>
    </div>
  );
};
