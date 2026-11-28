import React from 'react';
import { AbsoluteFill, Series } from 'remotion';
import {
  MOHEF_COLORS,
  SCENE1_DURATION_FRAMES,
  SCENE2_DURATION_FRAMES,
  SCENE3_DURATION_FRAMES,
  SCENE4_DURATION_FRAMES,
  SCENE5_DURATION_FRAMES,
} from './constants';
import { Scene1HookDiagnosa } from './Scene1HookDiagnosa';
import { Scene2CekSistemBongkar } from './Scene2CekSistemBongkar';
import { Scene3BersihRepastaUpgrade } from './Scene3BersihRepastaUpgrade';
import { Scene4InstallUlangAplikasi } from './Scene4InstallUlangAplikasi';
import { Scene5UjiGaransiCta } from './Scene5UjiGaransiCta';

export const ServisLaptopFull: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: MOHEF_COLORS.deepSurface }}>
      <Series>
        <Series.Sequence durationInFrames={SCENE1_DURATION_FRAMES}>
          <Scene1HookDiagnosa />
        </Series.Sequence>
        <Series.Sequence durationInFrames={SCENE2_DURATION_FRAMES}>
          <Scene2CekSistemBongkar />
        </Series.Sequence>
        <Series.Sequence durationInFrames={SCENE3_DURATION_FRAMES}>
          <Scene3BersihRepastaUpgrade />
        </Series.Sequence>
        <Series.Sequence durationInFrames={SCENE4_DURATION_FRAMES}>
          <Scene4InstallUlangAplikasi />
        </Series.Sequence>
        <Series.Sequence durationInFrames={SCENE5_DURATION_FRAMES}>
          <Scene5UjiGaransiCta />
        </Series.Sequence>
      </Series>
    </AbsoluteFill>
  );
};

export default ServisLaptopFull;
