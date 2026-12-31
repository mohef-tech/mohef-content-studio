import React from 'react';
import { AbsoluteFill, Audio, Sequence, Series, staticFile } from 'remotion';
import { SceneEndHeadline, SceneHeadlineSpec } from '../09-cctv/components/SceneEndHeadline';
import { Scene1RentalPsBooking } from './Scene1RentalPsBooking';
import { Scene2RentalPsBooking } from './Scene2RentalPsBooking';
import { Scene3RentalPsBooking } from './Scene3RentalPsBooking';
import { Scene4RentalPsBooking } from './Scene4RentalPsBooking';
import { Scene5RentalPsBooking } from './Scene5RentalPsBooking';
import {
  RENTAL_PALETTE as P,
  RENTAL_PS_FULL_BGM,
  RENTAL_PS_FULL_DURATION,
  RENTAL_PS_S1_DURATION,
  RENTAL_PS_S2_DURATION,
  RENTAL_PS_S3_DURATION,
  RENTAL_PS_S4_DURATION,
  RENTAL_PS_S5_DURATION,
} from './timeline';

const S1_HEADLINE_EXIT_FRAMES = 14;

const S1_END_HEADLINE_SPEC: SceneHeadlineSpec = {
  top: 205,
  startFrame: 0,
  secondFrame: 0,
  line1Text: '8 unit, 3 jalur booking,',
  line1Size: 64,
  line1LetterSpacing: -1.2,
  line1Color: P.white,
  line1Shadow: '0 6px 28px rgba(4, 9, 21, 0.92)',
  line2Text: '0 bentrok',
  line2Size: 88,
  line2LineHeight: 1.05,
  line2LetterSpacing: -1.8,
  line2Color: P.emeraldBright,
  line2Shadow:
    '0 8px 32px rgba(4, 9, 21, 0.94), 0 0 26px rgba(52, 211, 153, 0.36)',
  barWidth: 164,
  barStartColor: P.cyanBright,
};

export const RentalPsBookingFull: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: P.navyDeep }}>
      <Audio
        src={staticFile(RENTAL_PS_FULL_BGM)}
        loop
        volume={(f) => {
          const fadeIn = Math.min(1, f / 45);
          const fadeOut = Math.min(1, Math.max(0, RENTAL_PS_FULL_DURATION - f) / 90);
          return 0.055 * fadeIn * fadeOut;
        }}
      />

      <Series>
        <Series.Sequence durationInFrames={RENTAL_PS_S1_DURATION}>
          <Scene1RentalPsBooking />
        </Series.Sequence>

        <Series.Sequence durationInFrames={RENTAL_PS_S2_DURATION}>
          <Scene2RentalPsBooking />
        </Series.Sequence>

        <Series.Sequence durationInFrames={RENTAL_PS_S3_DURATION}>
          <Scene3RentalPsBooking />
        </Series.Sequence>

        <Series.Sequence durationInFrames={RENTAL_PS_S4_DURATION}>
          <Scene4RentalPsBooking />
        </Series.Sequence>

        <Series.Sequence durationInFrames={RENTAL_PS_S5_DURATION}>
          <Scene5RentalPsBooking />
        </Series.Sequence>
      </Series>

      <Sequence from={RENTAL_PS_S1_DURATION} durationInFrames={S1_HEADLINE_EXIT_FRAMES + 1}>
        <SceneEndHeadline
          spec={S1_END_HEADLINE_SPEC}
          mode="exit"
          exitFrames={S1_HEADLINE_EXIT_FRAMES}
        />
      </Sequence>
    </AbsoluteFill>
  );
};
