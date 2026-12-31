import { MotionStylePreset, STYLES_CATALOG, WordItem } from '../../lib/motion-craft';
import { CCTV_FONTS, CCTV_PALETTE, Vec3 } from '../09-cctv/timeline';

export { CCTV_FONTS as MASJID_FONTS };
export type { Vec3 };

export const MASJID_FPS = 30;
export const MASJID_WIDTH = 1080;
export const MASJID_HEIGHT = 1920;

export const MASJID_S1_VO = 'audio/vo/jadwal-sholat-masjid-scene1.mp3';
export const MASJID_S1_VO_SEC = 14.064;
export const MASJID_S1_HOLD_END_SEC = 0.9;
export const MASJID_S1_DURATION = Math.ceil(
  (MASJID_S1_VO_SEC + MASJID_S1_HOLD_END_SEC) * MASJID_FPS
);

export const MASJID_S2_VO = 'audio/vo/jadwal-sholat-masjid-scene2.mp3';
export const MASJID_S2_VO_SEC = 17.592;
export const MASJID_S2_HOLD_END_SEC = 0.9;
export const MASJID_S2_DURATION = Math.ceil(
  (MASJID_S2_VO_SEC + MASJID_S2_HOLD_END_SEC) * MASJID_FPS
);

export const MASJID_PALETTE = {
  ...CCTV_PALETTE,
  ivoryWall: '#F4EFE5',
  ivoryTrim: '#E7DEC9',
  marbleBase: '#EFE9DC',
  marbleVein: '#D2C8B6',
  safGreen: '#0E5B44',
  safGreenLight: '#157256',
  safGold: '#DFC58B',
  brassGold: '#C8A252',
  brassDark: '#9A7835',
  teakWood: '#7D5332',
  teakDark: '#57361E',
  tvBgDeep: '#091529',
  tvBgPanel: '#102341',
  tvBorder: '#24416B',
  offlineRed: '#EF4444',
  offlineRedSoft: '#FCA5A5',
  orangeDeep: '#EA580C',
} as const;

export const MASJID_SUB_PRESET: MotionStylePreset = {
  ...STYLES_CATALOG[1],
  palette: {
    ...STYLES_CATALOG[1].palette,
    bg: MASJID_PALETTE.navyDeep,
    surface: MASJID_PALETTE.navy,
    accent: MASJID_PALETTE.orangeBright,
    accentSecondary: MASJID_PALETTE.cyanBright,
  },
  typography: {
    ...STYLES_CATALOG[1].typography,
    heading: CCTV_FONTS.heading,
    body: CCTV_FONTS.body,
    mono: CCTV_FONTS.mono,
  },
};

export const MOSQUE_TV_CENTER: Vec3 = [1.35, 2.02, -5.3];

export const MOSQUE_S1_END_CAMERA = {
  pos: [1.35, 1.98, -0.68] as Vec3,
  target: [1.35, 1.98, -5.3] as Vec3,
  fov: 48,
};

export const MASJID_S1_PHRASES: WordItem[][] = [
  [
    { text: 'Internet', startMs: 702, endMs: 1207, role: 'keyword' },
    { text: 'masjid', startMs: 1207, endMs: 1632 },
    { text: 'dimatikan,', startMs: 1632, endMs: 2444, role: 'keyword' },
  ],
  [
    { text: 'jadwal', startMs: 4158, endMs: 4610, role: 'keyword' },
    { text: 'sholat', startMs: 4610, endMs: 4942, role: 'keyword' },
    { text: 'di', startMs: 4942, endMs: 5049 },
    { text: 'TV', startMs: 5049, endMs: 5394, role: 'keyword' },
    { text: 'tetap', startMs: 5394, endMs: 5674, role: 'keyword' },
    { text: 'jalan.', startMs: 5674, endMs: 6245, role: 'keyword' },
  ],
  [
    { text: 'Mengaturnya', startMs: 8332, endMs: 8970, role: 'keyword' },
    { text: 'cukup', startMs: 8970, endMs: 9316 },
    { text: 'dari', startMs: 9316, endMs: 9529 },
    { text: 'HP.', startMs: 9529, endMs: 10101, role: 'keyword' },
  ],
  [
    { text: 'Kita', startMs: 11838, endMs: 12170 },
    { text: 'simulasikan.', startMs: 12170, endMs: 13154, role: 'keyword' },
  ],
];

export const MASJID_S1_WORDS: WordItem[] = MASJID_S1_PHRASES.flat();

