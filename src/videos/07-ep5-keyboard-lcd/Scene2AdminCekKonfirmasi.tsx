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
import { AdminChatConsole, ConfirmationChatOverlay } from './components/AdminChatConsole';
import {
  DiagVerdictCard,
  FlexConnectorCallout,
  KeyboardDiagScreen,
  LcdDiagScreen,
} from './components/DiagnosticScreens';
import { LaptopRig } from './components/LaptopRig';
import { BrokenLcdScreen, GhostTypingScreen } from './components/LaptopScreens';
import { PhraseSubtitle } from './components/PhraseSubtitle';
import { ReceptionDeskStage, UnitLabelSticker } from './components/ReceptionDeskStage';
import {
  BENCH_LAPTOPS_POSE,
  EP5_COLORS,
  EP5_FONTS,
  EP5_SAFE_ZONE,
  KEYBOARD_LCD_HEIGHT,
  KEYBOARD_LCD_SCENE2_DURATION,
  KEYBOARD_LCD_WIDTH,
} from './constants';
import { SCENE2_CUES, SCENE2_DUCK_WORDS, SCENE2_PHRASES } from './timing';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

interface BenchCameraPose {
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

const resolveBenchCamera = (frame: number): BenchCameraPose => {
  const { zoomAStart, zoomAEnd, panAToBStart, panAToBEnd } = SCENE2_CUES;
  const wide: BenchCameraPose = { focusX: 540, focusY: 960, zoom: 1.0 };
  const targetA: BenchCameraPose = { focusX: BENCH_LAPTOPS_POSE.unitA.centerX, focusY: 1155, zoom: 1.78 };
  const targetB: BenchCameraPose = { focusX: BENCH_LAPTOPS_POSE.unitB.centerX, focusY: 1155, zoom: 1.78 };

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
  if (frame <= panAToBStart) {
    return targetA;
  }
  if (frame <= panAToBEnd) {
    const t = interpolate(frame, [panAToBStart, panAToBEnd], [0, 1], {
      ...clamp,
      easing: Easing.inOut(Easing.cubic),
    });
    return {
      focusX: interpolate(t, [0, 1], [targetA.focusX, targetB.focusX], clamp),
      focusY: targetA.focusY,
      zoom: targetA.zoom,
    };
  }
  return targetB;
};

const ReceptionBabak1Hud: React.FC<{ enterFrame: number; readyFrame: number }> = ({ enterFrame, readyFrame }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headerEnter = spring({
    frame: frame - enterFrame,
    fps,
    config: { damping: 16, stiffness: 180, mass: 0.75 },
  });
  const readySpring = spring({
    frame: frame - readyFrame,
    fps,
    config: { damping: 15, stiffness: 190, mass: 0.72 },
  });

  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 25 }}>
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
          opacity: headerEnter,
          transform: `translate3d(0, ${((1 - headerEnter) * 18).toFixed(1)}px, 0)`,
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
            border: `2px solid ${EP5_COLORS.blue}`,
          }}
        >
          <span style={{ fontFamily: EP5_FONTS.heading, fontSize: 20, fontWeight: 800, color: EP5_COLORS.white }}>
            MOHEF TECH
          </span>
          <span style={{ color: 'rgba(186, 230, 253, 0.5)', fontWeight: 700 }}>|</span>
          <span style={{ fontFamily: EP5_FONTS.mono, fontSize: 16, fontWeight: 700, color: EP5_COLORS.blueIce }}>
            MEJA PENERIMAAN TOKO
          </span>
        </div>

        <div
          style={{
            fontFamily: EP5_FONTS.heading,
            fontSize: 48,
            fontWeight: 800,
            lineHeight: 1.1,
            letterSpacing: -0.9,
            color: EP5_COLORS.white,
            textAlign: 'center',
            textShadow: '0 4px 18px rgba(0, 0, 0, 0.42)',
          }}
        >
          Kedua Unit Diterima Rapi
        </div>
        <div
          style={{
            fontFamily: EP5_FONTS.body,
            fontSize: 22,
            fontWeight: 600,
            color: EP5_COLORS.blueIce,
            textAlign: 'center',
          }}
        >
          Diberi label unit jelas agar tidak tertukar saat dicek
        </div>
      </div>

      {readySpring > 0.01 && (
        <div
          style={{
            position: 'absolute',
            left: 140,
            right: 140,
            top: 1412,
            display: 'flex',
            justifyContent: 'center',
            opacity: readySpring,
            transform: `translate3d(0, ${((1 - readySpring) * 18).toFixed(1)}px, 0)`,
          }}
        >
          <div
            style={{
              padding: '14px 28px',
              borderRadius: 16,
              backgroundColor: 'rgba(10, 42, 53, 0.94)',
              border: `2px solid ${EP5_COLORS.blueBright}`,
              boxShadow: '0 14px 32px rgba(0, 0, 0, 0.42)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 12,
            }}
          >
            <div style={{ width: 11, height: 11, borderRadius: 6, backgroundColor: EP5_COLORS.healthy }} />
            <span style={{ fontFamily: EP5_FONTS.heading, fontSize: 24, fontWeight: 800, color: EP5_COLORS.white }}>
              Milik A & Milik B Terdaftar • Lanjut Cek Teknisi
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

const BenchTopHud: React.FC<{ activeUnit: 'wide' | 'A' | 'B' }> = ({ activeUnit }) => {
  const modeLabel =
    activeUnit === 'A'
      ? 'CEK UNIT MILIK A • KEYBOARD'
      : activeUnit === 'B'
      ? 'CEK UNIT MILIK B • PANEL LCD'
      : 'CEK MENYELURUH TEKNISI';

  const titleText =
    activeUnit === 'A'
      ? 'Cek Input & Jalur Keyboard'
      : activeUnit === 'B'
      ? 'Cek Layar & Jalur Fleksibel'
      : 'Meja Servis Mohef Tech';

  return (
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
          border: `2px solid ${EP5_COLORS.blue}`,
        }}
      >
        <span style={{ fontFamily: EP5_FONTS.heading, fontSize: 20, fontWeight: 800, color: EP5_COLORS.white }}>
          MOHEF TECH
        </span>
        <span style={{ color: 'rgba(186, 230, 253, 0.5)', fontWeight: 700 }}>|</span>
        <span style={{ fontFamily: EP5_FONTS.mono, fontSize: 16, fontWeight: 700, color: EP5_COLORS.blueIce }}>
          {modeLabel}
        </span>
      </div>
      <div
        style={{
          fontFamily: EP5_FONTS.heading,
          fontSize: 46,
          fontWeight: 800,
          lineHeight: 1.1,
          letterSpacing: -0.9,
          color: EP5_COLORS.white,
          textAlign: 'center',
          textShadow: '0 4px 18px rgba(0, 0, 0, 0.45)',
        }}
      >
        {titleText}
      </div>
    </div>
  );
};

