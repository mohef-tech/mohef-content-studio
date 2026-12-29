import { MotionStylePreset, STYLES_CATALOG, WordItem } from '../../lib/motion-craft';

export const CYBER_FPS = 30;
export const CYBER_WIDTH = 1080;
export const CYBER_HEIGHT = 1920;

export const CYBER_S1_VO_SEC = 7.296;
export const CYBER_S1_DURATION = Math.ceil((CYBER_S1_VO_SEC + 0.9) * CYBER_FPS);
export const CYBER_S1_VO = 'audio/vo/cyber-security-scene1.mp3';

export const CYBER_S2_VO_SEC = 11.376;
export const CYBER_S2_DURATION = Math.ceil((CYBER_S2_VO_SEC + 0.9) * CYBER_FPS);
export const CYBER_S2_VO = 'audio/vo/cyber-security-scene2.mp3';

export const CYBER_S3_VO_SEC = 9.768;
export const CYBER_S3_DURATION = Math.ceil((CYBER_S3_VO_SEC + 0.9) * CYBER_FPS);
export const CYBER_S3_VO = 'audio/vo/cyber-security-scene3.mp3';

export const CYBER_PALETTE = {
  bg: '#070D1A',
  surface: '#0F1A30',
  surfaceHi: '#15233F',
  border: '#22355A',
  white: '#FFFFFF',
  offWhite: '#E8EEF8',
  muted: '#8FA3C4',
  subtle: '#5F7499',
  orange: '#F97316',
  orangeBright: '#FB923C',
} as const;

export const CYBER_FONTS = {
  heading: "Poppins, 'Avenir Next', -apple-system, BlinkMacSystemFont, sans-serif",
  body: "Poppins, 'Avenir Next', -apple-system, BlinkMacSystemFont, sans-serif",
  mono: "'SF Mono', Menlo, monospace",
} as const;

export const CYBER_SUB_PRESET: MotionStylePreset = {
  ...STYLES_CATALOG[1],
  palette: {
    ...STYLES_CATALOG[1].palette,
    bg: CYBER_PALETTE.bg,
    surface: CYBER_PALETTE.surface,
    accent: CYBER_PALETTE.orangeBright,
  },
  typography: {
    ...STYLES_CATALOG[1].typography,
    heading: CYBER_FONTS.heading,
    body: CYBER_FONTS.body,
    mono: CYBER_FONTS.mono,
  },
};

export const CYBER_S1_WORDS: WordItem[] = [
  { text: 'Instagram,', startMs: 116, endMs: 954 },
  { text: 'WhatsApp,', startMs: 1234, endMs: 1872 },
  { text: 'email,', startMs: 2098, endMs: 2710 },
  { text: 'sampai', startMs: 2976, endMs: 3308 },
  { text: 'aplikasi', startMs: 3308, endMs: 3760 },
  { text: 'kasir', startMs: 3760, endMs: 4026 },
  { text: 'usahamu,', startMs: 4026, endMs: 4771 },
  { text: 'password-nya', startMs: 5050, endMs: 5582, role: 'keyword' },
  { text: 'sama', startMs: 5582, endMs: 5795, role: 'keyword' },
  { text: 'semua?', startMs: 5795, endMs: 6393, role: 'keyword' },
];

/** Frame kunci mengikuti word-timing VO */
export const CYBER_S1_BEAT = {
  instagram: 0,
  whatsapp: 34,
  email: 60,
  kasir: 96,
  tap: 114,
  zoomStart: 116,
  zoomEnd: 148,
  emphasize: 132,
  headline: 150,
} as const;

/** Geometri dunia (koordinat desain 1080x1920) */
export const PHONE = { x: 250, y: 350, w: 580, h: 1160, bezel: 14 } as const;
export const SCREEN = {
  x: PHONE.x + PHONE.bezel,
  y: PHONE.y + PHONE.bezel,
  w: PHONE.w - PHONE.bezel * 2,
  h: PHONE.h - PHONE.bezel * 2,
} as const;
export const PASS_FIELD = { top: 640, height: 92, inset: 40 } as const;
export const PASS_FIELD_WORLD = {
  x: SCREEN.x + SCREEN.w / 2,
  y: SCREEN.y + PASS_FIELD.top + PASS_FIELD.height / 2,
} as const;

