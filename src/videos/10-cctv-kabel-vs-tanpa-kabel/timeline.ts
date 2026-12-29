import { WordItem } from '../../lib/motion-craft';
import {
  CCTV_FONTS,
  CCTV_PALETTE,
  CCTV_SUB_PRESET,
  Vec3,
} from '../09-cctv/timeline';

export { CCTV_FONTS, CCTV_PALETTE, CCTV_SUB_PRESET };
export type { Vec3 };

export const CCTV_CMP_FPS = 30;
export const CCTV_CMP_WIDTH = 1080;
export const CCTV_CMP_HEIGHT = 1920;

export const CCTV_CMP_S1_VO = 'audio/vo/cctv-kabel-scene1.mp3';
export const CCTV_CMP_S1_VO_SEC = 10.608;
export const CCTV_CMP_S1_HOLD_END_SEC = 4.192;
export const CCTV_CMP_S1_DURATION = Math.ceil(
  (CCTV_CMP_S1_VO_SEC + CCTV_CMP_S1_HOLD_END_SEC) * CCTV_CMP_FPS
);

export const HERO_WIRED_POS: Vec3 = [-0.94, 2.82, -6.04];
export const HERO_WIRELESS_POS: Vec3 = [0.94, 2.82, -6.04];

export const CCTV_CMP_S1_PHRASES: WordItem[][] = [
  [
    { text: 'Kemarin', startMs: 552, endMs: 950 },
    { text: 'CCTV', startMs: 951, endMs: 1536, role: 'keyword' },
    { text: 'tokomu', startMs: 1536, endMs: 1988 },
    { text: 'sudah', startMs: 1988, endMs: 2280 },
    { text: 'ditata.', startMs: 2280, endMs: 2919, role: 'keyword' },
  ],
  [
    { text: 'Sekarang', startMs: 3750, endMs: 4255 },
    { text: 'pertanyaannya,', startMs: 4255, endMs: 5186, role: 'keyword' },
  ],
  [
    { text: 'enakan', startMs: 5851, endMs: 6343 },
    { text: 'yang', startMs: 6343, endMs: 6502 },
    { text: 'pakai', startMs: 6502, endMs: 6795, role: 'keyword' },
    { text: 'kabel,', startMs: 6795, endMs: 7407, role: 'keyword' },
  ],
  [
    { text: 'atau', startMs: 8850, endMs: 9249 },
    { text: 'yang', startMs: 9249, endMs: 9408 },
    { text: 'tanpa', startMs: 9408, endMs: 9674, role: 'keyword' },
    { text: 'kabel?', startMs: 9674, endMs: 10206, role: 'keyword' },
  ],
];

export const CCTV_CMP_S1_WORDS: WordItem[] = CCTV_CMP_S1_PHRASES.flat();

export const CCTV_CMP_S1_BEATS = {
  establishHoldEnd: 38,
  wiredArrive: 158,
  wiredHoldEnd: 234,
  wirelessArrive: 274,
  wirelessHoldEnd: 338,
  compareArrive: 384,
  headlineStart: 376,
  headlineSecond: 388,
} as const;

export const CCTV_CMP_S2_VO = 'audio/vo/cctv-kabel-scene2.mp3';
export const CCTV_CMP_S2_VO_SEC = 12.072;
export const CCTV_CMP_S2_HOLD_END_SEC = 1.028;
export const CCTV_CMP_S2_DURATION = Math.ceil(
  (CCTV_CMP_S2_VO_SEC + CCTV_CMP_S2_HOLD_END_SEC) * CCTV_CMP_FPS
);

