import rawScene1Words from '../../../public/audio/vo/ep5/ep5-scene1-words.json';
import rawScene2Words from '../../../public/audio/vo/ep5/ep5-scene2-words.json';
import rawScene3Words from '../../../public/audio/vo/ep5/ep5-scene3-words.json';
import rawScene4Words from '../../../public/audio/vo/ep5/ep5-scene4-words.json';
import rawScene5Words from '../../../public/audio/vo/ep5/ep5-scene5-words.json';
import type { WordItem } from '../../lib/motion-craft/KineticWords';
import { KEYBOARD_LCD_FPS } from './constants';

export interface RawWordTiming {
  word: string;
  start: number;
  end: number;
}

export interface TimedWord {
  word: string;
  normalized: string;
  startMs: number;
  endMs: number;
  startFrame: number;
  endFrame: number;
}

export interface SubtitlePhrase {
  id: string;
  words: TimedWord[];
  startMs: number;
  endMs: number;
}

const normalizeWord = (word: string): string =>
  word
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '')
    .trim();

export const secToFrame = (sec: number, fps = KEYBOARD_LCD_FPS): number => Math.round(sec * fps);

export const parseWordTimings = (raw: RawWordTiming[], fps = KEYBOARD_LCD_FPS): TimedWord[] =>
  raw.map((entry) => ({
    word: entry.word,
    normalized: normalizeWord(entry.word),
    startMs: Math.round(entry.start * 1000),
    endMs: Math.round(entry.end * 1000),
    startFrame: secToFrame(entry.start, fps),
    endFrame: secToFrame(entry.end, fps),
  }));

export const findWordFrame = (
  words: TimedWord[],
  target: string,
  edge: 'start' | 'end' = 'start',
  occurrence = 0,
  fallbackFrame = 0
): number => {
  const needle = normalizeWord(target);
  let seen = 0;
  for (const item of words) {
    if (item.normalized === needle) {
      if (seen === occurrence) {
        return edge === 'start' ? item.startFrame : item.endFrame;
      }
      seen += 1;
    }
  }
  return fallbackFrame;
};

export const buildSubtitlePhrases = (
  words: TimedWord[],
  options?: { maxWords?: number; pauseGapSec?: number }
): SubtitlePhrase[] => {
  const maxWords = options?.maxWords ?? 5;
  const pauseGapMs = (options?.pauseGapSec ?? 0.2) * 1000;
  if (words.length === 0) return [];

  const clauses: TimedWord[][] = [];
  let current: TimedWord[] = [words[0]];
  for (let i = 1; i < words.length; i += 1) {
    const gap = words[i].startMs - words[i - 1].endMs;
    const prevEndsSentence = /[.,!?]$/.test(words[i - 1].word);
    if (gap >= pauseGapMs || prevEndsSentence) {
      clauses.push(current);
      current = [words[i]];
    } else {
      current.push(words[i]);
    }
  }
  clauses.push(current);

  const phrases: SubtitlePhrase[] = [];
  for (const clause of clauses) {
    const chunkCount = Math.ceil(clause.length / maxWords);
    let cursor = 0;
    for (let c = 0; c < chunkCount; c += 1) {
      const size = Math.ceil((clause.length - cursor) / (chunkCount - c));
      const slice = clause.slice(cursor, cursor + size);
      cursor += size;
      phrases.push({
        id: `${slice[0].startMs}-${slice[slice.length - 1].endMs}`,
        words: slice,
        startMs: slice[0].startMs,
        endMs: slice[slice.length - 1].endMs,
      });
    }
  }
  return phrases;
};

export const SCENE1_WORDS: TimedWord[] = parseWordTimings(rawScene1Words as RawWordTiming[]);

export const SCENE1_PHRASES: SubtitlePhrase[] = buildSubtitlePhrases(SCENE1_WORDS, {
  maxWords: 5,
  pauseGapSec: 0.2,
});

export const SCENE1_DUCK_WORDS: WordItem[] = SCENE1_WORDS.map((w) => ({
  text: w.word,
  startMs: w.startMs,
  endMs: w.endMs,
}));

