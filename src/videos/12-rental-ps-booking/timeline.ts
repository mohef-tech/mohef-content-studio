import { WordItem } from '../../lib/motion-craft';
import { CCTV_FONTS, CCTV_PALETTE, CCTV_SUB_PRESET, Vec3 } from '../09-cctv/timeline';

export { CCTV_FONTS as RENTAL_FONTS, CCTV_PALETTE as RENTAL_PALETTE, CCTV_SUB_PRESET as RENTAL_SUB_PRESET };
export type { Vec3 };

export const RENTAL_PS_FPS = 30;
export const RENTAL_PS_WIDTH = 1080;
export const RENTAL_PS_HEIGHT = 1920;

export const RENTAL_PS_S1_VO = 'audio/vo/rental-ps-booking-scene1.mp3';
export const RENTAL_PS_S1_VO_SEC = 13.152;
export const RENTAL_PS_S1_HOLD_END_SEC = 0.9;
export const RENTAL_PS_S1_DURATION = Math.ceil(
  (RENTAL_PS_S1_VO_SEC + RENTAL_PS_S1_HOLD_END_SEC) * RENTAL_PS_FPS
);

// Exact script: "Delapan unit PS, tiga jalur booking, satu slot diperebutkan. Ada yang bentrok tidak? Kita simulasikan."
export const RENTAL_PS_S1_PHRASES: WordItem[][] = [
  [
    { text: 'Delapan', startMs: 600, endMs: 1119, role: 'keyword' },
    { text: 'unit', startMs: 1119, endMs: 1398, role: 'keyword' },
    { text: 'PS,', startMs: 1398, endMs: 2049, role: 'keyword' },
  ],
  [
    { text: 'tiga', startMs: 3361, endMs: 3706, role: 'keyword' },
    { text: 'jalur', startMs: 3706, endMs: 4052, role: 'keyword' },
    { text: 'booking,', startMs: 4052, endMs: 4677, role: 'keyword' },
  ],
  [
    { text: 'satu', startMs: 5939, endMs: 6298, role: 'keyword' },
    { text: 'slot', startMs: 6298, endMs: 6590, role: 'keyword' },
    { text: 'diperebutkan.', startMs: 6590, endMs: 7468, role: 'keyword' },
  ],
  [
    { text: 'Ada', startMs: 8729, endMs: 9021 },
    { text: 'yang', startMs: 9021, endMs: 9168 },
    { text: 'bentrok', startMs: 9168, endMs: 9500, role: 'keyword' },
    { text: 'tidak?', startMs: 9500, endMs: 10098, role: 'keyword' },
  ],
  [
    { text: 'Kita', startMs: 11610, endMs: 11942 },
    { text: 'simulasikan.', startMs: 11942, endMs: 12926, role: 'keyword' },
  ],
];

export const RENTAL_PS_S1_BEATS = {
  // Shoot 1: Lively night rental room establish & smooth sweep across the 8 glowing PS units
  roomSweepEnd: 62,
  // Smooth curved glide down the aisle arriving cleanly in front of the large wall schedule display
  boardArrive: 100,
  // Hold ~1.3s framing the colorful 30-min schedule + 3 channels (Online, Chat, Datang langsung)
  channelHighlightStart: 100,
  channelHighlightEnd: 152,
  boardHoldEnd: 146,
  // Shoot 3: Smooth push-in closer to the schedule board + contested slot focus
  pushArrive: 178,
  contestedStart: 176,
  contestedEnd: 292,
  pushHoldEnd: 262,
  // Shoot 4: Hero settle on the wall schedule board -> big "Bentrok 0" counter reveals & holds >1.2s
  zeroArrive: 300,
  zeroRevealStart: 302,
  zeroRevealSettled: 314,
  // Final on-screen text during "Kita simulasikan."
  headlineStart: 350,
  headlineSecond: 362,
} as const;

export const RENTAL_PS_S2_VO = 'audio/vo/rental-ps-booking-scene2.mp3';
export const RENTAL_PS_S2_VO_SEC = 16.152;
export const RENTAL_PS_S2_HOLD_END_SEC = 0.9;
export const RENTAL_PS_S2_DURATION = Math.ceil(
  (RENTAL_PS_S2_VO_SEC + RENTAL_PS_S2_HOLD_END_SEC) * RENTAL_PS_FPS
);

