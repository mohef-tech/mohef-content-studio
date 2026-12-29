import { MotionStylePreset, STYLES_CATALOG, WordItem } from '../../lib/motion-craft';

export type Vec3 = [number, number, number];

export const CCTV_FPS = 30;
export const CCTV_WIDTH = 1080;
export const CCTV_HEIGHT = 1920;

export const CCTV_S1_VO_SEC = 11.232;
export const CCTV_S1_DURATION = Math.ceil((CCTV_S1_VO_SEC + 0.9) * CCTV_FPS);
export const CCTV_S1_VO = 'audio/vo/cctv-scene1.mp3';

export const CCTV_PALETTE = {
  navyDeep: '#0B162C',
  navy: '#112240',
  navyMid: '#1B3158',
  black: '#11151C',
  charcoal: '#1B2028',
  slateDark: '#334155',
  slateMid: '#64748B',
  slateLight: '#94A3B8',
  slatePale: '#CBD5E1',
  white: '#FFFFFF',
  offWhite: '#F4F7FB',
  creamLight: '#F3ECE0',
  cream: '#EDE4D3',
  creamDeep: '#DDD2BE',
  warmWood: '#B58A5E',
  warmWoodDark: '#8E6843',
  cyan: '#06B6D4',
  cyanBright: '#22D3EE',
  orange: '#F97316',
  orangeBright: '#FB923C',
  emerald: '#10B981',
  emeraldBright: '#34D399',
  skyTop: '#9EC9EA',
  skyHorizon: '#E4F0F9',
  glassTint: '#D8F1FA',
} as const;

export const CCTV_FONTS = {
  heading: "Poppins, 'Avenir Next', -apple-system, BlinkMacSystemFont, sans-serif",
  body: "Poppins, 'Avenir Next', -apple-system, BlinkMacSystemFont, sans-serif",
  mono: "'SF Mono', Menlo, monospace",
} as const;

export const CCTV_SUB_PRESET: MotionStylePreset = {
  ...STYLES_CATALOG[1],
  palette: {
    ...STYLES_CATALOG[1].palette,
    bg: CCTV_PALETTE.navyDeep,
    surface: CCTV_PALETTE.navy,
    accent: CCTV_PALETTE.orangeBright,
    accentSecondary: CCTV_PALETTE.cyanBright,
  },
  typography: {
    ...STYLES_CATALOG[1].typography,
    heading: CCTV_FONTS.heading,
    body: CCTV_FONTS.body,
    mono: CCTV_FONTS.mono,
  },
};

export const CCTV_S1_WORDS: WordItem[] = [
  { text: 'Kemarin', startMs: 102, endMs: 474 },
  { text: 'keamanan', startMs: 474, endMs: 966, role: 'keyword' },
  { text: 'dari', startMs: 966, endMs: 1139 },
  { text: 'sisi', startMs: 1139, endMs: 1405 },
  { text: 'aplikasi', startMs: 1405, endMs: 1977, role: 'keyword' },
  { text: 'sudah', startMs: 1977, endMs: 2256 },
  { text: 'kita', startMs: 2256, endMs: 2469 },
  { text: 'tata.', startMs: 2469, endMs: 3001, role: 'keyword' },
  { text: 'Akun', startMs: 3895, endMs: 4307, role: 'keyword' },
  { text: 'dan', startMs: 4307, endMs: 4466 },
  { text: 'data', startMs: 4466, endMs: 4653, role: 'keyword' },
  { text: 'usaha', startMs: 4653, endMs: 5078 },
  { text: 'dijaga', startMs: 5078, endMs: 5490 },
  { text: 'sistem.', startMs: 5490, endMs: 6142, role: 'keyword' },
  { text: 'Sekarang', startMs: 7033, endMs: 7445 },
  { text: 'ganti,', startMs: 7445, endMs: 8044, role: 'keyword' },
  { text: 'segi', startMs: 8349, endMs: 8682 },
  { text: 'fisiknya', startMs: 8682, endMs: 9134, role: 'keyword' },
  { text: 'yang', startMs: 9134, endMs: 9294 },
  { text: 'perlu', startMs: 9294, endMs: 9533 },
  { text: 'diamankan.', startMs: 9533, endMs: 10331, role: 'keyword' },
];

