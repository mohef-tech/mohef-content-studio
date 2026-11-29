import { loadFont as loadJetBrainsMono } from '@remotion/google-fonts/JetBrainsMono';
import { loadFont as loadPlusJakartaSans } from '@remotion/google-fonts/PlusJakartaSans';
import ep5Durations from '../../../public/audio/vo/ep5/ep5-durations.json';

interface SceneDurationEntry {
  durationSeconds: number;
  frames: number;
}

const DURATIONS = ep5Durations as Record<string, SceneDurationEntry>;

export const getEp5SceneDuration = (sceneKey: string, fallbackFrames: number): number =>
  DURATIONS[sceneKey]?.frames ?? fallbackFrames;

export const KEYBOARD_LCD_FPS = 30;
export const KEYBOARD_LCD_WIDTH = 1080;
export const KEYBOARD_LCD_HEIGHT = 1920;

export const KEYBOARD_LCD_SCENE1_DURATION = getEp5SceneDuration('ep5-scene1', 587);
export const KEYBOARD_LCD_SCENE2_DURATION = getEp5SceneDuration('ep5-scene2', 580);
export const KEYBOARD_LCD_SCENE3_DURATION = getEp5SceneDuration('ep5-scene3', 784);
export const KEYBOARD_LCD_SCENE4_DURATION = getEp5SceneDuration('ep5-scene4', 534);
export const KEYBOARD_LCD_SCENE5_DURATION = getEp5SceneDuration('ep5-scene5', 565);
export const KEYBOARD_LCD_TOTAL_DURATION =
  KEYBOARD_LCD_SCENE1_DURATION +
  KEYBOARD_LCD_SCENE2_DURATION +
  KEYBOARD_LCD_SCENE3_DURATION +
  KEYBOARD_LCD_SCENE4_DURATION +
  KEYBOARD_LCD_SCENE5_DURATION;

const { fontFamily: PLUS_JAKARTA_SANS } = loadPlusJakartaSans('normal', {
  weights: ['500', '600', '700', '800'],
  subsets: ['latin'],
});

const { fontFamily: JETBRAINS_MONO } = loadJetBrainsMono('normal', {
  weights: ['500', '700'],
  subsets: ['latin'],
});

export const EP5_FONTS = {
  heading: `${PLUS_JAKARTA_SANS}, 'SF Pro Display', -apple-system, sans-serif`,
  body: `${PLUS_JAKARTA_SANS}, 'SF Pro Text', -apple-system, sans-serif`,
  mono: `${JETBRAINS_MONO}, 'SF Mono', Menlo, monospace`,
  ios: `-apple-system, 'SF Pro Text', ${PLUS_JAKARTA_SANS}, sans-serif`,
  android: `Roboto, 'Google Sans', ${PLUS_JAKARTA_SANS}, sans-serif`,
} as const;

export const EP5_COLORS = {
  blue: '#0056D2',
  blueBright: '#2F80FF',
  blueSky: '#60A5FA',
  blueIce: '#BAE6FD',
  darkBlue: '#0A2A35',
  deepSurface: '#071B23',
  charcoal: '#1F1F1F',
  white: '#FFFFFF',
  offWhite: '#F1F5F9',
  muted: '#94A3B8',
  alert: '#EF4444',
  amber: '#FBBF24',
  healthy: '#22C55E',
  woodTop: '#966541',
  woodEdge: '#6E4528',
  waAndroidDark: '#075E54',
  waAndroidTeal: '#128C7E',
  waAndroidBubble: '#DCF8C6',
  waAndroidWallpaper: '#ECE5DD',
  waIosHeader: '#F6F6F6',
  waIosBubble: '#D9FDD3',
  waIosBlue: '#007AFF',
  waIosWallpaper: '#EFEAE2',
  waTickBlue: '#34B7F1',
} as const;

export const EP5_SAFE_ZONE = {
  topMin: 255,
  subtitleBottom: 260,
  sideX: 68,
} as const;

export const SCENE1_WORLD = {
  roomX: 0,
  zoneWidth: 1080,
  dividerX: 1080,
  dividerWidth: 120,
  officeX: 1200,
  totalWidth: 2280,
  height: 1920,
} as const;

export const STUDY_LAPTOP_POSE = {
  centerX: 688,
  baseY: 1345,
  width: 500,
} as const;

export const OFFICE_LAPTOP_POSE = {
  centerX: 690,
  baseY: 1266,
  width: 380,
} as const;

export const OFFICE_FLOOR_Y = 1752;
export const OFFICE_DESK_TOP_Y = 1262;
export const OFFICE_DESK_RIGHT_X = 930;

export const RECEPTION_LAPTOPS_POSE = {
  counterTopY: 1120,
  unitA: {
    centerX: 295,
    baseY: 1352,
    width: 452,
  },
  unitB: {
    centerX: 785,
    baseY: 1352,
    width: 452,
  },
} as const;

export const BENCH_LAPTOPS_POSE = {
  unitA: {
    centerX: 320,
    baseY: 1392,
    width: 420,
  },
  unitB: {
    centerX: 760,
    baseY: 1392,
    width: 420,
  },
} as const;

export const SCENE3_BENCH_POSE = {
  unitA: {
    centerX: 374,
    baseY: 1356,
    width: 292,
  },
  unitB: {
    centerX: 706,
    baseY: 1356,
    width: 292,
  },
  leftFlankX: 54,
  rightFlankX: 864,
  flankWidth: 162,
  flankTopY: 1134,
} as const;
