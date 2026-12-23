import { MotionStylePreset, STYLES_CATALOG, WordItem } from '../../lib/motion-craft';
import type { CamKey, V3 } from './world/camera';
import { S2_END } from './scene2Timeline';
import { SHOP_PALETTE as P } from './world/palette';

export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const S3_VO_SEC = 11.904;
export const S3_DURATION = Math.ceil((S3_VO_SEC + 0.5) * FPS);
export const S3_VO_PATH = 'audio/vo/web-vs-igwa-scene3.mp3';

export const S3_CUT_CUSTOMER = 144;
export const S3_CUT_OWNER = 308;

export const S3_FONTS = {
  display: "'DIN Condensed Bold', 'DIN Condensed', 'Avenir Next Condensed', 'Arial Narrow', sans-serif",
  body: "'Avenir Next', 'Helvetica Neue', -apple-system, BlinkMacSystemFont, sans-serif",
  mono: "'DIN Alternate Bold', 'Menlo', monospace",
} as const;

export const S3_SUBTITLE_PRESET: MotionStylePreset = {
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
    heading: S3_FONTS.display,
    body: S3_FONTS.body,
    mono: S3_FONTS.mono,
    headingWeight: 700,
    uppercaseHeading: false,
  },
};

export const S3_BEAT = {
  order: 3,
  chat: 22,
  salahCatat: 42,
  rekapManual: 65,
  pusing: 81,
  melelahkan: 98,
  website: 144,
  ecommerce: 187,
  keranjang: 230,
  checkout: 257,
  pembayaran: 292,
  tertata: 312,
} as const;

export const S3_CAM: CamKey[] = [
  { f: 0, target: S2_END.target, zoom: S2_END.zoom, az: S2_END.az, el: S2_END.el },
  { f: 32, target: [0.42, 1.38, -0.2], zoom: 196, az: 0.72, el: 0.5 },
  { f: 88, target: [0.32, 1.42, -0.18], zoom: 206, az: 0.66, el: 0.48 },
  { f: 136, target: [0.46, 1.4, -0.2], zoom: 192, az: 0.76, el: 0.51 },
  { f: 162, target: [0.56, 1.38, -0.22], zoom: 196, az: 0.8, el: 0.51 },
  { f: 224, target: [0.64, 1.38, -0.22], zoom: 202, az: 0.74, el: 0.49 },
  { f: 296, target: [0.56, 1.38, -0.22], zoom: 194, az: 0.78, el: 0.51 },
  { f: 324, target: [0.52, 1.38, -0.22], zoom: 200, az: 0.74, el: 0.5 },
  { f: S3_DURATION, target: [0.58, 1.38, -0.22], zoom: 196, az: 0.76, el: 0.51 },
];

export const S3_END = S3_CAM[S3_CAM.length - 1];

export interface AdminBubbleSpawn {
  f: number;
  text: string;
  pos: V3;
  urgent?: boolean;
}

export const S3_ADMIN_BUBBLES: AdminBubbleSpawn[] = [
  { f: 6, text: 'Order 2 pcs kak!', pos: [-0.96, 2.15, -0.25] },
  { f: 20, text: 'Totalnya berapa?', pos: [-0.32, 2.34, -0.82] },
  { f: 36, text: 'Ganti alamat ya!', pos: [-1.18, 2.38, 0.12], urgent: true },
  { f: 52, text: 'Udah tf barusan', pos: [-0.26, 2.12, 0.2] },
  { f: 68, text: 'Kok belum catat?', pos: [-0.98, 2.52, -0.58], urgent: true },
  { f: 86, text: 'Revisi jadi XL!', pos: [-0.42, 2.48, -0.1], urgent: true },
  { f: 104, text: 'Resinya mana kak?', pos: [-1.08, 2.26, -0.05] },
];

export const S3_WORDS: WordItem[] = [
  { text: 'Order', startMs: 100, endMs: 475, role: 'keyword' },
  { text: 'lewat', startMs: 475, endMs: 725 },
  { text: 'chat', startMs: 725, endMs: 912, role: 'keyword' },
  { text: 'juga', startMs: 912, endMs: 1150 },
  { text: 'rawan', startMs: 1150, endMs: 1388 },
  { text: 'salah', startMs: 1388, endMs: 1612, role: 'keyword' },
  { text: 'catat', startMs: 1612, endMs: 2000, role: 'keyword' },
  { text: 'dan', startMs: 2000, endMs: 2162 },
  { text: 'rekap', startMs: 2162, endMs: 2412, role: 'keyword' },
  { text: 'manual', startMs: 2412, endMs: 2688, role: 'keyword' },
  { text: 'pusing', startMs: 2688, endMs: 3088, role: 'keyword' },
  { text: 'dan', startMs: 3088, endMs: 3250 },
  { text: 'melelahkan.', startMs: 3250, endMs: 3962, role: 'keyword' },
  { text: 'Website', startMs: 4812, endMs: 5300, role: 'keyword' },
  { text: 'bisa', startMs: 5300, endMs: 5512 },
  { text: 'dikembangkan', startMs: 5512, endMs: 6038 },
  { text: 'jadi', startMs: 6038, endMs: 6225 },
  { text: 'e-commerce', startMs: 6225, endMs: 6625, role: 'keyword' },
  { text: 'milik', startMs: 6625, endMs: 6838 },
  { text: 'sendiri:', startMs: 6838, endMs: 7388 },
  { text: 'keranjang,', startMs: 7662, endMs: 8312, role: 'keyword' },
  { text: 'checkout,', startMs: 8575, endMs: 9188, role: 'keyword' },
  { text: 'sampai', startMs: 9400, endMs: 9725 },
  { text: 'pembayaran', startMs: 9725, endMs: 10200, role: 'keyword' },
  { text: 'lebih', startMs: 10200, endMs: 10412 },
  { text: 'tertata.', startMs: 10412, endMs: 11050, role: 'keyword' },
];