export const CCTV_S1_BEATS = {
  angleASettle: 36,
  thumbTap: 50,
  angleBStart: 90,
  angleBSettle: 124,
  akunFocus: 117,
  dataFocus: 135,
  sistemFocus: 162,
  phoneLowerStart: 180,
  phoneLowerEnd: 210,
  doorOpenStart: 196,
  doorOpenEnd: 232,
  walkStart: 194,
  doorPass: 228,
  turnStart: 254,
  doorCloseStart: 258,
  doorCloseEnd: 290,
  turnEnd: 318,
  finalLock: 332,
  headlineStart: 298,
  headlineSecond: 312,
} as const;

export const CCTV_S1_END_CAMERA = {
  pos: [0, 2.0, 11.5] as Vec3,
  target: [0, 3.0, 0] as Vec3,
  fov: 52,
} as const;

export const CCTV_S2_VO_SEC = 14.808;
export const CCTV_S2_DURATION = Math.ceil((CCTV_S2_VO_SEC + 0.9) * CCTV_FPS);
export const CCTV_S2_VO = 'audio/vo/cctv-scene2.mp3';

export const CCTV_S2_WORDS: WordItem[] = [
  { text: 'Toko', startMs: 102, endMs: 368 },
  { text: 'tutup,', startMs: 368, endMs: 899, role: 'keyword' },
  { text: 'lampu', startMs: 1179, endMs: 1511 },
  { text: 'dimatikan,', startMs: 1511, endMs: 2256, role: 'keyword' },
  { text: 'semua', startMs: 2522, endMs: 2881 },
  { text: 'pulang.', startMs: 2881, endMs: 3426 },
  { text: 'Tapi', startMs: 4320, endMs: 4573 },
  { text: 'kasir,', startMs: 4573, endMs: 5145, role: 'keyword' },
  { text: 'rak', startMs: 5411, endMs: 5650, role: 'keyword' },
  { text: 'barang,', startMs: 5650, endMs: 6169, role: 'keyword' },
  { text: 'dan', startMs: 6435, endMs: 6687 },
  { text: 'pintu', startMs: 6687, endMs: 6927, role: 'keyword' },
  { text: 'belakang,', startMs: 6927, endMs: 7538, role: 'keyword' },
  { text: 'siapa', startMs: 7818, endMs: 8163 },
  { text: 'yang', startMs: 8163, endMs: 8283 },
  { text: 'mengawasi?', startMs: 8283, endMs: 8974, role: 'keyword' },
  { text: 'Tanpa', startMs: 9880, endMs: 10173 },
  { text: 'CCTV,', startMs: 10173, endMs: 10984, role: 'keyword' },
  { text: 'kejadian', startMs: 11290, endMs: 11782 },
  { text: 'baru', startMs: 11782, endMs: 11955 },
  { text: 'ketahuan', startMs: 11955, endMs: 12420, role: 'keyword' },
  { text: 'setelah', startMs: 12420, endMs: 12779 },
  { text: 'kerugian', startMs: 12779, endMs: 13205, role: 'keyword' },
  { text: 'terjadi.', startMs: 13205, endMs: 13910 },
];

export const CCTV_S2_BEATS = {
  signFlip: 18,
  lightRearOff: 36,
  lightMidOff: 48,
  lightFrontOff: 60,
  lightCanopyOff: 72,
  nightFull: 114,
  orbitStart: 22,
  cashierMarkerIn: 124,
  shelfMarkerIn: 156,
  backDoorMarkerIn: 190,
  noCctvMarkerIn: 294,
  headlineStart: 382,
  headlineSecond: 396,
} as const;

export const CCTV_S2_END_CAMERA = {
  pos: [-0.65, 2.25, -12.6] as Vec3,
  target: [0.55, 1.95, -6.2] as Vec3,
  fov: 50,
} as const;

export const CCTV_S3_VO_SEC = 15.192;
export const CCTV_S3_DURATION = Math.ceil((CCTV_S3_VO_SEC + 0.9) * CCTV_FPS);
export const CCTV_S3_VO = 'audio/vo/cctv-scene3.mp3';

