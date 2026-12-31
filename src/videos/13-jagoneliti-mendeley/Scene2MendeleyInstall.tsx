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
import { MendeleyDesktopAppScreen } from './components/MendeleyDesktopAppScreen';
import { MendeleyDownloadBrowser } from './components/MendeleyDownloadBrowser';
import {
  JAGONELITI_S2_BEATS as B,
  JAGONELITI_S2_BGM,
  JAGONELITI_S2_DURATION,
  JAGONELITI_S2_PHRASES,
  JAGONELITI_S2_VO,
} from './scene2Timeline';
import { JAGONELITI_PALETTE as P } from './timeline';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

const BROWSER_CAMERA_WAYPOINTS: [number, number, number, number, number][] = [
  [0, 1.0, 0, 0, 0],
  [B.zoomInStart, 1.0, 0, 0, 0],
  [B.zoomInArrive, 1.44, -238, -356, 0],
  [B.transitionEnd + 2, 1.44, -238, -356, 0],
];

const APP_CAMERA_WAYPOINTS: [number, number, number, number, number][] = [
  [0, 1.12, -12, -32, 0],
  [B.zoomOutStart, 1.12, -12, -32, 0],
  [B.zoomOutArrive, 1.0, 0, 0, 0],
  [JAGONELITI_S2_DURATION - 1, 1.0, 0, 0, 0],
];

const Scene2JendelaGuide: React.FC = () => {
  const frame = useCurrentFrame();

  const posX = (() => {
    if (frame < 16) return 640;
    if (frame < 38) {
      return interpolate(frame, [16, 38], [640, 96], {
        ...clamp,
        easing: Easing.inOut(Easing.cubic),
      });
    }
    if (frame < B.transitionStart) return 96;
    if (frame < B.transitionEnd + 6) {
      return interpolate(frame, [B.transitionStart, B.transitionEnd + 6], [96, 640], {
        ...clamp,
        easing: Easing.inOut(Easing.cubic),
      });
    }
    return 640;
  })();

  const flipX = (() => {
    if (frame < 22) return -1;
    if (frame < 32) {
      return interpolate(frame, [22, 32], [-1, 1], {
        ...clamp,
        easing: Easing.inOut(Easing.sin),
      });
    }
    if (frame < B.transitionStart + 4) return 1;
    if (frame < B.transitionStart + 14) {
      return interpolate(frame, [B.transitionStart + 4, B.transitionStart + 14], [1, -1], {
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

const Scene2AudioLayer: React.FC<{ includeBgm: boolean }> = ({ includeBgm }) => {
  const frame = useCurrentFrame();

  const bgmVolume =
    interpolate(frame, [0, 45], [0, 0.085], clamp) *
    interpolate(frame, [JAGONELITI_S2_DURATION - 90, JAGONELITI_S2_DURATION], [1, 0], clamp);

  return (
    <>
      <Audio src={staticFile(JAGONELITI_S2_VO)} volume={1} />
      {includeBgm && <Audio src={staticFile(JAGONELITI_S2_BGM)} volume={bgmVolume} loop />}
      <SfxCue frame={B.zoomInStart} sfx="transition-whoosh-soft" volume={0.2} />
      <SfxCue frame={B.downloadToastIn} sfx="pop-in" volume={0.22} />
      <SfxCue frame={B.transitionStart} sfx="transition-maximize" volume={0.22} />
      <SfxCue frame={B.transitionEnd} sfx="confirm-chime" volume={0.2} />
      <SfxCue frame={B.zoomOutStart} sfx="transition-whoosh-soft" volume={0.18} />
    </>
  );
};

export const Scene2MendeleyInstall: React.FC<{ includeBgm?: boolean }> = ({
  includeBgm = true,
}) => {
  const frame = useCurrentFrame();

  const transitionProgress = interpolate(
    frame,
    [B.transitionStart, B.transitionEnd],
    [0, 1],
    { ...clamp, easing: Easing.inOut(Easing.cubic) }
  );

  const browserOpacity = 1 - transitionProgress;
  const browserScale = interpolate(transitionProgress, [0, 1], [1, 0.96], clamp);

  const appOpacity = transitionProgress;
  const appScale = interpolate(transitionProgress, [0, 1], [0.95, 1], clamp);
  const appShiftY = interpolate(transitionProgress, [0, 1], [36, 0], clamp);

  return (
    <AbsoluteFill style={{ backgroundColor: P.tealDark }}>
      <Scene2AudioLayer includeBgm={includeBgm} />

      {frame <= B.transitionEnd + 2 && (
        <AbsoluteFill
          style={{
            opacity: browserOpacity,
            transform: `scale(${browserScale.toFixed(4)})`,
            transformOrigin: '50% 45%',
          }}
        >
          <CameraRig
            durationInFrames={JAGONELITI_S2_DURATION}
            waypoints={BROWSER_CAMERA_WAYPOINTS}
            enableVelocityBlur={false}
            enableRackFocusSpotlight={false}
          >
            <MendeleyDownloadBrowser />
          </CameraRig>
        </AbsoluteFill>
      )}

      {frame >= B.transitionStart && (
        <AbsoluteFill
          style={{
            opacity: appOpacity,
            transform: `translate3d(0, ${appShiftY.toFixed(1)}px, 0) scale(${appScale.toFixed(4)})`,
            transformOrigin: '50% 40%',
          }}
        >
          <CameraRig
            durationInFrames={JAGONELITI_S2_DURATION}
            waypoints={APP_CAMERA_WAYPOINTS}
            enableVelocityBlur={false}
            enableRackFocusSpotlight={false}
          >
            <MendeleyDesktopAppScreen />
          </CameraRig>
        </AbsoluteFill>
      )}

      <Scene2JendelaGuide />
      <JagoNelitiSubtitleBox phrases={JAGONELITI_S2_PHRASES} top={1516} />
    </AbsoluteFill>
  );
};
