import { WordItem } from '../../lib/motion-craft';
import { CCTV_FONTS, CCTV_PALETTE, CCTV_SUB_PRESET, Vec3 } from '../09-cctv/timeline';

export { CCTV_FONTS, CCTV_PALETTE, CCTV_SUB_PRESET };
export type { Vec3 };

export const CCTV_HILANG_FPS = 30;
export const CCTV_HILANG_WIDTH = 1080;
export const CCTV_HILANG_HEIGHT = 1920;

export const CCTV_HILANG_S1_VO = 'audio/vo/cctv-hilang-scene1.mp3';
export const CCTV_HILANG_S1_VO_SEC = 12.192;
export const CCTV_HILANG_S1_HOLD_END_SEC = 0.9;
export const CCTV_HILANG_S1_DURATION = Math.ceil(
  (CCTV_HILANG_S1_VO_SEC + CCTV_HILANG_S1_HOLD_END_SEC) * CCTV_HILANG_FPS
);

export const HERO_WIRED_POS: Vec3 = [-0.94, 2.82, -6.04];
export const HERO_WIRELESS_POS: Vec3 = [0.94, 2.82, -6.04];
export const MONITOR_CENTER: Vec3 = [-1.801, 1.268, -3.684];

export const CCTV_HILANG_S1_PHRASES: WordItem[][] = [
  [
    { text: 'CCTV', startMs: 502, endMs: 1180, role: 'keyword' },
    { text: 'sudah', startMs: 1180, endMs: 1432 },
    { text: 'terpasang,', startMs: 1432, endMs: 2177, role: 'keyword' },
  ],
  [
    { text: 'kabel', startMs: 3102, endMs: 3514, role: 'keyword' },
    { text: 'atau', startMs: 3514, endMs: 3740 },
    { text: 'tanpa', startMs: 3740, endMs: 4019, role: 'keyword' },
    { text: 'kabel', startMs: 4019, endMs: 4352, role: 'keyword' },
    { text: 'sudah', startMs: 4352, endMs: 4604 },
    { text: 'dipilih.', startMs: 4604, endMs: 5203 },
  ],
  [
    { text: 'Tapi', startMs: 6302, endMs: 6661 },
    { text: 'pas', startMs: 6661, endMs: 6927 },
    { text: 'mau', startMs: 6927, endMs: 7086 },
    { text: 'melihat', startMs: 7086, endMs: 7419 },
    { text: 'kejadian', startMs: 7419, endMs: 7897, role: 'keyword' },
    { text: 'semalam,', startMs: 7897, endMs: 8549, role: 'keyword' },
  ],
  [
    { text: 'rekamannya', startMs: 9700, endMs: 10352, role: 'keyword' },
    { text: 'kok', startMs: 10352, endMs: 10538 },
    { text: 'tidak', startMs: 10538, endMs: 10737, role: 'keyword' },
    { text: 'ada?', startMs: 10737, endMs: 11229, role: 'keyword' },
  ],
];

export const CCTV_HILANG_S1_BEATS = {
  establishHoldEnd: 70,
  camsArrive: 105,
  camsHoldEnd: 165,
  monitorArrive: 213,
  selectStart: 257,
  selectEnd: 269,
  blankStart: 277,
  pushEnd: 318,
  headlineStart: 339,
  headlineSecond: 351,
} as const;

export const CCTV_HILANG_S2_VO = 'audio/vo/cctv-hilang-scene2.mp3';
export const CCTV_HILANG_S2_VO_SEC = 11.664;
export const CCTV_HILANG_S2_HOLD_END_SEC = 0.9;
export const CCTV_HILANG_S2_DURATION = Math.ceil(
  (CCTV_HILANG_S2_VO_SEC + CCTV_HILANG_S2_HOLD_END_SEC) * CCTV_HILANG_FPS
);

