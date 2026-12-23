import { MotionStylePreset, STYLES_CATALOG, WordItem } from '../../lib/motion-craft';
import type { CamKey, V3 } from './world/camera';
import { S3_END } from './scene3Timeline';
import { SHOP_PALETTE as P } from './world/palette';

export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const S4_VO_SEC = 11.928;
export const S4_DURATION = Math.ceil((S4_VO_SEC + 0.5) * FPS);
export const S4_VO_PATH = 'audio/vo/web-vs-igwa-scene4.mp3';

export const S4_CUT_WEB = 166;

export const S4_FONTS = {
  display: "'DIN Condensed Bold', 'DIN Condensed', 'Avenir Next Condensed', 'Arial Narrow', sans-serif",
  body: "'Avenir Next', 'Helvetica Neue', -apple-system, BlinkMacSystemFont, sans-serif",
  mono: "'DIN Alternate Bold', 'Menlo', monospace",
} as const;

export const S4_SUBTITLE_PRESET: MotionStylePreset = {
  ...STYLES_CATALOG[11],
  palette: {
    bg: P.creamWall,
    surface: P.slatePine,
    ink: P.creamLight,
    muted: P.creamShadow,
    accent: '#FF9A78',
    accentSecondary: P.oakLight,
  },
  typography: {
    heading: S4_FONTS.display,
    body: S4_FONTS.body,
    mono: S4_FONTS.mono,
    headingWeight: 700,
    uppercaseHeading: false,
  },
};

export const S4_BEAT = {
  rawan: 16,
  dibajak: 52,
  ditiru: 94,
  tokomu: 130,
  website: 173,
  alamatResmi: 194,
  kepercayaan: 241,
  memastikan: 294,
} as const;

export const S4_CAM: CamKey[] = [
  { f: 0, target: S3_END.target, zoom: S3_END.zoom, az: S3_END.az, el: S3_END.el },
  { f: 34, target: [0.46, 1.36, -0.22], zoom: 204, az: 0.71, el: 0.49 },
  { f: 96, target: [0.36, 1.4, -0.18], zoom: 210, az: 0.66, el: 0.48 },
  { f: 156, target: [0.48, 1.38, -0.22], zoom: 194, az: 0.77, el: 0.51 },
  { f: 188, target: [0.58, 1.38, -0.22], zoom: 198, az: 0.81, el: 0.51 },
  { f: 248, target: [0.64, 1.36, -0.22], zoom: 205, az: 0.74, el: 0.49 },
  { f: 318, target: [0.54, 1.38, -0.22], zoom: 198, az: 0.73, el: 0.5 },
  { f: S4_DURATION, target: [0.58, 1.38, -0.22], zoom: 196, az: 0.76, el: 0.51 },
];

export const S4_END = S4_CAM[S4_CAM.length - 1];

export interface ScamBubbleSpawn {
  f: number;
  text: string;
  pos: V3;
  urgent?: boolean;
}

export const S4_SCAM_BUBBLES: ScamBubbleSpawn[] = [
  { f: 76, text: 'Transfer skrg kak!', pos: [-0.96, 2.26, -0.18], urgent: true },
  { f: 92, text: 'Stok tinggal 1 loh!', pos: [-0.24, 2.44, -0.74], urgent: true },
  { f: 108, text: 'Kirim ke rek baru ini', pos: [-1.14, 2.46, 0.14], urgent: true },
  { f: 124, text: 'Cepat dibayar ya kak', pos: [-0.3, 2.18, 0.18] },
];

export const S4_WORDS: WordItem[] = [
  { text: 'Yang', startMs: 100, endMs: 312 },
  { text: 'paling', startMs: 312, endMs: 525 },
  { text: 'rawan,', startMs: 525, endMs: 1025, role: 'keyword' },
  { text: 'akun', startMs: 1338, endMs: 1600, role: 'keyword' },
  { text: 'bisa', startMs: 1600, endMs: 1788 },
  { text: 'dibajak', startMs: 1788, endMs: 2275, role: 'keyword' },
  { text: 'dan', startMs: 2275, endMs: 2425 },
  { text: 'nomor', startMs: 2425, endMs: 2638 },
  { text: 'WhatsApp', startMs: 2638, endMs: 3025, role: 'keyword' },
  { text: 'bisa', startMs: 3025, endMs: 3238 },
  { text: 'ditiru', startMs: 3238, endMs: 3488, role: 'keyword' },
  { text: 'penipu', startMs: 3488, endMs: 3850, role: 'keyword' },
  { text: 'atas', startMs: 3850, endMs: 4138 },
  { text: 'nama', startMs: 4138, endMs: 4338 },
  { text: 'tokomu.', startMs: 4338, endMs: 4925, role: 'keyword' },
  { text: 'Website', startMs: 5775, endMs: 6238, role: 'keyword' },
  { text: 'jadi', startMs: 6238, endMs: 6450 },
  { text: 'alamat', startMs: 6450, endMs: 6750, role: 'keyword' },
  { text: 'resmi', startMs: 6750, endMs: 7012, role: 'keyword' },
  { text: 'usahamu,', startMs: 7012, endMs: 7725 },
  { text: 'Kepercayaan', startMs: 8038, endMs: 8600, role: 'keyword' },
  { text: 'terbangun', startMs: 8600, endMs: 8938 },
  { text: 'pelanggan', startMs: 8938, endMs: 9350 },
  { text: 'jadi', startMs: 9350, endMs: 9562 },
  { text: 'punya', startMs: 9562, endMs: 9788 },
  { text: 'tempat', startMs: 9788, endMs: 10125, role: 'keyword' },
  { text: 'untuk', startMs: 10125, endMs: 10350 },
  { text: 'memastikan.', startMs: 10350, endMs: 11088, role: 'keyword' },
];