export const CCTV_S3_WORDS: WordItem[] = [
  { text: 'Di', startMs: 101, endMs: 300 },
  { text: 'sinilah', startMs: 300, endMs: 739 },
  { text: 'CCTV', startMs: 739, endMs: 1298, role: 'keyword' },
  { text: 'bekerja.', startMs: 1298, endMs: 2002, role: 'keyword' },
  { text: 'Titik', startMs: 2912, endMs: 3165 },
  { text: 'kamera', startMs: 3165, endMs: 3497, role: 'keyword' },
  { text: 'ditata', startMs: 3497, endMs: 3856 },
  { text: 'menutup', startMs: 3856, endMs: 4189 },
  { text: 'kasir,', startMs: 4189, endMs: 4761, role: 'keyword' },
  { text: 'rak', startMs: 6040, endMs: 6239, role: 'keyword' },
  { text: 'barang,', startMs: 6239, endMs: 6771, role: 'keyword' },
  { text: 'pintu', startMs: 8024, endMs: 8290, role: 'keyword' },
  { text: 'depan,', startMs: 8290, endMs: 8808, role: 'keyword' },
  { text: 'sampai', startMs: 10074, endMs: 10473 },
  { text: 'pintu', startMs: 10473, endMs: 10753, role: 'keyword' },
  { text: 'belakang.', startMs: 10753, endMs: 11378, role: 'keyword' },
  { text: 'Tidak', startMs: 12267, endMs: 12533 },
  { text: 'ada', startMs: 12533, endMs: 12706 },
  { text: 'sudut', startMs: 12706, endMs: 13065, role: 'keyword' },
  { text: 'yang', startMs: 13065, endMs: 13198 },
  { text: 'dibiarkan', startMs: 13198, endMs: 13690 },
  { text: 'buta.', startMs: 13690, endMs: 14235, role: 'keyword' },
];

export const CCTV_S3_BEATS = {
  wallEnterStart: 36,
  wallCross: 52,
  wallEnterEnd: 66,
  camKasirOn: 104,
  camRakOn: 180,
  camFrontDoorOn: 244,
  camBackDoorOn: 306,
  fullLightStart: 342,
  fullLightEnd: 402,
  wideRevealStart: 346,
  wideLock: 426,
  headlineStart: 408,
  headlineSecond: 422,
} as const;

export const CCTV_S3_END_CAMERA = {
  pos: [0.0, 3.14, -0.26] as Vec3,
  target: [0.0, 1.15, -4.4] as Vec3,
  fov: 80,
} as const;

export const CCTV_S4_VO_SEC = 15.216;
export const CCTV_S4_DURATION = Math.ceil((CCTV_S4_VO_SEC + 0.9) * CCTV_FPS);
export const CCTV_S4_VO = 'audio/vo/cctv-scene4.mp3';

export const CCTV_S4_WORDS: WordItem[] = [
  { text: 'Di', startMs: 150, endMs: 349 },
  { text: 'Mohef', startMs: 349, endMs: 681, role: 'keyword' },
  { text: 'Tech,', startMs: 682, endMs: 1080, role: 'keyword' },
  { text: 'CCTV', startMs: 1360, endMs: 1998, role: 'keyword' },
  { text: 'tidak', startMs: 1998, endMs: 2224 },
  { text: 'asal', startMs: 2224, endMs: 2490 },
  { text: 'pasang.', startMs: 2490, endMs: 3075, role: 'keyword' },
  { text: 'Ditata', startMs: 3725, endMs: 4257, role: 'keyword' },
  { text: 'sesuai', startMs: 4257, endMs: 4669 },
  { text: 'denah', startMs: 4669, endMs: 4948, role: 'keyword' },
  { text: 'tokomu,', startMs: 4948, endMs: 5626 },
  { text: 'rekamannya', startMs: 7180, endMs: 7858, role: 'keyword' },
  { text: 'tersimpan', startMs: 7858, endMs: 8377 },
  { text: 'rapi,', startMs: 8377, endMs: 8935, role: 'keyword' },
  { text: 'dan', startMs: 10494, endMs: 10760 },
  { text: 'bisa', startMs: 10760, endMs: 10999 },
  { text: 'kamu', startMs: 10999, endMs: 11225 },
  { text: 'pantau', startMs: 11225, endMs: 11544, role: 'keyword' },
  { text: 'langsung', startMs: 11544, endMs: 11903 },
  { text: 'dari', startMs: 11903, endMs: 12076 },
  { text: 'HP,', startMs: 12076, endMs: 12635, role: 'keyword' },
  { text: 'di', startMs: 13396, endMs: 13622 },
  { text: 'mana', startMs: 13622, endMs: 13848 },
  { text: 'pun', startMs: 13848, endMs: 14114 },
  { text: 'kamu', startMs: 14114, endMs: 14340 },
  { text: 'berada.', startMs: 14340, endMs: 14965 },
];