export const CCTV_CMP_S2_PHRASES: WordItem[][] = [
  [
    { text: 'Salah', startMs: 560, endMs: 999 },
    { text: 'pilih,', startMs: 999, endMs: 1637, role: 'keyword' },
  ],
  [
    { text: 'pas', startMs: 2460, endMs: 2699 },
    { text: 'kejadian', startMs: 2699, endMs: 3164, role: 'keyword' },
    { text: 'penting', startMs: 3164, endMs: 3563, role: 'keyword' },
    { text: 'atau', startMs: 3563, endMs: 3843 },
    { text: 'diperlukan', startMs: 3843, endMs: 4627 },
  ],
  [
    { text: 'gambarnya', startMs: 5010, endMs: 5648 },
    { text: 'malah', startMs: 5648, endMs: 5874 },
    { text: 'berhenti.', startMs: 5874, endMs: 6592, role: 'keyword' },
  ],
  [
    { text: 'Rekaman', startMs: 7910, endMs: 8442, role: 'keyword' },
    { text: 'yang', startMs: 8442, endMs: 8628 },
    { text: 'paling', startMs: 8628, endMs: 8907 },
    { text: 'dibutuhkan', startMs: 8907, endMs: 9732, role: 'keyword' },
  ],
  [
    { text: 'justru', startMs: 10180, endMs: 10658 },
    { text: 'hilang', startMs: 10659, endMs: 11004, role: 'keyword' },
    { text: 'tidak', startMs: 11004, endMs: 11217, role: 'keyword' },
    { text: 'ada.', startMs: 11217, endMs: 11696, role: 'keyword' },
  ],
];

export const CCTV_CMP_S2_WORDS: WordItem[] = CCTV_CMP_S2_PHRASES.flat();

export const CCTV_CMP_S2_BEATS = {
  shoot1HoldEnd: 34,
  shoot2Arrive: 72,
  personEnter: 72,
  wifiDrop2: 78,
  wifiDrop1: 114,
  stutterStart: 114,
  freezeFrame: 176,
  personAtDoor: 192,
  shoot3Start: 235,
  shoot3Arrive: 278,
} as const;

export const CCTV_CMP_S3_VO = 'audio/vo/cctv-kabel-scene3.mp3';
export const CCTV_CMP_S3_VO_SEC = 15.144;
export const CCTV_CMP_S3_HOLD_END_SEC = 0.956;
export const CCTV_CMP_S3_DURATION = Math.ceil(
  (CCTV_CMP_S3_VO_SEC + CCTV_CMP_S3_HOLD_END_SEC) * CCTV_CMP_FPS
);

export const S3_WIRED_OPT_POS: Vec3 = [-2.38, 3.06, -6.04];
export const S3_WIRELESS_OPT_POS: Vec3 = [-1.14, 3.08, -3.32];
export const S3_ROUTER_POS: Vec3 = [-2.56, 2.02, -5.25];

export const CCTV_CMP_S3_PHRASES: WordItem[][] = [
  [
    { text: 'Di', startMs: 452, endMs: 651 },
    { text: 'Mohef', startMs: 651, endMs: 970, role: 'keyword' },
    { text: 'Tech,', startMs: 970, endMs: 1369, role: 'keyword' },
    { text: 'pilihannya', startMs: 1648, endMs: 2207 },
    { text: 'tidak', startMs: 2207, endMs: 2460 },
    { text: 'ditebak.', startMs: 2460, endMs: 3005, role: 'keyword' },
  ],
  [
    { text: 'Dilihat', startMs: 3872, endMs: 4377 },
    { text: 'dulu', startMs: 4377, endMs: 4616 },
    { text: 'bentuk', startMs: 4616, endMs: 4922, role: 'keyword' },
    { text: 'tokomu,', startMs: 4922, endMs: 5574, role: 'keyword' },
    { text: 'jaraknya,', startMs: 5866, endMs: 6744, role: 'keyword' },
  ],
  [
    { text: 'dan', startMs: 7661, endMs: 8007 },
    { text: 'kebutuhan', startMs: 8007, endMs: 8538, role: 'keyword' },
    { text: 'rekamannya.', startMs: 8538, endMs: 9323, role: 'keyword' },
  ],
  [
    { text: 'Di', startMs: 10950, endMs: 11203 },
    { text: 'rumahmu', startMs: 11203, endMs: 11615, role: 'keyword' },
    { text: 'juga', startMs: 11615, endMs: 11894 },
    { text: 'sama,', startMs: 11894, endMs: 12453 },
  ],
  [
    { text: 'ditata', startMs: 13081, endMs: 13546, role: 'keyword' },
    { text: 'dulu', startMs: 13546, endMs: 13839 },
    { text: 'baru', startMs: 13839, endMs: 14052 },
    { text: 'dipasang.', startMs: 14052, endMs: 14743, role: 'keyword' },
  ],
];

