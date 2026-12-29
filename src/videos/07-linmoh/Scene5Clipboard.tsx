import React from 'react';
import { Audio, Easing, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { SfxCue } from '../../lib/motion-craft';
import { AnimatedHand } from './components/AnimatedHand';
import { AndroidPhoneFrame, LinMohAppHeader, MacLaptopFrame } from './components/DeviceFrames';
import { LinMohLogo } from './components/LinMohLogo';
import { SceneCanvas } from './components/SceneCanvas';
import { LINMOH_FONTS, LINMOH_PALETTE as P } from './theme';
import { LINMOH_VO } from './timeline';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

const DEMO_CLIPBOARD_TEXT = 'Pengiriman besok pukul 09.00';

/**
 * Scene 5 (26–34s):
 * Teks demo "Pengiriman besok pukul 09.00" disalin di Mac lalu ditempel di HP.
 * Berikutnya teks yang sama disalin di HP, tile diketuk satu kali, lalu ditempel di Mac.
 * Tangan animasi hanya saat ketuk tile, lalu hilang.
 * Teks di layar: Copy di satu, paste di satunya
 */
export const Scene5Clipboard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Sinkron VO:
  // "Clipboard juga jalan dua arah." (f=3..53)
  // "Copy di Mek, paste di HP." (f=78..134)
  // "Copy di HP, satu ketuk tile, paste di Mek." (f=159..253)

  // Fase 1: Mac -> HP
  const macCopyActive = frame >= 74 && frame < 146;
  const flyDownT = interpolate(frame, [90, 114], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
  const hpPasted = frame >= 112 && frame < 152;
  const hpPasteSpring = spring({
    frame: Math.max(0, frame - 112),
    fps,
    config: { damping: 14, stiffness: 185 },
  });

  // Fase 2: HP -> ketuk Tile -> Mac
  const phase2 = frame >= 152;
  const hpCopied = frame >= 156;
  const tileSlideT = interpolate(frame, [172, 188], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const tileTapped = frame >= 204;
  const flyUpT = interpolate(frame, [210, 234], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
  const macPasted = frame >= 232;
  const macPasteSpring = spring({
    frame: Math.max(0, frame - 232),
    fps,
    config: { damping: 14, stiffness: 185 },
  });

  return (
    <SceneCanvas headline={'Copy di satu,\npaste di satunya'}>
      <Audio src={staticFile(LINMOH_VO.s5)} volume={1} />
      <SfxCue frame={76} sfx="click-soft" volume={0.2} />
      <SfxCue frame={92} sfx="transition-whoosh-soft" volume={0.2} />
      <SfxCue frame={112} sfx="confirm-glass" volume={0.22} />
      <SfxCue frame={160} sfx="click-soft" volume={0.2} />
      <SfxCue frame={204} sfx="click-select" volume={0.24} />
      <SfxCue frame={212} sfx="transition-whoosh-soft" volume={0.2} />
      <SfxCue frame={232} sfx="confirm-chime" volume={0.26} />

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
        <MacLaptopFrame width={600} screenHeight={350} windowTitle="Catatan · Mac" label="Mac">
          <LinMohAppHeader
            status={macPasted ? 'Paste diterima' : macCopyActive ? 'Copy tersalin' : 'Clipboard siap'}
            connected
          />

          <div
            style={{
              flex: 1,
              padding: '22px 28px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              gap: 16,
            }}
          >
            {!phase2 ? (
              /* Fase 1: Copy di Mac */
              <>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <span style={{ fontFamily: LINMOH_FONTS.body, fontSize: 16, fontWeight: 700, color: P.textMuted }}>
                    Teks di Mac
                  </span>
                  {macCopyActive && (
                    <span
                      style={{
                        padding: '5px 14px',
                        borderRadius: 999,
                        backgroundColor: P.orange,
                        fontFamily: LINMOH_FONTS.body,
                        fontSize: 14,
                        fontWeight: 800,
                        color: P.white,
                      }}
                    >
                      Copy ⌘C
                    </span>
                  )}
                </div>

                <div
                  style={{
                    padding: '18px 20px',
                    borderRadius: 16,
                    backgroundColor: macCopyActive ? 'rgba(249, 115, 22, 0.16)' : P.navySurface,
                    border: `2px solid ${macCopyActive ? P.orange : P.navyBorder}`,
                    fontFamily: LINMOH_FONTS.body,
                    fontSize: 25,
                    fontWeight: 700,
                    color: P.white,
                  }}
                >
                  {DEMO_CLIPBOARD_TEXT}
                </div>
              </>
            ) : (
              /* Fase 2: Paste di Mac */
              <>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <span style={{ fontFamily: LINMOH_FONTS.body, fontSize: 16, fontWeight: 700, color: P.textMuted }}>
                    Kolom teks di Mac
                  </span>
                  {macPasted && (
                    <span
                      style={{
                        padding: '5px 14px',
                        borderRadius: 999,
                        backgroundColor: P.successSoft,
                        border: `1.5px solid ${P.success}`,
                        fontFamily: LINMOH_FONTS.body,
                        fontSize: 14,
                        fontWeight: 800,
                        color: '#86EFAC',
                      }}
                    >
                      Paste ⌘V
                    </span>
                  )}
                </div>

                <div
                  style={{
                    minHeight: 74,
                    padding: '18px 20px',
                    borderRadius: 16,
                    backgroundColor: P.navySurface,
                    border: `2px solid ${macPasted ? P.success : P.navyBorder}`,
                    display: 'flex',
                    alignItems: 'center',
                    fontFamily: LINMOH_FONTS.body,
                    fontSize: 25,
                    fontWeight: 700,
                    color: macPasted ? P.white : P.textSubtle,
                  }}
                >
                  {macPasted ? (
                    <span style={{ opacity: macPasteSpring, transform: `scale(${0.95 + 0.05 * macPasteSpring})` }}>
                      {DEMO_CLIPBOARD_TEXT}
                    </span>
                  ) : (
                    <span>Menunggu paste dari HP...</span>
                  )}
                </div>
              </>
            )}
          </div>
        </MacLaptopFrame>

        {/* JALUR TENGAH: Indikator Arah Clipboard Dua Arah */}
        <div
          style={{
            height: 60,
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
              backgroundColor: P.navySurface,
              border: `2px solid ${P.orangeBorder}`,
            }}
          >
            <span
              style={{
                fontFamily: LINMOH_FONTS.body,
                fontSize: 20,
                fontWeight: 800,
                color: !phase2 ? P.orangeBright : P.textMuted,
              }}
            >
              Mac → HP
            </span>
            <span style={{ color: P.navyBorderStrong, fontSize: 20 }}>|</span>
            <span
              style={{
                fontFamily: LINMOH_FONTS.body,
                fontSize: 20,
                fontWeight: 800,
                color: phase2 ? P.orangeBright : P.textMuted,
              }}
            >
              HP → Tile → Mac
            </span>
          </div>
        </div>

        {/* HP ANDROID (Bawah) */}
        <div style={{ position: 'relative' }}>
          <AndroidPhoneFrame width={376} height={486} label="Android">
            <LinMohAppHeader
              status={phase2 ? (tileTapped ? 'Terkirim ke Mac' : 'Ketuk Tile') : hpPasted ? 'Paste masuk' : 'Clipboard'}
              connected
              compact
            />

            <div
              style={{
                flex: 1,
                padding: '16px 18px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                gap: 14,
                position: 'relative',
              }}
            >
              {/* Fase 1: Paste di HP */}
              {!phase2 ? (
                <>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontFamily: LINMOH_FONTS.body, fontSize: 15, fontWeight: 700, color: P.textMuted }}>
                      Pesan di HP
                    </span>
                    {hpPasted && (
                      <span
                        style={{
                          padding: '4px 12px',
                          borderRadius: 999,
                          backgroundColor: P.successSoft,
                          border: `1.5px solid ${P.success}`,
                          fontFamily: LINMOH_FONTS.body,
                          fontSize: 13,
                          fontWeight: 800,
                          color: '#86EFAC',
                        }}
                      >
                        Paste
                      </span>
                    )}
                  </div>

                  <div
                    style={{
                      minHeight: 88,
                      padding: '16px 18px',
                      borderRadius: 16,
                      backgroundColor: P.navySurface,
                      border: `2px solid ${hpPasted ? P.success : P.navyBorder}`,
                      display: 'flex',
                      alignItems: 'center',
                      fontFamily: LINMOH_FONTS.body,
                      fontSize: 21,
                      fontWeight: 700,
                      lineHeight: 1.3,
                      color: hpPasted ? P.white : P.textSubtle,
                    }}
                  >
                    {hpPasted ? (
                      <span style={{ opacity: hpPasteSpring }}>{DEMO_CLIPBOARD_TEXT}</span>
                    ) : (
                      <span>Siap tempel...</span>
                    )}
                  </div>
                </>
              ) : (
                /* Fase 2: Copy di HP + Quick Settings Tile linMoh */
                <>
                  {/* Panel Quick Settings dengan Tile linMoh */}
                  {tileSlideT > 0.01 && (
                    <div
                      style={{
                        padding: 12,
                        borderRadius: 18,
                        backgroundColor: '#0C182E',
                        border: `2px solid ${tileTapped ? P.orange : P.navyBorderStrong}`,
                        transform: `translate3d(0, ${(1 - tileSlideT) * -28}px, 0)`,
                        opacity: tileSlideT,
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 8,
                      }}
                    >
                      <div style={{ fontFamily: LINMOH_FONTS.body, fontSize: 12, fontWeight: 700, color: P.textMuted }}>
                        Quick Settings Tile
                      </div>
                      <div style={{ display: 'flex', gap: 10 }}>
                        {/* Tile linMoh aktif */}
                        <div
                          style={{
                            flex: 1.4,
                            padding: '12px 14px',
                            borderRadius: 14,
                            backgroundColor: tileTapped ? P.orange : P.navyElevated,
                            border: `2px solid ${tileTapped ? P.orangeBright : P.orange}`,
                            display: 'flex',
                            alignItems: 'center',
                            gap: 10,
                            boxShadow: tileTapped ? '0 0 22px rgba(249, 115, 22, 0.5)' : undefined,
                          }}
                        >
                          <LinMohLogo size={30} showContainer={false} />
                          <div>
                            <div style={{ fontFamily: LINMOH_FONTS.body, fontSize: 15, fontWeight: 800, color: P.white }}>
                              linMoh
                            </div>
                            <div
                              style={{
                                fontFamily: LINMOH_FONTS.body,
                                fontSize: 12,
                                fontWeight: 700,
                                color: tileTapped ? '#FFF7ED' : P.orangeBright,
                              }}
                            >
                              {tileTapped ? 'Terkirim!' : 'Kirim Clipboard'}
                            </div>
                          </div>
                        </div>

                        {/* Tile pendamping netral */}
                        <div
                          style={{
                            flex: 0.8,
                            padding: '12px 10px',
                            borderRadius: 14,
                            backgroundColor: P.navySurface,
                            border: `1px solid ${P.navyBorder}`,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontFamily: LINMOH_FONTS.body,
                            fontSize: 13,
                            fontWeight: 700,
                            color: P.textSubtle,
                          }}
                        >
                          Wi-Fi
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Teks yang disalin di HP */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontFamily: LINMOH_FONTS.body, fontSize: 14, fontWeight: 700, color: P.textMuted }}>
                      Disalin di HP
                    </span>
                    {hpCopied && (
                      <span
                        style={{
                          padding: '4px 12px',
                          borderRadius: 999,
                          backgroundColor: P.orange,
                          fontFamily: LINMOH_FONTS.body,
                          fontSize: 13,
                          fontWeight: 800,
                          color: P.white,
                        }}
                      >
                        Copy
                      </span>
                    )}
                  </div>

                  <div
                    style={{
                      padding: '14px 16px',
                      borderRadius: 16,
                      backgroundColor: 'rgba(249, 115, 22, 0.14)',
                      border: `2px solid ${P.orangeBorder}`,
                      fontFamily: LINMOH_FONTS.body,
                      fontSize: 20,
                      fontWeight: 700,
                      lineHeight: 1.3,
                      color: P.white,
                    }}
                  >
                    {DEMO_CLIPBOARD_TEXT}
                  </div>
                </>
              )}
            </div>
          </AndroidPhoneFrame>

          {/* Tangan animasi HANYA saat ketuk tile satu kali (f=188..222), lalu hilang */}
          <AnimatedHand
            enterFrame={188}
            actionFrame={204}
            exitFrame={222}
            x={196}
            y={212}
            mode="tap"
            scale={0.94}
          />
        </div>

        {/* Kapsul teks meluncur Mac -> HP */}
        {flyDownT > 0 && flyDownT < 1 && (
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: interpolate(flyDownT, [0, 1], [220, 720]),
              transform: 'translate(-50%, -50%)',
              padding: '12px 22px',
              borderRadius: 999,
              backgroundColor: P.orange,
              color: P.white,
              fontFamily: LINMOH_FONTS.body,
              fontSize: 20,
              fontWeight: 800,
              whiteSpace: 'nowrap',
              boxShadow: '0 14px 32px rgba(249, 115, 22, 0.48)',
              zIndex: 40,
            }}
          >
            “{DEMO_CLIPBOARD_TEXT}”
          </div>
        )}

        {/* Kapsul teks meluncur HP -> Mac */}
        {flyUpT > 0 && flyUpT < 1 && (
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: interpolate(flyUpT, [0, 1], [720, 220]),
              transform: 'translate(-50%, -50%)',
              padding: '12px 22px',
              borderRadius: 999,
              backgroundColor: P.orange,
              color: P.white,
              fontFamily: LINMOH_FONTS.body,
              fontSize: 20,
              fontWeight: 800,
              whiteSpace: 'nowrap',
              boxShadow: '0 14px 32px rgba(249, 115, 22, 0.48)',
              zIndex: 40,
            }}
          >
            “{DEMO_CLIPBOARD_TEXT}”
          </div>
        )}
      </div>
    </SceneCanvas>
  );
};