export const CCTV_HILANG_S2_PHRASES: WordItem[][] = [
  [
    { text: 'Padahal', startMs: 935, endMs: 1400 },
    { text: 'justru', startMs: 1400, endMs: 1759 },
    { text: 'rekaman', startMs: 1759, endMs: 2079, role: 'keyword' },
    { text: 'itu', startMs: 2079, endMs: 2318 },
    { text: 'yang', startMs: 2318, endMs: 2478 },
    { text: 'dibutuhkan', startMs: 2478, endMs: 3302, role: 'keyword' },
  ],
  [
    { text: 'buat', startMs: 4497, endMs: 4816 },
    { text: 'tahu', startMs: 4816, endMs: 5095 },
    { text: 'apa', startMs: 5095, endMs: 5308 },
    { text: 'yang', startMs: 5308, endMs: 5454 },
    { text: 'terjadi.', startMs: 5454, endMs: 6146, role: 'keyword' },
  ],
  [
    { text: 'CCTV-nya', startMs: 7441, endMs: 8279, role: 'keyword' },
    { text: 'ada,', startMs: 8279, endMs: 8837, role: 'keyword' },
  ],
  [
    { text: 'buktinya', startMs: 9632, endMs: 10231, role: 'keyword' },
    { text: 'yang', startMs: 10231, endMs: 10417 },
    { text: 'hilang.', startMs: 10417, endMs: 11002, role: 'keyword' },
  ],
];

export const CCTV_HILANG_S2_BEATS = {
  shoot1HoldEnd: 24,
  scrubBackStart: 26,
  crossBackCutoff: 38,
  shoot2Arrive: 64,
  scrubBackEnd: 98,
  cutoffFreeze: 117,
  cutoffBlack: 126,
  shoot3MoveStart: 138,
  shoot3Arrive: 166,
  scrubEmptyStart: 152,
  scrubEmptyPeak: 174,
  scrubEmptyEnd: 192,
  pullbackStart: 204,
  pullbackArrive: 256,
  headlineStart: 290,
  headlineSecond: 304,
} as const;

export const CCTV_HILANG_S3_VO = 'audio/vo/cctv-hilang-scene3.mp3';
export const CCTV_HILANG_S3_VO_SEC = 16.632;
export const CCTV_HILANG_S3_HOLD_END_SEC = 0.9;
export const CCTV_HILANG_S3_DURATION = Math.ceil(
  (CCTV_HILANG_S3_VO_SEC + CCTV_HILANG_S3_HOLD_END_SEC) * CCTV_HILANG_FPS
);

export const CCTV_HILANG_S3_PHRASES: WordItem[][] = [
  [
    { text: 'Biasanya', startMs: 351, endMs: 949 },
    { text: 'penyebabnya', startMs: 949, endMs: 1508 },
    { text: 'tiga.', startMs: 1508, endMs: 2079, role: 'keyword' },
  ],
  [
    { text: 'Tempat', startMs: 3089, endMs: 3394 },
    { text: 'simpan', startMs: 3394, endMs: 3700 },
    { text: 'rekamannya', startMs: 3700, endMs: 4113, role: 'keyword' },
    { text: 'penuh,', startMs: 4113, endMs: 4618, role: 'keyword' },
  ],
  [
    { text: 'jadi', startMs: 4871, endMs: 5230 },
    { text: 'yang', startMs: 5230, endMs: 5362 },
    { text: 'lama', startMs: 5363, endMs: 5562, role: 'keyword' },
    { text: 'tertimpa.', startMs: 5562, endMs: 6293, role: 'keyword' },
  ],
  [
    { text: 'Alat', startMs: 7488, endMs: 7767, role: 'keyword' },
    { text: 'perekamnya', startMs: 7767, endMs: 8179, role: 'keyword' },
    { text: 'mati,', startMs: 8179, endMs: 8711, role: 'keyword' },
  ],
  [
    { text: 'jadi', startMs: 9017, endMs: 9349 },
    { text: 'tidak', startMs: 9349, endMs: 9575 },
    { text: 'ada', startMs: 9575, endMs: 9762 },
    { text: 'yang', startMs: 9762, endMs: 9894 },
    { text: 'merekam.', startMs: 9894, endMs: 10466, role: 'keyword' },
  ],
  [
    { text: 'Atau', startMs: 11672, endMs: 11991 },
    { text: 'jamnya', startMs: 11991, endMs: 12310, role: 'keyword' },
    { text: 'salah,', startMs: 12310, endMs: 12895, role: 'keyword' },
  ],
  [
    { text: 'rekamannya', startMs: 13148, endMs: 13640, role: 'keyword' },
    { text: 'ada,', startMs: 13640, endMs: 14158, role: 'keyword' },
    { text: 'dicarinya', startMs: 14438, endMs: 14969 },
    { text: 'yang', startMs: 14969, endMs: 15116 },
    { text: 'keliru.', startMs: 15116, endMs: 15661, role: 'keyword' },
  ],
];