export const CCTV_CMP_S3_WORDS: WordItem[] = CCTV_CMP_S3_PHRASES.flat();

export const CCTV_CMP_S3_BEATS = {
  monitorHoldEnd: 10,
  portalEnter: 40,
  portalClear: 48,
  shoot1Arrive: 102,
  shoot1HoldEnd: 156,
  repositionStart: 184,
  repositionEnd: 228,
  signalStrong: 214,
  monitorGlideStart: 236,
  monitorArrive: 278,
  monitorHoldEnd2: 322,
  houseFadeStart: 316,
  houseSwap: 323,
  houseFadeEnd: 330,
  houseArrive: 414,
  headlineStart: 392,
  headlineSecond: 410,
} as const;

export const CCTV_CMP_S4_VO = 'audio/vo/cctv-kabel-scene4.mp3';
export const CCTV_CMP_S4_VO_SEC = 15.024;
export const CCTV_CMP_S4_HOLD_END_SEC = 0.976;
export const CCTV_CMP_S4_DURATION = Math.ceil(
  (CCTV_CMP_S4_VO_SEC + CCTV_CMP_S4_HOLD_END_SEC) * CCTV_CMP_FPS
);

export const CCTV_CMP_S4_PHRASES: WordItem[][] = [
  [
    { text: 'Yang', startMs: 310, endMs: 589 },
    { text: 'susah', startMs: 589, endMs: 948, role: 'keyword' },
    { text: 'ditarik', startMs: 948, endMs: 1294 },
    { text: 'kabel', startMs: 1294, endMs: 1866, role: 'keyword' },
  ],
  [
    { text: 'dipasang', startMs: 2256, endMs: 2908 },
    { text: 'tanpa', startMs: 2908, endMs: 3200, role: 'keyword' },
    { text: 'kabel.', startMs: 3200, endMs: 3772, role: 'keyword' },
  ],
  [
    { text: 'Yang', startMs: 5132, endMs: 5425 },
    { text: 'butuh', startMs: 5425, endMs: 5717 },
    { text: 'lancar', startMs: 5717, endMs: 6036, role: 'keyword' },
    { text: 'terus', startMs: 6036, endMs: 6568, role: 'keyword' },
  ],
  [
    { text: 'dipasang', startMs: 6958, endMs: 7570 },
    { text: 'pakai', startMs: 7570, endMs: 7889, role: 'keyword' },
    { text: 'kabel.', startMs: 7889, endMs: 8487, role: 'keyword' },
  ],
  [
    { text: 'Toko', startMs: 9847, endMs: 10232, role: 'keyword' },
    { text: 'dan', startMs: 10232, endMs: 10419 },
    { text: 'rumahmu', startMs: 10419, endMs: 11150, role: 'keyword' },
  ],
  [
    { text: 'tetap', startMs: 11500, endMs: 11872 },
    { text: 'bisa', startMs: 11872, endMs: 12125 },
    { text: 'kamu', startMs: 12125, endMs: 12324 },
    { text: 'dilihat', startMs: 12324, endMs: 13016, role: 'keyword' },
  ],
  [
    { text: 'dalam', startMs: 13346, endMs: 13745 },
    { text: 'satu', startMs: 13745, endMs: 14037, role: 'keyword' },
    { text: 'genggaman.', startMs: 14037, endMs: 14769, role: 'keyword' },
  ],
];

export const CCTV_CMP_S4_WORDS: WordItem[] = CCTV_CMP_S4_PHRASES.flat();

export const CCTV_CMP_S4_BEATS = {
  s1CctvArrive: 56,
  s1CctvHoldEnd: 68,
  s1RoomReveal: 108,
  shoot2FadeStart: 142,
  shoot2Swap: 148,
  shoot2FadeEnd: 154,
  s2CctvArrive: 194,
  s2CctvHoldEnd: 206,
  s2MonitorArrive: 248,
  shoot3FadeStart: 284,
  shoot3Swap: 290,
  shoot3FadeEnd: 296,
  phoneEnterEnd: 314,
  phoneTap: 356,
  phoneExpandStart: 358,
  phoneExpandEnd: 388,
  headlineStart: 406,
  headlineSecond: 418,
} as const;

