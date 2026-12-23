import { MotionStylePreset, STYLES_CATALOG, WordItem } from '../../lib/motion-craft';
import type { CamKey } from './world/camera';
import { S1_END } from './scene1Timeline';
import { SHOP_PALETTE as P } from './world/palette';

export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const S2_VO_SEC = 12.288;
export const S2_DURATION = Math.ceil((S2_VO_SEC + 0.5) * FPS);
export const S2_VO_PATH = 'audio/vo/web-vs-igwa-scene2.mp3';

export const S2_FONTS = {
  display: "'DIN Condensed Bold', 'DIN Condensed', 'Avenir Next Condensed', 'Arial Narrow', sans-serif",
  body: "'Avenir Next', 'Helvetica Neue', -apple-system, BlinkMacSystemFont, sans-serif",
  mono: "'DIN Alternate Bold', 'Menlo', monospace",
} as const;

export const S2_SUBTITLE_PRESET: MotionStylePreset = {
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
    heading: S2_FONTS.display,
    body: S2_FONTS.body,
    mono: S2_FONTS.mono,
    headingWeight: 700,
    uppercaseHeading: false,
  },
};

export const S2_BEAT = {
  katalog: 10,
  postingan: 50,
  tenggelam: 78,
  hargaTanya: 97,
  satuSatu: 127,
  website: 175,
  produk: 208,
  hargaWeb: 232,
  stok: 258,
  rapi: 285,
  bebasMilih: 307,
} as const;

export const S2_SHOP_CAM: CamKey[] = [
  { f: 0, target: S1_END.target, zoom: S1_END.zoom, az: S1_END.az, el: S1_END.el },
  { f: 45, target: [-0.4, 1.32, 0.2], zoom: 214, az: 0.72, el: 0.52 },
  { f: 155, target: [-0.14, 1.36, 0.08], zoom: 208, az: 0.76, el: 0.53 },
  { f: 176, target: [0.25, 1.38, 0.02], zoom: 196, az: 0.82, el: 0.53 },
];

export const S2_HOME_CAM: CamKey[] = [
  { f: 175, target: [0.45, 1.4, -0.2], zoom: 186, az: 0.84, el: 0.52 },
  { f: 215, target: [0.68, 1.38, -0.24], zoom: 198, az: 0.78, el: 0.5 },
  { f: 310, target: [0.74, 1.36, -0.2], zoom: 204, az: 0.74, el: 0.49 },
  { f: S2_DURATION, target: [0.58, 1.38, -0.22], zoom: 194, az: 0.78, el: 0.51 },
];

export const S2_END = S2_HOME_CAM[S2_HOME_CAM.length - 1];

export interface QuestionBubbleSpawn {
  f: number;
  text: string;
  pos: [number, number, number];
  fromKeeper?: boolean;
}

export const S2_QUESTION_BUBBLES: QuestionBubbleSpawn[] = [
  { f: 86, text: 'Berapa harganya?', pos: [-0.24, 2.38, 0.35] },
  { f: 102, text: 'Yang ini berapa?', pos: [-0.68, 2.48, 0.75] },
  { f: 116, text: 'Bentar kak...', pos: [0.42, 2.36, -1.1], fromKeeper: true },
  { f: 126, text: 'Stoknya masih?', pos: [-0.96, 2.24, 1.5] },
  { f: 140, text: 'Berapa harganya?', pos: [-0.18, 2.6, 0.22] },
  { f: 152, text: 'Cek dulu ya...', pos: [0.55, 2.52, -0.95], fromKeeper: true },
];

export const S2_WORDS: WordItem[] = [
  { text: 'Dari', startMs: 100, endMs: 350 },
  { text: 'katalog,', startMs: 350, endMs: 950, role: 'keyword' },
  { text: 'kalau', startMs: 1212, endMs: 1425 },
  { text: 'cuman', startMs: 1425, endMs: 1688 },
  { text: 'postingan', startMs: 1688, endMs: 2075, role: 'keyword' },
  { text: 'lama', startMs: 2075, endMs: 2288 },
  { text: 'gampang', startMs: 2288, endMs: 2612 },
  { text: 'tenggelam', startMs: 2612, endMs: 3075, role: 'keyword' },
  { text: 'dan', startMs: 3075, endMs: 3238 },
  { text: 'harga', startMs: 3238, endMs: 3550, role: 'keyword' },
  { text: 'harus', startMs: 3550, endMs: 3775 },
  { text: 'ditanyakan', startMs: 3775, endMs: 4238 },
  { text: 'satu-satu.', startMs: 4238, endMs: 4975, role: 'keyword' },
  { text: 'Di', startMs: 5825, endMs: 5988 },
  { text: 'website,', startMs: 5988, endMs: 6700, role: 'keyword' },
  { text: 'produk,', startMs: 6938, endMs: 7488, role: 'keyword' },
  { text: 'harga,', startMs: 7725, endMs: 8350, role: 'keyword' },
  { text: 'dan', startMs: 8612, endMs: 8838 },
  { text: 'stok', startMs: 8838, endMs: 9075, role: 'keyword' },
  { text: 'tersusun', startMs: 9075, endMs: 9488 },
  { text: 'rapi,', startMs: 9488, endMs: 9988, role: 'keyword' },
  { text: 'pelanggan', startMs: 10238, endMs: 10650 },
  { text: 'bebas', startMs: 10650, endMs: 10975, role: 'keyword' },
  { text: 'milih.', startMs: 10975, endMs: 11450, role: 'keyword' },
];