export const CCTV_HILANG_S3_BEATS = {
  monitorHoldEnd: 12,
  descentStart: 12,
  lidOpenStart: 42,
  lidOpenEnd: 74,
  recorderArrive: 76,
  cause1Arrive: 94,
  newBlockInStart: 134,
  newBlockReady: 148,
  pushStart: 150,
  pushEnd: 186,
  cause1LabelIn: 136,
  cause1HoldEnd: 222,
  cause2Arrive: 254,
  unplugStart: 248,
  unplugEnd: 266,
  powerDrop: 266,
  cause2LabelIn: 262,
  cause2HoldEnd: 348,
  cause3Arrive: 384,
  cause3LabelIn: 382,
  cursorGrab: 416,
  dateSlideStart: 422,
  dateSlideEnd: 456,
  footageReveal: 458,
} as const;

export const CCTV_HILANG_S4_VO = 'audio/vo/cctv-hilang-scene4.mp3';
export const CCTV_HILANG_S4_VO_SEC = 13.416;
export const CCTV_HILANG_S4_HOLD_END_SEC = 0.9;
export const CCTV_HILANG_S4_DURATION = Math.ceil(
  (CCTV_HILANG_S4_VO_SEC + CCTV_HILANG_S4_HOLD_END_SEC) * CCTV_HILANG_FPS
);

export const CCTV_HILANG_S4_PHRASES: WordItem[][] = [
  [
    { text: 'Di', startMs: 340, endMs: 633 },
    { text: 'Mohef', startMs: 633, endMs: 1031, role: 'keyword' },
    { text: 'Tech,', startMs: 1032, endMs: 1550, role: 'keyword' },
  ],
  [
    { text: 'tempat', startMs: 1878, endMs: 2210 },
    { text: 'simpan', startMs: 2210, endMs: 2516 },
    { text: 'rekamannya', startMs: 2516, endMs: 3048, role: 'keyword' },
    { text: 'ditata', startMs: 3048, endMs: 3460, role: 'keyword' },
    { text: 'sesuai', startMs: 3460, endMs: 3846 },
    { text: 'kebutuhanmu,', startMs: 3846, endMs: 4737 },
  ],
  [
    { text: 'alatnya', startMs: 6102, endMs: 6580, role: 'keyword' },
    { text: 'dicek', startMs: 6580, endMs: 6860, role: 'keyword' },
    { text: 'supaya', startMs: 6860, endMs: 7272 },
    { text: 'tidak', startMs: 7272, endMs: 7511 },
    { text: 'mati', startMs: 7511, endMs: 7737, role: 'keyword' },
    { text: 'diam-diam,', startMs: 7737, endMs: 8522, role: 'keyword' },
  ],
  [
    { text: 'dan', startMs: 9942, endMs: 10208 },
    { text: 'rekamannya', startMs: 10208, endMs: 10766, role: 'keyword' },
    { text: 'bisa', startMs: 10766, endMs: 10992 },
    { text: 'kamu', startMs: 10992, endMs: 11192 },
    { text: 'putar', startMs: 11192, endMs: 11444, role: 'keyword' },
    { text: 'lagi', startMs: 11444, endMs: 11763 },
    { text: 'dari', startMs: 11763, endMs: 11963 },
    { text: 'HP.', startMs: 11963, endMs: 12508, role: 'keyword' },
  ],
];

