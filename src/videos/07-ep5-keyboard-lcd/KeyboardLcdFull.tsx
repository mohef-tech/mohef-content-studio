import React from 'react';
import { AbsoluteFill, Series } from 'remotion';
import {
  EP5_COLORS,
  KEYBOARD_LCD_SCENE1_DURATION,
  KEYBOARD_LCD_SCENE2_DURATION,
  KEYBOARD_LCD_SCENE3_DURATION,
  KEYBOARD_LCD_SCENE4_DURATION,
  KEYBOARD_LCD_SCENE5_DURATION,
} from './constants';
import { Scene1HookChat } from './Scene1HookChat';
import { Scene2AdminCekKonfirmasi } from './Scene2AdminCekKonfirmasi';
import { Scene3EksekusiServis } from './Scene3EksekusiServis';
import { Scene4QcKonfirmasiSiap } from './Scene4QcKonfirmasiSiap';
import { Scene5SerahTerimaCta } from './Scene5SerahTerimaCta';

export const KeyboardLcdFull: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: EP5_COLORS.deepSurface }}>
      <Series>
        <Series.Sequence durationInFrames={KEYBOARD_LCD_SCENE1_DURATION}>
          <Scene1HookChat />
        </Series.Sequence>
        <Series.Sequence durationInFrames={KEYBOARD_LCD_SCENE2_DURATION}>
          <Scene2AdminCekKonfirmasi />
        </Series.Sequence>
        <Series.Sequence durationInFrames={KEYBOARD_LCD_SCENE3_DURATION}>
          <Scene3EksekusiServis />
        </Series.Sequence>
        <Series.Sequence durationInFrames={KEYBOARD_LCD_SCENE4_DURATION}>
          <Scene4QcKonfirmasiSiap />
        </Series.Sequence>
        <Series.Sequence durationInFrames={KEYBOARD_LCD_SCENE5_DURATION}>
          <Scene5SerahTerimaCta />
        </Series.Sequence>
      </Series>
    </AbsoluteFill>
  );
};

export default KeyboardLcdFull;
