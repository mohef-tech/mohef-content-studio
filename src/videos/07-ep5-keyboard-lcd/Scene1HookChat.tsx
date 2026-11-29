import React, { useId, useMemo } from 'react';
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
import { LaptopRig, SideProfileLaptop } from './components/LaptopRig';
import { BrokenLcdScreen, GhostTypingScreen } from './components/LaptopScreens';
import { OfficeRoomStage } from './components/OfficeRoomStage';
import { PhraseSubtitle } from './components/PhraseSubtitle';
import { StudentCharacterRig } from './components/StudentCharacterRig';
import { StudyRoomStage } from './components/StudyRoomStage';
import {
  CameraFlashOverlay,
  MohefContactBadge,
  SmartphoneCameraHand,
  WhatsAppAndroidCard,
  WhatsAppIosCard,
} from './components/WhatsAppSplitPanels';
import { WorkerCharacterRig } from './components/WorkerCharacterRig';
import {
  EP5_COLORS,
  EP5_FONTS,
  EP5_SAFE_ZONE,
  KEYBOARD_LCD_HEIGHT,
  KEYBOARD_LCD_SCENE1_DURATION,
  KEYBOARD_LCD_WIDTH,
  OFFICE_FLOOR_Y,
  OFFICE_LAPTOP_POSE,
  SCENE1_WORLD,
  STUDY_LAPTOP_POSE,
} from './constants';
import { SCENE1_CUES, SCENE1_DUCK_WORDS, SCENE1_PHRASES } from './timing';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

interface CameraPose {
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

const resolveWorldCamera = (frame: number): CameraPose => {
  const { panToOffice, panToOfficeEnd, fallStart, impact, lcdZoomStart, splitStart } = SCENE1_CUES;
  const officeCenterX = SCENE1_WORLD.officeX + KEYBOARD_LCD_WIDTH / 2;

  if (frame <= panToOffice) {
    return { focusX: 540, focusY: 960, zoom: 1.0 };
  }
  if (frame <= panToOfficeEnd) {
    const t = interpolate(frame, [panToOffice, panToOfficeEnd], [0, 1], {
      ...clamp,
      easing: Easing.inOut(Easing.cubic),
    });
    return {
      focusX: interpolate(t, [0, 1], [540, officeCenterX], clamp),
      focusY: 960,
      zoom: 1.0,
    };
  }
  if (frame <= fallStart) {
    return { focusX: officeCenterX, focusY: 960, zoom: 1.0 };
  }
  if (frame <= lcdZoomStart) {
    const t = interpolate(frame, [fallStart, impact + 10], [0, 1], {
      ...clamp,
      easing: Easing.out(Easing.quad),
    });
    return {
      focusX: officeCenterX,
      focusY: interpolate(t, [0, 1], [960, 1065], clamp),
      zoom: interpolate(t, [0, 1], [1.0, 1.08], clamp),
    };
  }
  const t = interpolate(frame, [lcdZoomStart, Math.min(splitStart - 4, lcdZoomStart + 38)], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
  return {
    focusX: interpolate(t, [0, 1], [officeCenterX, SCENE1_WORLD.officeX + 580], clamp),
    focusY: interpolate(t, [0, 1], [1065, 1585], clamp),
    zoom: interpolate(t, [0, 1], [1.08, 1.62], clamp),
  };
};

const OpeningHeadline: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter1 = spring({ frame, fps, config: { damping: 16, stiffness: 175, mass: 0.75 } });
  const enter2 = spring({ frame: frame - 5, fps, config: { damping: 16, stiffness: 175, mass: 0.75 } });
  const fadeOut = interpolate(frame, [SCENE1_CUES.pushInStart - 6, SCENE1_CUES.pushInStart + 14], [1, 0], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
  if (fadeOut <= 0.01) return null;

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
        textAlign: 'center',
        pointerEvents: 'none',
        opacity: fadeOut,
        transform: `translate3d(0, ${((1 - fadeOut) * -22).toFixed(1)}px, 0)`,
      }}
    >
      <div
        style={{
          padding: '18px 34px',
          borderRadius: 22,
          backgroundColor: 'rgba(10, 27, 42, 0.78)',
          border: '1.5px solid rgba(255, 255, 255, 0.18)',
          boxShadow: '0 16px 38px rgba(10, 20, 35, 0.34)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 4,
        }}
      >
        <div
          style={{
            fontFamily: EP5_FONTS.heading,
            fontSize: 54,
            fontWeight: 800,
            lineHeight: 1.1,
            letterSpacing: -1,
            color: EP5_COLORS.white,
            transform: `translate3d(0, ${((1 - enter1) * 32).toFixed(1)}px, 0)`,
            opacity: enter1,
          }}
        >
          Lagi Kejar Deadline,
        </div>
        <div
          style={{
            fontFamily: EP5_FONTS.heading,
            fontSize: 54,
            fontWeight: 800,
            lineHeight: 1.1,
            letterSpacing: -1,
            color: EP5_COLORS.amber,
            transform: `translate3d(0, ${((1 - enter2) * 32).toFixed(1)}px, 0)`,
            opacity: enter2,
          }}
        >
          Laptop Malah Error?
        </div>
      </div>
    </div>
  );
};

