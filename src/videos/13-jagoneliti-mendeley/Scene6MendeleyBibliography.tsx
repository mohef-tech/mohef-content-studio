import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { BrandLogo, CameraRig, SfxCue } from '../../lib/motion-craft';
import { JagoNelitiSubtitleBox } from './components/JagoNelitiSubtitleBox';
import { WordBibliographyScreen } from './components/WordBibliographyScreen';
import {
  JAGONELITI_S6_BEATS as B,
  JAGONELITI_S6_BGM,
  JAGONELITI_S6_DURATION,
  JAGONELITI_S6_PHRASES,
  JAGONELITI_S6_VO,
} from './scene6Timeline';
import { JAGONELITI_FONTS as F, JAGONELITI_PALETTE as P } from './timeline';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

const SCENE6_CAMERA_WAYPOINTS: [number, number, number, number, number][] = [
  [0, 1.0, 0, 0, 0],
  [B.zoomBibStart, 1.0, 0, 0, 0],
  [B.zoomBibArrive, 1.9, -110, -628, 0],
  [B.bibHoldEnd, 1.9, -110, -628, 0],
  [B.panMoreArrive, 2.1, -1188, -260, 0],
  [B.moreDropdownReady, 2.1, -1188, -260, 0],
  [B.zoomInsertBibArrive, 2.35, -1458, -420, 0],
  [B.insertBibHoldEnd, 2.35, -1458, -420, 0],
  [B.panBackBibArrive, 1.9, -110, -628, 0],
  [B.zoomOutStart, 1.9, -110, -628, 0],
  [B.zoomOutArrive, 1.0, 0, 0, 0],
  [JAGONELITI_S6_DURATION - 1, 1.0, 0, 0, 0],
];

const Scene6JendelaGuide: React.FC = () => {
  const frame = useCurrentFrame();

  // Start at posX=96, flipX=1 (exact end pose of Scene 5), move cleanly into empty side spaces
  const posX = (() => {
    if (frame < 16) return 96;
    if (frame < 42) {
      return interpolate(frame, [16, 42], [96, 640], {
        ...clamp,
        easing: Easing.inOut(Easing.cubic),
      });
    }
    if (frame < 72) return 640;
    if (frame < 98) {
      return interpolate(frame, [72, 98], [640, 96], {
        ...clamp,
        easing: Easing.inOut(Easing.cubic),
      });
    }
    if (frame < 176) return 96;
    if (frame < 204) {
      return interpolate(frame, [176, 204], [96, 640], {
        ...clamp,
        easing: Easing.inOut(Easing.cubic),
      });
    }
    if (frame < 268) return 640;
    if (frame < 298) {
      return interpolate(frame, [268, 298], [640, 96], {
        ...clamp,
        easing: Easing.inOut(Easing.cubic),
      });
    }
    return 96;
  })();

  const flipX = (() => {
    if (frame < 22) return 1;
    if (frame < 34) {
      return interpolate(frame, [22, 34], [1, -1], {
        ...clamp,
        easing: Easing.inOut(Easing.sin),
      });
    }
    if (frame < 78) return -1;
    if (frame < 90) {
      return interpolate(frame, [78, 90], [-1, 1], {
        ...clamp,
        easing: Easing.inOut(Easing.sin),
      });
    }
    if (frame < 182) return 1;
    if (frame < 194) {
      return interpolate(frame, [182, 194], [1, -1], {
        ...clamp,
        easing: Easing.inOut(Easing.sin),
      });
    }
    if (frame < 274) return -1;
    if (frame < 286) {
      return interpolate(frame, [274, 286], [-1, 1], {
        ...clamp,
        easing: Easing.inOut(Easing.sin),
      });
    }
    return 1;
  })();

  const bobY = Math.sin(frame * 0.16) * 6;
  const swayDeg = Math.sin(frame * 0.11) * 2.2;

  return (
    <div
      style={{
        position: 'absolute',
        left: posX,
        top: 1292,
        width: 224,
        height: 224,
        pointerEvents: 'none',
        zIndex: 85,
        transform: `translate3d(0, ${bobY.toFixed(2)}px, 0) scaleX(${flipX.toFixed(3)}) rotate(${swayDeg.toFixed(2)}deg)`,
        transformOrigin: '50% 85%',
        filter: 'drop-shadow(0 10px 18px rgba(16, 40, 44, 0.22))',
      }}
    >
      <Img
        src={staticFile('brand/jendela-avatar-alpha.webp')}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'contain',
          display: 'block',
        }}
      />
    </div>
  );
};

