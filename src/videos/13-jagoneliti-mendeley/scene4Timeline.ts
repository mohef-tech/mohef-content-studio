import type { WordItem } from '../../lib/motion-craft';
import { JAGONELITI_FPS } from './timeline';

export const JAGONELITI_S4_VO = 'audio/vo/jagoneliti-mendeley-scene4.mp3';
export const JAGONELITI_S4_BGM = 'audio/songs/B25-apple-keynote-pluck.wav';
export const JAGONELITI_S4_VO_SPEECH_END_SEC = 11.97;
export const JAGONELITI_S4_HOLD_END_SEC = 1.76;
export const JAGONELITI_S4_DURATION = Math.ceil(
  (JAGONELITI_S4_VO_SPEECH_END_SEC + JAGONELITI_S4_HOLD_END_SEC) * JAGONELITI_FPS
);

export const JAGONELITI_S4_PHRASES: WordItem[][] = [
  [
    { text: 'Ketiga,', startMs: 100, endMs: 710 },
    { text: 'pasang', startMs: 980, endMs: 1350 },
    { text: 'plugin-nya', startMs: 1350, endMs: 1940, role: 'keyword' },
    { text: 'di', startMs: 1940, endMs: 2100 },
    { text: 'Word.', startMs: 2100, endMs: 2350, role: 'keyword' },
  ],
  [
    { text: 'Di', startMs: 3010, endMs: 3180 },
    { text: 'Reference', startMs: 3180, endMs: 3610, role: 'keyword' },
    { text: 'Manager', startMs: 3610, endMs: 3960, role: 'keyword' },
    { text: 'klik', startMs: 3960, endMs: 4200 },
    { text: 'Tools,', startMs: 4200, endMs: 4600, role: 'keyword' },
  ],
  [
    { text: 'pilih', startMs: 4870, endMs: 5120 },
    { text: 'Install', startMs: 5120, endMs: 5490, role: 'keyword' },
    { text: 'Mendeley', startMs: 5490, endMs: 5790, role: 'keyword' },
    { text: 'Cite', startMs: 5790, endMs: 6170, role: 'keyword' },
    { text: 'for', startMs: 6170, endMs: 6390, role: 'keyword' },
    { text: 'Microsoft', startMs: 6390, endMs: 6960, role: 'keyword' },
    { text: 'Word.', startMs: 6960, endMs: 7170, role: 'keyword' },
  ],
  [
    { text: 'Buka', startMs: 7840, endMs: 8200 },
    { text: 'Word,', startMs: 8200, endMs: 8470, role: 'keyword' },
    { text: 'masuk', startMs: 8780, endMs: 9090 },
    { text: 'tab', startMs: 9090, endMs: 9280 },
    { text: 'References,', startMs: 9280, endMs: 9870, role: 'keyword' },
  ],
  [
    { text: 'lalu', startMs: 10110, endMs: 10340 },
    { text: 'klik', startMs: 10340, endMs: 10630 },
    { text: 'Mendeley', startMs: 10630, endMs: 10950, role: 'keyword' },
    { text: 'Cite.', startMs: 10950, endMs: 11570, role: 'keyword' },
  ],
];

export const JAGONELITI_S4_BEATS = {
  zoomToolsStart: 22,
  zoomToolsArrive: 118,
  clickTools: 134,
  toolsDropdownOpen: 136,
  zoomMenuStart: 140,
  zoomMenuArrive: 168,
  clickInstallCite: 184,
  transitionStart: 218,
  transitionEnd: 242,
  zoomRefTabStart: 244,
  zoomRefTabArrive: 284,
  clickReferences: 295,
  zoomCiteIconStart: 304,
  zoomCiteIconArrive: 330,
  clickMendeleyCite: 342,
  panelOpenStart: 343,
  panelOpenEnd: 362,
  zoomOutStart: 354,
  zoomOutArrive: 382,
} as const;