const PovStudentLaptopOverlay: React.FC<{
  fadeIn: number;
  fadeOut: number;
  scaleIn: number;
  scaleOut: number;
  typedProgress: number;
  ghostProgress: number;
}> = ({ fadeIn, fadeOut, scaleIn, scaleOut, typedProgress, ghostProgress }) => {
  const uid = useId().replace(/:/g, '');
  const wallBgId = `${uid}-povWall`;
  const deskBgId = `${uid}-povDesk`;
  const sunWashId = `${uid}-povSun`;

  const visibility = fadeIn * (1 - fadeOut);
  if (visibility <= 0.005) return null;

  const scale = interpolate(scaleIn, [0, 1], [0.92, 1.0], clamp) - interpolate(scaleOut, [0, 1], [0, 0.08], clamp);
  const panX = interpolate(scaleIn, [0, 1], [28, 0], clamp) - interpolate(scaleOut, [0, 1], [0, 24], clamp);
  const panY = interpolate(scaleIn, [0, 1], [-18, 0], clamp) + interpolate(scaleOut, [0, 1], [0, 14], clamp);

  return (
    <AbsoluteFill
      style={{
        opacity: visibility,
        pointerEvents: 'none',
        overflow: 'hidden',
        zIndex: 20,
      }}
    >
      <svg width={KEYBOARD_LCD_WIDTH} height={KEYBOARD_LCD_HEIGHT} viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
        <defs>
          <linearGradient id={wallBgId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F5E7D2" />
            <stop offset="55%" stopColor="#ECD4B4" />
            <stop offset="100%" stopColor="#DFBE96" />
          </linearGradient>
          <linearGradient id={deskBgId} x1="0" y1="0" x2="1" y2="0.4">
            <stop offset="0%" stopColor="#B88253" />
            <stop offset="50%" stopColor="#9D6A40" />
            <stop offset="100%" stopColor="#7C512E" />
          </linearGradient>
          <radialGradient id={sunWashId} cx="75%" cy="22%" r="60%">
            <stop offset="0%" stopColor="#FFF7DF" stopOpacity={0.78} />
            <stop offset="55%" stopColor="#FFE8B5" stopOpacity={0.22} />
            <stop offset="100%" stopColor="#FFE8B5" stopOpacity={0} />
          </radialGradient>
        </defs>
        <rect x={0} y={0} width={1080} height={1140} fill={`url(#${wallBgId})`} />
        <rect x={0} y={0} width={1080} height={1140} fill={`url(#${sunWashId})`} />
        <rect x={0} y={1140} width={1080} height={780} fill={`url(#${deskBgId})`} />
        {[1210, 1300, 1410, 1525, 1650].map((gy, idx) => (
          <path
            key={gy}
            d={`M 0 ${gy} Q 380 ${gy + (idx % 2 === 0 ? 6 : -6)} 780 ${gy + 2} T 1080 ${gy - 3}`}
            fill="none"
            stroke="rgba(78, 44, 20, 0.2)"
            strokeWidth={2.4}
          />
        ))}
      </svg>

      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          paddingTop: 60,
          transformOrigin: '540px 960px',
          transform: `translate3d(${panX.toFixed(2)}px, ${panY.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`,
        }}
      >
        <LaptopRig
          width={950}
          variant="dark"
          ambientTint="warm"
          ghostKeyPulse={1}
          screen={<GhostTypingScreen typedProgress={typedProgress} ghostProgress={ghostProgress} />}
        />
      </div>

      <svg
        width={KEYBOARD_LCD_WIDTH}
        height={KEYBOARD_LCD_HEIGHT}
        viewBox="0 0 1080 1920"
        style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
      >
        <path d="M -60 1920 Q 20 1620 220 1560 Q 340 1530 410 1920 Z" fill="#1B3552" opacity={0.82} />
      </svg>
    </AbsoluteFill>
  );
};

