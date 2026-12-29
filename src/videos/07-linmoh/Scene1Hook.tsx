import React from 'react';
import { Audio, Easing, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { SfxCue } from '../../lib/motion-craft';
import { AndroidPhoneFrame, DemoPhotoThumb, MacLaptopFrame } from './components/DeviceFrames';
import { SceneCanvas } from './components/SceneCanvas';
import { LINMOH_FONTS, LINMOH_PALETTE as P } from './theme';
import { LINMOH_VO } from './timeline';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

/**
 * Scene 1 (0–3s):
 * HP Android dan Mac berdampingan di tengah area aman.
 * Satu foto tertahan di HP.
 * Ikon chat ke diri sendiri dan kabel muncul sebentar lalu dicoret tipis.
 * Teks di layar: Masih kirim ke diri sendiri?
 */
export const Scene1Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const devicesIn = spring({
    frame,
    fps,
    config: { damping: 16, stiffness: 150 },
  });

  // Foto di HP mencoba berpindah sedikit ke kanan lalu tertahan kembali
  const stuckAttempt = Math.sin(interpolate(frame, [16, 48], [0, Math.PI * 2], clamp)) * 8;
  const stuckShake =
    frame >= 48 && frame <= 78
      ? Math.sin((frame - 48) * 1.1) * interpolate(frame, [48, 78], [4, 0], clamp)
      : 0;

  // Lencana ikon chat ke diri sendiri & kabel USB muncul sebentar lalu dicoret tipis
  const chatIn = spring({ frame: Math.max(0, frame - 14), fps, config: { damping: 15, stiffness: 180 } });
  const cableIn = spring({ frame: Math.max(0, frame - 24), fps, config: { damping: 15, stiffness: 180 } });

  const chatStrike = interpolate(frame, [42, 54], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const cableStrike = interpolate(frame, [52, 64], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });

  return (
    <SceneCanvas headline="Masih kirim ke diri sendiri?">
      <Audio src={staticFile(LINMOH_VO.s1)} volume={1} />
      <SfxCue frame={14} sfx="pop-in" volume={0.18} />
      <SfxCue frame={24} sfx="pop-in" volume={0.16} />
      <SfxCue frame={44} sfx="tick-soft" volume={0.22} />
      <SfxCue frame={54} sfx="tick-soft" volume={0.22} />

      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          gap: 54,
        }}
      >
        {/* HP Android dan Mac berdampingan di tengah area aman (lebar total <= 820px) */}
        <div
          style={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 24,
            opacity: devicesIn,
            transform: `translate3d(0, ${(1 - devicesIn) * 20}px, 0)`,
          }}
        >
          {/* HP Android dengan satu foto tertahan */}
          <AndroidPhoneFrame width={286} height={510} label="HP Android">
            <div
              style={{
                flex: 1,
                padding: '18px 16px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                alignItems: 'center',
                gap: 16,
              }}
            >
              <div
                style={{
                  fontFamily: LINMOH_FONTS.body,
                  fontSize: 15,
                  fontWeight: 700,
                  color: P.textMuted,
                  letterSpacing: 0.4,
                }}
              >
                Galeri
              </div>

              <div
                style={{
                  transform: `translate3d(${stuckAttempt + stuckShake}px, 0, 0)`,
                }}
              >
                <DemoPhotoThumb width={218} height={160} label="foto-demo.jpg" highlight />
              </div>

              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '8px 14px',
                  borderRadius: 999,
                  backgroundColor: P.orangeSoft,
                  border: `1.5px solid ${P.orangeBorder}`,
                }}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                  <rect x="5" y="11" width="14" height="10" rx="2.5" stroke={P.orangeBright} strokeWidth="2.2" />
                  <path d="M8 11V7.5a4 4 0 0 1 8 0V11" stroke={P.orangeBright} strokeWidth="2.2" strokeLinecap="round" />
                </svg>
                <span
                  style={{
                    fontFamily: LINMOH_FONTS.body,
                    fontSize: 15,
                    fontWeight: 700,
                    color: P.orangeBright,
                  }}
                >
                  Tertahan di HP
                </span>
              </div>
            </div>
          </AndroidPhoneFrame>

          {/* Panah putus-putus gagal pindah */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
            <svg width="64" height="28" viewBox="0 0 64 28" fill="none">
              <line
                x1="4"
                y1="14"
                x2="52"
                y2="14"
                stroke={P.navyBorderStrong}
                strokeWidth="3.5"
                strokeDasharray="7 7"
                strokeLinecap="round"
              />
              <path
                d="M46 6L56 14L46 22"
                stroke={P.navyBorderStrong}
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          {/* Mac kosong menunggu foto */}
          <MacLaptopFrame width={430} screenHeight={294} windowTitle="Finder" label="Mac">
            <div
              style={{
                flex: 1,
                padding: 24,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 14,
              }}
            >
              <div
                style={{
                  width: 240,
                  height: 156,
                  borderRadius: 18,
                  border: `2.5px dashed ${P.navyBorderStrong}`,
                  backgroundColor: 'rgba(16, 31, 59, 0.45)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 10,
                }}
              >
                <svg width="42" height="42" viewBox="0 0 24 24" fill="none">
                  <rect x="3" y="5" width="18" height="14" rx="3" stroke={P.textSubtle} strokeWidth="1.8" />
                  <circle cx="8.5" cy="10" r="1.5" fill={P.textSubtle} />
                  <path d="M5 17l4.5-4.5 3.5 3 2.5-2.5L19 17" stroke={P.textSubtle} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <div
                  style={{
                    fontFamily: LINMOH_FONTS.body,
                    fontSize: 16,
                    fontWeight: 600,
                    color: P.textSubtle,
                  }}
                >
                  Belum masuk di Mac
                </div>
              </div>
            </div>
          </MacLaptopFrame>
        </div>

        {/* Ikon Chat ke Diri Sendiri & Kabel USB muncul sebentar lalu dicoret tipis */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 32,
          }}
        >
          {/* Kartu Chat ke diri sendiri */}
          <div
            style={{
              position: 'relative',
              display: 'flex',
              alignItems: 'center',
              gap: 16,
              padding: '18px 26px',
              borderRadius: 20,
              backgroundColor: P.navySurface,
              border: `2px solid ${P.navyBorder}`,
              opacity: chatIn * (1 - chatStrike * 0.25),
              transform: `scale(${0.86 + 0.14 * chatIn})`,
            }}
          >
            <svg width="34" height="34" viewBox="0 0 24 24" fill="none">
              <path
                d="M20 11.5C20 15.64 16.42 19 12 19C10.55 19 9.18 18.63 8 18L4 19.5L5.2 15.8C4.44 14.56 4 13.08 4 11.5C4 7.36 7.58 4 12 4C16.42 4 20 7.36 20 11.5Z"
                stroke={P.offWhite}
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <circle cx="9.2" cy="11.5" r="1.2" fill={P.offWhite} />
              <circle cx="12" cy="11.5" r="1.2" fill={P.offWhite} />
              <circle cx="14.8" cy="11.5" r="1.2" fill={P.offWhite} />
            </svg>
            <div
              style={{
                fontFamily: LINMOH_FONTS.body,
                fontSize: 24,
                fontWeight: 700,
                color: P.offWhite,
              }}
            >
              Chat ke diri sendiri
            </div>

            {/* Garis coret tipis */}
            {chatStrike > 0 && (
              <svg
                width="100%"
                height="100%"
                viewBox="0 0 320 76"
                preserveAspectRatio="none"
                style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
              >
                <line
                  x1="14"
                  y1="62"
                  x2={14 + 292 * chatStrike}
                  y2={62 - 48 * chatStrike}
                  stroke={P.strike}
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />
              </svg>
            )}
          </div>

          {/* Kartu Kabel USB */}
          <div
            style={{
              position: 'relative',
              display: 'flex',
              alignItems: 'center',
              gap: 16,
              padding: '18px 26px',
              borderRadius: 20,
              backgroundColor: P.navySurface,
              border: `2px solid ${P.navyBorder}`,
              opacity: cableIn * (1 - cableStrike * 0.25),
              transform: `scale(${0.86 + 0.14 * cableIn})`,
            }}
          >
            <svg width="34" height="34" viewBox="0 0 24 24" fill="none">
              <path d="M12 4v13" stroke={P.offWhite} strokeWidth="2" strokeLinecap="round" />
              <path d="M9.5 6.5L12 4l2.5 2.5" stroke={P.offWhite} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M12 14L7.5 11.5V9.5" stroke={P.offWhite} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M12 12L16.5 9.5V8" stroke={P.offWhite} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx="7.5" cy="8.5" r="1.5" fill={P.offWhite} />
              <rect x="15.2" y="6.2" width="2.8" height="2.8" rx="0.6" fill={P.offWhite} />
              <circle cx="12" cy="18.5" r="2" fill={P.offWhite} />
            </svg>
            <div
              style={{
                fontFamily: LINMOH_FONTS.body,
                fontSize: 24,
                fontWeight: 700,
                color: P.offWhite,
              }}
            >
              Kabel data
            </div>

            {/* Garis coret tipis */}
            {cableStrike > 0 && (
              <svg
                width="100%"
                height="100%"
                viewBox="0 0 220 76"
                preserveAspectRatio="none"
                style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
              >
                <line
                  x1="14"
                  y1="62"
                  x2={14 + 192 * cableStrike}
                  y2={62 - 48 * cableStrike}
                  stroke={P.strike}
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />
              </svg>
            )}
          </div>
        </div>
      </div>
    </SceneCanvas>
  );
};