// Exact script: "Booking online masuk, booking lewat chat masuk, yang datang langsung juga masuk. Semuanya ketemu di satu kalender yang sama."
export const RENTAL_PS_S2_PHRASES: WordItem[][] = [
  [
    { text: 'Booking', startMs: 700, endMs: 1152, role: 'keyword' },
    { text: 'online', startMs: 1152, endMs: 1498, role: 'keyword' },
    { text: 'masuk,', startMs: 1498, endMs: 2096 },
  ],
  [
    { text: 'booking', startMs: 4650, endMs: 5089, role: 'keyword' },
    { text: 'lewat', startMs: 5089, endMs: 5381 },
    { text: 'chat', startMs: 5381, endMs: 5581, role: 'keyword' },
    { text: 'masuk,', startMs: 5581, endMs: 6179 },
  ],
  [
    { text: 'yang', startMs: 8745, endMs: 8997 },
    { text: 'datang', startMs: 8997, endMs: 9290, role: 'keyword' },
    { text: 'langsung', startMs: 9290, endMs: 9649, role: 'keyword' },
    { text: 'juga', startMs: 9649, endMs: 9888 },
    { text: 'masuk.', startMs: 9888, endMs: 10474 },
  ],
  [
    { text: 'Semuanya', startMs: 12832, endMs: 13377 },
    { text: 'ketemu', startMs: 13377, endMs: 13723 },
    { text: 'di', startMs: 13723, endMs: 13816 },
    { text: 'satu', startMs: 13816, endMs: 14068, role: 'keyword' },
    { text: 'kalender', startMs: 14068, endMs: 14481, role: 'keyword' },
    { text: 'yang', startMs: 14481, endMs: 14640 },
    { text: 'sama.', startMs: 14640, endMs: 15185, role: 'keyword' },
  ],
];

export const RENTAL_PS_S2_BEATS = {
  // Continuity from Scene 1 end ("BENTROK 0" dissolves into open 20:00 slots)
  scene1FadeEnd: 14,
  // Shoot 1: Online booking on customer phone -> thumb tap -> BK-204 -> Slot 1 fills
  s1CamArrive: 26,
  s1PhoneEnter: 12,
  s1FormFillStart: 20,
  s1FormFillEnd: 38,
  s1Tap: 46,
  s1ConfirmStart: 49,
  s1PhoneLowerStart: 72,
  s1PhoneLowerEnd: 88,
  s1CalArrive: 92,
  s1SlotFillStart: 86,
  s1SlotFillEnd: 98,
  s1HoldEnd: 128,
  // Shoot 2: Chat booking on phone -> incoming msg + reply BK-205 -> Slot 2 fills
  s2CamArrive: 154,
  s2PhoneEnter: 140,
  s2Msg1Start: 148,
  s2Msg2Start: 170,
  s2PhoneLowerStart: 196,
  s2PhoneLowerEnd: 212,
  s2CalArrive: 216,
  s2SlotFillStart: 210,
  s2SlotFillEnd: 222,
  s2HoldEnd: 252,
  // Shoot 3a: Cashier desk (Datang langsung) -> tablet click -> BK-206
  s3DeskArrive: 280,
  s3TabletClick: 294,
  s3TabletConfirmStart: 298,
  s3DeskHoldEnd: 328,
  // Shoot 3b: Pullback to full wall calendar -> Slot 3 fills -> 3 colors side-by-side
  s3CalArrive: 362,
  s3SlotFillStart: 348,
  s3SlotFillEnd: 360,
  compareFocusStart: 386,
  compareFocusEnd: 404,
  headlineStart: 416,
  headlineSecond: 430,
} as const;

export const RENTAL_PS_S3_VO = 'audio/vo/rental-ps-booking-scene3.mp3';
export const RENTAL_PS_S3_VO_SEC = 12.864;
export const RENTAL_PS_S3_HOLD_END_SEC = 0.9;
export const RENTAL_PS_S3_DURATION = Math.ceil(
  (RENTAL_PS_S3_VO_SEC + RENTAL_PS_S3_HOLD_END_SEC) * RENTAL_PS_FPS
);

