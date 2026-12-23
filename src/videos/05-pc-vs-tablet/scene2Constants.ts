import { WordItem } from '../../lib/motion-craft';
import { PC_VS_TAB_BREATH_SEC, PC_VS_TAB_FPS, SCENE1_END_STATE, Vec3 } from './constants';

export const PC_VS_TAB_S2_VO_SEC = 21.024;
export const PC_VS_TAB_S2_DURATION = Math.ceil(
  (PC_VS_TAB_S2_VO_SEC + PC_VS_TAB_BREATH_SEC) * PC_VS_TAB_FPS
);
export const PC_VS_TAB_S2_VO_PATH = 'audio/vo/pc-vs-tablet-scene2.mp3';

export const SCENE2_WORDS: WordItem[] = [
  { text: 'Ronde', startMs: 100, endMs: 438, role: 'keyword' },
  { text: 'satu,', startMs: 438, endMs: 1000, role: 'keyword' },
  { text: 'kecepatan.', startMs: 1262, endMs: 2012, role: 'keyword' },
  { text: 'Antrean', startMs: 2862, endMs: 3224, role: 'keyword' },
  { text: 'panjang,', startMs: 3225, endMs: 3825 },
  { text: 'PC', startMs: 4088, endMs: 4376, role: 'keyword' },
  { text: 'kasir', startMs: 4375, endMs: 4650, role: 'keyword' },
  { text: 'menang:', startMs: 4650, endMs: 5100, role: 'keyword' },
  { text: 'keyboard', startMs: 5362, endMs: 5687, role: 'keyword' },
  { text: 'fisik,', startMs: 5688, endMs: 6200 },
  { text: 'barcode', startMs: 6425, endMs: 6775, role: 'keyword' },
  { text: 'scanner,', startMs: 6775, endMs: 7325, role: 'keyword' },
  { text: 'input', startMs: 7538, endMs: 7850 },
  { text: 'item', startMs: 7850, endMs: 8138 },
  { text: 'hitungan', startMs: 8138, endMs: 8500 },
  { text: 'detik.', startMs: 8500, endMs: 8875, role: 'keyword' },
  { text: 'Tablet', startMs: 9712, endMs: 10050, role: 'keyword' },
  { text: 'menang', startMs: 10050, endMs: 10375, role: 'keyword' },
  { text: 'kalau', startMs: 10375, endMs: 10587 },
  { text: 'transaksi', startMs: 10588, endMs: 11076 },
  { text: 'santai', startMs: 11075, endMs: 11537, role: 'keyword' },
  { text: 'dan', startMs: 11538, endMs: 11738 },
  { text: 'tempat', startMs: 11738, endMs: 12013 },
  { text: 'sempit.', startMs: 12012, endMs: 12550, role: 'keyword' },
  { text: 'Ronde', startMs: 13388, endMs: 13776, role: 'keyword' },
  { text: 'dua,', startMs: 13775, endMs: 14263, role: 'keyword' },
  { text: 'layar.', startMs: 14512, endMs: 15162, role: 'keyword' },
  { text: 'PC', startMs: 16012, endMs: 16250, role: 'keyword' },
  { text: 'lega', startMs: 16250, endMs: 16488, role: 'keyword' },
  { text: 'buat', startMs: 16488, endMs: 16676 },
  { text: 'lihat', startMs: 16675, endMs: 16913 },
  { text: 'stok', startMs: 16912, endMs: 17187, role: 'keyword' },
  { text: 'dan', startMs: 17188, endMs: 17338 },
  { text: 'laporan,', startMs: 17338, endMs: 17926, role: 'keyword' },
  { text: 'tablet', startMs: 18225, endMs: 18550, role: 'keyword' },
  { text: 'ringkas', startMs: 18550, endMs: 18900, role: 'keyword' },
  { text: 'dibawa', startMs: 18900, endMs: 19238 },
  { text: 'ke', startMs: 19238, endMs: 19326 },
  { text: 'meja', startMs: 19325, endMs: 19563 },
  { text: 'pelanggan.', startMs: 19562, endMs: 20174, role: 'keyword' },
];

export const SCENE2_BEATS = {
  r1Start: 4,
  r1QueueIn: 78,
  r1PcFocus: 86,
  r1KeyboardStart: 156,
  r1ScanStart: 186,
  r1ScanStep: 13,
  r1ReceiptStart: 230,
  r1PcScore: 256,
  r1PcBadgeOut: 280,
  r1TabFocus: 286,
  r1TabNarrowIn: 300,
  r1TabTap1: 318,
  r1TabTap2: 342,
  r1TabScore: 364,
  r1BoardHold: 378,
  r2Start: 400,
  r2PcFocus: 468,
  r2PcReportIn: 480,
  r2PcScore: 526,
  r2TabFocus: 540,
  r2TabLiftStart: 548,
  r2TabLand: 584,
  r2TabScore: 594,
  closingHold: 610,
} as const;

export const SCENE2_END_STATE = {
  cameraPos: SCENE1_END_STATE.cameraPos as Vec3,
  target: SCENE1_END_STATE.target as Vec3,
  fov: SCENE1_END_STATE.fov,
  score: [2, 2] as const,
  litRounds: 5,
  nextRound: 3,
} as const;
