import React from 'react';
import { AbsoluteFill, Audio, Sequence, Series, staticFile } from 'remotion';
import { SceneEndHeadline, SceneHeadlineSpec } from '../09-cctv/components/SceneEndHeadline';
import { S1_END_HEADLINE_SPEC, Scene1RekamanHilang } from './Scene1RekamanHilang';
import { S2_END_HEADLINE_SPEC, Scene2RekamanHilang } from './Scene2RekamanHilang';
import { S3EndCausePillExit, Scene3RekamanHilang } from './Scene3RekamanHilang';
import { Scene4RekamanHilangView } from './Scene4RekamanHilang';
import { Scene5RekamanHilangView } from './Scene5RekamanHilang';
import {
  CCTV_HILANG_FULL_BGM,
  CCTV_HILANG_FULL_DURATION,
  CCTV_HILANG_S1_DURATION,
  CCTV_HILANG_S2_DURATION,
  CCTV_HILANG_S3_DURATION,
  CCTV_HILANG_S4_DURATION,
  CCTV_HILANG_S5_DURATION,
  CCTV_PALETTE,
} from './timeline';

const HEADLINE_EXIT_FRAMES = 14;
const PILL_EXIT_FRAMES = 12;

const HEADLINE_CARRYOVERS: { frame: number; spec: SceneHeadlineSpec }[] = [
  { frame: CCTV_HILANG_S1_DURATION, spec: S1_END_HEADLINE_SPEC },
  { frame: CCTV_HILANG_S1_DURATION + CCTV_HILANG_S2_DURATION, spec: S2_END_HEADLINE_SPEC },
];

const S3_END_FRAME =
  CCTV_HILANG_S1_DURATION + CCTV_HILANG_S2_DURATION + CCTV_HILANG_S3_DURATION;

export const RekamanCctvHilangFull: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: CCTV_PALETTE.navyDeep }}>
      <Audio
        src={staticFile(CCTV_HILANG_FULL_BGM)}
        loop
        volume={(f) => {
          const fadeIn = Math.min(1, f / 45);
          const fadeOut = Math.min(1, Math.max(0, CCTV_HILANG_FULL_DURATION - f) / 90);
          return 0.055 * fadeIn * fadeOut;
        }}
      />

      <Series>
        <Series.Sequence durationInFrames={CCTV_HILANG_S1_DURATION}>
          <Scene1RekamanHilang />
        </Series.Sequence>

        <Series.Sequence durationInFrames={CCTV_HILANG_S2_DURATION}>
          <Scene2RekamanHilang />
        </Series.Sequence>

        <Series.Sequence durationInFrames={CCTV_HILANG_S3_DURATION}>
          <Scene3RekamanHilang />
        </Series.Sequence>

        <Series.Sequence durationInFrames={CCTV_HILANG_S4_DURATION}>
          <Scene4RekamanHilangView bridgeFromPrev />
        </Series.Sequence>

        <Series.Sequence durationInFrames={CCTV_HILANG_S5_DURATION}>
          <Scene5RekamanHilangView bridgeFromPrev />
        </Series.Sequence>
      </Series>

      {HEADLINE_CARRYOVERS.map(({ frame, spec }) => (
        <Sequence key={frame} from={frame} durationInFrames={HEADLINE_EXIT_FRAMES + 1}>
          <SceneEndHeadline spec={spec} mode="exit" exitFrames={HEADLINE_EXIT_FRAMES} />
        </Sequence>
      ))}

      <Sequence from={S3_END_FRAME} durationInFrames={PILL_EXIT_FRAMES + 1}>
        <S3EndCausePillExit exitFrames={PILL_EXIT_FRAMES} />
      </Sequence>
    </AbsoluteFill>
  );
};
