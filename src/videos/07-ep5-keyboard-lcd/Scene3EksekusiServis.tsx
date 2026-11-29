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
import { KeyboardTanamAssembly, LcdRepairAssembly } from './components/HardwareRepairRigs';
import { LaptopRig } from './components/LaptopRig';
import { BrokenLcdScreen, GhostTypingScreen } from './components/LaptopScreens';
import { PcBuildBackdropWall } from './components/PcBuildBackdropWall';
import { PhraseSubtitle } from './components/PhraseSubtitle';
import { UnitLabelSticker } from './components/ReceptionDeskStage';
import {
  CleanHealthyScreen,
  OldPartReturnTray,
  ReplacementPartBox,
} from './components/ServicePartsAndTools';
import {
  EP5_COLORS,
  EP5_FONTS,
  EP5_SAFE_ZONE,
  KEYBOARD_LCD_HEIGHT,
  KEYBOARD_LCD_SCENE3_DURATION,
  KEYBOARD_LCD_WIDTH,
  SCENE3_BENCH_POSE,
} from './constants';
import { SCENE3_CUES, SCENE3_DUCK_WORDS, SCENE3_PHRASES } from './timing';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

interface Scene3CameraPose {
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

const resolveScene3Camera = (frame: number): Scene3CameraPose => {
  const { zoomAStart, zoomAEnd, panToBStart, panToBEnd, zoomOutStart, zoomOutEnd } = SCENE3_CUES;
  const wide: Scene3CameraPose = { focusX: 540, focusY: 960, zoom: 1.0 };
  const targetA: Scene3CameraPose = {
    focusX: SCENE3_BENCH_POSE.unitA.centerX,
    focusY: 1235,
    zoom: 2.42,
  };
  const targetB: Scene3CameraPose = {
    focusX: SCENE3_BENCH_POSE.unitB.centerX,
    focusY: 1235,
    zoom: 2.42,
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

const Scene3TopHud: React.FC<{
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

export const Scene3EksekusiServis: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const duckEnvelope = useMemo(
    () => buildDuckEnvelope(SCENE3_DUCK_WORDS, fps, durationInFrames, 0.32),
    [fps, durationInFrames]
  );
  const fadeOutFrames = Math.round(fps * 1.4);

  const {
    boxAEnter,
    boxBEnter,
    readyPill,
    zoomAStart,
    zoomAEnd,
    kbCoverOpen,
    kbTrimStart,
    kbTrimEnd,
    kbOldLiftStart,
    kbOldLiftEnd,
    kbNewSeatStart,
    kbNewSeatEnd,
    kbSolderStart,
    kbSolderEnd,
    panToBStart,
    panToBEnd,
    lcdOpenStart,
    lcdUnplugFrame,
    lcdSeparateStart,
    lcdSeparateEnd,
    lcdBezelPryStart,
    lcdBezelLiftStart,
    lcdBezelLiftEnd,
    lcdOldRemoveStart,
    lcdOldRemoveEnd,
    lcdNewSeatStart,
    lcdNewSeatEnd,
    lcdTapeStart,
    lcdTapeEnd,
    lcdSerialBadge,
    lcdBezelCloseStart,
    lcdBezelCloseEnd,
    zoomOutStart,
    oldKbTrayEnter,
    oldLcdTrayEnter,
    transparencyBanner,
  } = SCENE3_CUES;

  const cam = resolveScene3Camera(frame);
  const camTx = KEYBOARD_LCD_WIDTH / 2 - cam.focusX * cam.zoom;
  const camTy = KEYBOARD_LCD_HEIGHT / 2 - cam.focusY * cam.zoom;
  const wideHudOpacity = interpolate(cam.zoom, [1.04, 1.38], [1, 0], clamp);

  const boxASpring = spring({
    frame: frame - boxAEnter,
    fps,
    config: { damping: 16, stiffness: 175, mass: 0.78 },
  });
  const boxBSpring = spring({
    frame: frame - boxBEnter,
    fps,
    config: { damping: 16, stiffness: 175, mass: 0.78 },
  });
  const boxFadeOut = interpolate(frame, [zoomAStart - 2, zoomAStart + 14], [0, 1], clamp);
  const readySpring =
    spring({
      frame: frame - readyPill,
      fps,
      config: { damping: 16, stiffness: 185, mass: 0.74 },
    }) *
    (1 - boxFadeOut);

  const kbRepairAlpha =
    interpolate(frame, [zoomAStart + 10, zoomAEnd], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) }) *
    (1 - interpolate(frame, [panToBStart + 2, panToBStart + 18], [0, 1], clamp));

  const kbCoverOpenProgress = interpolate(frame, [kbCoverOpen, kbCoverOpen + 18], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const kbTrimProgress = interpolate(frame, [kbTrimStart, kbTrimEnd], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.quad),
  });
  const kbOldLiftProgress = interpolate(frame, [kbOldLiftStart, kbOldLiftEnd], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
  const kbNewSeatProgress = interpolate(frame, [kbNewSeatStart, kbNewSeatEnd], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const kbSolderProgress = interpolate(frame, [kbSolderStart, kbSolderEnd], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.quad),
  });
  const kbCloseCoverProgress = interpolate(frame, [kbSolderEnd + 2, panToBStart], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });

  const lcdRepairAlpha =
    interpolate(frame, [panToBStart + 12, panToBEnd + 4], [0, 1], {
      ...clamp,
      easing: Easing.inOut(Easing.cubic),
    }) *
    (1 - interpolate(frame, [zoomOutStart, zoomOutStart + 14], [0, 1], clamp));

  const lcdUnplugProgress = interpolate(frame, [lcdUnplugFrame, lcdUnplugFrame + 16], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const lcdSeparateProgress = interpolate(frame, [lcdSeparateStart, lcdSeparateEnd], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
  const lcdBezelPryProgress = interpolate(frame, [lcdBezelPryStart, lcdBezelLiftStart], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.quad),
  });
  const lcdBezelLiftProgress = interpolate(frame, [lcdBezelLiftStart, lcdBezelLiftEnd], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const lcdOldRemoveProgress = interpolate(frame, [lcdOldRemoveStart, lcdOldRemoveEnd], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
  const lcdNewSeatProgress = interpolate(frame, [lcdNewSeatStart, lcdNewSeatEnd], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const lcdTapeProgress = interpolate(frame, [lcdTapeStart, lcdTapeEnd], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
  const lcdBezelCloseProgress = interpolate(frame, [lcdBezelCloseStart, lcdBezelCloseEnd], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });

  const serialMatchSpring =
    spring({
      frame: frame - lcdSerialBadge,
      fps,
      config: { damping: 15, stiffness: 190, mass: 0.72 },
    }) *
    (1 - interpolate(frame, [zoomOutStart - 2, zoomOutStart + 10], [0, 1], clamp));

  const oldKbTraySpring = spring({
    frame: frame - oldKbTrayEnter,
    fps,
    config: { damping: 16, stiffness: 175, mass: 0.76 },
  });
  const oldLcdTraySpring = spring({
    frame: frame - oldLcdTrayEnter,
    fps,
    config: { damping: 16, stiffness: 175, mass: 0.76 },
  });
  const transparencySpring = spring({
    frame: frame - transparencyBanner,
    fps,
    config: { damping: 16, stiffness: 185, mass: 0.75 },
  });

  const unitAH = SCENE3_BENCH_POSE.unitA.width * (600 / 800);
  const unitALeft = SCENE3_BENCH_POSE.unitA.centerX - SCENE3_BENCH_POSE.unitA.width / 2;
  const unitATop = SCENE3_BENCH_POSE.unitA.baseY - unitAH;

  const unitBH = SCENE3_BENCH_POSE.unitB.width * (600 / 800);
  const unitBLeft = SCENE3_BENCH_POSE.unitB.centerX - SCENE3_BENCH_POSE.unitB.width / 2;
  const unitBTop = SCENE3_BENCH_POSE.unitB.baseY - unitBH;

  let hudBadge = 'EKSEKUSI SERVIS';
  let hudTitle = 'Komponen Pengganti Siap';
  let hudStep = 'Keyboard tanam & panel LCD baru original siap di meja servis';
  let hudAccent: string = EP5_COLORS.blueBright;

  if (frame >= zoomAStart + 8 && frame < panToBStart + 10) {
    hudBadge = 'UNIT MILIK A • KEYBOARD TANAM';
    hudTitle = 'Ganti Keyboard Tanam Ori';
    if (frame < kbTrimStart) {
      hudStep = '1/3 • Bongkar casing bawah dengan aman';
    } else if (frame < kbNewSeatStart) {
      hudStep = '2/3 • Iris bekas atom solderan & lepas keyboard lama';
    } else {
      hudStep = '3/3 • Pasang keyboard ori & solder titik atom presisi';
      hudAccent = EP5_COLORS.healthy;
    }
  } else if (frame >= panToBStart + 10 && frame < zoomOutStart + 8) {
    hudBadge = 'UNIT MILIK B • PANEL LCD ORI';
    hudTitle = 'Ganti Panel LCD Original';
    if (frame < lcdBezelPryStart) {
      hudStep = '1/4 • Bongkar casing & pisahkan layar aman dari mobo';
    } else if (frame < lcdOldRemoveStart) {
      hudStep = '2/4 • Buka bezel layar hati-hati tanpa lecet';
    } else if (frame < lcdTapeStart) {
      hudStep = '3/4 • Lepas LCD retak & pasang panel LCD baru ori';
    } else {
      hudStep = '4/4 • Pasang solatip perekat rapi & cek serial number';
      hudAccent = EP5_COLORS.healthy;
    }
  } else if (frame >= zoomOutStart + 8) {
    hudBadge = 'TRANSPARANSI SERVIS';
    hudTitle = 'Komponen Lama Disimpan Rapi';
    hudStep = 'Unit terakit utuh & part bekas siap dikembalikan ke pemilik';
    hudAccent = EP5_COLORS.healthy;
  }

  return (
    <AbsoluteFill style={{ backgroundColor: EP5_COLORS.deepSurface, overflow: 'hidden' }}>
      <AudioStage
        bedSrc=""
        sfxTrackSrc=""
        musicSrc="audio/songs/B27-vox-documentary-piano.wav"
        narrationSrc="audio/vo/ep5/ep5-scene3.mp3"
        words={SCENE3_DUCK_WORDS}
        baseMusicVolume={0.14}
        narrationVolume={1.0}
      />

      {KEYBOARD_LCD_SCENE3_DURATION > 300 && (
        <Sequence from={300} durationInFrames={Math.min(300, KEYBOARD_LCD_SCENE3_DURATION - 300)}>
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

      {KEYBOARD_LCD_SCENE3_DURATION > 600 && (
        <Sequence from={600} durationInFrames={KEYBOARD_LCD_SCENE3_DURATION - 600}>
          <Audio
            src={staticFile('audio/songs/B27-vox-documentary-piano.wav')}
            volume={(localFrame) => {
              const globalFrame = localFrame + 600;
              const duck = duckEnvelope[Math.min(globalFrame, duckEnvelope.length - 1)] ?? 1;
              const fadeIn = Math.min(1, localFrame / 4);
              const rem = durationInFrames - globalFrame;
              const fadeOut = Math.min(1, rem / Math.max(1, fadeOutFrames));
              return 0.14 * duck * fadeIn * fadeOut;
            }}
          />
        </Sequence>
      )}

      <SfxCue frame={boxAEnter} sfx="pop-in" volume={0.24} durationInFrames={16} />
      <SfxCue frame={boxBEnter} sfx="pop-in" volume={0.24} durationInFrames={16} />
      <SfxCue frame={readyPill} sfx="confirm-glass" volume={0.22} durationInFrames={18} />

      <SfxCue frame={zoomAStart} sfx="transition-maximize" volume={0.24} durationInFrames={22} />
      <CustomSfx frame={kbCoverOpen} file="pc-panel-open.mp3" volume={0.36} durationInFrames={20} />
      <SfxCue frame={kbTrimStart} sfx="tick-soft" volume={0.22} durationInFrames={12} />
      <SfxCue frame={kbTrimStart + 10} sfx="click-soft" volume={0.22} durationInFrames={12} />
      <SfxCue frame={kbTrimStart + 20} sfx="tick-soft" volume={0.22} durationInFrames={12} />
      <SfxCue frame={kbOldLiftStart} sfx="transition-whoosh-soft" volume={0.24} durationInFrames={18} />
      <CustomSfx frame={kbNewSeatEnd - 4} file="pc-mobo-seat.mp3" volume={0.38} durationInFrames={20} />
      <SfxCue frame={kbSolderStart + 4} sfx="tick-soft" volume={0.22} durationInFrames={12} />
      <SfxCue frame={kbSolderStart + 16} sfx="click-soft" volume={0.22} durationInFrames={12} />
      <SfxCue frame={kbSolderEnd} sfx="confirm-glass" volume={0.24} durationInFrames={18} />

      <SfxCue frame={panToBStart} sfx="transition-swipe" volume={0.24} durationInFrames={26} />
      <CustomSfx frame={lcdOpenStart} file="pc-panel-open.mp3" volume={0.36} durationInFrames={20} />
      <SfxCue frame={lcdUnplugFrame} sfx="click-soft" volume={0.26} durationInFrames={14} />
      <SfxCue frame={lcdSeparateStart} sfx="transition-whoosh-soft" volume={0.24} durationInFrames={22} />
      <SfxCue frame={lcdBezelPryStart + 6} sfx="tick-soft" volume={0.22} durationInFrames={12} />
      <SfxCue frame={lcdBezelPryStart + 18} sfx="click-soft" volume={0.22} durationInFrames={12} />
      <SfxCue frame={lcdBezelLiftStart} sfx="k2" volume={0.24} durationInFrames={16} />
      <SfxCue frame={lcdOldRemoveStart} sfx="transition-whoosh-soft" volume={0.24} durationInFrames={20} />
      <CustomSfx frame={lcdNewSeatEnd - 4} file="pc-mobo-seat.mp3" volume={0.38} durationInFrames={20} />
      <SfxCue frame={lcdTapeStart + 2} sfx="k3" volume={0.22} durationInFrames={14} />
      <SfxCue frame={lcdTapeStart + 14} sfx="tick-soft" volume={0.22} durationInFrames={12} />
      <SfxCue frame={lcdSerialBadge} sfx="confirm-chime" volume={0.28} durationInFrames={22} />
      <CustomSfx frame={lcdBezelCloseEnd - 6} file="pc-ram-click.mp3" volume={0.34} durationInFrames={16} />

      <SfxCue frame={zoomOutStart} sfx="transition-minimize" volume={0.24} durationInFrames={24} />
      <SfxCue frame={oldKbTrayEnter} sfx="pop-in" volume={0.26} durationInFrames={16} />
      <SfxCue frame={oldLcdTrayEnter} sfx="pop-in" volume={0.26} durationInFrames={16} />
      <SfxCue frame={transparencyBanner} sfx="confirm-chime" volume={0.28} durationInFrames={24} />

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
              zIndex: 12,
            }}
          >
            <ReplacementPartBox variant="keyboard" enterProgress={boxASpring} fadeOut={boxFadeOut} />
          </div>

          <div
            style={{
              position: 'absolute',
              left: SCENE3_BENCH_POSE.rightFlankX,
              top: SCENE3_BENCH_POSE.flankTopY,
              zIndex: 12,
            }}
          >
            <ReplacementPartBox variant="lcd" enterProgress={boxBSpring} fadeOut={boxFadeOut} />
          </div>

          {frame >= oldKbTrayEnter - 2 && (
            <div
              style={{
                position: 'absolute',
                left: SCENE3_BENCH_POSE.leftFlankX,
                top: SCENE3_BENCH_POSE.flankTopY,
                zIndex: 14,
              }}
            >
              <OldPartReturnTray variant="keyboard" enterProgress={oldKbTraySpring} />
            </div>
          )}

          {frame >= oldLcdTrayEnter - 2 && (
            <div
              style={{
                position: 'absolute',
                left: SCENE3_BENCH_POSE.rightFlankX,
                top: SCENE3_BENCH_POSE.flankTopY,
                zIndex: 14,
              }}
            >
              <OldPartReturnTray variant="lcd" enterProgress={oldLcdTraySpring} />
            </div>
          )}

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
                subLabel={frame >= zoomOutStart ? 'KEYBOARD ORI ✓' : '#01 • KEYBOARD'}
                accentColor={frame >= zoomOutStart ? EP5_COLORS.healthy : EP5_COLORS.blue}
                approved={frame >= zoomOutStart}
                compact
              />
            </div>

            {kbRepairAlpha < 0.99 && (
              <div style={{ opacity: 1 - kbRepairAlpha }}>
                <LaptopRig
                  width={SCENE3_BENCH_POSE.unitA.width}
                  variant="dark"
                  ambientTint="cool"
                  handsVisible={0}
                  screen={
                    frame >= panToBStart ? (
                      <CleanHealthyScreen variant="dark" />
                    ) : (
                      <GhostTypingScreen typedProgress={1} ghostProgress={0.85} freezeFrame={210} />
                    )
                  }
                />
              </div>
            )}

            {kbRepairAlpha > 0.01 && (
              <div
                style={{
                  position: 'absolute',
                  left: 0,
                  top: 14,
                  opacity: kbRepairAlpha,
                }}
              >
                <KeyboardTanamAssembly
                  width={SCENE3_BENCH_POSE.unitA.width}
                  coverOpenProgress={kbCoverOpenProgress}
                  trimProgress={kbTrimProgress}
                  oldLiftProgress={kbOldLiftProgress}
                  newSeatProgress={kbNewSeatProgress}
                  solderProgress={kbSolderProgress}
                  closeCoverProgress={kbCloseCoverProgress}
                />
              </div>
            )}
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
                subLabel={frame >= zoomOutStart ? 'LCD ORI ✓' : '#02 • PANEL LCD'}
                accentColor={frame >= zoomOutStart ? EP5_COLORS.healthy : EP5_COLORS.darkBlue}
                approved={frame >= zoomOutStart}
                compact
              />
            </div>

            {lcdRepairAlpha < 0.99 && (
              <div style={{ opacity: 1 - lcdRepairAlpha }}>
                <LaptopRig
                  width={SCENE3_BENCH_POSE.unitB.width}
                  variant="silver"
                  ambientTint="cool"
                  handsVisible={0}
                  screen={
                    frame >= zoomOutStart ? (
                      <CleanHealthyScreen variant="silver" />
                    ) : (
                      <BrokenLcdScreen intensity={1} freezeFrame={300} />
                    )
                  }
                />
              </div>
            )}

            {lcdRepairAlpha > 0.01 && (
              <div
                style={{
                  position: 'absolute',
                  left: 0,
                  top: 14,
                  opacity: lcdRepairAlpha,
                }}
              >
                <LcdRepairAssembly
                  width={SCENE3_BENCH_POSE.unitB.width}
                  unplugProgress={lcdUnplugProgress}
                  separateProgress={lcdSeparateProgress}
                  bezelPryProgress={lcdBezelPryProgress}
                  bezelLiftProgress={lcdBezelLiftProgress}
                  oldLcdRemoveProgress={lcdOldRemoveProgress}
                  newLcdSeatProgress={lcdNewSeatProgress}
                  tapeApplyProgress={lcdTapeProgress}
                  bezelCloseProgress={lcdBezelCloseProgress}
                />
              </div>
            )}
          </div>
        </ServiceBenchStage>
      </div>

      <Scene3TopHud
        badgeText={hudBadge}
        titleText={hudTitle}
        stepText={hudStep}
        accentColor={hudAccent}
      />

      {readySpring > 0.01 && (
        <div
          style={{
            position: 'absolute',
            left: 110,
            right: 110,
            top: 1418,
            display: 'flex',
            justifyContent: 'center',
            opacity: readySpring,
            transform: `translate3d(0, ${((1 - readySpring) * 18).toFixed(1)}px, 0)`,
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
            <div style={{ width: 11, height: 11, borderRadius: 6, backgroundColor: EP5_COLORS.healthy }} />
            <span style={{ fontFamily: EP5_FONTS.heading, fontSize: 24, fontWeight: 800, color: EP5_COLORS.white }}>
              Komponen Pengganti Original Siap Dipasang
            </span>
          </div>
        </div>
      )}

      {serialMatchSpring > 0.01 && (
        <div
          style={{
            position: 'absolute',
            left: 116,
            right: 116,
            top: 1326,
            display: 'flex',
            justifyContent: 'center',
            opacity: serialMatchSpring,
            transform: `translate3d(0, ${((1 - serialMatchSpring) * 20).toFixed(1)}px, 0) scale(${(0.92 + serialMatchSpring * 0.08).toFixed(3)})`,
            pointerEvents: 'none',
            zIndex: 32,
          }}
        >
          <div
            style={{
              padding: '16px 26px',
              borderRadius: 18,
              backgroundColor: 'rgba(7, 27, 35, 0.96)',
              border: `2.5px solid ${EP5_COLORS.healthy}`,
              boxShadow: '0 18px 42px rgba(34, 197, 94, 0.28)',
              display: 'flex',
              alignItems: 'center',
              gap: 16,
            }}
          >
            <svg width={34} height={34} viewBox="0 0 34 34" style={{ flexShrink: 0 }}>
              <circle cx={17} cy={17} r={16} fill={EP5_COLORS.healthy} />
              <path
                d="M 10 17.5 L 14.8 22.2 L 24 12.6"
                fill="none"
                stroke={EP5_COLORS.white}
                strokeWidth={3.2}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
              <span style={{ fontFamily: EP5_FONTS.heading, fontSize: 27, fontWeight: 800, color: EP5_COLORS.white }}>
                Original • Serial Number Match
              </span>
              <span style={{ fontFamily: EP5_FONTS.mono, fontSize: 15, fontWeight: 700, color: '#86EFAC' }}>
                SN LP140WFA-SPD1 • SOLATIP PEREKAT TERPASANG RAPI
              </span>
            </div>
          </div>
        </div>
      )}

      {transparencySpring > 0.01 && (
        <div
          style={{
            position: 'absolute',
            left: 86,
            right: 86,
            top: 1418,
            display: 'flex',
            justifyContent: 'center',
            opacity: transparencySpring,
            transform: `translate3d(0, ${((1 - transparencySpring) * 18).toFixed(1)}px, 0)`,
            pointerEvents: 'none',
            zIndex: 28,
          }}
        >
          <div
            style={{
              padding: '15px 28px',
              borderRadius: 16,
              background: `linear-gradient(90deg, ${EP5_COLORS.darkBlue} 0%, #0E3A4D 100%)`,
              border: `2px solid ${EP5_COLORS.amber}`,
              boxShadow: '0 16px 36px rgba(0, 0, 0, 0.44)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 12,
            }}
          >
            <svg width={24} height={24} viewBox="0 0 24 24">
              <circle cx={12} cy={12} r={11} fill={EP5_COLORS.amber} />
              <path
                d="M 7.5 12.2 L 10.6 15.3 L 16.8 8.8"
                fill="none"
                stroke={EP5_COLORS.darkBlue}
                strokeWidth={2.6}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span style={{ fontFamily: EP5_FONTS.heading, fontSize: 23, fontWeight: 800, color: EP5_COLORS.white }}>
              Part Bekas Dikembalikan • Bukti Penggantian Transparan
            </span>
          </div>
        </div>
      )}

      <PhraseSubtitle phrases={SCENE3_PHRASES} bottomOffset={EP5_SAFE_ZONE.subtitleBottom} />
    </AbsoluteFill>
  );
};

export default Scene3EksekusiServis;