export const Scene2AdminCekKonfirmasi: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const duckEnvelope = useMemo(
    () => buildDuckEnvelope(SCENE2_DUCK_WORDS, fps, durationInFrames, 0.32),
    [fps, durationInFrames]
  );
  const fadeOutFrames = Math.round(fps * 1.4);

  const {
    adminReplyA,
    adminReplyB,
    adminRouteBadge,
    toReceptionStart,
    toReceptionEnd,
    unitAStick,
    unitBStick,
    receptionReady,
    toBenchStart,
    toBenchEnd,
    zoomAStart,
    zoomAEnd,
    verdictAFrame,
    panAToBStart,
    panAToBEnd,
    verdictBFrame,
    toConfirmStart,
    toConfirmEnd,
    confirmSendA,
    confirmSendB,
    approveA,
    approveB,
    executeBanner,
  } = SCENE2_CUES;

  const toRecT = interpolate(frame, [toReceptionStart, toReceptionEnd], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
  const toBenchT = interpolate(frame, [toBenchStart, toBenchEnd], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
  const toConfirmT = interpolate(frame, [toConfirmStart, toConfirmEnd], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });

  const showAdminChat = frame <= toReceptionEnd + 2;
  const showReceptionBabak1 = frame >= toReceptionStart && frame <= toBenchEnd + 2;
  const showBenchBabak2 = frame >= toBenchStart && frame <= toConfirmEnd + 2;
  const showConfirmBabak3 = frame >= toConfirmStart;

  const unitAEnter = spring({
    frame: frame - (toReceptionStart + 6),
    fps,
    config: { damping: 17, stiffness: 155, mass: 0.82 },
  });
  const unitBEnter = spring({
    frame: frame - (toReceptionStart + 14),
    fps,
    config: { damping: 17, stiffness: 155, mass: 0.82 },
  });
  const tagAEnter = spring({
    frame: frame - unitAStick,
    fps,
    config: { damping: 15, stiffness: 180, mass: 0.75 },
  });
  const tagBEnter = spring({
    frame: frame - unitBStick,
    fps,
    config: { damping: 15, stiffness: 180, mass: 0.75 },
  });

  const benchCam = resolveBenchCamera(frame);
  const benchTx = KEYBOARD_LCD_WIDTH / 2 - benchCam.focusX * benchCam.zoom;
  const benchTy = KEYBOARD_LCD_HEIGHT / 2 - benchCam.focusY * benchCam.zoom;

  const diagAProgress = interpolate(frame, [zoomAStart + 10, zoomAEnd + 10], [0, 1], clamp);
  const diagBProgress = interpolate(frame, [panAToBStart + 10, panAToBEnd + 8], [0, 1], clamp);
  const wideTagOpacity = interpolate(benchCam.zoom, [1.05, 1.38], [1, 0], clamp);

  const verdictAFadeOut = interpolate(frame, [panAToBStart - 2, panAToBStart + 12], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
  const verdictBFadeOut = interpolate(frame, [toConfirmStart, toConfirmEnd - 4], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });

  const flexCalloutVisible =
    interpolate(frame, [panAToBEnd - 2, panAToBEnd + 12], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) }) *
    (1 - verdictBFadeOut);

  const benchActiveUnit: 'wide' | 'A' | 'B' =
    frame >= zoomAStart + 10 && frame < panAToBStart + 13
      ? 'A'
      : frame >= panAToBStart + 13
      ? 'B'
      : 'wide';

  const benchAH = BENCH_LAPTOPS_POSE.unitA.width * (600 / 800);
  const benchALeft = BENCH_LAPTOPS_POSE.unitA.centerX - BENCH_LAPTOPS_POSE.unitA.width / 2;
  const benchATop = BENCH_LAPTOPS_POSE.unitA.baseY - benchAH;

  const benchBH = BENCH_LAPTOPS_POSE.unitB.width * (600 / 800);
  const benchBLeft = BENCH_LAPTOPS_POSE.unitB.centerX - BENCH_LAPTOPS_POSE.unitB.width / 2;
  const benchBTop = BENCH_LAPTOPS_POSE.unitB.baseY - benchBH;

  const babak3ClosingScale = interpolate(frame, [executeBanner, durationInFrames - 1], [1.0, 1.03], {
    ...clamp,
    easing: Easing.out(Easing.quad),
  });

  return (
    <AbsoluteFill style={{ backgroundColor: EP5_COLORS.deepSurface, overflow: 'hidden' }}>
      <AudioStage
        bedSrc=""
        sfxTrackSrc=""
        musicSrc="audio/songs/B27-vox-documentary-piano.wav"
        narrationSrc="audio/vo/ep5/ep5-scene2.mp3"
        words={SCENE2_DUCK_WORDS}
        baseMusicVolume={0.14}
        narrationVolume={1.0}
      />

      {KEYBOARD_LCD_SCENE2_DURATION > 300 && (
        <Sequence from={300} durationInFrames={KEYBOARD_LCD_SCENE2_DURATION - 300}>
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

      <SfxCue frame={6} sfx="pop-in" volume={0.22} durationInFrames={16} />
      <CustomSfx frame={adminReplyA} file="wa-send.wav" volume={0.44} durationInFrames={18} />
      <CustomSfx frame={adminReplyB} file="wa-send.wav" volume={0.44} durationInFrames={18} />
      <SfxCue frame={adminRouteBadge} sfx="confirm-glass" volume={0.24} durationInFrames={18} />
      <SfxCue frame={toReceptionStart} sfx="transition-swipe" volume={0.28} durationInFrames={24} />
      <SfxCue frame={unitAStick} sfx="pop-in" volume={0.26} durationInFrames={16} />
      <SfxCue frame={unitBStick} sfx="pop-in" volume={0.26} durationInFrames={16} />
      <SfxCue frame={receptionReady} sfx="confirm-chime" volume={0.24} durationInFrames={20} />

      <SfxCue frame={toBenchStart} sfx="transition-whoosh-soft" volume={0.26} durationInFrames={24} />
      <SfxCue frame={zoomAStart} sfx="transition-maximize" volume={0.24} durationInFrames={24} />
      <CustomSfx frame={zoomAEnd} file="keyboard-glitch.wav" volume={0.2} durationInFrames={36} />
      <SfxCue frame={verdictAFrame} sfx="data-reveal" volume={0.26} durationInFrames={24} />
      <SfxCue frame={panAToBStart} sfx="transition-swipe" volume={0.24} durationInFrames={26} />
      <SfxCue frame={panAToBEnd} sfx="click-soft" volume={0.22} durationInFrames={14} />
      <SfxCue frame={verdictBFrame} sfx="data-reveal" volume={0.26} durationInFrames={24} />

      <SfxCue frame={toConfirmStart} sfx="transition-whoosh-soft" volume={0.26} durationInFrames={24} />
      <SfxCue frame={toConfirmEnd - 4} sfx="pop-in" volume={0.22} durationInFrames={16} />
      <CustomSfx frame={confirmSendA} file="wa-send.wav" volume={0.42} durationInFrames={18} />
      <CustomSfx frame={confirmSendB} file="wa-send.wav" volume={0.42} durationInFrames={18} />
      <SfxCue frame={approveA} sfx="pop-plop" volume={0.34} durationInFrames={18} />
      <SfxCue frame={approveB} sfx="pop-plop" volume={0.34} durationInFrames={18} />
      <SfxCue frame={approveB + 8} sfx="confirm-chime" volume={0.3} durationInFrames={22} />
      <SfxCue frame={executeBanner} sfx="toggle-on" volume={0.28} durationInFrames={18} />

      {showAdminChat && (
        <AbsoluteFill
          style={{
            opacity: 1 - toRecT,
            transform: `translate3d(${(-toRecT * 220).toFixed(1)}px, 0, 0)`,
          }}
        >
          <AdminChatConsole
            replyAFrame={adminReplyA}
            replyBFrame={adminReplyB}
            routeBadgeFrame={adminRouteBadge}
          />
        </AbsoluteFill>
      )}

      {showReceptionBabak1 && (
        <AbsoluteFill
          style={{
            opacity: toRecT * (1 - toBenchT),
            transform: `translate3d(${((1 - toRecT) * 220 - toBenchT * 120).toFixed(1)}px, 0, 0)`,
          }}
        >
          <ReceptionDeskStage
            unitAEnter={unitAEnter}
            unitBEnter={unitBEnter}
            tagAEnter={tagAEnter}
            tagBEnter={tagBEnter}
            showWallSignage
          >
            <ReceptionBabak1Hud enterFrame={toReceptionStart + 4} readyFrame={receptionReady} />
          </ReceptionDeskStage>
        </AbsoluteFill>
      )}

      {showBenchBabak2 && (
        <AbsoluteFill
          style={{
            opacity: toBenchT * (1 - toConfirmT),
          }}
        >
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              width: KEYBOARD_LCD_WIDTH,
              height: KEYBOARD_LCD_HEIGHT,
              transformOrigin: '0px 0px',
              transform: `translate3d(${benchTx.toFixed(2)}px, ${benchTy.toFixed(2)}px, 0) scale(${benchCam.zoom.toFixed(4)})`,
            }}
          >
            <ServiceBenchStage hideScrewdriver hidePasteSyringe>
              <div style={{ position: 'absolute', left: benchALeft, top: benchATop }}>
                <div
                  style={{
                    position: 'absolute',
                    left: '50%',
                    top: -76,
                    transform: 'translateX(-50%)',
                    opacity: wideTagOpacity,
                    zIndex: 10,
                  }}
                >
                  <UnitLabelSticker
                    label="Milik A"
                    subLabel={frame >= verdictAFrame ? 'GANTI KEYBOARD' : '#01 • CEK KEYBOARD'}
                    accentColor={frame >= verdictAFrame ? EP5_COLORS.alert : EP5_COLORS.blue}
                    compact
                  />
                </div>
                <LaptopRig
                  width={BENCH_LAPTOPS_POSE.unitA.width}
                  variant="dark"
                  ambientTint="cool"
                  handsVisible={0}
                  ghostKeyPulse={frame >= zoomAStart && frame <= panAToBEnd ? 1 : 0.25}
                  screen={
                    frame >= zoomAStart + 8 ? (
                      <KeyboardDiagScreen activeProgress={diagAProgress} />
                    ) : (
                      <GhostTypingScreen typedProgress={1} ghostProgress={0.85} freezeFrame={210} />
                    )
                  }
                />
                <div
                  style={{
                    position: 'absolute',
                    left: 34,
                    bottom: 24,
                    padding: '3px 9px',
                    borderRadius: 6,
                    backgroundColor: EP5_COLORS.white,
                    border: `1.8px solid ${EP5_COLORS.blue}`,
                    fontFamily: EP5_FONTS.heading,
                    fontSize: 13,
                    fontWeight: 800,
                    color: EP5_COLORS.darkBlue,
                  }}
                >
                  Milik A
                </div>
              </div>

              <div style={{ position: 'absolute', left: benchBLeft, top: benchBTop }}>
                <div
                  style={{
                    position: 'absolute',
                    left: '50%',
                    top: -76,
                    transform: 'translateX(-50%)',
                    opacity: wideTagOpacity,
                    zIndex: 10,
                  }}
                >
                  <UnitLabelSticker
                    label="Milik B"
                    subLabel={frame >= verdictBFrame ? 'GANTI PANEL LCD' : '#02 • CEK LCD'}
                    accentColor={frame >= verdictBFrame ? EP5_COLORS.alert : EP5_COLORS.darkBlue}
                    compact
                  />
                </div>
                <LaptopRig
                  width={BENCH_LAPTOPS_POSE.unitB.width}
                  variant="silver"
                  ambientTint="cool"
                  handsVisible={0}
                  screen={
                    frame >= panAToBStart + 8 ? (
                      <LcdDiagScreen scanProgress={diagBProgress} />
                    ) : (
                      <BrokenLcdScreen intensity={1} freezeFrame={300} />
                    )
                  }
                />
                <div
                  style={{
                    position: 'absolute',
                    right: 34,
                    bottom: 24,
                    padding: '3px 9px',
                    borderRadius: 6,
                    backgroundColor: EP5_COLORS.white,
                    border: `1.8px solid ${EP5_COLORS.darkBlue}`,
                    fontFamily: EP5_FONTS.heading,
                    fontSize: 13,
                    fontWeight: 800,
                    color: EP5_COLORS.darkBlue,
                  }}
                >
                  Milik B
                </div>
              </div>
            </ServiceBenchStage>
          </div>

          <BenchTopHud activeUnit={benchActiveUnit} />

          <DiagVerdictCard
            unitLabel="Milik A"
            subtitle="CEK INPUT & MATRIX KEYBOARD"
            checks={[
              { text: 'Ghost typing (tombol K konslet)', ok: false },
              { text: '6 tombol mati • jalur keyboard rusak', ok: false },
            ]}
            verdict="Perlu Ganti Keyboard"
            triggerFrame={verdictAFrame}
            fadeOut={verdictAFadeOut}
          />

          <DiagVerdictCard
            unitLabel="Milik B"
            subtitle="CEK PANEL & KONEKTOR FLEKSIBEL"
            checks={[
              { text: 'Jalur konektor fleksibel eDP normal', ok: true },
              { text: 'Kerusakan fisik panel & garis LCD', ok: false },
            ]}
            verdict="Perlu Ganti Panel LCD"
            triggerFrame={verdictBFrame}
            fadeOut={verdictBFadeOut}
          />

          <FlexConnectorCallout visible={flexCalloutVisible} />
        </AbsoluteFill>
      )}

      {showConfirmBabak3 && (
        <AbsoluteFill
          style={{
            opacity: toConfirmT,
            transformOrigin: '540px 960px',
            transform: `scale(${babak3ClosingScale.toFixed(4)})`,
          }}
        >
          <ReceptionDeskStage
            unitAEnter={1}
            unitBEnter={1}
            tagAEnter={1}
            tagBEnter={1}
            approvedA={frame >= approveA + 6}
            approvedB={frame >= approveB + 6}
            showWallSignage
          >
            <ConfirmationChatOverlay
              openFrame={toConfirmEnd - 4}
              sendAFrame={confirmSendA}
              sendBFrame={confirmSendB}
              approveAFrame={approveA}
              approveBFrame={approveB}
              executeBannerFrame={executeBanner}
            />
          </ReceptionDeskStage>
        </AbsoluteFill>
      )}

      <PhraseSubtitle phrases={SCENE2_PHRASES} bottomOffset={EP5_SAFE_ZONE.subtitleBottom} />
    </AbsoluteFill>
  );
};

export default Scene2AdminCekKonfirmasi;