const keyboardWord = findWordFrame(SCENE1_WORDS, 'keyboard', 'start', 0, 44);
const ghostWord = findWordFrame(SCENE1_WORDS, 'tiba-tiba', 'start', 0, 56);
const deadKeysWord = findWordFrame(SCENE1_WORDS, 'banyak', 'start', 0, 92);
const deadKeysEnd = findWordFrame(SCENE1_WORDS, 'mati', 'end', 0, 119);
const elsewhereWord = findWordFrame(SCENE1_WORDS, 'di', 'start', 0, 142);
const hurryWord = findWordFrame(SCENE1_WORDS, 'buru-buru', 'start', 0, 185);
const bumpWord = findWordFrame(SCENE1_WORDS, 'kesenggol', 'start', 0, 203);
const yankWord = findWordFrame(SCENE1_WORDS, 'ketarik', 'start', 0, 247);
const fallWord = findWordFrame(SCENE1_WORDS, 'jatuh', 'start', 0, 263);
const screenWord = findWordFrame(SCENE1_WORDS, 'layarnya', 'start', 0, 303);
const stripesWord = findWordFrame(SCENE1_WORDS, 'bergaris', 'start', 0, 322);
const panicWord = findWordFrame(SCENE1_WORDS, 'panik', 'start', 0, 362);
const calmWord = findWordFrame(SCENE1_WORDS, 'tenang', 'start', 0, 407);
const rememberWord = findWordFrame(SCENE1_WORDS, 'ingat', 'start', 0, 441);
const contactWord = findWordFrame(SCENE1_WORDS, 'kontak', 'start', 0, 457);
const photoWord = findWordFrame(SCENE1_WORDS, 'foto', 'start', 0, 502);
const chatWord = findWordFrame(SCENE1_WORDS, 'chat', 'start', 0, 528);

const impact = fallWord + 9;

export const SCENE1_CUES = {
  typingStart: 0,
  pushInStart: keyboardWord - 4,
  ghostStart: ghostWord,
  deadKeysStart: deadKeysWord - 6,
  panicStart: deadKeysEnd - 8,
  panToOffice: elsewhereWord - 6,
  panToOfficeEnd: elsewhereWord + 26,
  hurryStart: hurryWord - 6,
  bumpStart: bumpWord,
  yankStart: yankWord,
  fallStart: fallWord,
  impact,
  dropSfxStart: impact - 21,
  lcdZoomStart: screenWord - 8,
  stripesPeak: stripesWord,
  splitStart: panicWord - 14,
  calmStart: calmWord,
  rememberTop: rememberWord,
  rememberBottom: rememberWord + 8,
  contactPop: contactWord,
  phoneRaiseTop: photoWord - 14,
  phoneRaiseBottom: photoWord - 8,
  shutterTop: photoWord + 6,
  shutterBottom: photoWord + 13,
  chatOpenTop: chatWord - 8,
  chatOpenBottom: chatWord - 3,
  sendTop: chatWord + 2,
  sendBottom: chatWord + 10,
  readTop: chatWord + 30,
  readBottom: chatWord + 36,
} as const;

export const SCENE2_WORDS: TimedWord[] = parseWordTimings(rawScene2Words as RawWordTiming[]);

export const SCENE2_PHRASES: SubtitlePhrase[] = buildSubtitlePhrases(SCENE2_WORDS, {
  maxWords: 5,
  pauseGapSec: 0.22,
});

export const SCENE2_DUCK_WORDS: WordItem[] = SCENE2_WORDS.map((w) => ({
  text: w.word,
  startMs: w.startMs,
  endMs: w.endMs,
}));

const s2AdminWord = findWordFrame(SCENE2_WORDS, 'admin', 'start', 0, 44);
const s2DiarahkanWord = findWordFrame(SCENE2_WORDS, 'diarahkan', 'start', 0, 80);
const s2TokoWord = findWordFrame(SCENE2_WORDS, 'toko', 'start', 0, 127);
const s2DilanjutWord = findWordFrame(SCENE2_WORDS, 'dilanjut', 'start', 0, 210);
const s2Admin2Word = findWordFrame(SCENE2_WORDS, 'admin', 'start', 1, 399);
const s2KonfirmasiWord = findWordFrame(SCENE2_WORDS, 'mengkonfirmasi', 'start', 0, 419);
const s2DisetujuiWord = findWordFrame(SCENE2_WORDS, 'disetujui', 'start', 0, 482);
const s2EksekusiWord = findWordFrame(SCENE2_WORDS, 'eksekusi', 'start', 0, 528);

