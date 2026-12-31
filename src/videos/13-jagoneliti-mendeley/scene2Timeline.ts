import type { WordItem } from '../../lib/motion-craft';
import { JAGONELITI_FPS } from './timeline';

export const JAGONELITI_S2_VO = 'audio/vo/jagoneliti-mendeley-scene2.mp3';
export const JAGONELITI_S2_BGM = 'audio/songs/B25-apple-keynote-pluck.wav';
export const JAGONELITI_S2_VO_SPEECH_END_SEC = 9.65;
export const JAGONELITI_S2_HOLD_END_SEC = 1.0;
export const JAGONELITI_S2_DURATION = Math.ceil(
  (JAGONELITI_S2_VO_SPEECH_END_SEC + JAGONELITI_S2_HOLD_END_SEC) * JAGONELITI_FPS
);

export const JAGONELITI_S2_PHRASES: WordItem[][] = [
  [
    { text: 'Pertama,', startMs: 100, endMs: 780 },
    { text: 'unduh', startMs: 1080, endMs: 1380, role: 'keyword' },
  ],
  [
    { text: 'Mendeley', startMs: 1380, endMs: 1660, role: 'keyword' },
    { text: 'Reference', startMs: 1660, endMs: 2060, role: 'keyword' },
    { text: 'Manager', startMs: 2060, endMs: 2480, role: 'keyword' },
  ],
  [
    { text: 'dari', startMs: 2480, endMs: 2670 },
    { text: 'situs', startMs: 2670, endMs: 3000 },
    { text: 'resminya,', startMs: 3000, endMs: 3610, role: 'keyword' },
  ],
  [
    { text: 'lalu', startMs: 3870, endMs: 4120 },
    { text: 'pasang', startMs: 4120, endMs: 4510, role: 'keyword' },
    { text: 'dan', startMs: 4510, endMs: 4670 },
    { text: 'masuk', startMs: 4670, endMs: 5100, role: 'keyword' },
  ],
  [
    { text: 'dengan', startMs: 5100, endMs: 5400 },
    { text: 'akunmu.', startMs: 5400, endMs: 6020, role: 'keyword' },
  ],
  [
    { text: 'Ini', startMs: 6680, endMs: 6970 },
    { text: 'tempat', startMs: 6970, endMs: 7300 },
    { text: 'semua', startMs: 7300, endMs: 7610 },
  ],
  [
    { text: 'referensimu', startMs: 7610, endMs: 8290, role: 'keyword' },
    { text: 'disimpan.', startMs: 8290, endMs: 9010, role: 'keyword' },
  ],
];

export const JAGONELITI_S2_BEATS = {
  zoomInStart: 14,
  zoomInArrive: 36,
  downloadClick: 39,
  downloadToastIn: 44,
  downloadComplete: 112,
  transitionStart: 146,
  transitionEnd: 164,
  addNewPulseStart: 166,
  zoomOutStart: 224,
  zoomOutArrive: 284,
} as const;
