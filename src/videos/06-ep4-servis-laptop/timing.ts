import rawScene1Words from '../../../public/audio/vo/ep4/ep4-scene1-words.json';
import rawScene2Words from '../../../public/audio/vo/ep4/ep4-scene2-words.json';
import rawScene3Words from '../../../public/audio/vo/ep4/ep4-scene3-words.json';
import rawScene4Words from '../../../public/audio/vo/ep4/ep4-scene4-words.json';
import rawScene5Words from '../../../public/audio/vo/ep4/ep4-scene5-words.json';
import { SERVIS_LAPTOP_FPS } from './constants';

export interface RawWordTiming {
  word: string;
  start: number;
  end: number;
}

export interface TimedWord {
  word: string;
  normalized: string;
  startSec: number;
  endSec: number;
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

export const secToFrame = (sec: number, fps = SERVIS_LAPTOP_FPS): number =>
  Math.round(sec * fps);

export const parseWordTimings = (
  raw: RawWordTiming[],
  fps = SERVIS_LAPTOP_FPS
): TimedWord[] =>
  raw.map((entry) => ({
    word: entry.word,
    normalized: normalizeWord(entry.word),
    startSec: entry.start,
    endSec: entry.end,
    startMs: Math.round(entry.start * 1000),
    endMs: Math.round(entry.end * 1000),
    startFrame: secToFrame(entry.start, fps),
    endFrame: secToFrame(entry.end, fps),
  }));

/**
 * Cari nomor frame dari kata tertentu pada timestamp JSON (dinamis mengikuti perubahan tempo VO).
 */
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

/**
 * Cari nomor frame dari frasa berurutan (mis. ["di", "Mohef", "Tech"]) di timestamp JSON.
 */
export const findPhraseFrame = (
  words: TimedWord[],
  phrase: string[],
  edge: 'start' | 'end' = 'start',
  fallbackFrame = 0
): number => {
  const needles = phrase.map(normalizeWord);
  if (needles.length === 0) return fallbackFrame;

  for (let i = 0; i <= words.length - needles.length; i += 1) {
    let matched = true;
    for (let j = 0; j < needles.length; j += 1) {
      if (words[i + j].normalized !== needles[j]) {
        matched = false;
        break;
      }
    }
    if (matched) {
      const targetWord = edge === 'start' ? words[i] : words[i + needles.length - 1];
      return edge === 'start' ? targetWord.startFrame : targetWord.endFrame;
    }
  }
  return fallbackFrame;
};

/**
 * Kelompokkan kata dari JSON timestamp menjadi frasa subtitle pendek (3-5 kata)
 * mengikuti jeda napas alami pembicara tanpa meninggalkan satu kata yatim.
 */
export const buildSubtitlePhrases = (
  words: TimedWord[],
  options?: { maxWords?: number; pauseGapSec?: number }
): SubtitlePhrase[] => {
  const maxWords = options?.maxWords ?? 5;
  const pauseGapSec = options?.pauseGapSec ?? 0.18;

  if (words.length === 0) return [];

  // 1. Pisah klausa berdasarkan jeda hening alami antar kata
  const clauses: TimedWord[][] = [];
  let currentClause: TimedWord[] = [words[0]];

  for (let i = 1; i < words.length; i += 1) {
    const gap = words[i].startSec - words[i - 1].endSec;
    if (gap >= pauseGapSec) {
      clauses.push(currentClause);
      currentClause = [words[i]];
    } else {
      currentClause.push(words[i]);
    }
  }
  clauses.push(currentClause);

  // 2. Bagi klausa panjang secara seimbang agar maksimal maxWords per frasa
  const phrases: SubtitlePhrase[] = [];
  for (const clause of clauses) {
    if (clause.length <= maxWords) {
      phrases.push({
        id: `${clause[0].startMs}-${clause[clause.length - 1].endMs}`,
        words: clause,
        startMs: clause[0].startMs,
        endMs: clause[clause.length - 1].endMs,
      });
      continue;
    }

    const chunkCount = Math.ceil(clause.length / maxWords);
    let cursor = 0;
    for (let c = 0; c < chunkCount; c += 1) {
      const remainingWords = clause.length - cursor;
      const remainingChunks = chunkCount - c;
      const size = Math.ceil(remainingWords / remainingChunks);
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

export const SCENE1_WORDS: TimedWord[] = parseWordTimings(
  rawScene1Words as RawWordTiming[],
  SERVIS_LAPTOP_FPS
);

export const SCENE1_PHRASES: SubtitlePhrase[] = buildSubtitlePhrases(SCENE1_WORDS, {
  maxWords: 5,
  pauseGapSec: 0.18,
});

/**
 * Seluruh pemicu animasi Scene 1 diikat langsung ke kata/frasa di ep4-scene1-words.json.
 * Tidak ada nomor frame tebakan statis.
 */
export const SCENE1_CUES = {
  introStart: findWordFrame(SCENE1_WORDS, 'Laptop', 'start', 0, 3),
  loadingStart: findWordFrame(SCENE1_WORDS, 'loading-nya', 'start', 0, 42),
  loadingPeak: findWordFrame(SCENE1_WORDS, 'banget', 'start', 0, 63),
  fanStart: findWordFrame(SCENE1_WORDS, 'kipas', 'start', 0, 85),
  fanPeak: findWordFrame(SCENE1_WORDS, 'berisik', 'start', 0, 93),
  heatStart: findWordFrame(SCENE1_WORDS, 'cepat', 'start', 0, 118),
  heatPeak: findWordFrame(SCENE1_WORDS, 'panas', 'start', 0, 125),
  heatHoldEnd: findWordFrame(SCENE1_WORDS, 'panas', 'end', 0, 141),
  reassureStart: findWordFrame(SCENE1_WORDS, 'Jangan', 'start', 0, 165),
  careStart: findWordFrame(SCENE1_WORDS, 'perawatan', 'start', 0, 247),
  transitionStart: findPhraseFrame(SCENE1_WORDS, ['di', 'Mohef', 'Tech'], 'start', 280),
  mohefWordEnd: findPhraseFrame(SCENE1_WORDS, ['di', 'Mohef', 'Tech'], 'end', 303),
  benchSettle: findPhraseFrame(SCENE1_WORDS, ['kami', 'cek'], 'start', 336),
  checkAllStart: findWordFrame(SCENE1_WORDS, 'cek', 'start', 0, 342),
  checkAllEnd: findWordFrame(SCENE1_WORDS, 'menyeluruh', 'end', 0, 382),
  cpuScanStart: findPhraseFrame(SCENE1_WORDS, ['suhu', 'prosesor'], 'start', 401),
  cpuScanEnd: findWordFrame(SCENE1_WORDS, 'prosesor', 'end', 0, 422),
  storageScanStart: findPhraseFrame(SCENE1_WORDS, ['kesehatan', 'penyimpanan'], 'start', 430),
  storageScanEnd: findWordFrame(SCENE1_WORDS, 'penyimpanan', 'end', 0, 464),
} as const;

export const SCENE2_WORDS: TimedWord[] = parseWordTimings(
  rawScene2Words as RawWordTiming[],
  SERVIS_LAPTOP_FPS
);

export const SCENE2_PHRASES: SubtitlePhrase[] = buildSubtitlePhrases(SCENE2_WORDS, {
  maxWords: 5,
  pauseGapSec: 0.18,
});

export const SCENE2_CUES = {
  cekStart: findWordFrame(SCENE2_WORDS, 'Dimulai', 'start', 0, 3),
  cekSistemStart: findPhraseFrame(SCENE2_WORDS, ['cek', 'sistemnya'], 'start', 19),
  cekSistemEnd: findWordFrame(SCENE2_WORDS, 'dulu', 'end', 0, 47),
  hddStart: findWordFrame(SCENE2_WORDS, 'HDD', 'start', 0, 87),
  hddEnd: findWordFrame(SCENE2_WORDS, 'HDD', 'end', 0, 105),
  lemotStart: findWordFrame(SCENE2_WORDS, 'lemot', 'start', 0, 124),
  nggakMampuEnd: findWordFrame(SCENE2_WORDS, 'mampu', 'end', 0, 173),
  ramSectionStart: findWordFrame(SCENE2_WORDS, 'Ditambah', 'start', 0, 197),
  ramWordStart: findWordFrame(SCENE2_WORDS, 'RAM', 'start', 0, 220),
  ram4gbStart: findWordFrame(SCENE2_WORDS, '4 GB', 'start', 0, 232),
  ram4gbEnd: findWordFrame(SCENE2_WORDS, '4 GB', 'end', 0, 258),
  yawnStart: findPhraseFrame(SCENE2_WORDS, ['ya', 'ngantuk'], 'start', 282),
  yawnPeak: findWordFrame(SCENE2_WORDS, 'ngantuk', 'start', 0, 289),
  yawnEnd: findWordFrame(SCENE2_WORDS, 'ngantuk', 'end', 0, 307),
  solusinyaStart: findWordFrame(SCENE2_WORDS, 'Solusinya', 'start', 0, 332),
  solusinyaEnd: findWordFrame(SCENE2_WORDS, 'Solusinya', 'end', 0, 355),
  upgradeStart: findWordFrame(SCENE2_WORDS, 'upgrade', 'start', 0, 370),
  ssdStart: findWordFrame(SCENE2_WORDS, 'SSD', 'start', 0, 382),
  tambahRamStart: findPhraseFrame(SCENE2_WORDS, ['tambah', 'RAM'], 'start', 401),
  kebutuhanStart: findWordFrame(SCENE2_WORDS, 'kebutuhan', 'start', 0, 431),
  voEnd: findWordFrame(SCENE2_WORDS, 'kamu', 'end', 0, 457),
} as const;

export const SCENE3_WORDS: TimedWord[] = parseWordTimings(
  rawScene3Words as RawWordTiming[],
  SERVIS_LAPTOP_FPS
);

export const SCENE3_PHRASES: SubtitlePhrase[] = buildSubtitlePhrases(SCENE3_WORDS, {
  maxWords: 5,
  pauseGapSec: 0.18,
});

export const SCENE3_CUES = {
  start: findWordFrame(SCENE3_WORDS, 'Karena', 'start', 0, 3),
  dibongkarStart: findWordFrame(SCENE3_WORDS, 'dibongkar', 'start', 0, 17),
  cekFisikEnd: findWordFrame(SCENE3_WORDS, 'fisik', 'end', 0, 54),
  bersihinStart: findWordFrame(SCENE3_WORDS, 'bersihin', 'start', 0, 81),
  kipasDebuStart: findWordFrame(SCENE3_WORDS, 'kipas', 'start', 0, 92),
  debuEnd: findWordFrame(SCENE3_WORDS, 'debu', 'end', 0, 145),
  dilanjutStart: findWordFrame(SCENE3_WORDS, 'dilanjut', 'start', 0, 154),
  thermalPastaStart: findPhraseFrame(SCENE3_WORDS, ['thermal', 'pasta'], 'start', 167),
  digantiEnd: findWordFrame(SCENE3_WORDS, 'diganti', 'end', 0, 237),
  repastaStart: findPhraseFrame(SCENE3_WORDS, ['kita', 'repasta'], 'start', 265),
  repastaEnd: findWordFrame(SCENE3_WORDS, 'baru', 'end', 1, 294),
  hasilnyaStart: findWordFrame(SCENE3_WORDS, 'Hasilnya', 'start', 0, 319),
  hasilnyaEnd: findWordFrame(SCENE3_WORDS, 'Hasilnya', 'end', 0, 343),
  kipasSilentStart: findWordFrame(SCENE3_WORDS, 'Kipas', 'start', 1, 368),
  berisikEnd: findWordFrame(SCENE3_WORDS, 'berisik', 'end', 0, 397),
  suhuDinginStart: findPhraseFrame(SCENE3_WORDS, ['suhu', 'langsung', 'dingin'], 'start', 409),
  dinginEnd: findWordFrame(SCENE3_WORDS, 'dingin', 'end', 0, 440),
} as const;

export const SCENE4_WORDS: TimedWord[] = parseWordTimings(
  rawScene4Words as RawWordTiming[],
  SERVIS_LAPTOP_FPS
);

export const SCENE4_PHRASES: SubtitlePhrase[] = buildSubtitlePhrases(SCENE4_WORDS, {
  maxWords: 5,
  pauseGapSec: 0.18,
});

export const SCENE4_CUES = {
  start: findWordFrame(SCENE4_WORDS, 'Biar', 'start', 0, 3),
  freshStart: findWordFrame(SCENE4_WORDS, 'fresh', 'start', 0, 20),
  ngacirEnd: findWordFrame(SCENE4_WORDS, 'ngacir', 'end', 0, 65),
  installStart: findPhraseFrame(SCENE4_WORDS, ['install', 'ulang'], 'start', 79),
  backupStart: findPhraseFrame(SCENE4_WORDS, ['backup', 'data'], 'start', 101),
  sebelumnyaEnd: findWordFrame(SCENE4_WORDS, 'sebelumnya', 'end', 0, 134),
  amanStart: findWordFrame(SCENE4_WORDS, 'aman', 'start', 0, 176),
  hilangEnd: findWordFrame(SCENE4_WORDS, 'hilang', 'end', 0, 223),
  diKitaStart: findPhraseFrame(SCENE4_WORDS, ['Di', 'kita'], 'start', 248),
  requestStart: findWordFrame(SCENE4_WORDS, 'request', 'start', 0, 293),
  aplikasiStart: findWordFrame(SCENE4_WORDS, 'aplikasi', 'start', 0, 321),
  butuhinEnd: findWordFrame(SCENE4_WORDS, 'butuhin', 'end', 0, 369),
  gratisStart: findWordFrame(SCENE4_WORDS, 'gratis', 'start', 0, 378),
  gratisEnd: findWordFrame(SCENE4_WORDS, 'gratis', 'end', 0, 395),
} as const;

export const SCENE5_WORDS: TimedWord[] = parseWordTimings(
  rawScene5Words as RawWordTiming[],
  SERVIS_LAPTOP_FPS
);

export const SCENE5_PHRASES: SubtitlePhrase[] = buildSubtitlePhrases(SCENE5_WORDS, {
  maxWords: 5,
  pauseGapSec: 0.18,
});

export const SCENE5_CUES = {
  start: findWordFrame(SCENE5_WORDS, 'Sebelum', 'start', 0, 3),
  diserahkanEnd: findWordFrame(SCENE5_WORDS, 'diserahkan', 'end', 0, 33),
  cekUjiStart: findPhraseFrame(SCENE5_WORDS, ['cek', 'dan', 'uji'], 'start', 59),
  ujiEnd: findWordFrame(SCENE5_WORDS, 'uji', 'end', 0, 83),
  normalStart: findWordFrame(SCENE5_WORDS, 'normal', 'start', 0, 119),
  amanEnd: findWordFrame(SCENE5_WORDS, 'aman', 'end', 0, 147),
  dibarengiStart: findWordFrame(SCENE5_WORDS, 'dibarengi', 'start', 0, 154),
  garansiStart: findWordFrame(SCENE5_WORDS, 'garansi', 'start', 0, 168),
  tentunyaEnd: findWordFrame(SCENE5_WORDS, 'tentunya', 'end', 0, 196),
  jadiStart: findWordFrame(SCENE5_WORDS, 'Jadi', 'start', 0, 220),
  bermasalahEnd: findWordFrame(SCENE5_WORDS, 'bermasalah', 'end', 0, 284),
  bawaStart: findPhraseFrame(SCENE5_WORDS, ['Bawa', 'ke', 'sini'], 'start', 308),
  cekGratisStart: findPhraseFrame(SCENE5_WORDS, ['kami', 'cek', 'gratis'], 'start', 340),
  gratisWordStart: findWordFrame(SCENE5_WORDS, 'gratis', 'start', 0, 351),
  gratisWordEnd: findWordFrame(SCENE5_WORDS, 'gratis', 'end', 0, 368),
  konsultasikanStart: findWordFrame(SCENE5_WORDS, 'Konsultasikan', 'start', 0, 392),
  sekarangStart: findWordFrame(SCENE5_WORDS, 'sekarang', 'start', 0, 431),
  mohefTechStart: findPhraseFrame(SCENE5_WORDS, ['Mohef', 'Tech'], 'start', 454),
  mohefTechEnd: findWordFrame(SCENE5_WORDS, 'Tech', 'end', 0, 476),
} as const;