const s2ToReceptionStart = Math.max(118, s2TokoWord - 3);
const s2ToReceptionEnd = s2ToReceptionStart + 22;
const s2ToBenchStart = Math.max(s2ToReceptionEnd + 64, s2DilanjutWord + 2);
const s2ToBenchEnd = s2ToBenchStart + 22;
const s2ZoomAStart = s2ToBenchEnd + 10;
const s2ZoomAEnd = s2ZoomAStart + 24;
const s2PanAToBStart = s2ZoomAEnd + 56;
const s2PanAToBEnd = s2PanAToBStart + 26;
const s2ToConfirmStart = Math.max(s2PanAToBEnd + 48, s2Admin2Word - 1);
const s2ToConfirmEnd = s2ToConfirmStart + 22;

export const SCENE2_CUES = {
  adminReplyA: 20,
  adminReplyB: Math.max(44, s2AdminWord + 2),
  adminRouteBadge: Math.max(70, s2DiarahkanWord - 6),
  toReceptionStart: s2ToReceptionStart,
  toReceptionEnd: s2ToReceptionEnd,
  unitAStick: s2ToReceptionEnd - 2,
  unitBStick: s2ToReceptionEnd + 6,
  receptionReady: s2ToReceptionEnd + 18,
  toBenchStart: s2ToBenchStart,
  toBenchEnd: s2ToBenchEnd,
  zoomAStart: s2ZoomAStart,
  zoomAEnd: s2ZoomAEnd,
  verdictAFrame: s2ZoomAEnd + 2,
  panAToBStart: s2PanAToBStart,
  panAToBEnd: s2PanAToBEnd,
  verdictBFrame: s2PanAToBEnd + 2,
  toConfirmStart: s2ToConfirmStart,
  toConfirmEnd: s2ToConfirmEnd,
  confirmSendA: Math.max(s2ToConfirmEnd + 4, s2KonfirmasiWord + 5),
  confirmSendB: Math.max(s2ToConfirmEnd + 20, s2KonfirmasiWord + 21),
  approveA: Math.max(s2ToConfirmEnd + 52, s2DisetujuiWord - 8),
  approveB: Math.max(s2ToConfirmEnd + 68, s2DisetujuiWord + 8),
  executeBanner: Math.max(s2ToConfirmEnd + 94, s2EksekusiWord - 12),
} as const;

