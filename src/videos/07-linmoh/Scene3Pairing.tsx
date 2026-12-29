import React from 'react';
import { Audio, Easing, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { SfxCue } from '../../lib/motion-craft';
import { AnimatedHand } from './components/AnimatedHand';
import {
  AndroidPhoneFrame,
  DeterministicQrCode,
  LinMohAppHeader,
  MacLaptopFrame,
} from './components/DeviceFrames';
import { LinMohLogo } from './components/LinMohLogo';
import { SceneCanvas } from './components/SceneCanvas';
import { LINMOH_FONTS, LINMOH_PALETTE as P } from './theme';
import { LINMOH_VO } from './timeline';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

const SAS_CODE = '482 · 917';

/**
 * Scene 3 (9–17s):
 * Tampilan satu layar linMoh yang simpel dengan logo dua modul putih disambung klip oranye di atas navy gelap.
 * QR di Mac dipindai dari HP.
 * Kode SAS contoh yang sama muncul di dua layar, lalu tanda cocok.
 * Tangan animasi hanya saat scan, lalu hilang.
 * Teks di layar: Scan QR. Tanpa login akun.
 */
export const Scene3Pairing: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Sinkron VO:
  // "Kami lagi bangun dan uji lin-moh." (f=3..56)
  // "Pairing Mek dan Android cukup scan kiu-ar" (f=81..136)
  // "dan cocokkan kode es-a-es, tanpa login akun." (f=141..219)
  const introIn = spring({ frame, fps, config: { damping: 16, stiffness: 160 } });

  const isScanning = frame >= 84 && frame < 140;
  const sasVisible = frame >= 140;
  const matched = frame >= 168;

  const scanBeamY = interpolate((frame - 84) % 28, [0, 14, 28], [8, 128, 8], clamp);
  const sasIn = spring({
    frame: Math.max(0, frame - 140),
    fps,
    config: { damping: 14, stiffness: 170 },
  });
  const matchIn = spring({
    frame: Math.max(0, frame - 168),
    fps,
    config: { damping: 13, stiffness: 190 },
  });
  const noLoginIn = spring({
    frame: Math.max(0, frame - 186),
    fps,
    config: { damping: 15, stiffness: 175 },
  });

  // Gerak HP mendekat halus saat memindai QR, lalu kembali tenang
  const scanLift =
    interpolate(frame, [82, 98], [0, -14], { ...clamp, easing: Easing.out(Easing.cubic) }) +
    interpolate(frame, [132, 144], [0, 14], { ...clamp, easing: Easing.inOut(Easing.cubic) });

  return (
    <SceneCanvas headline="Scan QR. Tanpa login akun.">
      <Audio src={staticFile(LINMOH_VO.s3)} volume={1} />
      <SfxCue frame={10} sfx="pop-in" volume={0.18} />
      <SfxCue frame={88} sfx="click-soft" volume={0.2} />
      <SfxCue frame={140} sfx="data-reveal" volume={0.22} />
      <SfxCue frame={168} sfx="confirm-chime" volume={0.26} />

      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingTop: 4,
          paddingBottom: 14,
          opacity: introIn,
        }}
      >
        {/* MAC (Atas): Satu layar linMoh simpel -> QR lalu Kode SAS + Cocok */}
        <MacLaptopFrame width={600} screenHeight={358} windowTitle="linMoh · Mac" label="Mac">
          <LinMohAppHeader
            status={matched ? 'Terhubung' : sasVisible ? 'Cocokkan SAS' : 'Pairing QR'}
            connected={matched}
          />
          <div
            style={{
              flex: 1,
              padding: '18px 28px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 32,
            }}
          >
            {!sasVisible ? (
              <>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 12, maxWidth: 260 }}>
                  <LinMohLogo size={54} showWordmark wordmarkSize={32} />
                  <div
                    style={{
                      fontFamily: LINMOH_FONTS.body,
                      fontSize: 20,
                      fontWeight: 700,
                      color: P.white,
                      lineHeight: 1.25,
                    }}
                  >
                    Pindai QR dari HP Android
                  </div>
                  <div
                    style={{
                      fontFamily: LINMOH_FONTS.body,
                      fontSize: 15,
                      fontWeight: 600,
                      color: P.textMuted,
                    }}
                  >
                    Satu layar · Tanpa login akun
                  </div>
                </div>

                <div style={{ position: 'relative' }}>
                  <DeterministicQrCode size={172} />
                  {isScanning && (
                    <div
                      style={{
                        position: 'absolute',
                        inset: -6,
                        borderRadius: 22,
                        border: `3px solid ${P.orange}`,
                        boxShadow: '0 0 24px rgba(249, 115, 22, 0.45)',
                      }}
                    />
                  )}
                </div>
              </>
            ) : (
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 14,
                  opacity: sasIn,
                  transform: `scale(${0.92 + 0.08 * sasIn})`,
                }}
              >
                <div
                  style={{
                    fontFamily: LINMOH_FONTS.body,
                    fontSize: 17,
                    fontWeight: 700,
                    color: P.textMuted,
                    letterSpacing: 1.2,
                    textTransform: 'uppercase',
                  }}
                >
                  Kode SAS
                </div>
                <div
                  style={{
                    padding: '14px 36px',
                    borderRadius: 18,
                    backgroundColor: P.navySurface,
                    border: `2.5px solid ${matched ? P.success : P.orange}`,
                    fontFamily: LINMOH_FONTS.mono,
                    fontSize: 48,
                    fontWeight: 800,
                    letterSpacing: 4,
                    color: P.white,
                  }}
                >
                  {SAS_CODE}
                </div>
                {matched && (
                  <div
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 10,
                      padding: '8px 20px',
                      borderRadius: 999,
                      backgroundColor: P.successSoft,
                      border: `1.5px solid ${P.success}`,
                      transform: `scale(${0.8 + 0.2 * matchIn})`,
                    }}
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                      <path
                        d="M5 13l4 4L19 7"
                        stroke={P.success}
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    <span style={{ fontFamily: LINMOH_FONTS.body, fontSize: 18, fontWeight: 800, color: '#86EFAC' }}>
                      Kode cocok · Tersambung
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>
        </MacLaptopFrame>

        {/* Jembatan Tengah: Status scan / cocok / tanpa login */}
        <div
          style={{
            height: 60,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 16,
          }}
        >
          {matched ? (
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 12,
                padding: '10px 24px',
                borderRadius: 999,
                backgroundColor: P.navySurface,
                border: `2px solid ${P.orange}`,
                opacity: noLoginIn,
                transform: `scale(${0.9 + 0.1 * noLoginIn})`,
              }}
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                <path d="M5 13l4 4L19 7" stroke={P.orangeBright} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span style={{ fontFamily: LINMOH_FONTS.body, fontSize: 22, fontWeight: 800, color: P.white }}>
                Cocok · Tanpa login akun
              </span>
            </div>
          ) : (
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 10,
                padding: '8px 20px',
                borderRadius: 999,
                backgroundColor: isScanning ? P.orangeSoft : P.navySurface,
                border: `1.5px solid ${isScanning ? P.orange : P.navyBorder}`,
              }}
            >
              <span
                style={{
                  fontFamily: LINMOH_FONTS.body,
                  fontSize: 20,
                  fontWeight: 700,
                  color: isScanning ? P.orangeBright : P.textMuted,
                }}
              >
                {sasVisible ? 'Cocokkan kode di kedua layar' : isScanning ? 'Memindai QR Mac...' : 'Siap pairing'}
              </span>
            </div>
          )}
        </div>

        {/* HP ANDROID (Bawah): Satu layar linMoh simpel -> Scanner QR lalu Kode SAS sama + Cocok */}
        <div style={{ position: 'relative', transform: `translate3d(0, ${scanLift}px, 0)` }}>
          <AndroidPhoneFrame width={336} height={476} label="Android">
            <LinMohAppHeader
              status={matched ? 'Terhubung' : sasVisible ? 'Cocokkan' : 'Scan QR'}
              connected={matched}
              compact
            />

            <div
              style={{
                flex: 1,
                padding: '18px 20px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 16,
              }}
            >
              {!sasVisible ? (
                <>
                  {/* Viewfinder scan QR */}
                  <div
                    style={{
                      position: 'relative',
                      width: 176,
                      height: 176,
                      borderRadius: 20,
                      backgroundColor: '#060D1C',
                      border: `2px solid ${isScanning ? P.orange : P.navyBorderStrong}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      overflow: 'hidden',
                    }}
                  >
                    <div style={{ opacity: isScanning ? 0.92 : 0.35, transform: 'scale(0.76)' }}>
                      <DeterministicQrCode size={150} />
                    </div>

                    {/* Sudut bingkai scanner oranye */}
                    {[
                      { top: 10, left: 10, bt: true, bl: true },
                      { top: 10, right: 10, bt: true, br: true },
                      { bottom: 10, left: 10, bb: true, bl: true },
                      { bottom: 10, right: 10, bb: true, br: true },
                    ].map((c, idx) => (
                      <div
                        key={idx}
                        style={{
                          position: 'absolute',
                          width: 24,
                          height: 24,
                          top: c.top,
                          bottom: c.bottom,
                          left: c.left,
                          right: c.right,
                          borderTop: c.bt ? `4px solid ${P.orange}` : undefined,
                          borderBottom: c.bb ? `4px solid ${P.orange}` : undefined,
                          borderLeft: c.bl ? `4px solid ${P.orange}` : undefined,
                          borderRight: c.br ? `4px solid ${P.orange}` : undefined,
                        }}
                      />
                    ))}

                    {/* Garis sinar scan saat memindai */}
                    {isScanning && (
                      <div
                        style={{
                          position: 'absolute',
                          left: 14,
                          right: 14,
                          top: scanBeamY,
                          height: 4,
                          borderRadius: 999,
                          backgroundColor: P.orange,
                          boxShadow: '0 0 16px rgba(249, 115, 22, 0.95)',
                        }}
                      />
                    )}
                  </div>

                  <div
                    style={{
                      fontFamily: LINMOH_FONTS.body,
                      fontSize: 18,
                      fontWeight: 700,
                      color: P.offWhite,
                      textAlign: 'center',
                    }}
                  >
                    {isScanning ? 'Arahkan ke QR di Mac' : 'Ketuk Scan QR'}
                  </div>
                </>
              ) : (
                <div
                  style={{
                    width: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 14,
                    opacity: sasIn,
                    transform: `scale(${0.92 + 0.08 * sasIn})`,
                  }}
                >
                  <div
                    style={{
                      fontFamily: LINMOH_FONTS.body,
                      fontSize: 15,
                      fontWeight: 700,
                      color: P.textMuted,
                      letterSpacing: 1.2,
                      textTransform: 'uppercase',
                    }}
                  >
                    Kode SAS
                  </div>

                  <div
                    style={{
                      width: '100%',
                      padding: '14px 16px',
                      borderRadius: 16,
                      backgroundColor: P.navySurface,
                      border: `2.5px solid ${matched ? P.success : P.orange}`,
                      fontFamily: LINMOH_FONTS.mono,
                      fontSize: 36,
                      fontWeight: 800,
                      letterSpacing: 3,
                      color: P.white,
                      textAlign: 'center',
                      boxSizing: 'border-box',
                    }}
                  >
                    {SAS_CODE}
                  </div>

                  {matched && (
                    <div
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 8,
                        padding: '8px 18px',
                        borderRadius: 999,
                        backgroundColor: P.successSoft,
                        border: `1.5px solid ${P.success}`,
                        transform: `scale(${0.8 + 0.2 * matchIn})`,
                      }}
                    >
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                        <path
                          d="M5 13l4 4L19 7"
                          stroke={P.success}
                          strokeWidth="3"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                      <span style={{ fontFamily: LINMOH_FONTS.body, fontSize: 16, fontWeight: 800, color: '#86EFAC' }}>
                        Cocok
                      </span>
                    </div>
                  )}
                </div>
              )}
            </div>
          </AndroidPhoneFrame>

          {/* Tangan animasi HANYA muncul saat aksi scan QR (f=84..140), lalu hilang */}
          <AnimatedHand
            enterFrame={84}
            actionFrame={106}
            exitFrame={140}
            x={268}
            y={270}
            mode="scan"
            scale={1.04}
          />
        </div>
      </div>
    </SceneCanvas>
  );
};