// Exact script: "Yang mencoba mengambil jam yang sama ditolak sistem, tidak bisa bentrok. Yang tidak datang, slotnya dilepas dan bisa diambil orang lain."
export const RENTAL_PS_S3_PHRASES: WordItem[][] = [
  [
    { text: 'Yang', startMs: 602, endMs: 828 },
    { text: 'mencoba', startMs: 828, endMs: 1200 },
    { text: 'mengambil', startMs: 1200, endMs: 1639 },
    { text: 'jam', startMs: 1639, endMs: 1905, role: 'keyword' },
    { text: 'yang', startMs: 1905, endMs: 2078 },
    { text: 'sama', startMs: 2078, endMs: 2397, role: 'keyword' },
    { text: 'ditolak', startMs: 2397, endMs: 2769, role: 'keyword' },
    { text: 'sistem,', startMs: 2769, endMs: 3381, role: 'keyword' },
  ],
  [
    { text: 'tidak', startMs: 4581, endMs: 4913, role: 'keyword' },
    { text: 'bisa', startMs: 4913, endMs: 5166, role: 'keyword' },
    { text: 'bentrok.', startMs: 5166, endMs: 5778, role: 'keyword' },
  ],
  [
    { text: 'Yang', startMs: 7130, endMs: 7449 },
    { text: 'tidak', startMs: 7449, endMs: 7715, role: 'keyword' },
    { text: 'datang,', startMs: 7715, endMs: 8300, role: 'keyword' },
  ],
  [
    { text: 'slotnya', startMs: 9452, endMs: 9904, role: 'keyword' },
    { text: 'dilepas', startMs: 9904, endMs: 10436, role: 'keyword' },
    { text: 'dan', startMs: 10436, endMs: 10595 },
    { text: 'bisa', startMs: 10595, endMs: 10835 },
    { text: 'diambil', startMs: 10835, endMs: 11194, role: 'keyword' },
    { text: 'orang', startMs: 11194, endMs: 11406 },
    { text: 'lain.', startMs: 11406, endMs: 11898, role: 'keyword' },
  ],
];

export const RENTAL_PS_S3_BEATS = {
  // Continuity fade-out of Scene 2 closing callout & headline
  scene2FadeEnd: 14,
  // Shoot 1: Negative test (different customer tries Unit 4 20:00 -> rejected "Slot sudah terisi" -> redirected to glowing 21:00)
  s1CamArrive: 28,
  s1PhoneEnter: 12,
  s1Tap: 62,
  s1RejectStart: 66,
  // ~1.25s hold on rejection before showing glowing next open slot
  s1NextGlowStart: 104,
  s1PhoneLowerStart: 114,
  s1PhoneLowerEnd: 132,
  s1CalArrive: 138,
  s1HoldEnd: 186,
  // Shoot 2: Edge case (Unit 5 DP countdown -> 00:00 -> "Slot dilepas" -> new booking fills slot)
  s2FocusIn: 196,
  s2CamArrive: 216,
  s2CountdownStart: 200,
  s2Tick2: 222,
  s2Tick1: 244,
  s2CountdownEnd: 266,
  // Slot becomes empty with "Slot dilepas" label (~1.8s visible empty state before refill)
  s2ReleaseStart: 268,
  // New customer booking fills Unit 5 20:00 (~2.4s hold on re-filled slot until scene end)
  s2RefillStart: 324,
  s2RefillSettled: 338,
  s2CalSettle: 356,
  headlineStart: 362,
  headlineSecond: 374,
} as const;

export const RENTAL_PS_S4_VO = 'audio/vo/rental-ps-booking-scene4.mp3';
export const RENTAL_PS_S4_VO_SEC = 18.576;
export const RENTAL_PS_S4_HOLD_END_SEC = 0.9;
export const RENTAL_PS_S4_DURATION = Math.ceil(
  (RENTAL_PS_S4_VO_SEC + RENTAL_PS_S4_HOLD_END_SEC) * RENTAL_PS_FPS
);