const SCENE3_FALLBACK_RAW_WORDS: RawWordTiming[] = [
  { word: 'Di', start: 0.21, end: 0.36 },
  { word: 'meja', start: 0.36, end: 0.68 },
  { word: 'servis,', start: 0.68, end: 1.09 },
  { word: 'komponen', start: 1.47, end: 1.83 },
  { word: 'pengganti', start: 1.83, end: 2.19 },
  { word: 'sudah', start: 2.19, end: 2.43 },
  { word: 'siap.', start: 2.43, end: 2.67 },
  { word: 'Laptop', start: 3.74, end: 4.02 },
  { word: 'pertama', start: 4.02, end: 4.38 },
  { word: 'kita', start: 4.38, end: 4.62 },
  { word: 'bongkar', start: 4.62, end: 4.9 },
  { word: 'aman', start: 4.9, end: 5.14 },
  { word: 'dan', start: 5.14, end: 5.3 },
  { word: 'pasang', start: 5.3, end: 5.56 },
  { word: 'keyboard', start: 5.56, end: 5.88 },
  { word: 'tanam', start: 5.88, end: 6.14 },
  { word: 'baru', start: 6.14, end: 6.38 },
  { word: 'original', start: 6.38, end: 6.86 },
  { word: 'yang', start: 6.86, end: 7.04 },
  { word: 'presisi.', start: 7.04, end: 7.41 },
  { word: 'Lanjut', start: 8.36, end: 8.64 },
  { word: 'geser', start: 8.64, end: 8.9 },
  { word: 'ke', start: 8.9, end: 9.02 },
  { word: 'laptop', start: 9.02, end: 9.32 },
  { word: 'kedua,', start: 9.32, end: 9.69 },
  { word: 'setelah', start: 10.05, end: 10.4 },
  { word: 'dibongkar', start: 10.4, end: 10.78 },
  { word: 'dan', start: 10.78, end: 10.92 },
  { word: 'bagian', start: 10.92, end: 11.28 },
  { word: 'layar', start: 11.28, end: 11.54 },
  { word: 'berhasil', start: 11.54, end: 11.9 },
  { word: 'dipisahkan', start: 11.9, end: 12.36 },
  { word: 'dengan', start: 12.36, end: 12.6 },
  { word: 'mobo,', start: 12.6, end: 12.87 },
  { word: 'bezel', start: 13.27, end: 13.55 },
  { word: 'layar', start: 13.55, end: 13.8 },
  { word: 'dibuka', start: 13.8, end: 14.16 },
  { word: 'hati-hati', start: 14.16, end: 14.62 },
  { word: 'tanpa', start: 14.62, end: 14.86 },
  { word: 'lecet,', start: 14.86, end: 15.12 },
  { word: 'lalu', start: 15.49, end: 15.74 },
  { word: 'panel', start: 15.74, end: 16.0 },
  { word: 'LCD', start: 16.0, end: 16.36 },
  { word: 'lama', start: 16.36, end: 16.6 },
  { word: 'kita', start: 16.6, end: 16.82 },
  { word: 'lepas', start: 16.82, end: 17.08 },
  { word: 'ganti', start: 17.08, end: 17.34 },
  { word: 'dengan', start: 17.34, end: 17.58 },
  { word: 'yang', start: 17.58, end: 17.74 },
  { word: 'baru', start: 17.74, end: 17.98 },
  { word: 'ori', start: 17.98, end: 18.22 },
  { word: 'dan', start: 18.22, end: 18.36 },
  { word: 'sesuai', start: 18.36, end: 18.72 },
  { word: 'serial', start: 18.72, end: 19.04 },
  { word: 'number', start: 19.04, end: 19.26 },
  { word: 'tentunya.', start: 19.26, end: 19.52 },
  { word: 'Komponen', start: 20.49, end: 20.86 },
  { word: 'lamanya', start: 20.86, end: 21.22 },
  { word: 'pun', start: 21.22, end: 21.38 },
  { word: 'tetap', start: 21.38, end: 21.64 },
  { word: 'kami', start: 21.64, end: 21.88 },
  { word: 'simpan', start: 21.88, end: 22.18 },
  { word: 'dan', start: 22.18, end: 22.34 },
  { word: 'akan', start: 22.34, end: 22.58 },
  { word: 'kami', start: 22.58, end: 22.82 },
  { word: 'berikan', start: 22.82, end: 23.18 },
  { word: 'ke', start: 23.18, end: 23.3 },
  { word: 'pemilik', start: 23.3, end: 23.66 },
  { word: 'sebagai', start: 23.66, end: 24.02 },
  { word: 'bukti', start: 24.02, end: 24.28 },
  { word: 'penggantian', start: 24.28, end: 24.68 },
  { word: 'yang', start: 24.68, end: 24.8 },
  { word: 'transparan.', start: 24.8, end: 25.05 },
];

const RESOLVED_SCENE3_RAW: RawWordTiming[] =
  (rawScene3Words as RawWordTiming[]).length > 0
    ? (rawScene3Words as RawWordTiming[])
    : SCENE3_FALLBACK_RAW_WORDS;

export const SCENE3_WORDS: TimedWord[] = parseWordTimings(RESOLVED_SCENE3_RAW);

export const SCENE3_PHRASES: SubtitlePhrase[] = buildSubtitlePhrases(SCENE3_WORDS, {
  maxWords: 5,
  pauseGapSec: 0.22,
});

export const SCENE3_DUCK_WORDS: WordItem[] = SCENE3_WORDS.map((w) => ({
  text: w.word,
  startMs: w.startMs,
  endMs: w.endMs,
}));