export const CCTV_HILANG_S4_BEATS = {
  // Shoot 1: Organized storage + 30 days + Toko & Rumah on monitor (~1.1s hold before Shoot 2 move)
  arrangeStart: 12,
  arrangeEnd: 74,
  s1PullStart: 68,
  s1PullArrive: 130,
  s1HoldEnd: 168,
  // Shoot 2: Lid closes, camera glides to checked recorder + tidy cable + backup power (~1.3s hold)
  lidCloseStart: 166,
  lidCloseEnd: 192,
  s2Arrive: 210,
  checkPulseStart: 204,
  checkPulsePeak: 222,
  checkPulseEnd: 244,
  s2HoldEnd: 284,
  // Shoot 3: Smooth fade to calm living room POV holding phone -> tap Pantauan -> scrub back -> clear play (~1.3s hold)
  shoot3FadeStart: 278,
  shoot3Swap: 285,
  shoot3FadeEnd: 294,
  phoneEnterEnd: 306,
  phoneTap: 326,
  phoneOpenDone: 336,
  scrubStart: 344,
  scrubEnd: 372,
  playStart: 372,
  thumbRest: 388,
} as const;

export const CCTV_HILANG_S5_VO = 'audio/vo/cctv-hilang-scene5.mp3';
export const CCTV_HILANG_S5_VO_SEC = 17.688;
export const CCTV_HILANG_S5_HOLD_END_SEC = 1.812;
export const CCTV_HILANG_S5_DURATION = Math.ceil(
  (CCTV_HILANG_S5_VO_SEC + CCTV_HILANG_S5_HOLD_END_SEC) * CCTV_HILANG_FPS
);

export const CCTV_HILANG_S5_PHRASES: WordItem[][] = [
  [
    { text: 'Pernah', startMs: 3462, endMs: 3794 },
    { text: 'mengalami', startMs: 3794, endMs: 4180 },
    { text: 'rekaman', startMs: 4180, endMs: 4525, role: 'keyword' },
    { text: 'CCTV', startMs: 4525, endMs: 5097, role: 'keyword' },
    { text: 'hilang', startMs: 5097, endMs: 5390, role: 'keyword' },
    { text: 'pas', startMs: 5390, endMs: 5603 },
    { text: 'lagi', startMs: 5603, endMs: 5855 },
    { text: 'dibutuhkan?', startMs: 5855, endMs: 6613, role: 'keyword' },
  ],
  [
    { text: 'Ceritakan', startMs: 8262, endMs: 8887, role: 'keyword' },
    { text: 'di', startMs: 8887, endMs: 8980 },
    { text: 'komentar.', startMs: 8980, endMs: 9711, role: 'keyword' },
  ],
  [
    { text: 'Kalau', startMs: 11478, endMs: 11797 },
    { text: 'mau', startMs: 11797, endMs: 11970 },
    { text: 'dicek', startMs: 11970, endMs: 12289, role: 'keyword' },
    { text: 'sekalian,', startMs: 12289, endMs: 13047 },
  ],
  [
    { text: 'konsultasi', startMs: 13445, endMs: 14136, role: 'keyword' },
    { text: 'dulu', startMs: 14136, endMs: 14336 },
    { text: 'gratis,', startMs: 14336, endMs: 15014, role: 'keyword' },
  ],
  [
    { text: 'bersama', startMs: 15364, endMs: 15936 },
    { text: 'Mohef', startMs: 15936, endMs: 16335, role: 'keyword' },
    { text: 'Tech.', startMs: 16335, endMs: 16787, role: 'keyword' },
  ],
];

export const CCTV_HILANG_S5_BEATS = {
  shopFadeStart: 24,
  shopSwap: 32,
  shopFadeEnd: 40,
  shopArrive: 84,
  houseFadeStart: 108,
  houseSwap: 116,
  houseFadeEnd: 124,
  houseArrive: 168,
  cardIn: 204,
  optYes: 214,
  optNo: 232,
  commentCue: 248,
  cardOut: 330,
  endCardStart: 338,
  endCardSettled: 352,
} as const;

export const CCTV_HILANG_FULL_BGM = 'audio/songs/B09-minimal-tech-pulse.wav';

export const CCTV_HILANG_FULL_DURATION =
  CCTV_HILANG_S1_DURATION +
  CCTV_HILANG_S2_DURATION +
  CCTV_HILANG_S3_DURATION +
  CCTV_HILANG_S4_DURATION +
  CCTV_HILANG_S5_DURATION;
