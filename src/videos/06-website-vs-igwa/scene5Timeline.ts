import { MotionStylePreset, STYLES_CATALOG, WordItem } from '../../lib/motion-craft';
import type { CamKey, V3 } from './world/camera';
import { S4_END } from './scene4Timeline';
import { SHOP_PALETTE as P } from './world/palette';

export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const S5_VO_SEC = 17.856;
export const S5_ENDCARD_IN = 524;
export const S5_DURATION = 612;
export const S5_VO_PATH = 'audio/vo/web-vs-igwa-scene5.mp3';

export const S5_CUT_ADMIN = 14;
export const S5_CUT_ECOSYSTEM = 142;
export const S5_CUT_HOUSE = 288;

export const S5_FONTS = {
  display: "'DIN Condensed Bold', 'DIN Condensed', 'Avenir Next Condensed', 'Arial Narrow', sans-serif",
  body: "'Avenir Next', 'Helvetica Neue', -apple-system, BlinkMacSystemFont, sans-serif",
  mono: "'DIN Alternate Bold', 'Menlo', monospace",
} as const;

export const S5_SUBTITLE_PRESET: MotionStylePreset = {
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
    heading: S5_FONTS.display,
    body: S5_FONTS.body,
    mono: S5_FONTS.mono,
    headingWeight: 700,
    uppercaseHeading: false,
  },
};

export const S5_BEAT = {
  adminEffort: 65,
  tiapHari: 103,
  websiteTahunan: 148,
  duaEmpatJam: 205,
  tanpaLibur: 246,
  bukanMengganti: 294,
  websiteRumah: 330,
  igWaPintu: 370,
  questionIn: 442,
  endCardIn: S5_ENDCARD_IN,
} as const;

export const S5_CAM: CamKey[] = [
  { f: 0, target: S4_END.target, zoom: S4_END.zoom, az: S4_END.az, el: S4_END.el },
  { f: 24, target: [0.46, 1.4, -0.22], zoom: 198, az: 0.73, el: 0.5 },
  { f: 136, target: [0.24, 1.44, -0.24], zoom: 208, az: 0.68, el: 0.49 },
  { f: 162, target: [0.0, 1.38, 0.45], zoom: 136, az: 0.78, el: 0.52 },
  { f: 278, target: [0.04, 1.42, 0.35], zoom: 142, az: 0.73, el: 0.5 },
  { f: 326, target: [0.0, 1.66, -0.08], zoom: 132, az: 0.76, el: 0.49 },
  { f: 436, target: [0.0, 1.68, -0.06], zoom: 136, az: 0.68, el: 0.48 },
  { f: 468, target: [0.0, 2.22, -0.06], zoom: 126, az: 0.72, el: 0.48 },
  { f: S5_DURATION, target: [0.05, 2.22, -0.06], zoom: 124, az: 0.75, el: 0.48 },
];

export interface AdminEffortBubble {
  f: number;
  text: string;
  pos: V3;
  urgent?: boolean;
}

export const S5_ADMIN_BUBBLES: AdminEffortBubble[] = [
  { f: 14, text: 'DM: Harga kak?', pos: [-0.96, 2.18, -0.22] },
  { f: 28, text: 'WA: Masih ready?', pos: [-0.28, 2.34, -0.78] },
  { f: 44, text: 'Bales dong kak!', pos: [-1.14, 2.42, 0.12], urgent: true },
  { f: 60, text: 'WA: Kirim hari ini?', pos: [-0.26, 2.14, 0.18] },
  { f: 76, text: 'DM: Cek tf barusan', pos: [-0.94, 2.52, -0.52], urgent: true },
  { f: 92, text: 'WA: Revisi alamat!', pos: [-0.36, 2.48, -0.14], urgent: true },
  { f: 108, text: 'DM: Stok warna lain?', pos: [-1.08, 2.26, -0.06] },
  { f: 124, text: 'WA: Ongkir berapa?', pos: [-0.4, 2.22, 0.16] },
];

export const S5_WORDS: WordItem[] = [
  { text: 'Instagram', startMs: 112, endMs: 700, role: 'keyword' },
  { text: 'dan', startMs: 700, endMs: 850 },
  { text: 'WhatsApp', startMs: 850, endMs: 1162, role: 'keyword' },
  { text: 'gratis', startMs: 1162, endMs: 1500 },
  { text: 'sih,', startMs: 1500, endMs: 1862 },
  { text: 'tapi', startMs: 2150, endMs: 2388 },
  { text: 'makan', startMs: 2388, endMs: 2600 },
  { text: 'effort', startMs: 2600, endMs: 2875, role: 'keyword' },
  { text: 'waktu', startMs: 2875, endMs: 3125 },
  { text: 'admin', startMs: 3125, endMs: 3438, role: 'keyword' },
  { text: 'tiap', startMs: 3438, endMs: 3650 },
  { text: 'hari.', startMs: 3650, endMs: 4088, role: 'keyword' },
  { text: 'Website', startMs: 4938, endMs: 5375, role: 'keyword' },
  { text: 'cuman', startMs: 5375, endMs: 5625 },
  { text: 'biaya', startMs: 5625, endMs: 5875 },
  { text: 'tahunan,', startMs: 5875, endMs: 6475, role: 'keyword' },
  { text: 'tapi', startMs: 6775, endMs: 7025 },
  { text: 'bekerja', startMs: 7025, endMs: 7412 },
  { text: 'dua', startMs: 7412, endMs: 7575 },
  { text: 'puluh', startMs: 7575, endMs: 7738 },
  { text: 'empat', startMs: 7738, endMs: 7962, role: 'keyword' },
  { text: 'jam', startMs: 7962, endMs: 8212, role: 'keyword' },
  { text: 'tanpa', startMs: 8212, endMs: 8462 },
  { text: 'libur.', startMs: 8462, endMs: 8950, role: 'keyword' },
  { text: 'Bukan', startMs: 9800, endMs: 10088 },
  { text: 'mengganti:', startMs: 10088, endMs: 10750, role: 'keyword' },
  { text: 'website', startMs: 11012, endMs: 11462, role: 'keyword' },
  { text: 'rumahnya,', startMs: 11462, endMs: 12100, role: 'keyword' },
  { text: 'Instagram', startMs: 12338, endMs: 12962, role: 'keyword' },
  { text: 'dan', startMs: 12962, endMs: 13125 },
  { text: 'WhatsApp', startMs: 13125, endMs: 13450, role: 'keyword' },
  { text: 'pintunya.', startMs: 13450, endMs: 14062, role: 'keyword' },
  { text: 'Usahamu', startMs: 14900, endMs: 15375 },
  { text: 'sekarang', startMs: 15375, endMs: 15725 },
  { text: 'jualan', startMs: 15725, endMs: 16075, role: 'keyword' },
  { text: 'lewat', startMs: 16075, endMs: 16312 },
  { text: 'apa', startMs: 16312, endMs: 16488 },
  { text: 'aja?', startMs: 16488, endMs: 17012, role: 'keyword' },
];