export const CYBER_S2_WORDS: WordItem[] = [
  { text: 'Sekali', startMs: 116, endMs: 449 },
  { text: 'satu', startMs: 449, endMs: 702 },
  { text: 'akun', startMs: 702, endMs: 914 },
  { text: 'bocor,', startMs: 914, endMs: 1460, role: 'keyword' },
  { text: 'asal', startMs: 1752, endMs: 2071 },
  { text: 'klik', startMs: 2071, endMs: 2297, role: 'keyword' },
  { text: 'link', startMs: 2297, endMs: 2470, role: 'keyword' },
  { text: 'sembarangan,', startMs: 2470, endMs: 3175, role: 'keyword' },
  { text: 'atau', startMs: 3454, endMs: 3707 },
  { text: 'tanpa', startMs: 3707, endMs: 4013 },
  { text: 'verifikasi', startMs: 4013, endMs: 4611, role: 'keyword' },
  { text: 'dua', startMs: 4611, endMs: 4784, role: 'keyword' },
  { text: 'langkah,', startMs: 4784, endMs: 5356, role: 'keyword' },
  { text: 'akun', startMs: 5595, endMs: 5848 },
  { text: 'lain', startMs: 5848, endMs: 6087 },
  { text: 'bisa', startMs: 6087, endMs: 6313 },
  { text: 'ikut', startMs: 6313, endMs: 6539 },
  { text: 'kebuka.', startMs: 6539, endMs: 7138, role: 'keyword' },
  { text: 'Chat', startMs: 8030, endMs: 8230, role: 'keyword' },
  { text: 'pelanggan', startMs: 8230, endMs: 8695, role: 'keyword' },
  { text: 'dan', startMs: 8695, endMs: 8855 },
  { text: 'data', startMs: 8855, endMs: 9054, role: 'keyword' },
  { text: 'usaha', startMs: 9054, endMs: 9480, role: 'keyword' },
  { text: 'ikut', startMs: 9480, endMs: 9759 },
  { text: 'terancam.', startMs: 9759, endMs: 10464, role: 'keyword' },
];

export const CYBER_S2_BEAT = {
  notif: 12,
  chatOpen: 18,
  msgIn: 28,
  tap: 64,
  warning: 72,
  twoFa: 108,
  twoFaOff: 124,
  unlockStart: 168,
  unlockGap: 10,
  chatOut: 238,
  dataOut: 266,
  headline: 296,
} as const;

export const LINK_TAP_WORLD = {
  x: SCREEN.x + 300,
  y: SCREEN.y + 460,
} as const;

export const CYBER_S3_WORDS: WordItem[] = [
  { text: 'Selama', startMs: 116, endMs: 436 },
  { text: 'usaha', startMs: 436, endMs: 795 },
  { text: 'cuma', startMs: 795, endMs: 1021 },
  { text: 'numpang', startMs: 1021, endMs: 1353 },
  { text: 'di', startMs: 1353, endMs: 1420 },
  { text: 'Instagram', startMs: 1420, endMs: 1991, role: 'keyword' },
  { text: 'dan', startMs: 1992, endMs: 2164 },
  { text: 'WhatsApp,', startMs: 2164, endMs: 2723, role: 'keyword' },
  { text: 'kendali', startMs: 3029, endMs: 3335, role: 'keyword' },
  { text: 'akun', startMs: 3335, endMs: 3680, role: 'keyword' },
  { text: 'dan', startMs: 3680, endMs: 3840 },
  { text: 'datamu', startMs: 3840, endMs: 4252, role: 'keyword' },
  { text: 'ada', startMs: 4252, endMs: 4531 },
  { text: 'di', startMs: 4531, endMs: 4624 },
  { text: 'platform', startMs: 4624, endMs: 5037, role: 'keyword' },
  { text: 'orang', startMs: 5037, endMs: 5263, role: 'keyword' },
  { text: 'lain.', startMs: 5263, endMs: 5755, role: 'keyword' },
  { text: 'Saatnya', startMs: 6647, endMs: 7153 },
  { text: 'pindah', startMs: 7153, endMs: 7498, role: 'keyword' },
  { text: 'ke', startMs: 7498, endMs: 7591 },
  { text: 'sistem', startMs: 7592, endMs: 7937, role: 'keyword' },
  { text: 'usaha', startMs: 7937, endMs: 8256, role: 'keyword' },
  { text: 'sendiri.', startMs: 8256, endMs: 8868, role: 'keyword' },
];

export const CYBER_S3_BEAT = {
  igStart: 0,
  waStart: 50,
  controlHighlight: 92,
  transitionStart: 184,
  transitionEnd: 214,
  moveChat: 204,
  moveData: 220,
  moveOps: 236,
  keyTransferStart: 216,
  keyTransferEnd: 248,
  headline: 266,
} as const;

export const CYBER_S4_VO_SEC = 11.208;
export const CYBER_S4_DURATION = Math.ceil((CYBER_S4_VO_SEC + 0.9) * CYBER_FPS);
export const CYBER_S4_VO = 'audio/vo/cyber-security-scene4.mp3';

