import React from 'react';
import { Audio, Easing, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { SfxCue } from '../../lib/motion-craft';
import {
  AndroidPhoneFrame,
  DemoPdfBadge,
  DemoPhotoThumb,
  MacLaptopFrame,
} from './components/DeviceFrames';
import { SceneCanvas } from './components/SceneCanvas';
import { LINMOH_FONTS, LINMOH_PALETTE as P } from './theme';
import { LINMOH_VO } from './timeline';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

/**
 * Jam analog kecil TANPA angka waktu atau statistik apa pun.
 */
const MinimalAnalogClock: React.FC<{ progressDeg: number; stopped: boolean }> = ({
  progressDeg,
  stopped,
}) => {
  const minuteDeg = progressDeg;
  const hourDeg = progressDeg / 6;

  return (
    <div
      style={{
        width: 96,
        height: 96,
        borderRadius: '50%',
        backgroundColor: P.navySurface,
        border: `3px solid ${stopped ? P.orange : P.navyBorderStrong}`,
        boxShadow: stopped
          ? '0 0 24px rgba(249, 115, 22, 0.28)'
          : '0 10px 26px rgba(0, 0, 0, 0.4)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <svg width="84" height="84" viewBox="0 0 84 84" fill="none">
        {/* 12 penanda garis tipis, tanpa angka sama sekali */}
        {Array.from({ length: 12 }).map((_, i) => {
          const rad = (i * 30 * Math.PI) / 180;
          const x1 = 42 + Math.sin(rad) * 31;
          const y1 = 42 - Math.cos(rad) * 31;
          const x2 = 42 + Math.sin(rad) * 36;
          const y2 = 42 - Math.cos(rad) * 36;
          return (
            <line
              key={i}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={i % 3 === 0 ? P.offWhite : P.textSubtle}
              strokeWidth={i % 3 === 0 ? 2.6 : 1.5}
              strokeLinecap="round"
            />
          );
        })}

        {/* Jarum pendek */}
        <g transform={`rotate(${hourDeg} 42 42)`}>
          <line
            x1="42"
            y1="42"
            x2="42"
            y2="24"
            stroke={P.white}
            strokeWidth="4"
            strokeLinecap="round"
          />
        </g>

        {/* Jarum panjang */}
        <g transform={`rotate(${minuteDeg} 42 42)`}>
          <line
            x1="42"
            y1="42"
            x2="42"
            y2="14"
            stroke={P.orange}
            strokeWidth="3"
            strokeLinecap="round"
          />
        </g>

        <circle cx="42" cy="42" r="4" fill={P.white} />
      </svg>
    </div>
  );
};

/**
 * Scene 2 (3–9s):
 * Foto dan berkas yang sama bolak-balik lewat chat, jam kecil berjalan.
 * Gerakan cepat dan berulang, lalu berhenti.
 * JANGAN tampilkan angka waktu atau statistik apa pun.
 * Teks di layar: Hal kecil, berulang tiap hari
 */
export const Scene2Repetition: React.FC = () => {
  const frame = useCurrentFrame();

  // Gerak cepat dan berulang dari frame 8..154, melambat hingga berhenti total di frame 162
  const activeTime = interpolate(frame, [8, 152, 164], [0, 4.5, 4.72], {
    ...clamp,
    easing: Easing.out(Easing.quad),
  });
  const stopped = frame >= 162;

  // Siklus bolak-balik (0..1 -> kanan, 1..2 -> kiri, berulang)
  const pingPong = 0.5 - 0.5 * Math.cos(activeTime * Math.PI * 2);
  const travelX = interpolate(pingPong, [0, 1], [-230, 230]);
  const arcY = -Math.sin(pingPong * Math.PI) * 32;

  // Jam berjalan cepat saat siklus aktif lalu berhenti tepat di frame 162
  const clockDeg = interpolate(frame, [0, 154, 164], [20, 920, 945], {
    ...clamp,
    easing: Easing.out(Easing.quad),
  });

  // Jumlah pesan chat yang menumpuk di panel chat tengah (berhenti saat frame 162)
  const bubbleCycle = Math.min(4, Math.floor(activeTime) + 1);
  const pauseDim = interpolate(frame, [160, 174], [0, 1], clamp);

  return (
    <SceneCanvas headline="Hal kecil, berulang tiap hari">
      <Audio src={staticFile(LINMOH_VO.s2)} volume={1} />
      <SfxCue frame={18} sfx="tick-soft" volume={0.18} />
      <SfxCue frame={48} sfx="tick-soft" volume={0.18} />
      <SfxCue frame={78} sfx="tick-soft" volume={0.18} />
      <SfxCue frame={108} sfx="tick-soft" volume={0.18} />
      <SfxCue frame={138} sfx="tick-soft" volume={0.18} />
      <SfxCue frame={162} sfx="impact-soft" volume={0.22} />

      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingTop: 18,
          paddingBottom: 24,
        }}
      >
        {/* Baris atas: Jam analog kecil tanpa angka */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 20,
          }}
        >
          <MinimalAnalogClock progressDeg={clockDeg} stopped={stopped} />
          <div
            style={{
              padding: '12px 22px',
              borderRadius: 16,
              backgroundColor: stopped ? P.orangeSoft : P.navySurface,
              border: `2px solid ${stopped ? P.orange : P.navyBorder}`,
              fontFamily: LINMOH_FONTS.body,
              fontSize: 24,
              fontWeight: 700,
              color: stopped ? P.orangeBright : P.offWhite,
            }}
          >
            {stopped ? 'Terulang lagi, lagi, lagi...' : 'Unggah · Unduh · Simpan ulang'}
          </div>
        </div>

        {/* Baris tengah: HP & Mac dengan foto + berkas yang bolak-balik */}
        <div
          style={{
            position: 'relative',
            width: '100%',
            height: 410,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <AndroidPhoneFrame width={236} height={380} label="HP">
            <div
              style={{
                flex: 1,
                padding: 14,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                alignItems: 'center',
                gap: 10,
              }}
            >
              <div
                style={{
                  width: '100%',
                  padding: '8px 10px',
                  borderRadius: 12,
                  backgroundColor: P.navySurface,
                  border: `1px solid ${P.navyBorder}`,
                  fontFamily: LINMOH_FONTS.body,
                  fontSize: 13,
                  fontWeight: 700,
                  color: P.textMuted,
                  textAlign: 'center',
                }}
              >
                Chat Diri Sendiri
              </div>
              <DemoPhotoThumb width={174} height={116} />
              <div
                style={{
                  width: '100%',
                  padding: '8px 10px',
                  borderRadius: 10,
                  backgroundColor: P.navyElevated,
                  fontFamily: LINMOH_FONTS.mono,
                  fontSize: 11,
                  color: P.offWhite,
                  textAlign: 'center',
                }}
              >
                laporan-mingguan.pdf
              </div>
            </div>
          </AndroidPhoneFrame>

          <MacLaptopFrame width={356} screenHeight={250} windowTitle="Chat Web" label="Mac">
            <div
              style={{
                flex: 1,
                padding: 16,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                gap: 10,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  padding: 10,
                  borderRadius: 12,
                  backgroundColor: P.navySurface,
                  border: `1px solid ${P.navyBorder}`,
                }}
              >
                <DemoPhotoThumb width={76} height={54} />
                <div style={{ fontFamily: LINMOH_FONTS.body, fontSize: 13, color: P.offWhite, fontWeight: 700 }}>
                  Simpan ulang...
                </div>
              </div>
              <DemoPdfBadge compact />
            </div>
          </MacLaptopFrame>

          {/* Objek foto & berkas yang bergerak bolak-balik di jalur tengah */}
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: '46%',
              transform: `translate(-50%, -50%) translate3d(${travelX}px, ${arcY}px, 0) scale(${1 - pauseDim * 0.04})`,
              zIndex: 20,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 8,
            }}
          >
            <div
              style={{
                padding: '10px 14px',
                borderRadius: 16,
                backgroundColor: P.navyElevated,
                border: `2.5px solid ${stopped ? P.strike : P.orange}`,
                boxShadow: '0 16px 36px rgba(0, 0, 0, 0.55)',
                display: 'flex',
                alignItems: 'center',
                gap: 10,
              }}
            >
              <DemoPhotoThumb width={68} height={48} />
              <div
                style={{
                  padding: '8px 10px',
                  borderRadius: 10,
                  backgroundColor: P.white,
                  fontFamily: LINMOH_FONTS.mono,
                  fontSize: 12,
                  fontWeight: 800,
                  color: P.navyBg,
                }}
              >
                PDF
              </div>
            </div>
          </div>
        </div>

        {/* Panel jendela chat berulang di bawah (tanpa angka/jam/statistik) */}
        <div
          style={{
            width: '100%',
            padding: '20px 24px',
            borderRadius: 24,
            backgroundColor: P.navySurface,
            border: `2px solid ${stopped ? P.orangeBorder : P.navyBorder}`,
            display: 'flex',
            flexDirection: 'column',
            gap: 12,
            boxSizing: 'border-box',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingBottom: 10,
              borderBottom: `1px solid ${P.navyBorder}`,
            }}
          >
            <div style={{ fontFamily: LINMOH_FONTS.body, fontSize: 20, fontWeight: 700, color: P.offWhite }}>
              Obrolan · Diri Sendiri
            </div>
            <div
              style={{
                fontFamily: LINMOH_FONTS.body,
                fontSize: 16,
                fontWeight: 700,
                color: stopped ? P.orangeBright : P.textMuted,
              }}
            >
              {stopped ? 'Berhenti sebentar' : 'Kirim bolak-balik'}
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {[
              { side: 'right', text: 'Foto demo · kirim lagi' },
              { side: 'left', text: 'Unduh di Mac · buka chat lagi' },
              { side: 'right', text: 'laporan-mingguan.pdf · kirim balik' },
              { side: 'left', text: 'Cari ulang di riwayat obrolan' },
            ]
              .slice(0, bubbleCycle)
              .map((row, idx) => (
                <div
                  key={idx}
                  style={{
                    alignSelf: row.side === 'right' ? 'flex-end' : 'flex-start',
                    padding: '10px 18px',
                    borderRadius: 16,
                    backgroundColor: row.side === 'right' ? P.navyElevated : 'rgba(255, 255, 255, 0.08)',
                    border: `1.5px solid ${row.side === 'right' ? P.orangeBorder : P.navyBorder}`,
                    fontFamily: LINMOH_FONTS.body,
                    fontSize: 20,
                    fontWeight: 600,
                    color: P.offWhite,
                  }}
                >
                  {row.text}
                </div>
              ))}
          </div>
        </div>
      </div>
    </SceneCanvas>
  );
};