const ViewfinderOverlay: React.FC<{ visible: number }> = ({ visible }) => {
  if (visible <= 0.02) return null;
  const corner = 26;
  const border = '4px solid #FFFFFF';
  return (
    <div
      style={{
        position: 'absolute',
        inset: 14,
        pointerEvents: 'none',
        opacity: visible,
      }}
    >
      <div style={{ position: 'absolute', top: 0, left: 0, width: corner, height: corner, borderTop: border, borderLeft: border }} />
      <div style={{ position: 'absolute', top: 0, right: 0, width: corner, height: corner, borderTop: border, borderRight: border }} />
      <div style={{ position: 'absolute', bottom: 0, left: 0, width: corner, height: corner, borderBottom: border, borderLeft: border }} />
      <div style={{ position: 'absolute', bottom: 0, right: 0, width: corner, height: corner, borderBottom: border, borderRight: border }} />
    </div>
  );
};

export const Scene1HookChat: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const duckEnvelope = useMemo(
    () => buildDuckEnvelope(SCENE1_DUCK_WORDS, fps, durationInFrames, 0.32),
    [fps, durationInFrames]
  );
  const fadeOutFrames = Math.round(fps * 1.4);

  const {
    ghostStart,
    deadKeysStart,
    panicStart,
    panToOffice,
    hurryStart,
    bumpStart,
    yankStart,
    fallStart,
    impact,
    dropSfxStart,
    splitStart,
    calmStart,
    rememberTop,
    rememberBottom,
    contactPop,
    phoneRaiseTop,
    phoneRaiseBottom,
    shutterTop,
    shutterBottom,
    chatOpenTop,
    chatOpenBottom,
    sendTop,
    sendBottom,
    readTop,
    readBottom,
  } = SCENE1_CUES;

  const typedProgress = interpolate(frame, [4, 46], [0, 1], clamp);
  const ghostProgress = interpolate(frame, [ghostStart + 10, deadKeysStart + 10, panicStart + 6], [0.06, 0.56, 1], clamp);
  const studentConfusion = interpolate(frame, [ghostStart - 10, ghostStart + 8], [0, 1], clamp);
  const studentPanic = interpolate(frame, [panicStart - 4, panicStart + 8], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });

  const roomZoomInT = interpolate(frame, [ghostStart + 2, ghostStart + 26], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
  const roomZoomOutT = interpolate(frame, [panicStart - 5, panicStart + 17], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
  const roomPushFactor = roomZoomInT * (1 - roomZoomOutT);
  const roomScale = interpolate(roomPushFactor, [0, 1], [1.0, 3.4], clamp);
  const roomPanX = interpolate(roomPushFactor, [0, 1], [0, -76], clamp);
  const roomPanY = interpolate(roomPushFactor, [0, 1], [0, 44], clamp);

  const povFadeIn = interpolate(frame, [ghostStart + 14, ghostStart + 26], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
  const povScaleIn = interpolate(frame, [ghostStart + 12, ghostStart + 36], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
  const povFadeOut = interpolate(frame, [panicStart - 5, panicStart + 7], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
  const povScaleOut = interpolate(frame, [panicStart - 7, panicStart + 9], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });

  const studyLaptopH = STUDY_LAPTOP_POSE.width * (600 / 800);
  const studyLaptopLeft = STUDY_LAPTOP_POSE.centerX - STUDY_LAPTOP_POSE.width / 2;
  const studyLaptopTop = STUDY_LAPTOP_POSE.baseY - studyLaptopH;

  const standProgress = interpolate(frame, [hurryStart, hurryStart + 20], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const chairShiftX = interpolate(frame, [hurryStart, hurryStart + 22], [0, -78], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const walkPhase = interpolate(frame, [hurryStart + 10, bumpStart + 18], [0, 1], clamp);
  const workerX = interpolate(walkPhase, [0, 1], [150, 24], {
    ...clamp,
    easing: Easing.inOut(Easing.quad),
  });
  const walkCycle = walkPhase * Math.PI * 3.1;
  const workerFacing: 'right' | 'left' = frame >= hurryStart + 12 && frame < bumpStart + 14 ? 'left' : 'right';
  const hurryLean = interpolate(frame, [hurryStart + 6, bumpStart + 8, yankStart], [0, 1, 0], clamp);
  const workerPanic = interpolate(frame, [yankStart, impact + 4], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const workerHoldingFolder = interpolate(frame, [hurryStart, hurryStart + 12, yankStart, yankStart + 10], [0, 1, 1, 0], clamp);

  const slideT = interpolate(frame, [yankStart, fallStart], [0, 1], {
    ...clamp,
    easing: Easing.in(Easing.cubic),
  });
  const fallT = interpolate(frame, [fallStart, impact], [0, 1], {
    ...clamp,
    easing: Easing.in(Easing.quad),
  });
  const bounceY =
    frame >= impact
      ? interpolate(frame, [impact, impact + 4, impact + 10], [0, -28, 0], {
          ...clamp,
          easing: Easing.out(Easing.quad),
        })
      : 0;

  const officeLaptopCenterX =
    frame < fallStart
      ? interpolate(slideT, [0, 1], [OFFICE_LAPTOP_POSE.centerX, 585], clamp)
      : interpolate(fallT, [0, 1], [585, 575], clamp);
  const officeLaptopBaseY =
    frame < fallStart
      ? interpolate(slideT, [0, 1], [OFFICE_LAPTOP_POSE.baseY, OFFICE_LAPTOP_POSE.baseY + 24], clamp)
      : interpolate(fallT, [0, 1], [OFFICE_LAPTOP_POSE.baseY + 24, OFFICE_FLOOR_Y], clamp) + bounceY;
  const officeLaptopRotate =
    frame < fallStart
      ? interpolate(slideT, [0, 1], [0, -20], clamp)
      : frame < impact
      ? interpolate(fallT, [0, 1], [-20, -48], clamp)
      : interpolate(frame, [impact, impact + 8], [-22, -6], {
          ...clamp,
          easing: Easing.out(Easing.cubic),
        });

  const officeLaptopH = OFFICE_LAPTOP_POSE.width * (600 / 800);
  const officeLaptopLeft = officeLaptopCenterX - OFFICE_LAPTOP_POSE.width / 2;
  const officeLaptopTop = officeLaptopBaseY - officeLaptopH;

  const cableSnagT = interpolate(frame, [bumpStart, bumpStart + 18], [0, 1], clamp);
  const cableReleaseT = interpolate(frame, [impact - 2, impact + 10], [0, 1], clamp);
  const workerAnkleX = workerX + 218;
  const cableSnagX = interpolate(cableSnagT, [0, 1], [358, workerAnkleX + 24], clamp) + cableReleaseT * 42;
  const cableSnagY = interpolate(cableSnagT, [0, 1], [1692, 1665], clamp) + cableReleaseT * 52;
  const cableTension = interpolate(frame, [bumpStart, yankStart + 6], [0, 1], clamp) * (1 - cableReleaseT);
  const cableLaptopX = officeLaptopLeft + 52;
  const cableLaptopY = officeLaptopTop + officeLaptopH * 0.78;

  const lcdBrokenIntensity = interpolate(frame, [impact, impact + 4], [0, 1], clamp);
  const impactDust = interpolate(frame, [impact, impact + 2, impact + 16], [0, 1, 0], clamp);

  const shakeDecay = interpolate(frame, [impact, impact + 18], [1, 0], clamp);
  const shakeX = frame >= impact && frame <= impact + 18 ? Math.sin((frame - impact) * 2.5) * 18 * shakeDecay : 0;
  const shakeY = frame >= impact && frame <= impact + 18 ? Math.cos((frame - impact) * 3.1) * 14 * shakeDecay : 0;

  const cam = resolveWorldCamera(frame);
  const tx = KEYBOARD_LCD_WIDTH / 2 - cam.focusX * cam.zoom + shakeX;
  const ty = KEYBOARD_LCD_HEIGHT / 2 - cam.focusY * cam.zoom + shakeY;

  const splitEnter = interpolate(frame, [splitStart, splitStart + 14], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const showWorld = splitEnter < 0.995;
  const showSplit = frame >= splitStart;

  const splitTopPanic = interpolate(frame, [calmStart, calmStart + 16], [1, 0], clamp);
  const splitTopRelief = interpolate(frame, [calmStart + 4, rememberTop + 8], [0, 1], clamp);
  const splitBottomPanic = interpolate(frame, [calmStart + 4, calmStart + 20], [1, 0], clamp);
  const splitBottomRelief = interpolate(frame, [calmStart + 8, rememberBottom + 8], [0, 1], clamp);

  const badgeTopEnter = spring({
    frame: frame - rememberTop,
    fps,
    config: { damping: 14, stiffness: 190, mass: 0.7 },
  });
  const badgeTopExit = interpolate(frame, [chatOpenTop - 6, chatOpenTop + 4], [0, 1], clamp);
  const badgeBottomEnter = spring({
    frame: frame - rememberBottom,
    fps,
    config: { damping: 14, stiffness: 190, mass: 0.7 },
  });
  const badgeBottomExit = interpolate(frame, [chatOpenBottom - 6, chatOpenBottom + 4], [0, 1], clamp);

  const raiseTop =
    interpolate(frame, [phoneRaiseTop, phoneRaiseTop + 12], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) }) *
    (1 - interpolate(frame, [chatOpenTop - 2, chatOpenTop + 8], [0, 1], clamp));
  const raiseBottom =
    interpolate(frame, [phoneRaiseBottom, phoneRaiseBottom + 12], [0, 1], {
      ...clamp,
      easing: Easing.out(Easing.cubic),
    }) *
    (1 - interpolate(frame, [chatOpenBottom - 2, chatOpenBottom + 8], [0, 1], clamp));

  const flashTop = interpolate(frame, [shutterTop - 1, shutterTop + 1, shutterTop + 10], [0, 1, 0], clamp);
  const flashBottom = interpolate(frame, [shutterBottom - 1, shutterBottom + 1, shutterBottom + 10], [0, 1, 0], clamp);

  const topShiftX = interpolate(frame, [chatOpenTop, chatOpenTop + 14], [0, -102], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const bottomShiftX = interpolate(frame, [chatOpenBottom, chatOpenBottom + 14], [0, -60], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });

  return (
    <AbsoluteFill style={{ backgroundColor: EP5_COLORS.deepSurface, overflow: 'hidden' }}>
      <AudioStage
        bedSrc=""
        sfxTrackSrc=""
        musicSrc="audio/songs/B27-vox-documentary-piano.wav"
        narrationSrc="audio/vo/ep5/ep5-scene1.mp3"
        words={SCENE1_DUCK_WORDS}
        baseMusicVolume={0.14}
        narrationVolume={1.0}
      />

      <Sequence from={300} durationInFrames={KEYBOARD_LCD_SCENE1_DURATION - 300}>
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

      <CustomSfx frame={ghostStart} file="keyboard-glitch.wav" volume={0.32} durationInFrames={72} />
      <SfxCue frame={panToOffice} sfx="transition-swipe" volume={0.28} durationInFrames={26} />
      <CustomSfx frame={dropSfxStart} file="laptop-drop-gubrak.wav" volume={0.52} durationInFrames={78} />
      <SfxCue frame={splitStart} sfx="transition-chop" volume={0.26} durationInFrames={18} />
      <SfxCue frame={contactPop} sfx="pop-in" volume={0.26} durationInFrames={18} />
      <CustomSfx frame={shutterTop} file="camera-shutter.wav" volume={0.42} durationInFrames={16} />
      <CustomSfx frame={shutterBottom} file="camera-shutter.wav" volume={0.42} durationInFrames={16} />
      <CustomSfx frame={sendTop} file="wa-send.wav" volume={0.44} durationInFrames={18} />
      <CustomSfx frame={sendBottom} file="wa-send.wav" volume={0.44} durationInFrames={18} />

      {showWorld && (
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: SCENE1_WORLD.totalWidth,
            height: SCENE1_WORLD.height,
            transformOrigin: '0px 0px',
            transform: `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) scale(${cam.zoom.toFixed(4)})`,
          }}
        >
          <div
            style={{
              position: 'absolute',
              left: SCENE1_WORLD.roomX,
              top: 0,
              width: SCENE1_WORLD.zoneWidth,
              height: SCENE1_WORLD.height,
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                position: 'absolute',
                inset: 0,
                transformOrigin: '640px 1040px',
                transform: `translate3d(${roomPanX.toFixed(2)}px, ${roomPanY.toFixed(2)}px, 0) scale(${roomScale.toFixed(4)})`,
              }}
            >
              <StudyRoomStage
                behindDesk={
                  <div style={{ position: 'absolute', left: 140, top: 598 }}>
                    <StudentCharacterRig
                      typing={1}
                      confusion={studentConfusion}
                      panic={studentPanic}
                      relief={0}
                      hideArms
                    />
                  </div>
                }
                onDesk={
                  <>
                    <div style={{ position: 'absolute', left: 382, top: 868 }}>
                      <SideProfileLaptop width={470} screenGlow={1} />
                    </div>
                    <div style={{ position: 'absolute', left: 140, top: 598 }}>
                      <StudentCharacterRig
                        typing={1}
                        confusion={studentConfusion}
                        panic={studentPanic}
                        relief={0}
                        armsOnly
                      />
                    </div>
                  </>
                }
              />
            </div>
          </div>

          <div
            style={{
              position: 'absolute',
              left: SCENE1_WORLD.dividerX,
              top: 0,
              width: SCENE1_WORLD.dividerWidth,
              height: SCENE1_WORLD.height,
              background: 'linear-gradient(90deg, #D5B996 0%, #334155 46%, #CBD5E1 100%)',
              borderLeft: '3px solid #A8845B',
              borderRight: `4px solid ${EP5_COLORS.blue}`,
            }}
          />

          <div style={{ position: 'absolute', left: SCENE1_WORLD.officeX, top: 0, width: SCENE1_WORLD.zoneWidth, height: SCENE1_WORLD.height }}>
            <OfficeRoomStage
              chairShiftX={chairShiftX}
              cableLaptopX={cableLaptopX}
              cableLaptopY={cableLaptopY}
              cableSnagX={cableSnagX}
              cableSnagY={cableSnagY}
              cableTension={cableTension}
              impactDust={impactDust}
              impactX={officeLaptopCenterX}
              onDesk={
                <div
                  style={{
                    position: 'absolute',
                    left: officeLaptopLeft,
                    top: officeLaptopTop,
                    transformOrigin: '50% 80%',
                    transform: `rotate(${officeLaptopRotate.toFixed(2)}deg)`,
                  }}
                >
                  <LaptopRig
                    width={OFFICE_LAPTOP_POSE.width}
                    variant="silver"
                    ambientTint="cool"
                    screen={<BrokenLcdScreen intensity={lcdBrokenIntensity} />}
                  />
                </div>
              }
              foreground={
                <div style={{ position: 'absolute', left: workerX, top: OFFICE_FLOOR_Y - 952 }}>
                  <WorkerCharacterRig
                    standProgress={standProgress}
                    walkCycle={walkCycle}
                    hurryLean={hurryLean}
                    panic={workerPanic}
                    relief={0}
                    holdingFolder={workerHoldingFolder}
                    facing={workerFacing}
                  />
                </div>
              }
            />
          </div>
        </div>
      )}

      {showWorld && frame < panToOffice && (
        <PovStudentLaptopOverlay
          fadeIn={povFadeIn}
          fadeOut={povFadeOut}
          scaleIn={povScaleIn}
          scaleOut={povScaleOut}
          typedProgress={typedProgress}
          ghostProgress={ghostProgress}
        />
      )}

      {showWorld && frame < panToOffice && <OpeningHeadline />}

      {showSplit && (
        <AbsoluteFill style={{ pointerEvents: 'none' }}>
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: KEYBOARD_LCD_WIDTH,
              height: 956,
              overflow: 'hidden',
              transform: `translate3d(${((1 - splitEnter) * -1080).toFixed(1)}px, 0, 0)`,
            }}
          >
            <div style={{ position: 'absolute', left: topShiftX, top: -375, width: 1080, height: 1920 }}>
              <StudyRoomStage
                behindDesk={
                  <div style={{ position: 'absolute', left: 72, top: 572 }}>
                    <StudentCharacterRig
                      typing={0}
                      confusion={0}
                      panic={splitTopPanic}
                      relief={splitTopRelief}
                    />
                  </div>
                }
                onDesk={
                  <div style={{ position: 'absolute', left: studyLaptopLeft, top: studyLaptopTop }}>
                    <LaptopRig
                      width={STUDY_LAPTOP_POSE.width}
                      variant="dark"
                      ambientTint="warm"
                      screen={<GhostTypingScreen typedProgress={1} ghostProgress={0.96} freezeFrame={shutterTop} />}
                    />
                    <ViewfinderOverlay visible={raiseTop} />
                  </div>
                }
              />
            </div>

            <div style={{ position: 'absolute', left: 325, top: 470, zIndex: 20 }}>
              <SmartphoneCameraHand platform="android" raiseProgress={raiseTop} flashStrength={flashTop} />
            </div>

            <div style={{ position: 'absolute', left: 392, top: 306, zIndex: 25 }}>
              <MohefContactBadge enterProgress={badgeTopEnter} exitProgress={badgeTopExit} />
            </div>

            <div style={{ position: 'absolute', right: 34, top: 292, zIndex: 30 }}>
              <WhatsAppAndroidCard
                openFrame={chatOpenTop}
                sendFrame={sendTop}
                readFrame={readTop}
                shutterFrame={shutterTop}
              />
            </div>

            <CameraFlashOverlay shutterFrame={shutterTop} />
          </div>

          <div
            style={{
              position: 'absolute',
              top: 956,
              left: 0,
              width: KEYBOARD_LCD_WIDTH,
              height: 8,
              background: `linear-gradient(90deg, ${EP5_COLORS.darkBlue} 0%, ${EP5_COLORS.blueBright} 50%, ${EP5_COLORS.darkBlue} 100%)`,
              boxShadow: '0 0 20px rgba(0, 86, 210, 0.55)',
              opacity: splitEnter,
              zIndex: 50,
            }}
          />

          <div
            style={{
              position: 'absolute',
              top: 964,
              left: 0,
              width: KEYBOARD_LCD_WIDTH,
              height: 956,
              overflow: 'hidden',
              transform: `translate3d(${((1 - splitEnter) * 1080).toFixed(1)}px, 0, 0)`,
            }}
          >
            <div style={{ position: 'absolute', left: bottomShiftX, top: -680, width: 1080, height: 1920 }}>
              <OfficeRoomStage
                chairShiftX={-90}
                cableLaptopX={500}
                cableLaptopY={1210}
                cableSnagX={360}
                cableSnagY={1680}
                cableTension={0}
              />
            </div>

            <div
              style={{
                position: 'absolute',
                left: 34 + bottomShiftX * 0.45,
                top: 42,
                transformOrigin: 'top left',
                transform: 'scale(0.92)',
              }}
            >
              <WorkerCharacterRig
                standProgress={1}
                panic={splitBottomPanic}
                relief={splitBottomRelief}
                facing="right"
                bustOnly
              />
            </div>

            <div
              style={{
                position: 'absolute',
                left: 472 + bottomShiftX * 1.15,
                top: 195,
                opacity: interpolate(frame, [chatOpenBottom, chatOpenBottom + 10], [1, 0.25], clamp),
              }}
            >
              <LaptopRig
                width={460}
                variant="silver"
                ambientTint="cool"
                screen={<BrokenLcdScreen intensity={1} freezeFrame={shutterBottom} />}
              />
              <ViewfinderOverlay visible={raiseBottom} />
            </div>

            <div style={{ position: 'absolute', left: 325, top: 195, zIndex: 20 }}>
              <SmartphoneCameraHand platform="ios" raiseProgress={raiseBottom} flashStrength={flashBottom} />
            </div>

            <div style={{ position: 'absolute', left: 392, top: 44, zIndex: 25 }}>
              <MohefContactBadge enterProgress={badgeBottomEnter} exitProgress={badgeBottomExit} />
            </div>

            <div
              style={{
                position: 'absolute',
                right: 34,
                top: 22,
                transformOrigin: 'top right',
                transform: 'scale(0.95)',
                zIndex: 30,
              }}
            >
              <WhatsAppIosCard
                openFrame={chatOpenBottom}
                sendFrame={sendBottom}
                readFrame={readBottom}
                shutterFrame={shutterBottom}
              />
            </div>

            <CameraFlashOverlay shutterFrame={shutterBottom} />
          </div>
        </AbsoluteFill>
      )}

      <PhraseSubtitle phrases={SCENE1_PHRASES} bottomOffset={EP5_SAFE_ZONE.subtitleBottom} />
    </AbsoluteFill>
  );
};