const WhatsAppGlyph: React.FC<{ size?: number }> = ({ size = 34 }) => (
  <svg width={size} height={size} viewBox="0 0 36 36" fill="none">
    <circle cx="18" cy="18" r="17" fill="#25D366" />
    <path
      d="M18 8.2C12.6 8.2 8.2 12.5 8.2 17.8C8.2 19.7 8.8 21.5 9.8 23L8.5 27.5L13.2 26.2C14.6 27 16.3 27.4 18 27.4C23.4 27.4 27.8 23.1 27.8 17.8C27.8 12.5 23.4 8.2 18 8.2ZM22.8 21.7C22.6 22.3 21.6 22.8 21.1 22.9C20.6 23 20 23.1 19.3 22.9C18.9 22.8 18.3 22.6 17.6 22.3C14.9 21.1 13.1 18.3 13 18.1C12.8 17.9 11.9 16.6 11.9 15.3C11.9 14 12.6 13.3 12.8 13C13.1 12.8 13.4 12.7 13.6 12.7H14.2C14.4 12.7 14.6 12.7 14.8 13.2C15 13.7 15.6 15.1 15.7 15.2C15.8 15.4 15.8 15.6 15.7 15.8C15.6 16 15.5 16.1 15.3 16.3C15.1 16.5 14.9 16.8 14.8 16.9C14.6 17.1 14.4 17.3 14.6 17.6C14.8 18 15.6 19.2 16.7 20.2C18.1 21.5 19.3 21.9 19.7 22.1C20.1 22.2 20.3 22.2 20.5 22C20.7 21.8 21.4 20.9 21.6 20.6C21.8 20.3 22.1 20.3 22.4 20.4C22.7 20.5 24.1 21.2 24.4 21.4C24.7 21.6 24.9 21.7 25 21.8C25 22 23 21.1 22.8 21.7Z"
      fill="#FFFFFF"
    />
  </svg>
);