export const CCTV_CMP_S5_VO = 'audio/vo/cctv-kabel-scene5.mp3';
export const CCTV_CMP_S5_VO_SEC = 23.472;
export const CCTV_CMP_S5_HOLD_END_SEC = 2.528;
export const CCTV_CMP_S5_DURATION = Math.ceil(
  (CCTV_CMP_S5_VO_SEC + CCTV_CMP_S5_HOLD_END_SEC) * CCTV_CMP_FPS
);

export const CCTV_CMP_S5_PHRASES: WordItem[][] = [
  [
    { text: 'Di', startMs: 2450, endMs: 2756 },
    { text: 'tokomu', startMs: 2756, endMs: 3487, role: 'keyword' },
  ],
  [
    { text: 'atau', startMs: 4750, endMs: 5162 },
    { text: 'rumahmu', startMs: 5162, endMs: 5521, role: 'keyword' },
    { text: 'sekarang', startMs: 5521, endMs: 6186 },
  ],
  [
    { text: 'CCTV-nya', startMs: 8652, endMs: 9463, role: 'keyword' },
    { text: 'pakai', startMs: 9463, endMs: 9769, role: 'keyword' },
    { text: 'kabel,', startMs: 9769, endMs: 10380, role: 'keyword' },
  ],
  [
    { text: 'tanpa', startMs: 10750, endMs: 11162, role: 'keyword' },
    { text: 'kabel,', startMs: 11162, endMs: 11787, role: 'keyword' },
  ],
  [
    { text: 'atau', startMs: 12150, endMs: 12509 },
    { text: 'bahkan', startMs: 12509, endMs: 12868 },
    { text: 'belum', startMs: 12868, endMs: 13068, role: 'keyword' },
    { text: 'ada?', startMs: 13068, endMs: 13599, role: 'keyword' },
  ],
  [
    { text: 'Tulis', startMs: 14051, endMs: 14476, role: 'keyword' },
    { text: 'di', startMs: 14476, endMs: 14569 },
    { text: 'komentar.', startMs: 14569, endMs: 15287, role: 'keyword' },
  ],
  [
    { text: 'Kalau', startMs: 16902, endMs: 17194 },
    { text: 'niat', startMs: 17194, endMs: 17447 },
    { text: 'memasang', startMs: 17447, endMs: 17872 },
    { text: 'mau', startMs: 17872, endMs: 18032 },
    { text: 'ditata', startMs: 18032, endMs: 18364, role: 'keyword' },
    { text: 'sekalian,', startMs: 18364, endMs: 19136 },
  ],
  [
    { text: 'konsultasi', startMs: 19551, endMs: 20242, role: 'keyword' },
    { text: 'dulu', startMs: 20242, endMs: 20442 },
    { text: 'gratis,', startMs: 20442, endMs: 21120, role: 'keyword' },
  ],
  [
    { text: 'bersama', startMs: 21450, endMs: 22022 },
    { text: 'Mohef', startMs: 22022, endMs: 22421, role: 'keyword' },
    { text: 'Tech.', startMs: 22421, endMs: 22873, role: 'keyword' },
  ],
];

export const CCTV_CMP_S5_WORDS: WordItem[] = CCTV_CMP_S5_PHRASES.flat();

export const CCTV_CMP_S5_BEATS = {
  shopFadeStart: 24,
  shopSwap: 32,
  shopFadeEnd: 40,
  shopArrive: 92,
  houseFadeStart: 128,
  houseSwap: 136,
  houseFadeEnd: 144,
  houseArrive: 200,
  cardIn: 249,
  optWired: 278,
  optWireless: 321,
  optNone: 368,
  commentCue: 418,
  cardOut: 492,
  endCardStart: 500,
  endCardSettled: 514,
} as const;
