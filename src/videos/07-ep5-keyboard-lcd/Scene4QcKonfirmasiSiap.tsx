import React, { useMemo } from 'react';
import {
  AbsoluteFill,
  Audio,
  Easing,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { SfxCue } from '../../lib/motion-craft';
import { AudioStage, buildDuckEnvelope } from '../../lib/motion-craft/AudioStage';
import { ServiceBenchStage } from '../06-ep4-servis-laptop/components/ServiceBenchStage';
import { LaptopRig } from './components/LaptopRig';
import { PcBuildBackdropWall } from './components/PcBuildBackdropWall';
import { PhraseSubtitle } from './components/PhraseSubtitle';
import {
  KeyboardQcTestScreen,
  LcdQcCalibrationScreen,
  QcVerdictBanner,
  ReadyPickupChatOverlay,
} from './components/QcTestScreens';
import { ReceptionDeskStage, UnitLabelSticker } from './components/ReceptionDeskStage';
import { CleanHealthyScreen, OldPartReturnTray } from './components/ServicePartsAndTools';
import {
  EP5_COLORS,
  EP5_FONTS,
  EP5_SAFE_ZONE,
  KEYBOARD_LCD_HEIGHT,
  KEYBOARD_LCD_SCENE4_DURATION,
  KEYBOARD_LCD_WIDTH,
  SCENE3_BENCH_POSE,
} from './constants';
import { SCENE4_CUES, SCENE4_DUCK_WORDS, SCENE4_PHRASES } from './timing';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

interface Scene4CameraPose {
  focusX: number;
  focusY: number;
  zoom: number;
}

const CustomSfx: React.FC<{
  frame: number;
  file: string;
  volume?: number;
  durationInFrames?: number;
}> = ({ frame: triggerFrame, file, volume = 0.4, durationInFrames = 30 }) => (
  <Sequence from={Math.max(0, Math.round(triggerFrame))} durationInFrames={durationInFrames}>
    <Audio src={staticFile(`audio/sfx/${file}`)} volume={volume} />
  </Sequence>
);

const resolveScene4Camera = (frame: number): Scene4CameraPose => {
  const { zoomAStart, zoomAEnd, panToBStart, panToBEnd, zoomOutStart, zoomOutEnd } = SCENE4_CUES;
  const wide: Scene4CameraPose = { focusX: 540, focusY: 960, zoom: 1.0 };
  const targetA: Scene4CameraPose = {
    focusX: SCENE3_BENCH_POSE.unitA.centerX,
    focusY: 1215,
    zoom: 2.38,
  };
  const targetB: Scene4CameraPose = {
    focusX: SCENE3_BENCH_POSE.unitB.centerX,
    focusY: 1215,
    zoom: 2.38,
  };

  if (frame <= zoomAStart) {
    return wide;
  }
  if (frame <= zoomAEnd) {
    const t = interpolate(frame, [zoomAStart, zoomAEnd], [0, 1], {
      ...clamp,
      easing: Easing.inOut(Easing.cubic),
    });
    return {
      focusX: interpolate(t, [0, 1], [wide.focusX, targetA.focusX], clamp),
      focusY: interpolate(t, [0, 1], [wide.focusY, targetA.focusY], clamp),
      zoom: interpolate(t, [0, 1], [wide.zoom, targetA.zoom], clamp),
    };
  }
  if (frame <= panToBStart) {
    return targetA;
  }
  if (frame <= panToBEnd) {
    const t = interpolate(frame, [panToBStart, panToBEnd], [0, 1], {
      ...clamp,
      easing: Easing.inOut(Easing.cubic),
    });
    return {
      focusX: interpolate(t, [0, 1], [targetA.focusX, targetB.focusX], clamp),
      focusY: targetA.focusY,
      zoom: targetA.zoom,
    };
  }
  if (frame <= zoomOutStart) {
    return targetB;
  }
  if (frame <= zoomOutEnd) {
    const t = interpolate(frame, [zoomOutStart, zoomOutEnd], [0, 1], {
      ...clamp,
      easing: Easing.inOut(Easing.cubic),
    });
    return {
      focusX: interpolate(t, [0, 1], [targetB.focusX, wide.focusX], clamp),
      focusY: interpolate(t, [0, 1], [targetB.focusY, wide.focusY], clamp),
      zoom: interpolate(t, [0, 1], [targetB.zoom, wide.zoom], clamp),
    };
  }
  return wide;
};

const BenchQcTopHud: React.FC<{
  badgeText: string;
  titleText: string;
  stepText: string;
  accentColor: string;
}> = ({ badgeText, titleText, stepText, accentColor }) => (
  <div
    style={{
      position: 'absolute',
      top: EP5_SAFE_ZONE.topMin,
      left: EP5_SAFE_ZONE.sideX,
      right: EP5_SAFE_ZONE.sideX,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: 10,
      pointerEvents: 'none',
      zIndex: 30,
    }}
  >
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 10,
        padding: '8px 18px',
        borderRadius: 12,
        backgroundColor: 'rgba(10, 42, 53, 0.94)',
        border: `2px solid ${accentColor}`,
      }}
    >
      <span style={{ fontFamily: EP5_FONTS.heading, fontSize: 20, fontWeight: 800, color: EP5_COLORS.white }}>
        MOHEF TECH
      </span>
      <span style={{ color: 'rgba(186, 230, 253, 0.5)', fontWeight: 700 }}>|</span>
      <span style={{ fontFamily: EP5_FONTS.mono, fontSize: 16, fontWeight: 700, color: EP5_COLORS.blueIce }}>
        {badgeText}
      </span>
    </div>

    <div
      style={{
        fontFamily: EP5_FONTS.heading,
        fontSize: 45,
        fontWeight: 800,
        lineHeight: 1.12,
        letterSpacing: -0.9,
        color: EP5_COLORS.white,
        textAlign: 'center',
        textShadow: '0 4px 18px rgba(0, 0, 0, 0.48)',
      }}
    >
      {titleText}
    </div>

    <div
      style={{
        marginTop: 4,
        padding: '10px 22px',
        borderRadius: 14,
        backgroundColor: 'rgba(7, 24, 32, 0.92)',
        border: `1.8px solid ${accentColor}`,
        boxShadow: '0 12px 28px rgba(0, 0, 0, 0.36)',
        display: 'inline-flex',
        alignItems: 'center',
        gap: 10,
      }}
    >
      <div style={{ width: 9, height: 9, borderRadius: 5, backgroundColor: accentColor }} />
      <span
        style={{
          fontFamily: EP5_FONTS.body,
          fontSize: 22,
          fontWeight: 700,
          color: EP5_COLORS.offWhite,
        }}
      >
        {stepText}
      </span>
    </div>
  </div>
);