const s3KomponenWord = findWordFrame(SCENE3_WORDS, 'komponen', 'start', 0, 44);
const s3PertamaWord = findWordFrame(SCENE3_WORDS, 'pertama', 'start', 0, 121);
const s3GeserWord = findWordFrame(SCENE3_WORDS, 'geser', 'start', 0, 259);
const s3BezelWord = findWordFrame(SCENE3_WORDS, 'bezel', 'start', 0, 398);
const s3PanelWord = findWordFrame(SCENE3_WORDS, 'panel', 'start', 0, 472);
const s3SerialWord = findWordFrame(SCENE3_WORDS, 'serial', 'start', 0, 562);
const s3LamanyaWord = findWordFrame(SCENE3_WORDS, 'lamanya', 'start', 0, 626);

const s3ZoomAStart = Math.max(96, s3PertamaWord - 18);
const s3ZoomAEnd = s3ZoomAStart + 22;
const s3PanToBStart = Math.max(s3ZoomAEnd + 124, s3GeserWord - 3);
const s3PanToBEnd = s3PanToBStart + 26;
const s3ZoomOutStart = Math.max(s3PanToBEnd + 310, s3LamanyaWord - 28);
const s3ZoomOutEnd = s3ZoomOutStart + 26;

export const SCENE3_CUES = {
  boxAEnter: Math.max(26, s3KomponenWord - 8),
  boxBEnter: Math.max(40, s3KomponenWord + 6),
  readyPill: Math.max(58, s3KomponenWord + 22),
  zoomAStart: s3ZoomAStart,
  zoomAEnd: s3ZoomAEnd,
  kbCoverOpen: s3ZoomAEnd + 2,
  kbTrimStart: s3ZoomAEnd + 24,
  kbTrimEnd: s3ZoomAEnd + 50,
  kbOldLiftStart: s3ZoomAEnd + 50,
  kbOldLiftEnd: s3ZoomAEnd + 66,
  kbNewSeatStart: s3ZoomAEnd + 66,
  kbNewSeatEnd: s3ZoomAEnd + 82,
  kbSolderStart: s3ZoomAEnd + 84,
  kbSolderEnd: s3ZoomAEnd + 114,
  panToBStart: s3PanToBStart,
  panToBEnd: s3PanToBEnd,
  lcdOpenStart: s3PanToBEnd + 4,
  lcdUnplugFrame: s3PanToBEnd + 34,
  lcdSeparateStart: s3PanToBEnd + 52,
  lcdSeparateEnd: s3PanToBEnd + 86,
  lcdBezelPryStart: Math.max(s3PanToBEnd + 108, s3BezelWord - 6),
  lcdBezelLiftStart: Math.max(s3PanToBEnd + 138, s3BezelWord + 26),
  lcdBezelLiftEnd: Math.max(s3PanToBEnd + 164, s3BezelWord + 52),
  lcdOldRemoveStart: Math.max(s3PanToBEnd + 174, s3PanelWord - 6),
  lcdOldRemoveEnd: Math.max(s3PanToBEnd + 198, s3PanelWord + 18),
  lcdNewSeatStart: Math.max(s3PanToBEnd + 200, s3PanelWord + 20),
  lcdNewSeatEnd: Math.max(s3PanToBEnd + 226, s3PanelWord + 46),
  lcdTapeStart: Math.max(s3PanToBEnd + 230, s3PanelWord + 50),
  lcdTapeEnd: Math.max(s3PanToBEnd + 258, s3PanelWord + 78),
  lcdSerialBadge: Math.max(s3PanToBEnd + 260, s3SerialWord - 20),
  lcdBezelCloseStart: s3ZoomOutStart - 24,
  lcdBezelCloseEnd: s3ZoomOutStart - 2,
  zoomOutStart: s3ZoomOutStart,
  zoomOutEnd: s3ZoomOutEnd,
  oldKbTrayEnter: s3ZoomOutEnd + 2,
  oldLcdTrayEnter: s3ZoomOutEnd + 18,
  transparencyBanner: s3ZoomOutEnd + 54,
} as const;