// Exact script: "Pelanggan datang, waktu mainnya tercatat. Mau tambah durasi bisa, pindah unit bisa, jadwalnya berubah langsung di HP pemilik."
export const RENTAL_PS_S4_PHRASES: WordItem[][] = [
  [
    { text: 'Pelanggan', startMs: 650, endMs: 1169, role: 'keyword' },
    { text: 'datang,', startMs: 1169, endMs: 1780, role: 'keyword' },
  ],
  [
    { text: 'waktu', startMs: 3536, endMs: 3935, role: 'keyword' },
    { text: 'mainnya', startMs: 3935, endMs: 4387, role: 'keyword' },
    { text: 'tercatat.', startMs: 4387, endMs: 5132, role: 'keyword' },
  ],
  [
    { text: 'Mau', startMs: 7678, endMs: 7997 },
    { text: 'tambah', startMs: 7997, endMs: 8343, role: 'keyword' },
    { text: 'durasi', startMs: 8343, endMs: 8702, role: 'keyword' },
    { text: 'bisa,', startMs: 8702, endMs: 9274 },
  ],
  [
    { text: 'pindah', startMs: 11170, endMs: 11582, role: 'keyword' },
    { text: 'unit', startMs: 11582, endMs: 11862, role: 'keyword' },
    { text: 'bisa,', startMs: 11862, endMs: 12447 },
  ],
  [
    { text: 'jadwalnya', startMs: 14852, endMs: 15503, role: 'keyword' },
    { text: 'berubah', startMs: 15503, endMs: 15862, role: 'keyword' },
    { text: 'langsung', startMs: 15862, endMs: 16248, role: 'keyword' },
    { text: 'di', startMs: 16248, endMs: 16341 },
    { text: 'HP', startMs: 16341, endMs: 16580, role: 'keyword' },
    { text: 'pemilik.', startMs: 16580, endMs: 17205, role: 'keyword' },
  ],
];

export const RENTAL_PS_S4_BEATS = {
  // Continuity fade-out of Scene 3 closing headline & right callout
  scene3FadeEnd: 14,
  // Shoot 1: Cashier desk -> click "Mulai Main" -> calendar records play time -> Unit 5 TV turns on -> ~1s hold
  s1DeskArrive: 28,
  s1TabletClick: 48,
  s1PlayStart: 52,
  s1DeskHoldEnd: 74,
  s1CalArrive: 98,
  s1CalHoldEnd: 122,
  s1UnitArrive: 156,
  s1TvOnStart: 146,
  s1TvOnEnd: 162,
  s1HoldEnd: 196,
  // Shoot 2: Back to calendar -> Tambah durasi (+1 Jam) -> Pindah unit (Unit 5 -> Unit 4) -> ~1s hold
  s2CalArrive: 226,
  s2FocusIn: 228,
  s2ExtendStart: 238,
  s2ExtendEnd: 274,
  s2ExtendHoldEnd: 320,
  s2MoveStart: 326,
  s2MoveEnd: 362,
  s2HoldEnd: 400,
  // Shoot 3: POV hand holding owner's HP -> thumb taps "Jadwal Malam Ini" -> instant update without reload -> ~1s+ hold
  s3PhoneEnter: 414,
  s3CamArrive: 432,
  s3Tap: 452,
  s3InstantShowStart: 456,
  s3InstantShowEnd: 468,
  headlineStart: 518,
  headlineSecond: 530,
} as const;

export const RENTAL_PS_S5_VO = 'audio/vo/rental-ps-booking-scene5.mp3';
export const RENTAL_PS_S5_VO_SEC = 19.416;
export const RENTAL_PS_S5_HOLD_END_SEC = 0.9;
export const RENTAL_PS_S5_DURATION = Math.ceil(
  (RENTAL_PS_S5_VO_SEC + RENTAL_PS_S5_HOLD_END_SEC) * RENTAL_PS_FPS
);