export const MASJID_S1_BEATS = {
  establishEnd: 24,
  internetOffFrame: 46,
  tvArriveFrame: 128,
  readHoldEnd: 192,
  headlineStart: 192,
  headlineSecond: 204,
  finalSettleFrame: 318,
  simCueFrame: 355,
} as const;

export const MOSQUE_S2_END_CAMERA = {
  pos: [1.35, 1.85, -0.42] as Vec3,
  target: [1.35, 1.85, -5.3] as Vec3,
  fov: 42,
};

export const MOSQUE_S2_END_PHONE_POSE = {
  pos: [1.35, 1.863, -0.755] as Vec3,
  rot: [0, 0, 0] as Vec3,
};

export const MASJID_S2_PHRASES: WordItem[][] = [
  [
    { text: 'Tekan', startMs: 451, endMs: 797, role: 'keyword' },
    { text: 'menu', startMs: 797, endMs: 1023, role: 'keyword' },
    { text: 'di', startMs: 1023, endMs: 1156 },
    { text: 'remote,', startMs: 1156, endMs: 1834, role: 'keyword' },
  ],
  [
    { text: 'pindai', startMs: 3827, endMs: 4279, role: 'keyword' },
    { text: 'kode', startMs: 4279, endMs: 4558, role: 'keyword' },
    { text: 'di', startMs: 4558, endMs: 4691 },
    { text: 'TV,', startMs: 4691, endMs: 5263, role: 'keyword' },
  ],
  [
    { text: 'lalu', startMs: 7290, endMs: 7530 },
    { text: 'isi', startMs: 7530, endMs: 7756 },
    { text: 'nama', startMs: 7756, endMs: 7942, role: 'keyword' },
    { text: 'masjid,', startMs: 7942, endMs: 8594, role: 'keyword' },
    { text: 'alamat,', startMs: 8846, endMs: 9525, role: 'keyword' },
  ],
  [
    { text: 'lama', startMs: 9804, endMs: 10056, role: 'keyword' },
    { text: 'iqomah,', startMs: 10056, endMs: 10655, role: 'keyword' },
    { text: 'dan', startMs: 10894, endMs: 11173 },
    { text: 'pengumumannya', startMs: 11173, endMs: 11825, role: 'keyword' },
    { text: 'dari', startMs: 11825, endMs: 12025 },
    { text: 'HP.', startMs: 12025, endMs: 12556, role: 'keyword' },
  ],
  [
    { text: 'Tidak', startMs: 14514, endMs: 14806 },
    { text: 'perlu', startMs: 14806, endMs: 15045 },
    { text: 'pasang', startMs: 15046, endMs: 15405, role: 'keyword' },
    { text: 'aplikasi', startMs: 15405, endMs: 15897, role: 'keyword' },
    { text: 'tambahan.', startMs: 15897, endMs: 16628, role: 'keyword' },
  ],
];

export const MASJID_S2_BEATS = {
  remoteEnterEnd: 22,
  menuPressFrame: 32,
  tvQrFrame: 36,
  shoot1End: 100,
  shoot2Settle: 116,
  qrLockedFrame: 152,
  formOpenFrame: 172,
  shoot2End: 208,
  phoneCenterSettle: 226,
  field1Frame: 230,
  field2Frame: 264,
  field3Frame: 294,
  field4Frame: 326,
  noAppBadgeFrame: 432,
} as const;

export const MASJID_S3_VO = 'audio/vo/jadwal-sholat-masjid-scene3.mp3';
export const MASJID_S3_VO_SEC = 14.424;
export const MASJID_S3_HOLD_END_SEC = 0.9;
export const MASJID_S3_DURATION = Math.ceil(
  (MASJID_S3_VO_SEC + MASJID_S3_HOLD_END_SEC) * MASJID_FPS
);

export const MOSQUE_S3_END_CAMERA = {
  pos: [1.35, 1.95, -1.13] as Vec3,
  target: [1.35, 1.95, -5.3] as Vec3,
  fov: 48,
};