export const CYBER_S4_WORDS: WordItem[] = [
  { text: 'Sistem', startMs: 102, endMs: 540 },
  { text: 'yang', startMs: 540, endMs: 673 },
  { text: 'dibangun', startMs: 673, endMs: 1019 },
  { text: 'Mohef', startMs: 1019, endMs: 1352, role: 'keyword' },
  { text: 'Tech', startMs: 1352, endMs: 1538, role: 'keyword' },
  { text: 'lolos', startMs: 1538, endMs: 1844, role: 'keyword' },
  { text: 'tahapan', startMs: 1844, endMs: 2189 },
  { text: 'pengujian', startMs: 2189, endMs: 2748, role: 'keyword' },
  { text: 'dan', startMs: 2748, endMs: 2921 },
  { text: 'keamanan', startMs: 2921, endMs: 3439, role: 'keyword' },
  { text: 'sebelum', startMs: 3439, endMs: 3772 },
  { text: 'dipakai', startMs: 3772, endMs: 4104 },
  { text: 'perusahaan', startMs: 4104, endMs: 4743 },
  { text: 'atau', startMs: 4743, endMs: 4995 },
  { text: 'usahamu.', startMs: 4995, endMs: 5700 },
  { text: 'Kendali', startMs: 6609, endMs: 6915, role: 'keyword' },
  { text: 'akun', startMs: 6915, endMs: 7247, role: 'keyword' },
  { text: 'dan', startMs: 7247, endMs: 7407 },
  { text: 'data', startMs: 7407, endMs: 7633, role: 'keyword' },
  { text: 'ada', startMs: 7633, endMs: 7846 },
  { text: 'di', startMs: 7846, endMs: 7926 },
  { text: 'tanganmu,', startMs: 7926, endMs: 8577, role: 'keyword' },
  { text: 'usaha', startMs: 8870, endMs: 9308 },
  { text: 'jalan', startMs: 9308, endMs: 9614 },
  { text: 'lebih', startMs: 9614, endMs: 9827 },
  { text: 'tenang.', startMs: 9827, endMs: 10306, role: 'keyword' },
];

export const CYBER_S4_BEAT = {
  test1Start: 16,
  test1Done: 48,
  test2Start: 50,
  test2Done: 76,
  test3Start: 78,
  test3Done: 106,
  test4Start: 108,
  test4Done: 136,
  ready: 140,
  collapseStart: 172,
  collapseEnd: 196,
  keyMoveStart: 196,
  keyMoveEnd: 232,
  modChat: 242,
  modData: 254,
  modOps: 266,
  headline: 302,
} as const;

export const CYBER_S5_VO_SEC = 13.56;
export const CYBER_S5_DURATION = Math.ceil((CYBER_S5_VO_SEC + 0.9) * CYBER_FPS);
export const CYBER_S5_VO = 'audio/vo/cyber-security-scene5.mp3';

export const CYBER_S5_WORDS: WordItem[] = [
  { text: 'Password', startMs: 116, endMs: 529, role: 'keyword' },
  { text: 'akun', startMs: 529, endMs: 741 },
  { text: 'usahamu', startMs: 742, endMs: 1194 },
  { text: 'masih', startMs: 1194, endMs: 1460 },
  { text: 'sama', startMs: 1460, endMs: 1659, role: 'keyword' },
  { text: 'semua,', startMs: 1659, endMs: 2244, role: 'keyword' },
  { text: 'atau', startMs: 2523, endMs: 2789 },
  { text: 'sudah', startMs: 2789, endMs: 3029 },
  { text: 'beda-beda?', startMs: 3029, endMs: 3760, role: 'keyword' },
  { text: 'Tulis', startMs: 4652, endMs: 5077, role: 'keyword' },
  { text: 'di', startMs: 5077, endMs: 5170 },
  { text: 'komentar.', startMs: 5170, endMs: 5889, role: 'keyword' },
  { text: 'Mau', startMs: 6780, endMs: 7072 },
  { text: 'usaha', startMs: 7072, endMs: 7405 },
  { text: 'jalan', startMs: 7405, endMs: 7764 },
  { text: 'di', startMs: 7764, endMs: 7843 },
  { text: 'sistem', startMs: 7843, endMs: 8162, role: 'keyword' },
  { text: 'sendiri?', startMs: 8162, endMs: 8788, role: 'keyword' },
  { text: 'Konsultasi', startMs: 9679, endMs: 10331, role: 'keyword' },
  { text: 'dulu', startMs: 10331, endMs: 10530 },
  { text: 'gratis,', startMs: 10530, endMs: 11182, role: 'keyword' },
  { text: 'bersama', startMs: 11408, endMs: 11860 },
  { text: 'Mohef', startMs: 11860, endMs: 12206, role: 'keyword' },
  { text: 'Tech.', startMs: 12206, endMs: 12658, role: 'keyword' },
];

export const CYBER_S5_BEAT = {
  cardIn: 10,
  optSame: 42,
  optDiff: 76,
  commentCue: 136,
  cardOut: 206,
  dashboardHold: 218,
  endCardStart: 278,
  endCardSettled: 288,
} as const;

export const CYBER_FULL_DURATION =
  CYBER_S1_DURATION +
  CYBER_S2_DURATION +
  CYBER_S3_DURATION +
  CYBER_S4_DURATION +
  CYBER_S5_DURATION;

export const CYBER_FULL_BGM = 'audio/songs/B09-minimal-tech-pulse.wav';
