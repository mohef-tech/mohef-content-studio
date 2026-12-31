import type { WordItem } from '../../lib/motion-craft';

export const JAGONELITI_FPS = 30;
export const JAGONELITI_WIDTH = 1080;
export const JAGONELITI_HEIGHT = 1920;

export const JAGONELITI_PALETTE = {
  teal: '#105654',
  tealDark: '#0B3E3C',
  tealLight: '#1A7370',
  orange: '#FF6040',
  orangeYellow: '#FFB636',
  cream: '#FDEED7',
  creamDark: '#E5CAA6',
  white: '#FFFFFF',
  wordBlue: '#185ABD',
  wordBlueDark: '#104596',
  wordRibbonBg: '#F3F2F1',
  wordCanvasBg: '#E6E4E2',
  wordBorder: '#D2D0CE',
  ink: '#1A1A1A',
  inkMuted: '#5C5C5C',
  redAlert: '#E11D48',
  windowPink: '#F472B6',
  windowPinkDark: '#DB2777',
  windowPinkLight: '#FBCFE8',
  glassLight: '#EDE9FE',
  glassMid: '#C4B5FD',
} as const;

export const JAGONELITI_FONTS = {
  heading: "Poppins, 'Avenir Next', -apple-system, BlinkMacSystemFont, sans-serif",
  body: "Poppins, 'Avenir Next', -apple-system, BlinkMacSystemFont, sans-serif",
  wordUi: "'Segoe UI', -apple-system, BlinkMacSystemFont, sans-serif",
  wordDoc: "'Times New Roman', Georgia, serif",
} as const;

export const JAGONELITI_S1_VO = 'audio/vo/jagoneliti-mendeley-scene1.mp3';
export const JAGONELITI_S1_BGM = 'audio/songs/B25-apple-keynote-pluck.wav';
export const JAGONELITI_S1_VO_SPEECH_END_SEC = 9.68;
export const JAGONELITI_S1_HOLD_END_SEC = 0.9;
export const JAGONELITI_S1_DURATION = Math.ceil(
  (JAGONELITI_S1_VO_SPEECH_END_SEC + JAGONELITI_S1_HOLD_END_SEC) * JAGONELITI_FPS
);

export const JAGONELITI_S1_PHRASES: WordItem[][] = [
  [
    { text: 'Sitasi', startMs: 100, endMs: 650, role: 'keyword' },
    { text: 'manual?', startMs: 650, endMs: 1220, role: 'keyword' },
  ],
  [
    { text: 'Satu', startMs: 1880, endMs: 2300, role: 'keyword' },
    { text: 'hilang', startMs: 2300, endMs: 2580, role: 'keyword' },
    { text: 'saja,', startMs: 2580, endMs: 3070 },
  ],
  [
    { text: 'langsung', startMs: 3350, endMs: 3820 },
    { text: 'ditandai', startMs: 3820, endMs: 4320, role: 'keyword' },
    { text: 'penguji.', startMs: 4320, endMs: 4960, role: 'keyword' },
  ],
  [
    { text: 'Kita', startMs: 5630, endMs: 5910 },
    { text: 'pasang', startMs: 5910, endMs: 6210 },
    { text: 'Mendeley,', startMs: 6210, endMs: 6690, role: 'keyword' },
  ],
  [
    { text: 'biar', startMs: 6990, endMs: 7230 },
    { text: 'sitasi', startMs: 7230, endMs: 7690, role: 'keyword' },
    { text: 'dan', startMs: 7690, endMs: 7850 },
    { text: 'daftar', startMs: 7850, endMs: 8170, role: 'keyword' },
    { text: 'pustakamu', startMs: 8170, endMs: 8790, role: 'keyword' },
    { text: 'otomatis.', startMs: 8790, endMs: 9680, role: 'keyword' },
  ],
];

export const JAGONELITI_S1_WORDS: WordItem[] = JAGONELITI_S1_PHRASES.flat();

export const JAGONELITI_S1_BEATS = {
  fullHoldEnd: 26,
  citationZoomArrive: 50,
  citationCircleStart: 44,
  cursorClick: 48,
  citationHoldEnd: 92,
  bibPanArrive: 114,
  bibHighlightStart: 106,
  bibQuestionPop: 114,
  bibHoldEnd: 162,
  zoomOutArrive: 194,
  referencesGlowStart: 186,
} as const;
