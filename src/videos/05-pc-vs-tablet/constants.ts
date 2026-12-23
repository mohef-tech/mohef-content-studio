import { MotionStylePreset, STYLES_CATALOG, WordItem } from '../../lib/motion-craft';

export const PC_VS_TAB_FPS = 30;
export const PC_VS_TAB_WIDTH = 1080;
export const PC_VS_TAB_HEIGHT = 1920;
export const PC_VS_TAB_VO_SEC = 10.272;
export const PC_VS_TAB_BREATH_SEC = 0.5;
export const PC_VS_TAB_S1_DURATION = Math.ceil(
  (PC_VS_TAB_VO_SEC + PC_VS_TAB_BREATH_SEC) * PC_VS_TAB_FPS
);
export const PC_VS_TAB_VO_PATH = 'audio/vo/pc-vs-tablet-scene1.mp3';

export const PALETTE = {
  concreteLight: '#DDE2E8',
  concreteMid: '#C4CBD3',
  concreteWall: '#CBD2DA',
  slateDeep: '#2A3647',
  slateMid: '#3F4F66',
  slateDark: '#1B2432',
  aluminum: '#8E9AA9',
  aluminumLight: '#C0CAD4',
  accent: '#D63B2F',
  accentBright: '#FF6357',
  screenLight: '#F4F6F9',
  paper: '#F1F3F5',
  white: '#FFFFFF',
} as const;

export const FONTS = {
  display: "'DIN Condensed Bold', 'DIN Condensed', 'Avenir Next Condensed', 'Arial Narrow', sans-serif",
  body: "'Avenir Next', 'Helvetica Neue', -apple-system, BlinkMacSystemFont, sans-serif",
  num: "'DIN Alternate Bold', 'DIN Condensed Bold', 'Menlo', monospace",
} as const;

export const SUBTITLE_PRESET: MotionStylePreset = {
  ...STYLES_CATALOG[11],
  palette: {
    bg: PALETTE.concreteLight,
    surface: PALETTE.slateDeep,
    ink: PALETTE.slateDeep,
    muted: PALETTE.aluminum,
    accent: PALETTE.accentBright,
    accentSecondary: PALETTE.aluminumLight,
  },
  typography: {
    heading: FONTS.display,
    body: FONTS.body,
    mono: FONTS.num,
    headingWeight: 700,
    uppercaseHeading: false,
  },
};

export const SCENE1_WORDS: WordItem[] = [
  { text: 'Tablet', startMs: 100, endMs: 462, role: 'keyword' },
  { text: 'POS', startMs: 462, endMs: 637, role: 'keyword' },
  { text: 'kelihatan', startMs: 638, endMs: 1088 },
  { text: 'lebih', startMs: 1088, endMs: 1300 },
  { text: 'murah', startMs: 1300, endMs: 1612, role: 'keyword' },
  { text: 'dan', startMs: 1612, endMs: 1800 },
  { text: 'ringkas.', startMs: 1800, endMs: 2425, role: 'keyword' },
  { text: 'Tapi', startMs: 3262, endMs: 3537 },
  { text: 'kenapa', startMs: 3538, endMs: 3838, role: 'keyword' },
  { text: 'banyak', startMs: 3838, endMs: 4088 },
  { text: 'usaha', startMs: 4088, endMs: 4400 },
  { text: 'yang', startMs: 4400, endMs: 4525 },
  { text: 'sudah', startMs: 4525, endMs: 4763 },
  { text: 'coba,', startMs: 4762, endMs: 5287 },
  { text: 'akhirnya', startMs: 5562, endMs: 5974 },
  { text: 'balik', startMs: 5975, endMs: 6187, role: 'keyword' },
  { text: 'lagi', startMs: 6188, endMs: 6450 },
  { text: 'ke', startMs: 6450, endMs: 6525 },
  { text: 'PC', startMs: 6525, endMs: 6737, role: 'keyword' },
  { text: 'kasir?', startMs: 6738, endMs: 7250, role: 'keyword' },
  { text: 'Kita', startMs: 8088, endMs: 8426 },
  { text: 'adu', startMs: 8425, endMs: 8687, role: 'keyword' },
  { text: 'lima', startMs: 8688, endMs: 8913, role: 'keyword' },
  { text: 'ronde.', startMs: 8912, endMs: 9424, role: 'keyword' },
];

export const SCENE1_BEATS = {
  tabletIn: 8,
  tabletBadge: 36,
  questionIn: 96,
  questionPeak: 132,
  pcFocus: 166,
  pcBadge: 186,
  roundReset: 234,
  pipStart: 256,
  pipStep: 6,
  handoffStart: 286,
} as const;

export const COUNTER_TOP_Y = 0.9;
export type Vec3 = [number, number, number];

export const SCENE1_END_STATE = {
  cameraPos: [0, 2.04, 6.45] as Vec3,
  target: [0, 1.32, -0.04] as Vec3,
  fov: 40,
  score: [0, 0] as const,
  litRounds: 5,
  nextRound: 1,
} as const;