export const MASJID_S3_PHRASES: WordItem[][] = [
  [
    { text: 'Begitu', startMs: 550, endMs: 1042 },
    { text: 'dikirim,', startMs: 1042, endMs: 1694, role: 'keyword' },
  ],
  [
    { text: 'tampilan', startMs: 3711, endMs: 4176 },
    { text: 'TV', startMs: 4176, endMs: 4509, role: 'keyword' },
    { text: 'langsung', startMs: 4509, endMs: 4881, role: 'keyword' },
    { text: 'berubah.', startMs: 4881, endMs: 5493, role: 'keyword' },
  ],
  [
    { text: 'Jadwal', startMs: 7260, endMs: 7686, role: 'keyword' },
    { text: 'hari', startMs: 7686, endMs: 7859 },
    { text: 'ini,', startMs: 7859, endMs: 8338 },
    { text: 'Imsak,', startMs: 8630, endMs: 9268, role: 'keyword' },
    { text: 'tanggal', startMs: 9534, endMs: 9840 },
    { text: 'Hijriah,', startMs: 9840, endMs: 10545, role: 'keyword' },
  ],
  [
    { text: 'dan', startMs: 10838, endMs: 11104 },
    { text: 'pengumuman', startMs: 11104, endMs: 11556, role: 'keyword' },
    { text: 'berjalan', startMs: 11556, endMs: 11968, role: 'keyword' },
    { text: 'tampil', startMs: 11968, endMs: 12393 },
    { text: 'dalam', startMs: 12393, endMs: 12646 },
    { text: 'satu', startMs: 12646, endMs: 12912 },
    { text: 'layar.', startMs: 12912, endMs: 13457, role: 'keyword' },
  ],
];

export const MASJID_S3_BEATS = {
  kirimPressFrame: 30,
  shoot1End: 80,
  shoot2Arrive: 102,
  tvUpdateFrame: 134,
  shoot2End: 204,
  imsakHighlightFrame: 259,
  hijriahHighlightFrame: 295,
  tickerHighlightFrame: 328,
  shoot3Settle: 372,
} as const;

export const MASJID_S4_VO = 'audio/vo/jadwal-sholat-masjid-scene4.mp3';
export const MASJID_S4_VO_SEC = 14.664;
export const MASJID_S4_HOLD_END_SEC = 0.9;
export const MASJID_S4_DURATION = Math.ceil(
  (MASJID_S4_VO_SEC + MASJID_S4_HOLD_END_SEC) * MASJID_FPS
);

export const MOSQUE_S4_END_CAMERA = {
  pos: [1.35, 1.98, -1.26] as Vec3,
  target: [1.35, 1.98, -5.3] as Vec3,
  fov: 50,
};

export const MASJID_S4_PHRASES: WordItem[][] = [
  [
    { text: 'Uji', startMs: 602, endMs: 894, role: 'keyword' },
    { text: 'terakhir,', startMs: 894, endMs: 1519, role: 'keyword' },
    { text: 'internetnya', startMs: 1798, endMs: 2410, role: 'keyword' },
    { text: 'dimatikan.', startMs: 2410, endMs: 3155, role: 'keyword' },
  ],
  [
    { text: 'Jam', startMs: 6154, endMs: 6513, role: 'keyword' },
    { text: 'dan', startMs: 6513, endMs: 6686 },
    { text: 'jadwal', startMs: 6686, endMs: 7098, role: 'keyword' },
    { text: 'tetap', startMs: 7098, endMs: 7364, role: 'keyword' },
    { text: 'berjalan,', startMs: 7364, endMs: 8135, role: 'keyword' },
  ],
  [
    { text: 'hitung', startMs: 10830, endMs: 11189, role: 'keyword' },
    { text: 'mundur', startMs: 11189, endMs: 11468, role: 'keyword' },
    { text: 'iqomahnya', startMs: 11468, endMs: 12066, role: 'keyword' },
    { text: 'juga', startMs: 12066, endMs: 12359 },
    { text: 'tetap', startMs: 12359, endMs: 12611, role: 'keyword' },
    { text: 'muncul.', startMs: 12612, endMs: 13210, role: 'keyword' },
  ],
];

export const MASJID_S4_BEATS = {
  startHoldEnd: 12,
  routerArriveFrame: 52,
  handEnterStart: 56,
  handTouchFrame: 76,
  pressFrame: 84,
  handExitStart: 92,
  handExitEnd: 114,
  shoot1End: 148,
  tvReturnArrive: 184,
  statusTextIn: 188,
  statusTextOut: 300,
  shoot2End: 296,
  iqomahStartFrame: 308,
  shoot3PushStart: 318,
  shoot3Settle: 426,
} as const;

export const MASJID_S5_VO = 'audio/vo/jadwal-sholat-masjid-scene5.mp3';
export const MASJID_S5_VO_SEC = 23.496;
export const MASJID_S5_HOLD_END_SEC = 0.9;
export const MASJID_S5_DURATION = Math.ceil(
  (MASJID_S5_VO_SEC + MASJID_S5_HOLD_END_SEC) * MASJID_FPS
);

