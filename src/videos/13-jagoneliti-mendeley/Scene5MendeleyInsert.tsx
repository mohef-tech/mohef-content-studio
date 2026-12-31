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
import { WordInsertCitationScreen } from './components/WordInsertCitationScreen';
import {
  JAGONELITI_S5_BEATS as B,
  JAGONELITI_S5_BGM,
  JAGONELITI_S5_DURATION,
  JAGONELITI_S5_PHRASES,
  JAGONELITI_S5_VO,
} from './scene5Timeline';
import { JAGONELITI_PALETTE as P } from './timeline';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

const SCENE5_CAMERA_WAYPOINTS: [number, number, number, number, number][] = [
  [0, 1.0, 0, 0, 0],
  [B.zoomSentenceStart, 1.0, 0, 0, 0],
  [B.zoomSentenceArrive, 1.85, -52, -235, 0],
  [B.sentenceHoldEnd, 1.85, -52, -235, 0],
  [B.panPanelArrive, 1.92, -965, -562, 0],
  [B.panelHoldEnd, 1.92, -965, -562, 0],
  [B.zoomButtonArrive, 2.15, -1205, -1026, 0],
  [B.buttonHoldEnd, 2.15, -1205, -1026, 0],
  [B.zoomOutArrive, 1.0, 0, 0, 0],
  [JAGONELITI_S5_DURATION - 1, 1.0, 0, 0, 0],
];

const Scene5JendelaGuide: React.FC = () => {
  const frame = useCurrentFrame();

  // Start at posX=96, flipX=1 (exact end pose of Scene 4), glide right during sentence focus, back left for panel & proof
  const posX = (() => {
    if (frame < 54) return 96;
    if (frame < 84) {
      return interpolate(frame, [54, 84], [96, 640], {
        ...clamp,
        easing: Easing.inOut(Easing.cubic),
      });
    }
    if (frame < 124) return 640;
    if (frame < 152) {
      return interpolate(frame, [124, 152], [640, 96], {
        ...clamp,
        easing: Easing.inOut(Easing.cubic),
      });
    }
    return 96;
  })();

  const flipX = (() => {
    if (frame < 62) return 1;
    if (frame < 74) {
      return interpolate(frame, [62, 74], [1, -1], {
        ...clamp,
        easing: Easing.inOut(Easing.sin),
      });
    }
    if (frame < 130) return -1;
    if (frame < 142) {
      return interpolate(frame, [130, 142], [-1, 1], {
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

const Scene5AudioLayer: React.FC<{ includeBgm: boolean }> = ({ includeBgm }) => {
  const frame = useCurrentFrame();

  const bgmVolume =
    interpolate(frame, [0, 45], [0, 0.085], clamp) *
    interpolate(frame, [JAGONELITI_S5_DURATION - 90, JAGONELITI_S5_DURATION], [1, 0], clamp);

  return (
    <>
      <Audio src={staticFile(JAGONELITI_S5_VO)} volume={1} />
      {includeBgm && <Audio src={staticFile(JAGONELITI_S5_BGM)} volume={bgmVolume} loop />}
      <SfxCue frame={B.zoomSentenceStart} sfx="transition-whoosh-soft" volume={0.16} />
      <SfxCue frame={B.panPanelStart} sfx="transition-whoosh-soft" volume={0.16} />
      <SfxCue frame={B.clickCheckbox} sfx="pop-in" volume={0.2} />
      <SfxCue frame={B.zoomButtonStart} sfx="transition-whoosh-soft" volume={0.14} />
      <SfxCue frame={B.clickInsertCitation} sfx="confirm-chime" volume={0.22} />
      <SfxCue frame={B.zoomOutStart} sfx="transition-whoosh-soft" volume={0.16} />
      <SfxCue frame={B.citationInsert} sfx="confirm-chime" volume={0.22} />
    </>
  );
};

export const Scene5MendeleyInsert: React.FC<{ includeBgm?: boolean }> = ({
  includeBgm = true,
}) => {
  return (
    <AbsoluteFill style={{ backgroundColor: P.tealDark }}>
      <Scene5AudioLayer includeBgm={includeBgm} />

      <CameraRig
        durationInFrames={JAGONELITI_S5_DURATION}
        waypoints={SCENE5_CAMERA_WAYPOINTS}
        enableVelocityBlur={false}
        enableRackFocusSpotlight={false}
      >
        <WordInsertCitationScreen />
      </CameraRig>

      <Scene5JendelaGuide />
      <JagoNelitiSubtitleBox phrases={JAGONELITI_S5_PHRASES} top={1516} />
    </AbsoluteFill>
  );
};