const SCENE4_FALLBACK_RAW_WORDS: RawWordTiming[] = [
  { word: 'Sebelum', start: 0.2, end: 0.56 },
  { word: 'pemilik', start: 0.56, end: 0.9 },
  { word: 'dikabari,', start: 0.9, end: 1.32 },
  { word: 'kedua', start: 1.74, end: 2.08 },
  { word: 'laptop', start: 2.08, end: 2.38 },
  { word: 'diuji', start: 2.38, end: 2.74 },
  { word: 'satu', start: 2.74, end: 2.98 },
  { word: 'per', start: 2.98, end: 3.12 },
  { word: 'satu.', start: 3.12, end: 3.4 },
  { word: 'Semua', start: 4.39, end: 4.68 },
  { word: 'tombol', start: 4.68, end: 4.94 },
  { word: 'keyboard', start: 4.94, end: 5.26 },
  { word: 'responsif', start: 5.26, end: 5.66 },
  { word: 'dan', start: 5.66, end: 5.8 },
  { word: 'tidak', start: 5.8, end: 6.06 },
  { word: 'menekan', start: 6.06, end: 6.46 },
  { word: 'sendiri,', start: 6.46, end: 6.89 },
  { word: 'tampilan', start: 7.33, end: 7.72 },
  { word: 'LCD', start: 7.72, end: 8.12 },
  { word: 'baru', start: 8.12, end: 8.38 },
  { word: 'jernih', start: 8.38, end: 8.66 },
  { word: 'normal', start: 8.66, end: 8.96 },
  { word: 'dan', start: 8.96, end: 9.1 },
  { word: 'dikalibrasi', start: 9.1, end: 9.74 },
  { word: 'tidak', start: 9.74, end: 10.0 },
  { word: 'lupa', start: 10.0, end: 10.26 },
  { word: 'pasti', start: 10.26, end: 10.56 },
  { word: 'bergaransi.', start: 10.56, end: 11.06 },
  { word: 'Setelah', start: 12.05, end: 12.36 },
  { word: 'semua', start: 12.36, end: 12.64 },
  { word: 'aman,', start: 12.64, end: 12.93 },
  { word: 'teknisi', start: 13.35, end: 13.72 },
  { word: 'konfirmasi', start: 13.72, end: 14.16 },
  { word: 'ke', start: 14.16, end: 14.28 },
  { word: 'admin', start: 14.28, end: 14.56 },
  { word: 'untuk', start: 14.56, end: 14.78 },
  { word: 'mengabari', start: 14.78, end: 15.26 },
  { word: 'bahwa', start: 15.26, end: 15.52 },
  { word: 'laptop', start: 15.52, end: 15.82 },
  { word: 'sudah', start: 15.82, end: 16.08 },
  { word: 'siap', start: 16.08, end: 16.34 },
  { word: 'diambil.', start: 16.34, end: 16.7 },
];

const RESOLVED_SCENE4_RAW: RawWordTiming[] =
  (rawScene4Words as RawWordTiming[]).length > 0
    ? (rawScene4Words as RawWordTiming[])
    : SCENE4_FALLBACK_RAW_WORDS;

export const SCENE4_WORDS: TimedWord[] = parseWordTimings(RESOLVED_SCENE4_RAW);

export const SCENE4_PHRASES: SubtitlePhrase[] = buildSubtitlePhrases(SCENE4_WORDS, {
  maxWords: 5,
  pauseGapSec: 0.22,
});

export const SCENE4_DUCK_WORDS: WordItem[] = SCENE4_WORDS.map((w) => ({
  text: w.word,
  startMs: w.startMs,
  endMs: w.endMs,
}));

const s4SemuaWord = findWordFrame(SCENE4_WORDS, 'semua', 'start', 0, 132);
const s4TampilanWord = findWordFrame(SCENE4_WORDS, 'tampilan', 'start', 0, 220);
const s4BergaransiWord = findWordFrame(SCENE4_WORDS, 'bergaransi', 'start', 0, 317);
const s4SetelahWord = findWordFrame(SCENE4_WORDS, 'setelah', 'start', 0, 361);
const s4TeknisiWord = findWordFrame(SCENE4_WORDS, 'teknisi', 'start', 0, 400);
const s4SiapWord = findWordFrame(SCENE4_WORDS, 'siap', 'start', 0, 482);

