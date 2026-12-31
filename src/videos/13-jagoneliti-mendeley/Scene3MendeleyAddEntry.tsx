import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
} from 'remotion';
import { CameraRig, SfxCue } from '../../lib/motion-craft';
import { JagoNelitiSubtitleBox } from './components/JagoNelitiSubtitleBox';
import { MendeleyAddEntryScreen } from './components/MendeleyAddEntryScreen';
import {
  JAGONELITI_S3_BEATS as B,
  JAGONELITI_S3_BGM,
  JAGONELITI_S3_DURATION,
  JAGONELITI_S3_PHRASES,
  JAGONELITI_S3_VO,
} from './scene3Timeline';
import { JAGONELITI_PALETTE as P } from './timeline';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

const SCENE3_CAMERA_WAYPOINTS: [number, number, number, number, number][] = [
  [0, 1.0, 0, 0, 0],
  [B.zoomAddNewStart, 1.0, 0, 0, 0],
  [B.zoomAddNewArrive, 1.85, -8, -40, 0],
  [B.dropdownOpen, 1.85, -8, -40, 0],
  [B.zoomMenuArrive, 1.98, -10, -140, 0],
  [B.formOpenStart, 1.98, -10, -140, 0],
  [B.formZoomOutArrive, 1.0, 0, 0, 0],
  [B.zoomSubmitStart, 1.0, 0, 0, 0],
  [B.zoomSubmitArrive, 1.82, -885, -730, 0],
  [B.zoomOutStart, 1.82, -885, -730, 0],
  [B.zoomOutArrive, 1.0, 0, 0, 0],
  [JAGONELITI_S3_DURATION - 1, 1.0, 0, 0, 0],
];

const Scene3JendelaGuide: React.FC = () => {
  const frame = useCurrentFrame();

  // Start at posX=640, flipX=-1 to match the exact final pose of Scene 2
  const posX = (() => {
    if (frame < 240) return 640;
    if (frame < 264) {
      return interpolate(frame, [240, 264], [640, 96], {
        ...clamp,
        easing: Easing.inOut(Easing.cubic),
      });
    }
    if (frame < 306) return 96;
    if (frame < 332) {
      return interpolate(frame, [306, 332], [96, 640], {
        ...clamp,
        easing: Easing.inOut(Easing.cubic),
      });
    }
    return 640;
  })();

  const flipX = (() => {
    if (frame < 246) return -1;
    if (frame < 256) {
      return interpolate(frame, [246, 256], [-1, 1], {
        ...clamp,
        easing: Easing.inOut(Easing.sin),
      });
    }
    if (frame < 312) return 1;
    if (frame < 322) {
      return interpolate(frame, [312, 322], [1, -1], {
        ...clamp,
        easing: Easing.inOut(Easing.sin),
      });
    }
    return -1;
  })();

  const bobY = Math.sin(frame * 0.16) * 6;
  const swayDeg = Math.sin(frame * 0.11) * 2.2;

  return (
    <div
      style={{
        position: 'absolute',
        left: posX,
        top: 1292,
        width: 224,
        height: 224,
        pointerEvents: 'none',
        zIndex: 85,
        transform: `translate3d(0, ${bobY.toFixed(2)}px, 0) scaleX(${flipX.toFixed(3)}) rotate(${swayDeg.toFixed(2)}deg)`,
        transformOrigin: '50% 85%',
        filter: 'drop-shadow(0 10px 18px rgba(16, 40, 44, 0.22))',
      }}
    >
      <Img
        src={staticFile('brand/jendela-avatar-alpha.webp')}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'contain',
          display: 'block',
        }}
      />
    </div>
  );
};

const Scene3AudioLayer: React.FC<{ includeBgm: boolean }> = ({ includeBgm }) => {
  const frame = useCurrentFrame();

  const bgmVolume =
    interpolate(frame, [0, 45], [0, 0.085], clamp) *
    interpolate(frame, [JAGONELITI_S3_DURATION - 90, JAGONELITI_S3_DURATION], [1, 0], clamp);

  return (
    <>
      <Audio src={staticFile(JAGONELITI_S3_VO)} volume={1} />
      {includeBgm && <Audio src={staticFile(JAGONELITI_S3_BGM)} volume={bgmVolume} loop />}
      <SfxCue frame={B.zoomAddNewStart} sfx="transition-whoosh-soft" volume={0.16} />
      <SfxCue frame={B.dropdownOpen} sfx="pop-in" volume={0.18} />
      <SfxCue frame={B.formOpenStart} sfx="transition-maximize" volume={0.18} />
      <SfxCue frame={B.typeAuthorsStart} sfx="typing-soft" volume={0.14} />
      <SfxCue frame={B.typeYearStart} sfx="tick-soft" volume={0.16} />
      <SfxCue frame={B.typeTitleStart} sfx="typing-soft" volume={0.14} />
      <SfxCue frame={B.zoomSubmitStart} sfx="transition-whoosh-soft" volume={0.16} />
      <SfxCue frame={B.libraryAdded} sfx="confirm-chime" volume={0.22} />
      <SfxCue frame={B.zoomOutStart} sfx="transition-whoosh-soft" volume={0.16} />
    </>
  );
};

export const Scene3MendeleyAddEntry: React.FC<{ includeBgm?: boolean }> = ({
  includeBgm = true,
}) => {
  return (
    <AbsoluteFill style={{ backgroundColor: P.tealDark }}>
      <Scene3AudioLayer includeBgm={includeBgm} />

      <CameraRig
        durationInFrames={JAGONELITI_S3_DURATION}
        waypoints={SCENE3_CAMERA_WAYPOINTS}
        enableVelocityBlur={false}
        enableRackFocusSpotlight={false}
      >
        <MendeleyAddEntryScreen />
      </CameraRig>

      <Scene3JendelaGuide />
      <JagoNelitiSubtitleBox phrases={JAGONELITI_S3_PHRASES} top={1516} />
    </AbsoluteFill>
  );
};
