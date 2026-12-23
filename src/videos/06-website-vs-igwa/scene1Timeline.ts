import { MotionStylePreset, STYLES_CATALOG, WordItem } from '../../lib/motion-craft';
import type { CamKey, V3 } from './world/camera';
import type { BubbleSpawn } from './world/ShopLife';
import { SHOP_PALETTE as P } from './world/palette';

export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const S1_VO_SEC = 13.584;
export const S1_DURATION = Math.ceil((S1_VO_SEC + 0.5) * FPS);
export const S1_VO_PATH = 'audio/vo/web-vs-igwa-scene1.mp3';

export const S1_FONTS = {
  display: "'DIN Condensed Bold', 'DIN Condensed', 'Avenir Next Condensed', 'Arial Narrow', sans-serif",
  body: "'Avenir Next', 'Helvetica Neue', -apple-system, BlinkMacSystemFont, sans-serif",
  mono: "'DIN Alternate Bold', 'Menlo', monospace",
} as const;

export const S1_SUBTITLE_PRESET: MotionStylePreset = {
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
    heading: S1_FONTS.display,
    body: S1_FONTS.body,
    mono: S1_FONTS.mono,
    headingWeight: 700,
    uppercaseHeading: false,
  },
};

export const S1_BEAT = {
  tapi: 160,
  kenal: 194,
  mana: 246,
  website: 291,
  menemukan: 336,
  pencarian: 361,
} as const;

export const S1_CAM: CamKey[] = [
  { f: 0, target: [0.55, 1.62, -0.6], zoom: 292, az: 0.68, el: 0.5 },
  { f: 140, target: [0.5, 1.58, -0.55], zoom: 312, az: 0.74, el: 0.5 },
  { f: 212, target: [0.45, 1.38, 0.5], zoom: 184, az: 0.8, el: 0.54 },
  { f: 282, target: [0.4, 1.38, 0.55], zoom: 188, az: 0.77, el: 0.54 },
  { f: 330, target: [0.75, 1.45, 0.4], zoom: 174, az: 0.86, el: 0.55 },
  { f: S1_DURATION, target: [0.8, 1.42, 0.3], zoom: 186, az: 0.84, el: 0.55 },
];

export const S1_END = S1_CAM[S1_CAM.length - 1];

export const S1_CUSTOMER = {
  enterFrom: [-2.6, 0, 2.55] as V3,
  stopAt: [0.35, 0, 2.55] as V3,
} as const;

export const S1_BUBBLES: BubbleSpawn[] = [
  { f: 6, kind: 'in', slot: 0 },
  { f: 22, kind: 'order', slot: 1 },
  { f: 38, kind: 'out', slot: 2 },
  { f: 52, kind: 'in', slot: 3 },
  { f: 68, kind: 'order', slot: 4 },
  { f: 84, kind: 'out', slot: 5 },
  { f: 100, kind: 'in', slot: 6 },
  { f: 118, kind: 'order', slot: 7 },
  { f: 136, kind: 'out', slot: 0 },
  { f: 158, kind: 'in', slot: 1 },
  { f: 186, kind: 'order', slot: 2 },
  { f: 216, kind: 'out', slot: 3 },
  { f: 248, kind: 'in', slot: 4 },
  { f: 282, kind: 'order', slot: 5 },
];

export const S1_PARCELS: number[] = [16, 48, 82, 116, 152, 206];

export const S1_WORDS: WordItem[] = [
  { text: 'Usaha', startMs: 112, endMs: 475 },
  { text: 'atau', startMs: 475, endMs: 662 },
  { text: 'Jualanmu', startMs: 662, endMs: 1088 },
  { text: 'cuma', startMs: 1088, endMs: 1338 },
  { text: 'lewat', startMs: 1338, endMs: 1562 },
  { text: 'Instagram', startMs: 1562, endMs: 2138, role: 'keyword' },
  { text: 'dan', startMs: 2138, endMs: 2300 },
  { text: 'WhatsApp', startMs: 2300, endMs: 2638, role: 'keyword' },
  { text: 'buat', startMs: 2638, endMs: 2812 },
  { text: 'promosi,', startMs: 2812, endMs: 3462 },
  { text: 'praktis', startMs: 3725, endMs: 4100 },
  { text: 'sih.', startMs: 4100, endMs: 4475 },
  { text: 'Tapi', startMs: 5325, endMs: 5550 },
  { text: 'pelanggan', startMs: 5550, endMs: 5888, role: 'keyword' },
  { text: 'baru', startMs: 5888, endMs: 6125, role: 'keyword' },
  { text: 'yang', startMs: 6125, endMs: 6275 },
  { text: 'belum', startMs: 6275, endMs: 6462 },
  { text: 'kenal', startMs: 6462, endMs: 6675 },
  { text: 'usahamu,', startMs: 6675, endMs: 7388 },
  { text: 'nemunya', startMs: 7662, endMs: 8038 },
  { text: 'dari', startMs: 8038, endMs: 8188 },
  { text: 'mana?', startMs: 8188, endMs: 8650, role: 'keyword' },
  { text: 'Di', startMs: 9488, endMs: 9688 },
  { text: 'website,', startMs: 9688, endMs: 10400, role: 'keyword' },
  { text: 'mereka', startMs: 10662, endMs: 10975 },
  { text: 'bisa', startMs: 10975, endMs: 11188 },
  { text: 'menemukanmu', startMs: 11188, endMs: 11762, role: 'keyword' },
  { text: 'lewat', startMs: 11762, endMs: 12025 },
  { text: 'pencarian.', startMs: 12025, endMs: 12738, role: 'keyword' },
];
