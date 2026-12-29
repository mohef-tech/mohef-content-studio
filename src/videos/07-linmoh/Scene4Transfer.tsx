import React from 'react';
import { Audio, Easing, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { SfxCue } from '../../lib/motion-craft';
import { AnimatedHand } from './components/AnimatedHand';
import {
  AndroidPhoneFrame,
  DemoPdfBadge,
  DemoPhotoThumb,
  LinMohAppHeader,
  MacLaptopFrame,
} from './components/DeviceFrames';
import { LinMohLogo } from './components/LinMohLogo';
import { SceneCanvas } from './components/SceneCanvas';
import { LINMOH_FONTS, LINMOH_PALETTE as P } from './theme';
import { LINMOH_VO } from './timeline';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

/**
 * Scene 4 (17–26s):
 * Dari Galeri HP, satu foto demo netral dibagikan ke linMoh lalu muncul di Mac.
 * Arah berbalik: berkas demo bernama laporan-mingguan.pdf dari Mac muncul di HP.
 * Tangan animasi hanya saat tap bagikan dan kirim, lalu hilang.
 * Teks di layar: HP ke Mac. Mac ke HP.
 */
export const Scene4Transfer: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Sinkron VO:
  // "Foto dari galeri HP bisa dikirim ke Mek." (f=3..67)
  // "Berkas dari Mek juga bisa balik ke HP," (f=93..152)
  // "lewat jaringan lokal atau hotspot." (f=161..213)

  // Fase 1: HP -> Mac (foto demo)
  const shareSheetOpen = frame >= 12 && frame < 52;
  const photoFlyT = interpolate(frame, [38, 66], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
  const photoArrivedMac = frame >= 64;
  const photoMacIn = spring({
    frame: Math.max(0, frame - 64),
    fps,
    config: { damping: 14, stiffness: 180 },
  });

  // Fase 2: Mac -> HP (laporan-mingguan.pdf)
  const phase2 = frame >= 88;
  const pdfFlyT = interpolate(frame, [120, 150], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
  const pdfArrivedHp = frame >= 148;
  const pdfHpIn = spring({
    frame: Math.max(0, frame - 148),
    fps,
    config: { damping: 14, stiffness: 180 },
  });

  // Highlight jalur jaringan lokal / hotspot saat disebut (f=160+)
  const lanHighlight = interpolate(frame, [158, 174], [0, 1], clamp);

  return (
    <SceneCanvas headline="HP ke Mac. Mac ke HP.">
      <Audio src={staticFile(LINMOH_VO.s4)} volume={1} />
      <SfxCue frame={34} sfx="click-select" volume={0.22} />
      <SfxCue frame={40} sfx="transition-whoosh-soft" volume={0.22} />
      <SfxCue frame={64} sfx="confirm-glass" volume={0.24} />
      <SfxCue frame={116} sfx="click-select" volume={0.22} />
      <SfxCue frame={122} sfx="transition-whoosh-soft" volume={0.22} />
      <SfxCue frame={148} sfx="confirm-chime" volume={0.26} />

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
        }}
      >
        {/* MAC (Atas) */}
        <div style={{ position: 'relative' }}>
          <MacLaptopFrame width={600} screenHeight={358} windowTitle="linMoh · Mac" label="Mac">
            <LinMohAppHeader status="Terhubung" connected />
            <div
              style={{
                flex: 1,
                padding: '16px 24px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                alignItems: 'center',
                gap: 14,
              }}
            >
              {!phase2 ? (
                photoArrivedMac ? (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 22,
                      opacity: photoMacIn,
                      transform: `scale(${0.9 + 0.1 * photoMacIn})`,
                    }}
                  >
                    <DemoPhotoThumb width={200} height={140} label="foto-demo.jpg" highlight />
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                      <div
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 8,
                          padding: '7px 14px',
                          borderRadius: 999,
                          backgroundColor: P.successSoft,
                          border: `1.5px solid ${P.success}`,
                          fontFamily: LINMOH_FONTS.body,
                          fontSize: 16,
                          fontWeight: 800,
                          color: '#86EFAC',
                        }}
                      >
                        Masuk di Mac
                      </div>
                      <div style={{ fontFamily: LINMOH_FONTS.body, fontSize: 16, color: P.textMuted, fontWeight: 600 }}>
                        Siap langsung dipakai
                      </div>
                    </div>
                  </div>
                ) : (
                  <div
                    style={{
                      width: 340,
                      height: 150,
                      borderRadius: 18,
                      border: `2px dashed ${P.navyBorderStrong}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontFamily: LINMOH_FONTS.body,
                      fontSize: 18,
                      fontWeight: 600,
                      color: P.textSubtle,
                    }}
                  >
                    Menunggu kiriman dari HP...
                  </div>
                )
              ) : (
                /* Fase 2 di Mac: Pilih laporan-mingguan.pdf & klik Kirim ke HP */
                <div
                  style={{
                    width: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 18,
                  }}
                >
                  <DemoPdfBadge highlight />
                  <div
                    style={{
                      padding: '12px 28px',
                      borderRadius: 14,
                      backgroundColor: pdfArrivedHp
                        ? P.successSoft
                        : frame >= 116
                          ? P.orangeBright
                          : P.orange,
                      border: pdfArrivedHp ? `1.5px solid ${P.success}` : 'none',
                      color: pdfArrivedHp ? '#86EFAC' : P.white,
                      fontFamily: LINMOH_FONTS.body,
                      fontSize: 20,
                      fontWeight: 800,
                      boxShadow: pdfArrivedHp
                        ? 'none'
                        : '0 10px 24px rgba(249, 115, 22, 0.35)',
                    }}
                  >
                    {pdfArrivedHp
                      ? '✓ Terkirim ke HP'
                      : frame >= 120
                        ? 'Mengirim ke HP...'
                        : 'Kirim ke HP'}
                  </div>
                </div>
              )}
            </div>
          </MacLaptopFrame>

          {/* Tangan animasi HANYA saat klik/tap tombol Kirim di Mac (f=102..132), lalu hilang */}
          <AnimatedHand
            enterFrame={102}
            actionFrame={116}
            exitFrame={132}
            x={338}
            y={282}
            mode="tap"
            scale={0.96}
          />
        </div>

        {/* JALUR TENGAH: Arah transfer & badge Jaringan Lokal / Hotspot */}
        <div
          style={{
            height: 64,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 16,
          }}
        >
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 12,
              padding: '10px 24px',
              borderRadius: 999,
              backgroundColor: lanHighlight > 0.2 ? P.orangeSoft : P.navySurface,
              border: `2px solid ${lanHighlight > 0.2 ? P.orange : P.navyBorderStrong}`,
              boxShadow:
                lanHighlight > 0.2
                  ? '0 0 26px rgba(249, 115, 22, 0.32)'
                  : '0 8px 20px rgba(0, 0, 0, 0.3)',
            }}
          >
            {/* Ikon Wi-Fi / jaringan lokal */}
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path d="M3 9.5C8.2 4.8 15.8 4.8 21 9.5" stroke={P.orangeBright} strokeWidth="2.3" strokeLinecap="round" />
              <path d="M6.8 13.2C9.8 10.6 14.2 10.6 17.2 13.2" stroke={P.orangeBright} strokeWidth="2.3" strokeLinecap="round" />
              <circle cx="12" cy="17.5" r="2" fill={P.white} />
            </svg>
            <span
              style={{
                fontFamily: LINMOH_FONTS.body,
                fontSize: 21,
                fontWeight: 800,
                color: P.white,
              }}
            >
              Jaringan Lokal · Hotspot
            </span>
          </div>
        </div>

        {/* HP ANDROID (Bawah) */}
        <div style={{ position: 'relative' }}>
          <AndroidPhoneFrame width={356} height={476} label="Android">
            <LinMohAppHeader
              status={!phase2 ? 'Galeri · Bagikan' : pdfArrivedHp ? 'Berkas Masuk' : 'Siap Terima'}
              connected
              compact
            />

            <div
              style={{
                flex: 1,
                padding: '16px 18px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 14,
                position: 'relative',
              }}
            >
              {!phase2 ? (
                <>
                  <DemoPhotoThumb width={210} height={140} label="foto-demo.jpg" highlight />

                  {/* Share Sheet Android -> pilih linMoh */}
                  {shareSheetOpen ? (
                    <div
                      style={{
                        width: '100%',
                        padding: '14px 16px',
                        borderRadius: 18,
                        backgroundColor: P.navySurface,
                        border: `2px solid ${P.orange}`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        boxSizing: 'border-box',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <LinMohLogo size={40} showContainer={false} />
                        <div>
                          <div style={{ fontFamily: LINMOH_FONTS.body, fontSize: 17, fontWeight: 800, color: P.white }}>
                            Bagikan ke linMoh
                          </div>
                          <div style={{ fontFamily: LINMOH_FONTS.body, fontSize: 13, color: P.textMuted }}>
                            Kirim ke Mac
                          </div>
                        </div>
                      </div>
                      <div
                        style={{
                          padding: '6px 12px',
                          borderRadius: 10,
                          backgroundColor: P.orange,
                          fontFamily: LINMOH_FONTS.body,
                          fontSize: 13,
                          fontWeight: 800,
                          color: P.white,
                        }}
                      >
                        Kirim
                      </div>
                    </div>
                  ) : (
                    <div
                      style={{
                        padding: '8px 18px',
                        borderRadius: 999,
                        backgroundColor: P.successSoft,
                        border: `1.5px solid ${P.success}`,
                        fontFamily: LINMOH_FONTS.body,
                        fontSize: 15,
                        fontWeight: 800,
                        color: '#86EFAC',
                      }}
                    >
                      Terkirim ke Mac
                    </div>
                  )}
                </>
              ) : pdfArrivedHp ? (
                <div
                  style={{
                    width: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 16,
                    opacity: pdfHpIn,
                    transform: `scale(${0.9 + 0.1 * pdfHpIn})`,
                  }}
                >
                  <DemoPdfBadge compact highlight />
                  <div
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 8,
                      padding: '8px 18px',
                      borderRadius: 999,
                      backgroundColor: P.successSoft,
                      border: `1.5px solid ${P.success}`,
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
                      Tersimpan di HP
                    </span>
                  </div>
                </div>
              ) : (
                <div
                  style={{
                    fontFamily: LINMOH_FONTS.body,
                    fontSize: 17,
                    fontWeight: 600,
                    color: P.textSubtle,
                  }}
                >
                  Menerima dari Mac...
                </div>
              )}
            </div>
          </AndroidPhoneFrame>

          {/* Tangan animasi HANYA saat tap bagikan ke linMoh di HP (f=20..50), lalu hilang */}
          <AnimatedHand
            enterFrame={20}
            actionFrame={34}
            exitFrame={50}
            x={258}
            y={356}
            mode="tap"
            scale={0.96}
          />
        </div>

        {/* OBJEK MELAYANG Fase 1: Foto demo meluncur naik dari HP ke Mac */}
        {photoFlyT > 0 && photoFlyT < 1 && (
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: interpolate(photoFlyT, [0, 1], [700, 210]),
              transform: `translate(-50%, -50%) scale(${0.82 + Math.sin(photoFlyT * Math.PI) * 0.18})`,
              zIndex: 40,
            }}
          >
            <DemoPhotoThumb width={154} height={106} highlight />
          </div>
        )}

        {/* OBJEK MELAYANG Fase 2: laporan-mingguan.pdf meluncur turun dari Mac ke HP */}
        {pdfFlyT > 0 && pdfFlyT < 1 && (
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: interpolate(pdfFlyT, [0, 1], [230, 720]),
              transform: `translate(-50%, -50%) scale(${0.88 + Math.sin(pdfFlyT * Math.PI) * 0.14})`,
              zIndex: 40,
            }}
          >
            <DemoPdfBadge compact highlight />
          </div>
        )}
      </div>
    </SceneCanvas>
  );
};
