import React from 'react';
import {
  AbsoluteFill,
  Audio,
  interpolate,
  staticFile,
  useCurrentFrame,
} from 'remotion';
import { CameraRig, SfxCue } from '../../lib/motion-craft';
import { JagoNelitiSubtitleBox } from './components/JagoNelitiSubtitleBox';
import { JendelaGuide } from './components/JendelaGuide';
import { WordDocumentScreen } from './components/WordDocumentScreen';
import {
  JAGONELITI_FONTS as F,
  JAGONELITI_PALETTE as P,
  JAGONELITI_S1_BEATS as B,
  JAGONELITI_S1_BGM,
  JAGONELITI_S1_DURATION,
  JAGONELITI_S1_PHRASES,
  JAGONELITI_S1_VO,
} from './timeline';

const CAMERA_WAYPOINTS: [number, number, number, number, number][] = [
  [0, 1.0, 0, 0, 0],
  [B.fullHoldEnd, 1.0, 0, 0, 0],
  [B.citationZoomArrive, 1.62, -140, -226, 0],
  [B.citationHoldEnd, 1.62, -140, -226, 0],
  [B.bibPanArrive, 1.22, -118, -396, 0],
  [B.bibHoldEnd, 1.22, -118, -396, 0],
  [B.zoomOutArrive, 1.0, 0, 0, 0],
  [JAGONELITI_S1_DURATION - 1, 1.0, 0, 0, 0],
];

const HookHeader: React.FC = () => {
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        width: 1080,
        height: 368,
        background: `linear-gradient(180deg, ${P.tealDark} 0%, ${P.teal} 100%)`,
        borderBottom: `4px solid ${P.cream}`,
        boxShadow: '0 8px 24px rgba(10, 40, 40, 0.24)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'flex-end',
        alignItems: 'center',
        padding: '0 76px 24px',
        boxSizing: 'border-box',
        zIndex: 90,
      }}
    >
      <div
        style={{
          fontFamily: F.heading,
          fontSize: 44,
          fontWeight: 800,
          lineHeight: 1.24,
          textAlign: 'center',
          letterSpacing: -0.6,
          color: P.white,
          textShadow: '0 3px 12px rgba(0, 0, 0, 0.28)',
        }}
      >
        <span style={{ color: P.cream }}>Sitasi manual?</span>
        <br />
        <span>Satu hilang, </span>
        <span
          style={{
            display: 'inline-block',
            backgroundColor: P.orange,
            color: P.white,
            padding: '2px 16px 4px',
            borderRadius: 12,
            boxShadow: '0 4px 14px rgba(255, 96, 64, 0.35)',
          }}
        >
          ditandai penguji!
        </span>
      </div>
    </div>
  );
};

const SceneAudioLayer: React.FC<{ includeBgm: boolean }> = ({ includeBgm }) => {
  const frame = useCurrentFrame();

  const bgmVolume =
    interpolate(frame, [0, 45], [0, 0.085], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }) *
    interpolate(frame, [JAGONELITI_S1_DURATION - 90, JAGONELITI_S1_DURATION], [1, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });

  return (
    <>
      <Audio src={staticFile(JAGONELITI_S1_VO)} volume={1} />
      {includeBgm && <Audio src={staticFile(JAGONELITI_S1_BGM)} volume={bgmVolume} loop />}
      <SfxCue frame={B.fullHoldEnd} sfx="transition-whoosh-soft" volume={0.22} />
      <SfxCue frame={B.citationCircleStart} sfx="pop-in" volume={0.26} />
      <SfxCue frame={B.citationHoldEnd} sfx="transition-whoosh-soft" volume={0.22} />
      <SfxCue frame={B.bibQuestionPop} sfx="pop-drop" volume={0.32} />
      <SfxCue frame={B.bibHoldEnd} sfx="transition-whoosh-soft" volume={0.2} />
      <SfxCue frame={B.referencesGlowStart} sfx="confirm-chime" volume={0.22} />
    </>
  );
};

export const Scene1MendeleyHook: React.FC<{ includeBgm?: boolean }> = ({
  includeBgm = true,
}) => {
  return (
    <AbsoluteFill style={{ backgroundColor: P.tealDark }}>
      <SceneAudioLayer includeBgm={includeBgm} />

      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 368,
          width: 1080,
          height: 1552,
          overflow: 'hidden',
        }}
      >
        <CameraRig
          durationInFrames={JAGONELITI_S1_DURATION}
          waypoints={CAMERA_WAYPOINTS}
          enableVelocityBlur={false}
          enableRackFocusSpotlight={false}
        >
          <WordDocumentScreen />
        </CameraRig>
      </div>

      <HookHeader />
      <JendelaGuide />
      <JagoNelitiSubtitleBox phrases={JAGONELITI_S1_PHRASES} top={1516} />
    </AbsoluteFill>
  );
};
