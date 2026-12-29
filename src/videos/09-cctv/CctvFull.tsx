import React from 'react';
import { AbsoluteFill, Audio, Sequence, Series, staticFile } from 'remotion';
import {
  CCTV_HEADLINE_SPECS,
  SceneEndHeadline,
  SceneHeadlineSpec,
} from './components/SceneEndHeadline';
import { Scene1OpeningShopView } from './Scene1OpeningShop';
import { Scene2NightBlindSpotsView } from './Scene2NightBlindSpots';
import { Scene3CctvCoverageView } from './Scene3CctvCoverage';
import { Scene4SellingValueView } from './Scene4SellingValue';
import { Scene5ClosingCtaView } from './Scene5ClosingCta';
import {
  CCTV_FULL_BGM,
  CCTV_FULL_DURATION,
  CCTV_PALETTE,
  CCTV_S1_DURATION,
  CCTV_S2_DURATION,
  CCTV_S3_DURATION,
  CCTV_S4_DURATION,
  CCTV_S5_DURATION,
} from './timeline';

const HEADLINE_EXIT_FRAMES = 14;

const HEADLINE_CARRYOVERS: { frame: number; spec: SceneHeadlineSpec }[] = [
  { frame: CCTV_S1_DURATION, spec: CCTV_HEADLINE_SPECS.s1 },
  { frame: CCTV_S1_DURATION + CCTV_S2_DURATION, spec: CCTV_HEADLINE_SPECS.s2 },
  {
    frame: CCTV_S1_DURATION + CCTV_S2_DURATION + CCTV_S3_DURATION,
    spec: CCTV_HEADLINE_SPECS.s3,
  },
  {
    frame: CCTV_S1_DURATION + CCTV_S2_DURATION + CCTV_S3_DURATION + CCTV_S4_DURATION,
    spec: CCTV_HEADLINE_SPECS.s4,
  },
];

export const CctvFull: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: CCTV_PALETTE.navyDeep }}>
      <Audio
        src={staticFile(CCTV_FULL_BGM)}
        loop
        volume={(f) => {
          const fadeIn = Math.min(1, f / 45);
          const fadeOut = Math.min(1, Math.max(0, CCTV_FULL_DURATION - f) / 90);
          return 0.055 * fadeIn * fadeOut;
        }}
      />

      <Series>
        <Series.Sequence durationInFrames={CCTV_S1_DURATION}>
          <Scene1OpeningShopView bridgeToNext />
        </Series.Sequence>

        <Series.Sequence durationInFrames={CCTV_S2_DURATION}>
          <Scene2NightBlindSpotsView bridgeFromPrev />
        </Series.Sequence>

        <Series.Sequence durationInFrames={CCTV_S3_DURATION}>
          <Scene3CctvCoverageView bridgeFromPrev />
        </Series.Sequence>

        <Series.Sequence durationInFrames={CCTV_S4_DURATION}>
          <Scene4SellingValueView bridgeFromPrev />
        </Series.Sequence>

        <Series.Sequence durationInFrames={CCTV_S5_DURATION}>
          <Scene5ClosingCtaView bridgeFromPrev />
        </Series.Sequence>
      </Series>

      {HEADLINE_CARRYOVERS.map(({ frame, spec }) => (
        <Sequence key={frame} from={frame} durationInFrames={HEADLINE_EXIT_FRAMES + 1}>
          <SceneEndHeadline spec={spec} mode="exit" exitFrames={HEADLINE_EXIT_FRAMES} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
