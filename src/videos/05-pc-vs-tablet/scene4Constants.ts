import { WordItem } from '../../lib/motion-craft';
import { PC_VS_TAB_BREATH_SEC, PC_VS_TAB_FPS, Vec3 } from './constants';
import { SCENE3_END_STATE } from './scene3Constants';

export const PC_VS_TAB_S4_VO_SEC = 15.816;
export const PC_VS_TAB_S4_DURATION = Math.ceil(
  (PC_VS_TAB_S4_VO_SEC + PC_VS_TAB_BREATH_SEC) * PC_VS_TAB_FPS
);
export const PC_VS_TAB_S4_VO_PATH = 'audio/vo/pc-vs-tablet-scene4.mp3';

export const SCENE4_WORDS: WordItem[] = [
  { text: 'Ronde', startMs: 100, endMs: 450, role: 'keyword' },
  { text: 'lima,', startMs: 450, endMs: 962, role: 'keyword' },
  { text: 'biaya', startMs: 1212, endMs: 1588, role: 'keyword' },
  { text: 'total.', startMs: 1588, endMs: 2162, role: 'keyword' },
  { text: 'Awalnya', startMs: 3012, endMs: 3400 },
  { text: 'tablet', startMs: 3400, endMs: 3725, role: 'keyword' },
  { text: 'lebih', startMs: 3725, endMs: 3900 },
  { text: 'murah,', startMs: 3900, endMs: 4375, role: 'keyword' },
  { text: 'tapi', startMs: 4612, endMs: 4850 },
  { text: 'hitung', startMs: 4850, endMs: 5075 },
  { text: 'umur', startMs: 5075, endMs: 5275, role: 'keyword' },
  { text: 'pakai', startMs: 5275, endMs: 5638, role: 'keyword' },
  { text: 'dan', startMs: 5638, endMs: 5825 },
  { text: 'biaya', startMs: 5825, endMs: 6100 },
  { text: 'ganti', startMs: 6100, endMs: 6350, role: 'keyword' },
  { text: 'unit,', startMs: 6350, endMs: 6762, role: 'keyword' },
  { text: 'PC', startMs: 7025, endMs: 7288, role: 'keyword' },
  { text: 'sering', startMs: 7288, endMs: 7512 },
  { text: 'lebih', startMs: 7512, endMs: 7700 },
  { text: 'hemat', startMs: 7700, endMs: 7988, role: 'keyword' },
  { text: 'untuk', startMs: 7988, endMs: 8188 },
  { text: 'usaha', startMs: 8188, endMs: 8525 },
  { text: 'yang', startMs: 8525, endMs: 8675 },
  { text: 'transaksinya', startMs: 8675, endMs: 9250, role: 'keyword' },
  { text: 'ramai.', startMs: 9250, endMs: 9725, role: 'keyword' },
  { text: 'Skor', startMs: 10562, endMs: 10888, role: 'keyword' },
  { text: 'akhir', startMs: 10888, endMs: 11138, role: 'keyword' },
  { text: 'bukan', startMs: 11138, endMs: 11362 },
  { text: 'soal', startMs: 11362, endMs: 11575 },
  { text: 'mana', startMs: 11575, endMs: 11812 },
  { text: 'yang', startMs: 11812, endMs: 11938 },
  { text: 'lebih', startMs: 11938, endMs: 12112 },
  { text: 'canggih,', startMs: 12112, endMs: 12675, role: 'keyword' },
  { text: 'tapi', startMs: 12925, endMs: 13162 },
  { text: 'mana', startMs: 13162, endMs: 13400 },
  { text: 'yang', startMs: 13400, endMs: 13538 },
  { text: 'cocok', startMs: 13538, endMs: 13850, role: 'keyword' },
  { text: 'sama', startMs: 13850, endMs: 14088 },
  { text: 'ritme', startMs: 14088, endMs: 14300, role: 'keyword' },
  { text: 'usahamu.', startMs: 14300, endMs: 14962, role: 'keyword' },
];

export const SCENE4_BEATS = {
  r5Start: 4,
  scaleIn: 16,
  tabletLightStart: 88,
  year1: 92,
  year2: 142,
  year3: 166,
  year4: 190,
  pcStableStart: 210,
  queueIn: 216,
  pcPart1: 230,
  pcPart2: 254,
  pcScore: 282,
  finalScoreIn: 316,
  coexistStart: 378,
  coexistSettle: 418,
  closingHold: 446,
} as const;

export const SCENE4_START_STATE = {
  cameraPos: SCENE3_END_STATE.cameraPos as Vec3,
  target: SCENE3_END_STATE.target as Vec3,
  fov: SCENE3_END_STATE.fov,
  score: SCENE3_END_STATE.score,
} as const;