const s4ZoomAStart = Math.max(96, s4SemuaWord - 30);
const s4ZoomAEnd = s4ZoomAStart + 22;
const s4PanToBStart = Math.max(s4ZoomAEnd + 82, s4TampilanWord - 8);
const s4PanToBEnd = s4PanToBStart + 24;
const s4ZoomOutStart = Math.max(s4PanToBEnd + 100, s4SetelahWord - 21);
const s4ZoomOutEnd = s4ZoomOutStart + 22;
const s4CrossfadeStart = Math.max(s4ZoomOutEnd + 34, s4TeknisiWord - 2);
const s4CrossfadeEnd = s4CrossfadeStart + 20;

export const SCENE4_CUES = {
  qcIntroPill: 22,
  zoomAStart: s4ZoomAStart,
  zoomAEnd: s4ZoomAEnd,
  kbTestStart: s4ZoomAEnd - 4,
  kbVerdictFrame: Math.max(s4ZoomAEnd + 34, s4SemuaWord + 26),
  panToBStart: s4PanToBStart,
  panToBEnd: s4PanToBEnd,
  lcdTestStart: s4PanToBEnd - 4,
  lcdVerdictFrame: Math.max(s4PanToBEnd + 32, s4BergaransiWord - 48),
  zoomOutStart: s4ZoomOutStart,
  zoomOutEnd: s4ZoomOutEnd,
  lolosQcBanner: s4ZoomOutEnd + 2,
  crossfadeStart: s4CrossfadeStart,
  crossfadeEnd: s4CrossfadeEnd,
  chatOpenFrame: s4CrossfadeEnd - 4,
  adminSendA: s4CrossfadeEnd + 4,
  adminSendB: s4CrossfadeEnd + 18,
  customerReplyA: Math.max(s4CrossfadeEnd + 44, s4SiapWord - 20),
  customerReplyB: Math.max(s4CrossfadeEnd + 58, s4SiapWord - 6),
  readyPickupBanner: Math.max(s4CrossfadeEnd + 74, s4SiapWord + 10),
} as const;

const SCENE5_FALLBACK_RAW_WORDS: RawWordTiming[] = [
  { word: 'Setelah', start: 0.22, end: 0.54 },
  { word: 'keduanya', start: 0.54, end: 0.92 },
  { word: 'sampai,', start: 0.92, end: 1.24 },
  { word: 'kami', start: 1.24, end: 1.46 },
  { word: 'arahkan', start: 1.46, end: 1.76 },
  { word: 'untuk', start: 1.76, end: 1.98 },
  { word: 'cek', start: 1.98, end: 2.18 },
  { word: 'kembali', start: 2.18, end: 2.52 },
  { word: 'biar', start: 2.52, end: 2.74 },
  { word: 'dipastikan', start: 2.74, end: 3.16 },
  { word: 'keluar', start: 3.16, end: 3.44 },
  { word: 'dari', start: 3.44, end: 3.66 },
  { word: 'toko', start: 3.66, end: 3.92 },
  { word: 'kondisi', start: 3.92, end: 4.22 },
  { word: 'sama', start: 4.22, end: 4.46 },
  { word: 'dengan', start: 4.46, end: 4.72 },
  { word: 'yang', start: 4.72, end: 4.92 },
  { word: 'dilaporkan.', start: 4.92, end: 5.44 },
  { word: 'Keduanya', start: 6.41, end: 6.82 },
  { word: 'langsung', start: 6.82, end: 7.12 },
  { word: 'mengambil', start: 7.12, end: 7.48 },
  { word: 'laptopnya', start: 7.48, end: 7.88 },
  { word: 'dan', start: 7.88, end: 8.04 },
  { word: 'kembali', start: 8.04, end: 8.38 },
  { word: 'beraktivitas', start: 8.38, end: 8.98 },
  { word: 'dengan', start: 8.98, end: 9.26 },
  { word: 'lega', start: 9.26, end: 9.54 },
  { word: 'tanpa', start: 9.54, end: 9.84 },
  { word: 'drama.', start: 9.84, end: 10.24 },
  { word: 'Punya', start: 11.24, end: 11.5 },
  { word: 'kendala', start: 11.5, end: 11.84 },
  { word: 'serupa?', start: 11.84, end: 12.23 },
  { word: 'Cek', start: 13.22, end: 13.44 },
  { word: 'awal', start: 13.44, end: 13.7 },
  { word: 'gratis,', start: 13.7, end: 14.09 },
  { word: 'konsultasikan', start: 14.48, end: 15.02 },
  { word: 'kebutuhan', start: 15.02, end: 15.4 },
  { word: 'laptop', start: 15.4, end: 15.72 },
  { word: 'dan', start: 15.72, end: 15.86 },
  { word: 'komputermu', start: 15.86, end: 16.32 },
  { word: 'sekarang', start: 16.32, end: 16.7 },
  { word: 'bersama', start: 16.7, end: 17.08 },
  { word: 'Mohef', start: 17.08, end: 17.38 },
  { word: 'Tech.', start: 17.38, end: 17.68 },
];