// Exact script: "Hasilnya nol bentrok. Kekurangannya, multi-cabang masih rencana, belum jadi. Rentalmu masih catat booking di buku atau sudah pakai sistem? Tulis di komentar. Konsultasi dulu gratis, bersama Mohef Tech."
export const RENTAL_PS_S5_PHRASES: WordItem[][] = [
  [
    { text: 'Hasilnya', startMs: 1700, endMs: 2325 },
    { text: 'nol', startMs: 2325, endMs: 2538, role: 'keyword' },
    { text: 'bentrok.', startMs: 2538, endMs: 3123, role: 'keyword' },
  ],
  [
    { text: 'Kekurangannya,', startMs: 4402, endMs: 5346 },
    { text: 'multi-cabang', startMs: 5665, endMs: 6330, role: 'keyword' },
    { text: 'masih', startMs: 6330, endMs: 6596 },
    { text: 'rencana,', startMs: 6596, endMs: 7274, role: 'keyword' },
    { text: 'belum', startMs: 7487, endMs: 7832 },
    { text: 'jadi.', startMs: 7832, endMs: 8378, role: 'keyword' },
  ],
  [
    { text: 'Rentalmu', startMs: 9801, endMs: 10319, role: 'keyword' },
    { text: 'masih', startMs: 10319, endMs: 10585 },
    { text: 'catat', startMs: 10585, endMs: 10851 },
    { text: 'booking', startMs: 10851, endMs: 11144, role: 'keyword' },
    { text: 'di', startMs: 11144, endMs: 11224 },
    { text: 'buku', startMs: 11224, endMs: 11529, role: 'keyword' },
    { text: 'atau', startMs: 11530, endMs: 11702 },
    { text: 'sudah', startMs: 11702, endMs: 11942 },
    { text: 'pakai', startMs: 11942, endMs: 12168 },
    { text: 'sistem?', startMs: 12168, endMs: 12726, role: 'keyword' },
  ],
  [
    { text: 'Tulis', startMs: 13601, endMs: 14026, role: 'keyword' },
    { text: 'di', startMs: 14026, endMs: 14119 },
    { text: 'komentar.', startMs: 14119, endMs: 14837, role: 'keyword' },
  ],
  [
    { text: 'Konsultasi', startMs: 16102, endMs: 16753, role: 'keyword' },
    { text: 'dulu', startMs: 16753, endMs: 16953 },
    { text: 'gratis,', startMs: 16953, endMs: 17604, role: 'keyword' },
    { text: 'bersama', startMs: 17830, endMs: 18282 },
    { text: 'Mohef', startMs: 18282, endMs: 18628, role: 'keyword' },
    { text: 'Tech.', startMs: 18628, endMs: 19080, role: 'keyword' },
  ],
];

export const RENTAL_PS_S5_BEATS = {
  // Smooth exit of Scene 4 headline & owner phone lowering
  scene4FadeEnd: 14,
  phoneLowerStart: 6,
  phoneLowerEnd: 26,
  // Shoot 1: Pull back into wide 8-unit night rental room + packed calendar (~1s hold)
  roomWideArrive: 48,
  roomWideHoldEnd: 74,
  // Shoot 2: Scoreboard simulation overlay while camera glides toward calendar & right booths
  scoreCardIn: 68,
  scoreRow1In: 74,
  scoreRow2In: 96,
  scoreRow3In: 148,
  calAngleArrive: 152,
  scoreCardOut: 276,
  // Shoot 3: Interaction question poll card (~1s hold after "Tulis di komentar")
  cardIn: 288,
  optBook: 334,
  optSystem: 360,
  commentCue: 408,
  roomOppositeArrive: 380,
  cardOut: 468,
  // Shoot 4: Original Mohef Tech End Card
  endCardStart: 476,
  endCardSettled: 492,
} as const;

export const RENTAL_PS_FULL_BGM = 'audio/songs/B09-minimal-tech-pulse.wav';
export const RENTAL_PS_FULL_DURATION =
  RENTAL_PS_S1_DURATION +
  RENTAL_PS_S2_DURATION +
  RENTAL_PS_S3_DURATION +
  RENTAL_PS_S4_DURATION +
  RENTAL_PS_S5_DURATION;