export const Scene4QcKonfirmasiSiap: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const duckEnvelope = useMemo(
    () => buildDuckEnvelope(SCENE4_DUCK_WORDS, fps, durationInFrames, 0.32),
    [fps, durationInFrames]
  );
  const fadeOutFrames = Math.round(fps * 1.4);

  const {
    qcIntroPill,
    zoomAStart,
    kbTestStart,
    kbVerdictFrame,
    panToBStart,
    lcdTestStart,
    lcdVerdictFrame,
    zoomOutStart,
    lolosQcBanner,
    crossfadeStart,
    crossfadeEnd,
    chatOpenFrame,
    adminSendA,
    adminSendB,
    customerReplyA,
    customerReplyB,
    readyPickupBanner,
  } = SCENE4_CUES;

  const cam = resolveScene4Camera(frame);
  const camTx = KEYBOARD_LCD_WIDTH / 2 - cam.focusX * cam.zoom;
  const camTy = KEYBOARD_LCD_HEIGHT / 2 - cam.focusY * cam.zoom;
  const wideHudOpacity = interpolate(cam.zoom, [1.04, 1.38], [1, 0], clamp);

  const toReceptionT = interpolate(frame, [crossfadeStart, crossfadeEnd], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });

  const showBenchLayer = frame <= crossfadeEnd + 2;
  const showReceptionLayer = frame >= crossfadeStart;

  const introPillFadeOut = interpolate(frame, [zoomAStart - 2, zoomAStart + 12], [0, 1], clamp);
  const introPillSpring =
    spring({
      frame: frame - qcIntroPill,
      fps,
      config: { damping: 16, stiffness: 180, mass: 0.75 },
    }) *
    (1 - introPillFadeOut);

  const kbTestProgress = interpolate(frame, [kbTestStart, kbVerdictFrame + 18], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.quad),
  });
  const kbVerdictFadeOut = interpolate(frame, [panToBStart - 2, panToBStart + 12], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });

  const lcdTestProgress = interpolate(frame, [lcdTestStart, lcdVerdictFrame + 24], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.quad),
  });
  const lcdVerdictFadeOut = interpolate(frame, [zoomOutStart - 2, zoomOutStart + 12], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });

  const lolosQcSpring =
    spring({
      frame: frame - lolosQcBanner,
      fps,
      config: { damping: 15, stiffness: 190, mass: 0.72 },
    }) *
    (1 - toReceptionT);

  const unitAH = SCENE3_BENCH_POSE.unitA.width * (600 / 800);
  const unitALeft = SCENE3_BENCH_POSE.unitA.centerX - SCENE3_BENCH_POSE.unitA.width / 2;
  const unitATop = SCENE3_BENCH_POSE.unitA.baseY - unitAH;

  const unitBH = SCENE3_BENCH_POSE.unitB.width * (600 / 800);
  const unitBLeft = SCENE3_BENCH_POSE.unitB.centerX - SCENE3_BENCH_POSE.unitB.width / 2;
  const unitBTop = SCENE3_BENCH_POSE.unitB.baseY - unitBH;

  let hudBadge = 'QUALITY CONTROL';
  let hudTitle = 'Uji Quality Control Unit';
  let hudStep = 'Pengecekan menyeluruh satu per satu sebelum pemilik dikabari';
  let hudAccent: string = EP5_COLORS.blueBright;

  if (frame >= zoomAStart + 8 && frame < panToBStart + 10) {
    hudBadge = 'QC UNIT MILIK A • KEYBOARD';
    hudTitle = 'Uji Respons Keyboard';
    hudStep = 'Tes tiap tombol aktif & kestabilan kursor tanpa menekan sendiri';
    hudAccent = frame >= kbVerdictFrame ? EP5_COLORS.healthy : EP5_COLORS.blueBright;
  } else if (frame >= panToBStart + 10 && frame < zoomOutStart + 8) {
    hudBadge = 'QC UNIT MILIK B • PANEL LCD';
    hudTitle = 'Uji Kejernihan & Kalibrasi';
    hudStep = 'Cek keseragaman warna, ketajaman layar & garansi resmi';
    hudAccent = frame >= lcdVerdictFrame ? EP5_COLORS.healthy : EP5_COLORS.blueBright;
  } else if (frame >= zoomOutStart + 8) {
    hudBadge = 'LOLOS QUALITY CONTROL';
    hudTitle = 'Kedua Unit Lolos QC';
    hudStep = 'Teknisi konfirmasi selesai ke admin untuk mengabari pemilik';
    hudAccent = EP5_COLORS.healthy;
  }

  return (
    <AbsoluteFill style={{ backgroundColor: EP5_COLORS.deepSurface, overflow: 'hidden' }}>
      <AudioStage
        bedSrc=""
        sfxTrackSrc=""
        musicSrc="audio/songs/B27-vox-documentary-piano.wav"
        narrationSrc="audio/vo/ep5/ep5-scene4.mp3"
        words={SCENE4_DUCK_WORDS}
        baseMusicVolume={0.14}
        narrationVolume={1.0}
      />

      {KEYBOARD_LCD_SCENE4_DURATION > 300 && (
        <Sequence from={300} durationInFrames={KEYBOARD_LCD_SCENE4_DURATION - 300}>
          <Audio
            src={staticFile('audio/songs/B27-vox-documentary-piano.wav')}
            volume={(localFrame) => {
              const globalFrame = localFrame + 300;
              const duck = duckEnvelope[Math.min(globalFrame, duckEnvelope.length - 1)] ?? 1;
              const fadeIn = Math.min(1, localFrame / 4);
              const rem = durationInFrames - globalFrame;
              const fadeOut = Math.min(1, rem / Math.max(1, fadeOutFrames));
              return 0.14 * duck * fadeIn * fadeOut;
            }}
          />
        </Sequence>
      )}

      <SfxCue frame={qcIntroPill} sfx="pop-in" volume={0.22} durationInFrames={16} />
      <SfxCue frame={zoomAStart} sfx="transition-maximize" volume={0.24} durationInFrames={22} />
      <SfxCue frame={kbTestStart + 6} sfx="typing-soft" volume={0.2} durationInFrames={44} />
      <SfxCue frame={kbVerdictFrame} sfx="confirm-chime" volume={0.26} durationInFrames={22} />

      <SfxCue frame={panToBStart} sfx="transition-swipe" volume={0.24} durationInFrames={24} />
      <SfxCue frame={lcdTestStart + 8} sfx="data-reveal" volume={0.24} durationInFrames={24} />
      <SfxCue frame={lcdVerdictFrame} sfx="confirm-chime" volume={0.26} durationInFrames={22} />

      <SfxCue frame={zoomOutStart} sfx="transition-minimize" volume={0.24} durationInFrames={22} />
      <SfxCue frame={lolosQcBanner} sfx="confirm-glass" volume={0.26} durationInFrames={20} />

      <SfxCue frame={crossfadeStart} sfx="transition-whoosh-soft" volume={0.26} durationInFrames={22} />
      <CustomSfx frame={adminSendA} file="wa-send.wav" volume={0.42} durationInFrames={18} />
      <CustomSfx frame={adminSendB} file="wa-send.wav" volume={0.42} durationInFrames={18} />
      <SfxCue frame={customerReplyA} sfx="pop-plop" volume={0.32} durationInFrames={18} />
      <SfxCue frame={customerReplyB} sfx="pop-plop" volume={0.32} durationInFrames={18} />
      <SfxCue frame={readyPickupBanner} sfx="confirm-chime" volume={0.3} durationInFrames={24} />

      {showBenchLayer && (
        <AbsoluteFill style={{ opacity: 1 - toReceptionT }}>
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              width: KEYBOARD_LCD_WIDTH,
              height: KEYBOARD_LCD_HEIGHT,
              transformOrigin: '0px 0px',
              transform: `translate3d(${camTx.toFixed(2)}px, ${camTy.toFixed(2)}px, 0) scale(${cam.zoom.toFixed(4)})`,
            }}
          >
            <ServiceBenchStage hideScrewdriver hidePasteSyringe>
              <PcBuildBackdropWall />

              <div
                style={{
                  position: 'absolute',
                  left: SCENE3_BENCH_POSE.leftFlankX,
                  top: SCENE3_BENCH_POSE.flankTopY,
                  zIndex: 14,
                }}
              >
                <OldPartReturnTray variant="keyboard" enterProgress={1} />
              </div>

              <div
                style={{
                  position: 'absolute',
                  left: SCENE3_BENCH_POSE.rightFlankX,
                  top: SCENE3_BENCH_POSE.flankTopY,
                  zIndex: 14,
                }}
              >
                <OldPartReturnTray variant="lcd" enterProgress={1} />
              </div>

              <div style={{ position: 'absolute', left: unitALeft, top: unitATop, zIndex: 10 }}>
                <div
                  style={{
                    position: 'absolute',
                    left: '50%',
                    top: -72,
                    transform: 'translateX(-50%)',
                    opacity: wideHudOpacity,
                    zIndex: 16,
                  }}
                >
                  <UnitLabelSticker
                    label="Milik A"
                    subLabel={frame >= zoomOutStart ? 'LOLOS QC ✓' : 'SIAP UJI QC'}
                    accentColor={frame >= zoomOutStart ? EP5_COLORS.healthy : EP5_COLORS.blue}
                    approved={frame >= zoomOutStart}
                    approvedLabel="LOLOS QC"
                    compact
                  />
                </div>
                <LaptopRig
                  width={SCENE3_BENCH_POSE.unitA.width}
                  variant="dark"
                  ambientTint="cool"
                  handsVisible={0}
                  screen={
                    frame >= zoomAStart + 10 && frame < zoomOutStart + 8 ? (
                      <KeyboardQcTestScreen testProgress={kbTestProgress} />
                    ) : (
                      <CleanHealthyScreen variant="dark" />
                    )
                  }
                />
              </div>

              <div style={{ position: 'absolute', left: unitBLeft, top: unitBTop, zIndex: 10 }}>
                <div
                  style={{
                    position: 'absolute',
                    left: '50%',
                    top: -72,
                    transform: 'translateX(-50%)',
                    opacity: wideHudOpacity,
                    zIndex: 16,
                  }}
                >
                  <UnitLabelSticker
                    label="Milik B"
                    subLabel={frame >= zoomOutStart ? 'LOLOS QC ✓' : 'SIAP UJI QC'}
                    accentColor={frame >= zoomOutStart ? EP5_COLORS.healthy : EP5_COLORS.darkBlue}
                    approved={frame >= zoomOutStart}
                    approvedLabel="LOLOS QC"
                    compact
                  />
                </div>
                <LaptopRig
                  width={SCENE3_BENCH_POSE.unitB.width}
                  variant="silver"
                  ambientTint="cool"
                  handsVisible={0}
                  screen={
                    frame >= panToBStart + 10 && frame < zoomOutStart + 8 ? (
                      <LcdQcCalibrationScreen calibrationProgress={lcdTestProgress} />
                    ) : (
                      <CleanHealthyScreen variant="silver" />
                    )
                  }
                />
              </div>
            </ServiceBenchStage>
          </div>

          <BenchQcTopHud
            badgeText={hudBadge}
            titleText={hudTitle}
            stepText={hudStep}
            accentColor={hudAccent}
          />

          {introPillSpring > 0.01 && (
            <div
              style={{
                position: 'absolute',
                left: 110,
                right: 110,
                top: 1418,
                display: 'flex',
                justifyContent: 'center',
                opacity: introPillSpring,
                transform: `translate3d(0, ${((1 - introPillSpring) * 18).toFixed(1)}px, 0)`,
                pointerEvents: 'none',
                zIndex: 28,
              }}
            >
              <div
                style={{
                  padding: '15px 28px',
                  borderRadius: 16,
                  backgroundColor: 'rgba(10, 42, 53, 0.94)',
                  border: `2px solid ${EP5_COLORS.blueBright}`,
                  boxShadow: '0 14px 32px rgba(0, 0, 0, 0.42)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 12,
                }}
              >
                <div style={{ width: 11, height: 11, borderRadius: 6, backgroundColor: EP5_COLORS.blueSky }} />
                <span style={{ fontFamily: EP5_FONTS.heading, fontSize: 24, fontWeight: 800, color: EP5_COLORS.white }}>
                  Checklist Quality Control • Uji Satu Per Satu
                </span>
              </div>
            </div>
          )}

          <QcVerdictBanner
            title="Keyboard Responsif • Normal"
            subtitle="SEMUA TOMBOL AKURAT • ZERO GHOST TYPING ✓"
            triggerFrame={kbVerdictFrame}
            fadeOut={kbVerdictFadeOut}
          />

          <QcVerdictBanner
            title="LCD Jernih & Terkalibrasi • Bergaransi"
            subtitle="0 DEAD PIXEL • WARNA MERATA • GARANSI RESMI ✓"
            triggerFrame={lcdVerdictFrame}
            fadeOut={lcdVerdictFadeOut}
          />

          {lolosQcSpring > 0.01 && (
            <div
              style={{
                position: 'absolute',
                left: 96,
                right: 96,
                top: 1418,
                display: 'flex',
                justifyContent: 'center',
                opacity: lolosQcSpring,
                transform: `translate3d(0, ${((1 - lolosQcSpring) * 18).toFixed(1)}px, 0) scale(${(0.93 + lolosQcSpring * 0.07).toFixed(3)})`,
                pointerEvents: 'none',
                zIndex: 30,
              }}
            >
              <div
                style={{
                  padding: '15px 30px',
                  borderRadius: 18,
                  background: `linear-gradient(90deg, #15803D 0%, ${EP5_COLORS.healthy} 100%)`,
                  border: '2px solid rgba(255, 255, 255, 0.58)',
                  boxShadow: '0 16px 38px rgba(34, 197, 94, 0.36)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 14,
                }}
              >
                <svg width={26} height={26} viewBox="0 0 24 24">
                  <circle cx={12} cy={12} r={11} fill={EP5_COLORS.white} />
                  <path
                    d="M 7 12.2 L 10.4 15.6 L 17.2 8.5"
                    fill="none"
                    stroke="#15803D"
                    strokeWidth={2.8}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <span style={{ fontFamily: EP5_FONTS.heading, fontSize: 27, fontWeight: 800, color: EP5_COLORS.white }}>
                  LOLOS QC • SIAP DIAMBIL
                </span>
              </div>
            </div>
          )}
        </AbsoluteFill>
      )}

      {showReceptionLayer && (
        <AbsoluteFill style={{ opacity: toReceptionT }}>
          <ReceptionDeskStage
            unitAEnter={1}
            unitBEnter={1}
            tagAEnter={1}
            tagBEnter={1}
            approvedA
            approvedB
            approvedLabel="SIAP DIAMBIL"
            repairedScreens
            showWallSignage
          >
            <ReadyPickupChatOverlay
              openFrame={chatOpenFrame}
              adminSendAFrame={adminSendA}
              adminSendBFrame={adminSendB}
              replyAFrame={customerReplyA}
              replyBFrame={customerReplyB}
              pickupBannerFrame={readyPickupBanner}
            />
          </ReceptionDeskStage>
        </AbsoluteFill>
      )}

      <PhraseSubtitle phrases={SCENE4_PHRASES} bottomOffset={EP5_SAFE_ZONE.subtitleBottom} />
    </AbsoluteFill>
  );
};

export default Scene4QcKonfirmasiSiap;