export const MASJID_S5_PHRASES: WordItem[][] = [
  [
    { text: 'Tiga', startMs: 570, endMs: 889, role: 'keyword' },
    { text: 'uji', startMs: 889, endMs: 1168, role: 'keyword' },
    { text: 'lolos.', startMs: 1168, endMs: 1766, role: 'keyword' },
  ],
  [
    { text: 'Catatan', startMs: 3446, endMs: 3832, role: 'keyword' },
    { text: 'jujurnya,', startMs: 3832, endMs: 4564, role: 'keyword' },
  ],
  [
    { text: 'ini', startMs: 4869, endMs: 5069 },
    { text: 'masih', startMs: 5069, endMs: 5321 },
    { text: 'tahap', startMs: 5322, endMs: 5561, role: 'keyword' },
    { text: 'uji', startMs: 5561, endMs: 5787, role: 'keyword' },
    { text: 'langsung', startMs: 5787, endMs: 6159 },
  ],
  [
    { text: 'di', startMs: 6159, endMs: 6239 },
    { text: 'TV', startMs: 6239, endMs: 6478, role: 'keyword' },
    { text: 'Android,', startMs: 6478, endMs: 7024, role: 'keyword' },
  ],
  [
    { text: 'dan', startMs: 7329, endMs: 7542 },
    { text: 'isiannya', startMs: 7542, endMs: 7968 },
    { text: 'belum', startMs: 7968, endMs: 8180, role: 'keyword' },
    { text: 'dikunci', startMs: 8181, endMs: 8579, role: 'keyword' },
    { text: 'kata', startMs: 8579, endMs: 8779, role: 'keyword' },
    { text: 'sandi.', startMs: 8779, endMs: 9337, role: 'keyword' },
  ],
  [
    { text: 'Di', startMs: 10767, endMs: 10953 },
    { text: 'masjidmu,', startMs: 10953, endMs: 11764, role: 'keyword' },
    { text: 'jadwal', startMs: 12057, endMs: 12482 },
    { text: 'sholatnya', startMs: 12482, endMs: 12894 },
  ],
  [
    { text: 'masih', startMs: 12894, endMs: 13147 },
    { text: 'papan', startMs: 13147, endMs: 13400, role: 'keyword' },
    { text: 'tulis,', startMs: 13400, endMs: 13905, role: 'keyword' },
  ],
  [
    { text: 'jam', startMs: 14171, endMs: 14490, role: 'keyword' },
    { text: 'digital', startMs: 14490, endMs: 14876, role: 'keyword' },
    { text: 'biasa,', startMs: 14876, endMs: 15501 },
  ],
  [
    { text: 'atau', startMs: 15753, endMs: 15979 },
    { text: 'sudah', startMs: 15979, endMs: 16232 },
    { text: 'TV?', startMs: 16232, endMs: 16751, role: 'keyword' },
  ],
  [
    { text: 'Tulis', startMs: 17461, endMs: 17886, role: 'keyword' },
    { text: 'di', startMs: 17886, endMs: 17979 },
    { text: 'komentar.', startMs: 17979, endMs: 18697, role: 'keyword' },
  ],
  [
    { text: 'Konsultasi', startMs: 20077, endMs: 20728, role: 'keyword' },
    { text: 'dulu', startMs: 20728, endMs: 20928 },
    { text: 'gratis,', startMs: 20928, endMs: 21579, role: 'keyword' },
  ],
  [
    { text: 'bersama', startMs: 21805, endMs: 22257 },
    { text: 'Mohef', startMs: 22257, endMs: 22603, role: 'keyword' },
    { text: 'Tech.', startMs: 22603, endMs: 23055, role: 'keyword' },
  ],
];

export const MASJID_S5_BEATS = {
  pullbackStart: 0,
  pullbackEnd: 66,
  scoreCardIn: 14,
  check1In: 20,
  check2In: 30,
  check3In: 40,
  honestNoteIn: 100,
  scoreCardOut: 308,
  pollCardIn: 320,
  optBoardIn: 402,
  optClockIn: 425,
  optTvIn: 479,
  commentCue: 524,
  pollCardOut: 576,
  endCardStart: 588,
  endCardSettled: 606,
} as const;

export const MASJID_FULL_BGM = 'audio/songs/B09-minimal-tech-pulse.wav';
export const MASJID_FULL_DURATION =
  MASJID_S1_DURATION +
  MASJID_S2_DURATION +
  MASJID_S3_DURATION +
  MASJID_S4_DURATION +
  MASJID_S5_DURATION;
