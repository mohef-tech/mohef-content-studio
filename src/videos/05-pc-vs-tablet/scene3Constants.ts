import { WordItem } from '../../lib/motion-craft';
import { PC_VS_TAB_BREATH_SEC, PC_VS_TAB_FPS, Vec3 } from './constants';
import { SCENE2_END_STATE } from './scene2Constants';

export const PC_VS_TAB_S3_VO_SEC = 17.472;
export const PC_VS_TAB_S3_DURATION = Math.ceil(
  (PC_VS_TAB_S3_VO_SEC + PC_VS_TAB_BREATH_SEC) * PC_VS_TAB_FPS
);
export const PC_VS_TAB_S3_VO_PATH = 'audio/vo/pc-vs-tablet-scene3.mp3';

export const SCENE3_WORDS: WordItem[] = [
  { text: 'Ronde', startMs: 100, endMs: 412, role: 'keyword' },
  { text: 'tiga,', startMs: 412, endMs: 962, role: 'keyword' },
  { text: 'printer', startMs: 1250, endMs: 1525, role: 'keyword' },
  { text: 'struk', startMs: 1525, endMs: 1850, role: 'keyword' },
  { text: 'dan', startMs: 1850, endMs: 2012 },
  { text: 'laci', startMs: 2012, endMs: 2262, role: 'keyword' },
  { text: 'kas.', startMs: 2262, endMs: 2724, role: 'keyword' },
  { text: 'PC', startMs: 3575, endMs: 3825, role: 'keyword' },
  { text: 'gampang', startMs: 3825, endMs: 4150 },
  { text: 'disambung', startMs: 4150, endMs: 4550, role: 'keyword' },
  { text: 'semua', startMs: 4550, endMs: 4800 },
  { text: 'perangkat,', startMs: 4800, endMs: 5375, role: 'keyword' },
  { text: 'tablet', startMs: 5638, endMs: 5963, role: 'keyword' },
  { text: 'sering', startMs: 5962, endMs: 6162 },
  { text: 'butuh', startMs: 6162, endMs: 6362 },
  { text: 'adaptor', startMs: 6362, endMs: 6824, role: 'keyword' },
  { text: 'dan', startMs: 6825, endMs: 7025 },
  { text: 'kadang', startMs: 7025, endMs: 7300 },
  { text: 'putus-nyambung.', startMs: 7300, endMs: 8125, role: 'keyword' },
  { text: 'Ronde', startMs: 8962, endMs: 9337, role: 'keyword' },
  { text: 'empat,', startMs: 9338, endMs: 9838, role: 'keyword' },
  { text: 'awet.', startMs: 10062, endMs: 10562, role: 'keyword' },
  { text: 'PC', startMs: 11412, endMs: 11674, role: 'keyword' },
  { text: 'bisa', startMs: 11675, endMs: 11913 },
  { text: 'diupgrade', startMs: 11912, endMs: 12474, role: 'keyword' },
  { text: 'dan', startMs: 12475, endMs: 12625 },
  { text: 'diservis', startMs: 12625, endMs: 13025, role: 'keyword' },
  { text: 'per', startMs: 13025, endMs: 13137 },
  { text: 'bagian,', startMs: 13138, endMs: 13738, role: 'keyword' },
  { text: 'tablet', startMs: 14000, endMs: 14338, role: 'keyword' },
  { text: 'rusak', startMs: 14338, endMs: 14600, role: 'keyword' },
  { text: 'satu,', startMs: 14600, endMs: 15125 },
  { text: 'ganti', startMs: 15400, endMs: 15750, role: 'keyword' },
  { text: 'satu', startMs: 15750, endMs: 16000 },
  { text: 'unit', startMs: 16000, endMs: 16200, role: 'keyword' },
  { text: 'penuh.', startMs: 16200, endMs: 16625, role: 'keyword' },
];

export const SCENE3_BEATS = {
  r3Start: 4,
  r3PcFocus: 96,
  r3PcCablePulse: 112,
  r3PcReceiptStart: 122,
  r3PcDrawerOpen: 130,
  r3PcScore: 156,
  r3TabFocus: 166,
  r3TabAdapterIn: 174,
  r3TabFlickerStart: 200,
  r3TabHold: 244,
  r4Start: 266,
  r4PcFocus: 332,
  r4PcPanelOpen: 344,
  r4PcPartOut: 362,
  r4PcPartIn: 380,
  r4PcPowerOn: 396,
  r4PcScore: 408,
  r4TabFocus: 416,
  r4TabCrack: 424,
  r4TabSwapStart: 452,
  r4TabCostTag: 468,
  r4TabScore: 490,
  closingHold: 504,
} as const;

export const SCENE3_END_STATE = {
  cameraPos: SCENE2_END_STATE.cameraPos as Vec3,
  target: SCENE2_END_STATE.target as Vec3,
  fov: SCENE2_END_STATE.fov,
  score: [4, 3] as const,
  litRounds: 5,
  nextRound: 5,
} as const;