const RESOLVED_SCENE5_RAW: RawWordTiming[] =
  (rawScene5Words as RawWordTiming[]).length > 0
    ? (rawScene5Words as RawWordTiming[])
    : SCENE5_FALLBACK_RAW_WORDS;

export const SCENE5_WORDS: TimedWord[] = parseWordTimings(RESOLVED_SCENE5_RAW);

export const SCENE5_PHRASES: SubtitlePhrase[] = buildSubtitlePhrases(SCENE5_WORDS, {
  maxWords: 5,
  pauseGapSec: 0.22,
});

export const SCENE5_DUCK_WORDS: WordItem[] = SCENE5_WORDS.map((w) => ({
  text: w.word,
  startMs: w.startMs,
  endMs: w.endMs,
}));

const s5CekKembaliWord = findWordFrame(SCENE5_WORDS, 'cek', 'start', 0, 59);
const s5DilaporkanEnd = findWordFrame(SCENE5_WORDS, 'dilaporkan', 'end', 0, 163);
const s5Keduanya2Word = findWordFrame(SCENE5_WORDS, 'keduanya', 'start', 1, 192);
const s5LegaWord = findWordFrame(SCENE5_WORDS, 'lega', 'start', 0, 278);
const s5DramaEnd = findWordFrame(SCENE5_WORDS, 'drama', 'end', 0, 307);
const s5PunyaWord = findWordFrame(SCENE5_WORDS, 'punya', 'start', 0, 337);
const s5CekGratisWord = findWordFrame(SCENE5_WORDS, 'cek', 'start', 1, 397);
const s5KonsultasikanWord = findWordFrame(SCENE5_WORDS, 'konsultasikan', 'start', 0, 434);
const s5SekarangWord = findWordFrame(SCENE5_WORDS, 'sekarang', 'start', 0, 490);

const s5ToSplitStart = Math.max(166, s5DilaporkanEnd + 3);
const s5ToSplitEnd = s5ToSplitStart + 24;
const s5ToCtaStart = Math.max(s5ToSplitEnd + 118, s5DramaEnd + 4);
const s5ToCtaEnd = s5ToCtaStart + 24;

export const SCENE5_CUES = {
  customersArrive: 8,
  laptopsHandoverStart: 22,
  oldPartsEnter: Math.max(54, s5CekKembaliWord - 4),
  warrantyCardEnter: 82,
  warrantyStampFrame: 108,
  toSplitStart: s5ToSplitStart,
  toSplitEnd: s5ToSplitEnd,
  studentCheckStart: Math.max(s5ToSplitEnd + 2, s5Keduanya2Word),
  workerCheckStart: Math.max(s5ToSplitEnd + 6, s5Keduanya2Word + 4),
  studentSighFrame: s5ToSplitEnd + 22,
  studentBubbleFrame: s5ToSplitEnd + 30,
  workerSighFrame: Math.min(s5LegaWord - 34, s5ToSplitEnd + 46),
  workerBubbleFrame: Math.min(s5LegaWord - 26, s5ToSplitEnd + 54),
  toCtaStart: s5ToCtaStart,
  toCtaEnd: s5ToCtaEnd,
  ctaHookFrame: Math.max(s5ToCtaEnd - 2, s5PunyaWord - 2),
  cekGratisFrame: Math.max(s5ToCtaEnd + 56, s5CekGratisWord - 3),
  servicesFrame: Math.max(s5ToCtaEnd + 96, s5KonsultasikanWord),
  whatsappFrame: Math.min(s5SekarangWord - 18, Math.max(s5ToCtaEnd + 126, s5KonsultasikanWord + 30)),
} as const;
