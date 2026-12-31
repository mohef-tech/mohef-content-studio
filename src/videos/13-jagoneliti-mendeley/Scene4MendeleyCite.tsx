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
import { MendeleyToolsScreen } from './components/MendeleyToolsScreen';
import { WordMendeleyCiteScreen } from './components/WordMendeleyCiteScreen';
import {
  JAGONELITI_S4_BEATS as B,
  JAGONELITI_S4_BGM,
  JAGONELITI_S4_DURATION,
  JAGONELITI_S4_PHRASES,
  JAGONELITI_S4_VO,
} from './scene4Timeline';
import { JAGONELITI_PALETTE as P } from './timeline';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

const MENDELEY_CAMERA_WAYPOINTS: [number, number, number, number, number][] = [
  [0, 1.0, 0, 0, 0],
  [B.zoomToolsStart, 1.0, 0, 0, 0],
  [B.zoomToolsArrive, 1.85, 0, -64, 0],
  [B.zoomMenuStart, 1.85, 0, -64, 0],
  [B.zoomMenuArrive, 1.92, -160, -144, 0],
  [B.transitionStart - 4, 1.92, -160, -144, 0],
  [B.transitionEnd, 1.72, -100, -100, 0],
];

const WORD_CAMERA_WAYPOINTS: [number, number, number, number, number][] = [
  [0, 1.0, 0, 0, 0],
  [B.zoomRefTabStart, 1.0, 0, 0, 0],
  [B.zoomRefTabArrive, 1.82, -260, -84, 0],
  [B.zoomCiteIconStart, 1.82, -260, -84, 0],
  [B.zoomCiteIconArrive, 1.88, -860, -170, 0],
  [B.zoomOutStart, 1.88, -860, -170, 0],
  [B.zoomOutArrive, 1.0, 0, 0, 0],
  [JAGONELITI_S4_DURATION - 1, 1.0, 0, 0, 0],
];

const Scene4JendelaGuide: React.FC = () => {
  const frame = useCurrentFrame();

  // Start at posX=640, flipX=-1 (exact end pose of Scene 3), glide left before Word & panel open
  const posX = (() => {
    if (frame < 224) return 640;
    if (frame < 254) {
      return interpolate(frame, [224, 254], [640, 96], {
        ...clamp,
        easing: Easing.inOut(Easing.cubic),
      });
    }
    return 96;
  })();

  const flipX = (() => {
    if (frame < 232) return -1;
    if (frame < 244) {
      return interpolate(frame, [232, 244], [-1, 1], {
        ...clamp,
        easing: Easing.inOut(Easing.sin),
      });
    }
    return 1;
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

const Scene4AudioLayer: React.FC<{ includeBgm: boolean }> = ({ includeBgm }) => {
  const frame = useCurrentFrame();

  const bgmVolume =
    interpolate(frame, [0, 45], [0, 0.085], clamp) *
    interpolate(frame, [JAGONELITI_S4_DURATION - 90, JAGONELITI_S4_DURATION], [1, 0], clamp);

  return (
    <>
      <Audio src={staticFile(JAGONELITI_S4_VO)} volume={1} />
      {includeBgm && <Audio src={staticFile(JAGONELITI_S4_BGM)} volume={bgmVolume} loop />}
      <SfxCue frame={B.zoomToolsStart} sfx="transition-whoosh-soft" volume={0.16} />
      <SfxCue frame={B.toolsDropdownOpen} sfx="pop-in" volume={0.18} />
      <SfxCue frame={B.clickInstallCite} sfx="confirm-chime" volume={0.2} />
      <SfxCue frame={B.transitionStart} sfx="transition-whoosh-soft" volume={0.2} />
      <SfxCue frame={B.zoomCiteIconStart} sfx="transition-whoosh-soft" volume={0.15} />
      <SfxCue frame={B.panelOpenStart} sfx="confirm-chime" volume={0.22} />
      <SfxCue frame={B.zoomOutStart} sfx="transition-whoosh-soft" volume={0.16} />
    </>
  );
};

export const Scene4MendeleyCite: React.FC<{ includeBgm?: boolean }> = ({
  includeBgm = true,
}) => {
  const frame = useCurrentFrame();

  const transitionProgress = interpolate(
    frame,
    [B.transitionStart, B.transitionEnd],
    [0, 1],
    { ...clamp, easing: Easing.inOut(Easing.cubic) }
  );

  const showMendeley = frame <= B.transitionEnd + 2;
  const showWord = frame >= B.transitionStart;

  return (
    <AbsoluteFill style={{ backgroundColor: P.tealDark }}>
      <Scene4AudioLayer includeBgm={includeBgm} />

      {showMendeley && (
        <AbsoluteFill
          style={{
            opacity: 1 - transitionProgress,
            transform: `scale(${(1 - 0.03 * transitionProgress).toFixed(4)})`,
          }}
        >
          <CameraRig
            durationInFrames={B.transitionEnd + 2}
            waypoints={MENDELEY_CAMERA_WAYPOINTS}
            enableVelocityBlur={false}
            enableRackFocusSpotlight={false}
          >
            <MendeleyToolsScreen />
          </CameraRig>
        </AbsoluteFill>
      )}

      {showWord && (
        <AbsoluteFill
          style={{
            opacity: transitionProgress,
            transform: `scale(${(0.98 + 0.02 * transitionProgress).toFixed(4)})`,
          }}
        >
          <CameraRig
            durationInFrames={JAGONELITI_S4_DURATION}
            waypoints={WORD_CAMERA_WAYPOINTS}
            enableVelocityBlur={false}
            enableRackFocusSpotlight={false}
          >
            <WordMendeleyCiteScreen />
          </CameraRig>
        </AbsoluteFill>
      )}

      <Scene4JendelaGuide />
      <JagoNelitiSubtitleBox phrases={JAGONELITI_S4_PHRASES} top={1516} />
    </AbsoluteFill>
  );
};