const Scene6ClosingOverlay: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (frame < B.closingEnter) return null;

  const backdropOpacity = interpolate(frame, [B.closingEnter, B.closingEnter + 16], [0, 1], clamp);

  const cardSpring = spring({
    frame: Math.max(0, frame - B.closingEnter),
    fps,
    config: { damping: 15, stiffness: 170, mass: 0.75 },
  });

  const commentSpring =
    frame >= 418
      ? spring({
          frame: Math.max(0, frame - 418),
          fps,
          config: { damping: 15, stiffness: 200, mass: 0.65 },
        })
      : 0;

  const ctaSpring =
    frame >= B.closingCtaEnter
      ? spring({
          frame: Math.max(0, frame - B.closingCtaEnter),
          fps,
          config: { damping: 14, stiffness: 190, mass: 0.7 },
        })
      : 0;

  const teaserSpring =
    frame >= B.closingTeaserEnter
      ? spring({
          frame: Math.max(0, frame - B.closingTeaserEnter),
          fps,
          config: { damping: 16, stiffness: 180, mass: 0.7 },
        })
      : 0;

  return (
    <AbsoluteFill style={{ pointerEvents: 'none', zIndex: 80 }}>
      {/* Soft brand-tinted scrim over Word screen after proof hold */}
      <AbsoluteFill
        style={{
          background:
            'linear-gradient(180deg, rgba(11, 62, 60, 0.76) 0%, rgba(11, 62, 60, 0.88) 55%, rgba(11, 62, 60, 0.92) 100%)',
          opacity: backdropOpacity,
        }}
      />

      {/* Safe-zone Closing Card (left: 72, width: 846, top: 300 -> well clear of edges, avatar & subtitle) */}
      <div
        style={{
          position: 'absolute',
          left: 72,
          top: 300,
          width: 846,
          borderRadius: 34,
          background: `linear-gradient(160deg, ${P.teal} 0%, ${P.tealDark} 100%)`,
          border: `3.5px solid rgba(253, 238, 215, 0.68)`,
          boxShadow: '0 26px 54px rgba(5, 25, 24, 0.45), 0 4px 12px rgba(0, 0, 0, 0.24)',
          padding: '48px 46px 42px',
          boxSizing: 'border-box',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          opacity: Math.min(1, cardSpring * 1.4),
          transform: `translateY(${((1 - cardSpring) * 44).toFixed(2)}px) scale(${(0.94 + 0.06 * cardSpring).toFixed(4)})`,
        }}
      >
        {/* Main Question Headline */}
        <div
          style={{
            fontFamily: F.heading,
            fontSize: 54,
            fontWeight: 800,
            lineHeight: 1.24,
            letterSpacing: -0.8,
            color: P.white,
            textShadow: '0 4px 16px rgba(0, 0, 0, 0.28)',
          }}
        >
          <span style={{ color: P.cream }}>Sitasimu masih manual</span>
          <br />
          <span>atau </span>
          <span
            style={{
              display: 'inline-block',
              backgroundColor: P.orange,
              color: P.white,
              padding: '2px 20px 6px',
              borderRadius: 16,
              boxShadow: '0 8px 20px rgba(255, 96, 64, 0.36)',
            }}
          >
            sudah otomatis?
          </span>
        </div>

        {/* Comment prompt (appears on "Ceritain di komentar") */}
        {commentSpring > 0.01 && (
          <div
            style={{
              overflow: 'hidden',
              maxHeight: Math.round(72 * Math.min(1, commentSpring)),
              marginTop: Math.round(24 * Math.min(1, commentSpring)),
              opacity: Math.min(1, commentSpring * 1.3),
              transform: `translateY(${((1 - commentSpring) * 14).toFixed(2)}px)`,
              fontFamily: F.body,
              fontSize: 28,
              fontWeight: 700,
              color: P.cream,
              letterSpacing: -0.2,
            }}
          >
            Ceritain di kolom komentar!
          </div>
        )}

        {/* Contact & Social Channels (expands cleanly on "Mau dicekkan? DM atau WhatsApp JagoNeliti") */}
        {ctaSpring > 0.01 && (
          <div
            style={{
              width: '100%',
              overflow: 'hidden',
              maxHeight: Math.round(280 * Math.min(1, ctaSpring)),
              marginTop: Math.round(30 * Math.min(1, ctaSpring)),
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 18,
              opacity: Math.min(1, ctaSpring * 1.4),
              transform: `translateY(${((1 - ctaSpring) * 24).toFixed(2)}px)`,
            }}
          >
            {/* WhatsApp Highlight */}
            <div
              style={{
                width: '100%',
                backgroundColor: P.cream,
                borderRadius: 22,
                padding: '18px 28px',
                boxSizing: 'border-box',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 18,
                border: `2.5px solid ${P.orange}`,
                boxShadow: '0 10px 24px rgba(0, 0, 0, 0.18)',
              }}
            >
              <WhatsAppGlyph size={44} />
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
                <span
                  style={{
                    fontFamily: F.body,
                    fontSize: 20,
                    fontWeight: 700,
                    color: P.teal,
                    lineHeight: 1.15,
                  }}
                >
                  WhatsApp JagoNeliti
                </span>
                <span
                  style={{
                    fontFamily: F.heading,
                    fontSize: 38,
                    fontWeight: 800,
                    letterSpacing: 0.6,
                    color: P.tealDark,
                    lineHeight: 1.18,
                  }}
                >
                  082336744354
                </span>
              </div>
            </div>

            {/* TikTok & Instagram Row */}
            <div
              style={{
                width: '100%',
                display: 'flex',
                gap: 18,
                justifyContent: 'center',
              }}
            >
              <div
                style={{
                  flex: 1,
                  backgroundColor: 'rgba(255, 255, 255, 0.1)',
                  border: '1.8px solid rgba(253, 238, 215, 0.35)',
                  borderRadius: 18,
                  padding: '15px 20px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 12,
                }}
              >
                <BrandLogo brand="tiktok" size={38} />
                <span
                  style={{
                    fontFamily: F.heading,
                    fontSize: 29,
                    fontWeight: 700,
                    color: P.white,
                    letterSpacing: -0.3,
                  }}
                >
                  jagoneliti_
                </span>
              </div>

              <div
                style={{
                  flex: 1,
                  backgroundColor: 'rgba(255, 255, 255, 0.1)',
                  border: '1.8px solid rgba(253, 238, 215, 0.35)',
                  borderRadius: 18,
                  padding: '15px 20px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 12,
                }}
              >
                <BrandLogo brand="instagram" size={38} />
                <span
                  style={{
                    fontFamily: F.heading,
                    fontSize: 29,
                    fontWeight: 700,
                    color: P.white,
                    letterSpacing: -0.3,
                  }}
                >
                  jagoneliti_
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Next Episode Teaser (clean small text, no badge/pill) */}
        {teaserSpring > 0.01 && (
          <div
            style={{
              overflow: 'hidden',
              maxHeight: Math.round(90 * Math.min(1, teaserSpring)),
              marginTop: Math.round(28 * Math.min(1, teaserSpring)),
              paddingTop: 20,
              width: '100%',
              borderTop: '1.5px solid rgba(253, 238, 215, 0.28)',
              fontFamily: F.body,
              fontSize: 27,
              fontWeight: 600,
              color: P.cream,
              letterSpacing: -0.2,
              opacity: Math.min(1, teaserSpring * 1.3),
              transform: `translateY(${((1 - teaserSpring) * 14).toFixed(2)}px)`,
            }}
          >
            Besok Part 14: Turnitin dan parafrase
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};

const Scene6AudioLayer: React.FC<{ includeBgm: boolean }> = ({ includeBgm }) => {
  const frame = useCurrentFrame();

  const bgmVolume =
    interpolate(frame, [0, 45], [0, 0.085], clamp) *
    interpolate(frame, [JAGONELITI_S6_DURATION - 90, JAGONELITI_S6_DURATION], [1, 0], clamp);

  return (
    <>
      <Audio src={staticFile(JAGONELITI_S6_VO)} volume={1} />
      {includeBgm && <Audio src={staticFile(JAGONELITI_S6_BGM)} volume={bgmVolume} loop />}
      <SfxCue frame={B.zoomBibStart} sfx="transition-whoosh-soft" volume={0.16} />
      <SfxCue frame={B.placeCaret} sfx="tick-soft" volume={0.2} />
      <SfxCue frame={B.panMoreStart} sfx="transition-whoosh-soft" volume={0.16} />
      <SfxCue frame={B.moreDropdownOpen} sfx="pop-in" volume={0.18} />
      <SfxCue frame={B.zoomInsertBibStart} sfx="transition-whoosh-soft" volume={0.14} />
      <SfxCue frame={B.clickInsertBib} sfx="confirm-chime" volume={0.22} />
      <SfxCue frame={B.panBackBibStart} sfx="transition-whoosh-soft" volume={0.16} />
      <SfxCue frame={B.bibInsert} sfx="confirm-chime" volume={0.24} />
      <SfxCue frame={B.zoomOutStart} sfx="transition-whoosh-soft" volume={0.16} />
      <SfxCue frame={B.closingEnter} sfx="pop-in" volume={0.2} />
    </>
  );
};

export const Scene6MendeleyBibliography: React.FC<{ includeBgm?: boolean }> = ({
  includeBgm = true,
}) => {
  return (
    <AbsoluteFill style={{ backgroundColor: P.tealDark }}>
      <Scene6AudioLayer includeBgm={includeBgm} />

      <CameraRig
        durationInFrames={JAGONELITI_S6_DURATION}
        waypoints={SCENE6_CAMERA_WAYPOINTS}
        enableVelocityBlur={false}
        enableRackFocusSpotlight={false}
      >
        <WordBibliographyScreen />
      </CameraRig>

      <Scene6ClosingOverlay />
      <Scene6JendelaGuide />
      <JagoNelitiSubtitleBox phrases={JAGONELITI_S6_PHRASES} top={1516} />
    </AbsoluteFill>
  );
};
