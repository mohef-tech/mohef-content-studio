import { FPS, HEIGHT, WIDTH } from './theme';

export const LINMOH_FPS = FPS;
export const LINMOH_WIDTH = WIDTH;
export const LINMOH_HEIGHT = HEIGHT;

/**
 * Durasi setiap scene disinkronkan langsung ke akhir ucapan VO (lastWordEndMs)
 * ditambah napas alami singkat (tanpa memotong audio VO) dan hold end card di Scene 6.
 */
export const LINMOH_DURATIONS = {
  s1: 99,  // VO speech 2.94s -> 3.30s
  s2: 201, // VO speech 6.31s -> 6.70s
  s3: 231, // VO speech 7.29s -> 7.70s
  s4: 227, // VO speech 7.10s -> 7.57s
  s5: 266, // VO speech 8.44s -> 8.87s
  s6: 288, // VO speech 8.43s -> 9.60s (end card ditahan ~1.17s setelah VO selesai)
} as const;

export const LINMOH_OVERLAP = 8;

const ORDER = [
  LINMOH_DURATIONS.s1,
  LINMOH_DURATIONS.s2,
  LINMOH_DURATIONS.s3,
  LINMOH_DURATIONS.s4,
  LINMOH_DURATIONS.s5,
  LINMOH_DURATIONS.s6,
];

export const LINMOH_STARTS = ORDER.reduce<number[]>((acc, _, idx) => {
  if (idx === 0) return [0];
  return [...acc, acc[idx - 1] + ORDER[idx - 1] - LINMOH_OVERLAP];
}, []);

export const LINMOH_FULL_DURATION =
  LINMOH_STARTS[LINMOH_STARTS.length - 1] + ORDER[ORDER.length - 1];

export const LINMOH_VO = {
  s1: 'audio/vo/linmoh-scene1.mp3',
  s2: 'audio/vo/linmoh-scene2.mp3',
  s3: 'audio/vo/linmoh-scene3.mp3',
  s4: 'audio/vo/linmoh-scene4.mp3',
  s5: 'audio/vo/linmoh-scene5.mp3',
  s6: 'audio/vo/linmoh-scene6.mp3',
} as const;