export const CCTV_S4_BEATS = {
  denahRiseEnd: 98,
  denahSettle: 132,
  denahHoldEnd: 174,
  monitorArrive: 214,
  scrubStart: 236,
  scrubEnd: 278,
  monitorHoldEnd: 312,
  shoot3FadeStart: 306,
  shoot3Swap: 312,
  shoot3FadeEnd: 320,
  phoneEnterStart: 312,
  phoneTap: 374,
  phoneExpandStart: 376,
  phoneExpandEnd: 406,
  headlineStart: 412,
  headlineSecond: 424,
} as const;

export const CCTV_S5_VO_SEC = 16.728;
export const CCTV_S5_HOLD_END_SEC = 3.772;
export const CCTV_S5_DURATION = Math.ceil((CCTV_S5_VO_SEC + CCTV_S5_HOLD_END_SEC) * CCTV_FPS);
export const CCTV_S5_VO = 'audio/vo/cctv-scene5.mp3';

export const CCTV_S5_WORDS: WordItem[] = [
  { text: 'Tokomu', startMs: 2202, endMs: 2667 },
  { text: 'sudah', startMs: 2667, endMs: 2933 },
  { text: 'ada', startMs: 2933, endMs: 3119 },
  { text: 'CCTV-nya,', startMs: 3119, endMs: 4077, role: 'keyword' },
  { text: 'atau', startMs: 4951, endMs: 5283 },
  { text: 'masih', startMs: 5283, endMs: 5576 },
  { text: 'mengandalkan', startMs: 5576, endMs: 6108 },
  { text: 'ingatan', startMs: 6108, endMs: 6480, role: 'keyword' },
  { text: 'karyawan?', startMs: 6480, endMs: 7185, role: 'keyword' },
  { text: 'Tulis', startMs: 7831, endMs: 8256, role: 'keyword' },
  { text: 'di', startMs: 8256, endMs: 8349 },
  { text: 'komentar.', startMs: 8349, endMs: 9067, role: 'keyword' },
  { text: 'Kalau', startMs: 10602, endMs: 10934 },
  { text: 'mau', startMs: 10934, endMs: 11133 },
  { text: 'ditata', startMs: 11134, endMs: 11479, role: 'keyword' },
  { text: 'sekalian,', startMs: 11479, endMs: 12264 },
  { text: 'konsultasi', startMs: 12802, endMs: 13453, role: 'keyword' },
  { text: 'dulu', startMs: 13453, endMs: 13653 },
  { text: 'gratis,', startMs: 13653, endMs: 14304, role: 'keyword' },
  { text: 'bersama', startMs: 14530, endMs: 14982 },
  { text: 'Mohef', startMs: 14982, endMs: 15328, role: 'keyword' },
  { text: 'Tech.', startMs: 15328, endMs: 15780, role: 'keyword' },
];

export const CCTV_S5_BEATS = {
  fadeStart: 30,
  shootSwap: 38,
  fadeEnd: 46,
  frontSettle: 104,
  frontHoldEnd: 140,
  cardIn: 140,
  optYes: 148,
  optNo: 168,
  commentCue: 234,
  cardOut: 312,
  shopBridgeEnd: 380,
  endCardStart: 380,
  endCardSettled: 392,
} as const;

export const CCTV_FULL_DURATION =
  CCTV_S1_DURATION +
  CCTV_S2_DURATION +
  CCTV_S3_DURATION +
  CCTV_S4_DURATION +
  CCTV_S5_DURATION;

export const CCTV_FULL_BGM = 'audio/songs/B09-minimal-tech-pulse.wav';
