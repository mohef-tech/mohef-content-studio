import type { WordItem } from '../../lib/motion-craft';
import { JAGONELITI_FPS } from './timeline';

export const JAGONELITI_S3_VO = 'audio/vo/jagoneliti-mendeley-scene3.mp3';
export const JAGONELITI_S3_BGM = 'audio/songs/B25-apple-keynote-pluck.wav';
export const JAGONELITI_S3_VO_SPEECH_END_SEC = 12.57;
export const JAGONELITI_S3_HOLD_END_SEC = 1.0;
export const JAGONELITI_S3_DURATION = Math.ceil(
  (JAGONELITI_S3_VO_SPEECH_END_SEC + JAGONELITI_S3_HOLD_END_SEC) * JAGONELITI_FPS
);

export const JAGONELITI_S3_PHRASES: WordItem[][] = [
  [
    { text: 'Kedua,', startMs: 100, endMs: 680 },
    { text: 'masukkan', startMs: 950, endMs: 1420 },
    { text: 'referensimu.', startMs: 1420, endMs: 2290, role: 'keyword' },
  ],
  [
    { text: 'Klik', startMs: 2950, endMs: 3210 },
    { text: 'Add', startMs: 3210, endMs: 3430, role: 'keyword' },
    { text: 'new,', startMs: 3430, endMs: 3750, role: 'keyword' },
  ],
  [
    { text: 'pilih', startMs: 4030, endMs: 4360 },
    { text: 'Add', startMs: 4360, endMs: 4540, role: 'keyword' },
    { text: 'entry', startMs: 4540, endMs: 4880, role: 'keyword' },
    { text: 'manually,', startMs: 4880, endMs: 5490, role: 'keyword' },
  ],
  [
    { text: 'isi', startMs: 5760, endMs: 5960 },
    { text: 'penulis,', startMs: 5960, endMs: 6550, role: 'keyword' },
    { text: 'tahun,', startMs: 6800, endMs: 7300, role: 'keyword' },
  ],
  [
    { text: 'dan', startMs: 7530, endMs: 7730 },
    { text: 'judulnya,', startMs: 7730, endMs: 8360, role: 'keyword' },
  ],
  [
    { text: 'lalu', startMs: 8540, endMs: 8790 },
    { text: 'klik', startMs: 8790, endMs: 9070 },
    { text: 'Add', startMs: 9070, endMs: 9300, role: 'keyword' },
    { text: 'entry.', startMs: 9300, endMs: 9870, role: 'keyword' },
  ],
  [
    { text: 'Referensimu', startMs: 10540, endMs: 11230, role: 'keyword' },
    { text: 'tersimpan', startMs: 11230, endMs: 11790, role: 'keyword' },
    { text: 'di', startMs: 11790, endMs: 11920 },
    { text: 'library.', startMs: 11920, endMs: 12680, role: 'keyword' },
  ],
];

export const JAGONELITI_S3_BEATS = {
  zoomAddNewStart: 16,
  zoomAddNewArrive: 72,
  clickAddNew: 102,
  dropdownOpen: 105,
  zoomMenuArrive: 132,
  clickManual: 148,
  formOpenStart: 154,
  formZoomOutArrive: 172,
  typeAuthorsStart: 174,
  typeAuthorsEnd: 196,
  typeYearStart: 202,
  typeYearEnd: 218,
  typeTitleStart: 224,
  typeTitleEnd: 252,
  typeJournalStart: 244,
  typeJournalEnd: 264,
  zoomSubmitStart: 256,
  zoomSubmitArrive: 278,
  clickSubmit: 284,
  libraryAdded: 294,
  zoomOutStart: 298,
  zoomOutArrive: 332,
} as const;

export const JAGONELITI_S3_ENTRY = {
  authors: 'Pratama',
  year: '2023',
  title: 'Motivasi Belajar dan Hasil Belajar Siswa',
  journal: 'Jurnal Pendidikan Contoh',
} as const;
