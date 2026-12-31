import type { WordItem } from '../../lib/motion-craft';
import { JAGONELITI_FPS } from './timeline';

export const JAGONELITI_S5_VO = 'audio/vo/jagoneliti-mendeley-scene5.mp3';
export const JAGONELITI_S5_BGM = 'audio/songs/B25-apple-keynote-pluck.wav';
export const JAGONELITI_S5_VO_SPEECH_END_SEC = 11.27;
export const JAGONELITI_S5_HOLD_END_SEC = 1.03;
export const JAGONELITI_S5_DURATION = Math.ceil(
  (JAGONELITI_S5_VO_SPEECH_END_SEC + JAGONELITI_S5_HOLD_END_SEC) * JAGONELITI_FPS
);

export const JAGONELITI_S5_PHRASES: WordItem[][] = [
  [
    { text: 'Keempat,', startMs: 100, endMs: 650 },
    { text: 'sisipkan', startMs: 910, endMs: 1500 },
    { text: 'sitasinya.', startMs: 1500, endMs: 2290, role: 'keyword' },
  ],
  [
    { text: 'Letakkan', startMs: 2950, endMs: 3420 },
    { text: 'kursor', startMs: 3420, endMs: 3750, role: 'keyword' },
    { text: 'di', startMs: 3750, endMs: 3860 },
    { text: 'akhir', startMs: 3860, endMs: 4130 },
    { text: 'kalimat,', startMs: 4130, endMs: 4620, role: 'keyword' },
  ],
  [
    { text: 'centang', startMs: 4890, endMs: 5250, role: 'keyword' },
    { text: 'referensinya', startMs: 5250, endMs: 5850, role: 'keyword' },
    { text: 'di', startMs: 5850, endMs: 5960 },
    { text: 'panel', startMs: 5960, endMs: 6310 },
    { text: 'Mendeley', startMs: 6310, endMs: 6580, role: 'keyword' },
    { text: 'Cite,', startMs: 6580, endMs: 7110, role: 'keyword' },
  ],
  [
    { text: 'lalu', startMs: 7370, endMs: 7600 },
    { text: 'klik', startMs: 7600, endMs: 7830 },
    { text: 'Insert', startMs: 7830, endMs: 8250, role: 'keyword' },
    { text: 'citation.', startMs: 8250, endMs: 8960, role: 'keyword' },
  ],
  [
    { text: 'Sitasinya', startMs: 9630, endMs: 10290, role: 'keyword' },
    { text: 'masuk', startMs: 10290, endMs: 10690, role: 'keyword' },
    { text: 'sendiri.', startMs: 10690, endMs: 11270, role: 'keyword' },
  ],
];

export const JAGONELITI_S5_BEATS = {
  zoomSentenceStart: 42,
  zoomSentenceArrive: 92,
  clickCursor: 103,
  sentenceHoldEnd: 132,
  panPanelStart: 132,
  panPanelArrive: 148,
  clickCheckbox: 147,
  insertBarAppearEnd: 162,
  panelHoldEnd: 180,
  zoomButtonStart: 180,
  zoomButtonArrive: 216,
  clickInsertCitation: 248,
  buttonHoldEnd: 276,
  zoomOutStart: 276,
  zoomOutArrive: 308,
  citationInsert: 309,
} as const;
