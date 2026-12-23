import { WordItem } from '../../lib/motion-craft';
import { PC_VS_TAB_FPS, Vec3 } from './constants';

export const PC_VS_TAB_S5_VO_SEC = 14.688;
export const PC_VS_TAB_S5_BREATH_SEC = 1.0;
export const PC_VS_TAB_S5_DURATION = Math.ceil(
  (PC_VS_TAB_S5_VO_SEC + PC_VS_TAB_S5_BREATH_SEC) * PC_VS_TAB_FPS
);
export const PC_VS_TAB_S5_VO_PATH = 'audio/vo/pc-vs-tablet-scene5.mp3';

export const SCENE5_WORDS: WordItem[] = [
  { text: 'Di', startMs: 100, endMs: 262 },
  { text: 'tempatmu', startMs: 262, endMs: 650 },
  { text: 'sekarang', startMs: 650, endMs: 988 },
  { text: 'pakai', startMs: 988, endMs: 1212 },
  { text: 'PC', startMs: 1212, endMs: 1425, role: 'keyword' },
  { text: 'kasir', startMs: 1425, endMs: 1788, role: 'keyword' },
  { text: 'atau', startMs: 1788, endMs: 1988 },
  { text: 'tablet', startMs: 1988, endMs: 2300, role: 'keyword' },
  { text: 'POS?', startMs: 2300, endMs: 2750, role: 'keyword' },
  { text: 'Tulis', startMs: 3588, endMs: 3888, role: 'keyword' },
  { text: 'di', startMs: 3888, endMs: 3962 },
  { text: 'komentar,', startMs: 3962, endMs: 4588, role: 'keyword' },
  { text: 'sekalian', startMs: 4838, endMs: 5275 },
  { text: 'sebut', startMs: 5275, endMs: 5562 },
  { text: 'kendala', startMs: 5562, endMs: 5862, role: 'keyword' },
  { text: 'terbesarnya.', startMs: 5862, endMs: 6650, role: 'keyword' },
  { text: 'Usahamu', startMs: 7500, endMs: 7950 },
  { text: 'butuh', startMs: 7950, endMs: 8175 },
  { text: 'bantuan', startMs: 8175, endMs: 8500, role: 'keyword' },
  { text: 'milih', startMs: 8500, endMs: 8788, role: 'keyword' },
  { text: 'dan', startMs: 8788, endMs: 8938 },
  { text: 'menata', startMs: 8938, endMs: 9175, role: 'keyword' },
  { text: 'sistem', startMs: 9175, endMs: 9500 },
  { text: 'kasir,', startMs: 9500, endMs: 10025, role: 'keyword' },
  { text: 'konsultasi', startMs: 10338, endMs: 10888, role: 'keyword' },
  { text: 'dulu', startMs: 10888, endMs: 11062 },
  { text: 'gratis', startMs: 11062, endMs: 11462, role: 'keyword' },
  { text: 'di', startMs: 11462, endMs: 11538 },
  { text: 'website', startMs: 11538, endMs: 11925, role: 'keyword' },
  { text: 'moheftech', startMs: 11925, endMs: 12488, role: 'keyword' },
  { text: 'atau', startMs: 12488, endMs: 12712 },
  { text: 'sosial', startMs: 12712, endMs: 13125, role: 'keyword' },
  { text: 'media', startMs: 13125, endMs: 13400, role: 'keyword' },
  { text: 'kami.', startMs: 13400, endMs: 13850 },
];

export const SCENE5_BEATS = {
  pcFocus: 30,
  tabFocus: 56,
  panelIn: 102,
  choicePc: 124,
  choiceTab: 148,
  issueFocus: 168,
  panelOut: 222,
  endCardIn: 304,
  endCardSettle: 332,
  breathStart: 441,
} as const;

export const SCENE5_START_STATE = {
  cameraPos: [0, 1.96, 5.88] as Vec3,
  target: [0, 1.26, -0.02] as Vec3,
  fov: 40,
  score: [5, 3] as const,
} as const;
