import type { WordItem } from '../../lib/motion-craft';
import { JAGONELITI_FPS } from './timeline';

export const JAGONELITI_S6_VO = 'audio/vo/jagoneliti-mendeley-scene6.mp3';
export const JAGONELITI_S6_BGM = 'audio/songs/B25-apple-keynote-pluck.wav';
export const JAGONELITI_S6_VO_SPEECH_END_SEC = 23.75;
export const JAGONELITI_S6_HOLD_END_SEC = 0.9;
export const JAGONELITI_S6_DURATION = Math.ceil(
  (JAGONELITI_S6_VO_SPEECH_END_SEC + JAGONELITI_S6_HOLD_END_SEC) * JAGONELITI_FPS
);

export const JAGONELITI_S6_PHRASES: WordItem[][] = [
  [
    { text: 'Terakhir,', startMs: 100, endMs: 670 },
    { text: 'letakkan', startMs: 900, endMs: 1300 },
    { text: 'kursor', startMs: 1300, endMs: 1670, role: 'keyword' },
  ],
  [
    { text: 'di', startMs: 1670, endMs: 1770 },
    { text: 'bawah', startMs: 1770, endMs: 2020 },
    { text: 'Daftar', startMs: 2020, endMs: 2350, role: 'keyword' },
    { text: 'Pustaka,', startMs: 2350, endMs: 2960, role: 'keyword' },
  ],
  [
    { text: 'klik', startMs: 3230, endMs: 3440 },
    { text: 'More,', startMs: 3440, endMs: 3740, role: 'keyword' },
    { text: 'lalu', startMs: 3980, endMs: 4240 },
    { text: 'Insert', startMs: 4240, endMs: 4730, role: 'keyword' },
    { text: 'Bibliography.', startMs: 4730, endMs: 5580, role: 'keyword' },
  ],
  [
    { text: 'Daftar', startMs: 6240, endMs: 6680, role: 'keyword' },
    { text: 'pustakanya', startMs: 6680, endMs: 7200, role: 'keyword' },
    { text: 'muncul', startMs: 7200, endMs: 7620, role: 'keyword' },
    { text: 'sendiri,', startMs: 7620, endMs: 8170, role: 'keyword' },
  ],
  [
    { text: 'cocok', startMs: 8420, endMs: 8840, role: 'keyword' },
    { text: 'dengan', startMs: 8840, endMs: 9170 },
    { text: 'sitasimu.', startMs: 9170, endMs: 9930, role: 'keyword' },
  ],
  [
    { text: 'Sitasimu', startMs: 10600, endMs: 11230, role: 'keyword' },
    { text: 'masih', startMs: 11230, endMs: 11540 },
    { text: 'manual', startMs: 11540, endMs: 11960, role: 'keyword' },
    { text: 'atau', startMs: 11960, endMs: 12280 },
    { text: 'sudah', startMs: 12280, endMs: 12550 },
    { text: 'otomatis?', startMs: 12550, endMs: 13290, role: 'keyword' },
  ],
  [
    { text: 'Ceritain', startMs: 13960, endMs: 14550, role: 'keyword' },
    { text: 'di', startMs: 14550, endMs: 14690 },
    { text: 'komentar.', startMs: 14690, endMs: 15400, role: 'keyword' },
  ],
  [
    { text: 'Mau', startMs: 16070, endMs: 16370 },
    { text: 'dicekkan?', startMs: 16370, endMs: 17010, role: 'keyword' },
    { text: 'DM', startMs: 17680, endMs: 18100, role: 'keyword' },
    { text: 'atau', startMs: 18100, endMs: 18400 },
    { text: 'WhatsApp', startMs: 18400, endMs: 18850, role: 'keyword' },
    { text: 'JagoNeliti.', startMs: 18850, endMs: 19700, role: 'keyword' },
  ],
  [
    { text: 'Besok', startMs: 20370, endMs: 20800 },
    { text: 'lanjut', startMs: 20800, endMs: 21090 },
    { text: 'Part', startMs: 21090, endMs: 21320 },
    { text: '14,', startMs: 21320, endMs: 22030, role: 'keyword' },
    { text: 'Turnitin', startMs: 22250, endMs: 22790, role: 'keyword' },
    { text: 'dan', startMs: 22790, endMs: 22990 },
    { text: 'parafrase.', startMs: 22990, endMs: 23750, role: 'keyword' },
  ],
];

export const JAGONELITI_S6_BEATS = {
  zoomBibStart: 12,
  zoomBibArrive: 38,
  placeCaret: 42,
  bibHoldEnd: 72,
  panMoreStart: 72,
  panMoreArrive: 96,
  clickMore: 106,
  moreDropdownOpen: 108,
  moreDropdownReady: 116,
  zoomInsertBibStart: 116,
  zoomInsertBibArrive: 136,
  clickInsertBib: 148,
  insertBibHoldEnd: 176,
  panBackBibStart: 176,
  panBackBibArrive: 208,
  bibInsert: 218,
  zoomOutStart: 256,
  zoomOutArrive: 288,
  closingEnter: 318,
  closingCtaEnter: 478,
  closingTeaserEnter: 606,
} as const;
