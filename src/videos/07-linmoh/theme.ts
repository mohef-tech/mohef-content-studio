import { MotionStylePreset, STYLES_CATALOG } from '../../lib/motion-craft';

export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;

/**
 * Area aman vertikal:
 * x: 80..920 (lebar 840px, memberi ruang tombol kanan platform)
 * y: 260..1520 (tinggi 1260px, jauh dari overlay atas & bawah)
 */
export const SAFE = {
  left: 80,
  top: 260,
  width: 840,
  height: 1260,
  right: 920,
  bottom: 1520,
} as const;

export const LINMOH_PALETTE = {
  navyBg: '#091326',
  navyDeep: '#070F1F',
  navySurface: '#101F3B',
  navyElevated: '#16294B',
  navyBorder: '#243C68',
  navyBorderStrong: '#335289',
  white: '#FFFFFF',
  offWhite: '#F1F5F9',
  textMuted: '#9FB3D1',
  textSubtle: '#6E85A8',
  orange: '#F97316',
  orangeBright: '#FB923C',
  orangeSoft: 'rgba(249, 115, 22, 0.16)',
  orangeBorder: 'rgba(249, 115, 22, 0.45)',
  success: '#22C55E',
  successSoft: 'rgba(34, 197, 94, 0.16)',
  strike: '#F87171',
} as const;

export const LINMOH_FONTS = {
  heading: "Inter, 'SF Pro Display', 'Avenir Next', -apple-system, BlinkMacSystemFont, sans-serif",
  body: "Inter, 'SF Pro Text', 'Avenir Next', -apple-system, BlinkMacSystemFont, sans-serif",
  mono: "'JetBrains Mono', 'SF Mono', Menlo, monospace",
} as const;

export const LINMOH_BG_PRESET: MotionStylePreset = {
  ...STYLES_CATALOG[1],
  palette: {
    bg: LINMOH_PALETTE.navyBg,
    surface: LINMOH_PALETTE.navySurface,
    ink: '#3B598C',
    muted: '#243C68',
    accent: LINMOH_PALETTE.orange,
    accentSecondary: '#38BDF8',
  },
  typography: {
    heading: LINMOH_FONTS.heading,
    body: LINMOH_FONTS.body,
    mono: LINMOH_FONTS.mono,
    headingWeight: 800,
    uppercaseHeading: false,
  },
  shape: {
    ...STYLES_CATALOG[1].shape,
    bgPattern: 'editorial-grid',
    borderRadius: 20,
    strokeWidth: 1.5,
  },
};

export const BGM_PATH = 'audio/songs/B09-minimal-tech-pulse.wav';
