import { loadFont as loadJetBrainsMono } from '@remotion/google-fonts/JetBrainsMono';
import { loadFont as loadPlusJakartaSans } from '@remotion/google-fonts/PlusJakartaSans';
import ep4Durations from '../../../public/audio/vo/ep4/ep4-durations.json';

interface SceneDurationRecord {
  scene: string;
  durationSec: number;
  frames: number;
  wordCount: number;
}

const DURATIONS_LIST = ep4Durations as SceneDurationRecord[];

/**
 * Pola C: Ambil durasi eksak (frame) langsung dari public/audio/vo/ep4/ep4-durations.json
 * agar perubahan panjang VO otomatis memperbarui durasi komposisi.
 */
export const getEp4SceneDuration = (sceneKey: string, fallbackFrames: number): number => {
  const found = DURATIONS_LIST.find((entry) => entry.scene === sceneKey);
  return found ? found.frames : fallbackFrames;
};

export const SERVIS_LAPTOP_FPS = 30;
export const SERVIS_LAPTOP_WIDTH = 1080;
export const SERVIS_LAPTOP_HEIGHT = 1920;

export const SCENE1_DURATION_FRAMES = getEp4SceneDuration('ep4-scene1', 516);
export const SCENE2_DURATION_FRAMES = getEp4SceneDuration('ep4-scene2', 508);
export const SCENE3_DURATION_FRAMES = getEp4SceneDuration('ep4-scene3', 493);
export const SCENE4_DURATION_FRAMES = getEp4SceneDuration('ep4-scene4', 447);
export const SCENE5_DURATION_FRAMES = getEp4SceneDuration('ep4-scene5', 528);
export const SERVIS_LAPTOP_TOTAL_DURATION =
  SCENE1_DURATION_FRAMES +
  SCENE2_DURATION_FRAMES +
  SCENE3_DURATION_FRAMES +
  SCENE4_DURATION_FRAMES +
  SCENE5_DURATION_FRAMES;

const { fontFamily: PLUS_JAKARTA_SANS } = loadPlusJakartaSans('normal', {
  weights: ['500', '600', '700', '800'],
  subsets: ['latin'],
});

const { fontFamily: JETBRAINS_MONO } = loadJetBrainsMono('normal', {
  weights: ['500', '700'],
  subsets: ['latin'],
});

export const SERVIS_FONTS = {
  heading: `${PLUS_JAKARTA_SANS}, 'SF Pro Display', -apple-system, sans-serif`,
  body: `${PLUS_JAKARTA_SANS}, 'SF Pro Text', -apple-system, sans-serif`,
  mono: `${JETBRAINS_MONO}, 'SF Mono', Menlo, monospace`,
} as const;

/** Palet Brand Mohef Tech + aksen pencahayaan ruangan ilustrasi hangat & indikator termal. */
export const MOHEF_COLORS = {
  blue: '#0056D2',
  blueBright: '#2F80FF',
  blueSky: '#60A5FA',
  blueIce: '#BAE6FD',
  darkBlue: '#0A2A35',
  deepSurface: '#071B23',
  workshopWallTop: '#06151C',
  workshopWallMid: '#0A2A35',
  workshopWallGlow: '#123E4F',
  charcoal: '#1F1F1F',
  charcoalSoft: '#2A2F38',
  white: '#FFFFFF',
  offWhite: '#F1F5F9',
  muted: '#94A3B8',
  heatRed: '#EF4444',
  heatOrange: '#F97316',
  heatAmber: '#FBBF24',
  warmLamp: '#FFE099',
  warmWallTop: '#1A1E2B',
  warmWallMid: '#2D2732',
  warmWallGlow: '#4A362B',
  woodTop: '#966541',
  woodEdge: '#6E4528',
  woodShadow: '#462A17',
  healthy: '#22C55E',
} as const;

/**
 * Safe Zone ketat untuk TikTok & Instagram Reels (1080x1920):
 * - Top >= 240px (seluruh teks atas mulai dari top: 255px)
 * - Subtitle aktif di bottom: 260px
 */
export const SERVIS_SAFE_ZONE = {
  topMin: 255,
  subtitleBottom: 260,
  sideX: 68,
  contentWidth: 944,
} as const;

/** Geometri panggung horizontal kontinu (Study Room -> Studio Divider -> Mohef Tech Service Bench). */
export const SCENE1_WORLD = {
  studyZoneX: 0,
  studyZoneWidth: 1180,
  dividerX: 1180,
  dividerWidth: 100,
  benchZoneX: 1280,
  benchZoneWidth: 1080,
  totalWidth: 2360,
  height: 1920,
} as const;

/**
 * Pose kontinuitas laptop & kamera di akhir Scene 1.
 * Scene 2 dapat langsung me-mount <ServiceBenchStage> + <LaptopRig> dengan koordinat persis ini
 * agar sambungan antar-scene mulus tanpa lompatan posisi.
 */
export const SERVICE_BENCH_LAPTOP_POSE = {
  centerX: 540,
  baseY: 1365,
  width: 810,
} as const;

export const LAPTOP_OPEN_CHASSIS_POSE = {
  centerX: 540,
  centerY: 1270,
  width: 700,
  height: 456,
} as const;

export const SCENE3_FINAL_INTERNAL_STATE = {
  dustLevel: 0,
  driveType: 'ssd' as const,
  ramSlot1: '4gb' as const,
  ramSlot2: '8gb' as const,
  pasteState: 'fresh' as const,
  coolGlow: 1,
} as const;

export const STUDY_DESK_LAPTOP_POSE = {
  centerX: 688,
  baseY: 1345,
  width: 500,
} as const;
