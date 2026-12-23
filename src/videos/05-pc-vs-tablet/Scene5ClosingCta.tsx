import React, { useEffect } from 'react';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import {
  AbsoluteFill,
  Audio,
  Easing,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {
  BottomSubtitleBar,
  BrandLogo,
  CustomSVGIcon,
  SfxCue,
} from '../../lib/motion-craft';
import {
  FONTS,
  PALETTE,
  PC_VS_TAB_HEIGHT,
  PC_VS_TAB_WIDTH,
  SUBTITLE_PRESET,
  Vec3,
} from './constants';
import { DeskArena3D } from './HardwareModels';
import { VsScoreboardScene2Gantry3D } from './Scene2Models';
import { PcKasirScene4Rig3D, TabletPosScene4Rig3D } from './scene4Models';
import { CommentPanel3D } from './scene5Models';
import {
  PC_VS_TAB_S5_DURATION,
  PC_VS_TAB_S5_VO_PATH,
  SCENE5_BEATS,
  SCENE5_START_STATE,
  SCENE5_WORDS,
} from './scene5Constants';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

function lerpVec3(a: Vec3, b: Vec3, t: number): Vec3 {
  return [
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t,
    a[2] + (b[2] - a[2]) * t,
  ];
}

function sampleCamera(frame: number): { pos: Vec3; target: Vec3 } {
  const keys: { f: number; pos: Vec3; target: Vec3 }[] = [
    { f: 0, pos: SCENE5_START_STATE.cameraPos, target: SCENE5_START_STATE.target },
    { f: 34, pos: [-0.66, 1.68, 4.64], target: [-0.34, 1.18, -0.02] },
    { f: 74, pos: [0.66, 1.66, 4.58], target: [0.32, 1.18, 0.02] },
    { f: 118, pos: [0.22, 1.78, 4.68], target: [0, 1.24, 0.2] },
    { f: 198, pos: [-0.20, 1.74, 4.58], target: [0, 1.24, 0.2] },
    { f: 248, pos: [-0.46, 1.88, 5.25], target: [0, 1.32, 0.02] },
    { f: 304, pos: [0, 1.85, 6.15], target: [0, 1.65, -0.04] },
    { f: PC_VS_TAB_S5_DURATION, pos: [0.14, 1.84, 6.08], target: [0, 1.64, -0.04] },
  ];

  if (frame <= keys[0].f) return { pos: keys[0].pos, target: keys[0].target };
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i];
    const b = keys[i + 1];
    if (frame <= b.f) {
      const t = interpolate(frame, [a.f, b.f], [0, 1], {
        ...clamp,
        easing: Easing.inOut(Easing.cubic),
      });
      return {
        pos: lerpVec3(a.pos, b.pos, t),
        target: lerpVec3(a.target, b.target, t),
      };
    }
  }
  const last = keys[keys.length - 1];
  return { pos: last.pos, target: last.target };
}

const CameraDriver: React.FC<{ frame: number }> = ({ frame }) => {
  const { camera } = useThree();
  const { pos, target } = sampleCamera(frame);
  const [px, py, pz] = pos;
  const [tx, ty, tz] = target;
  useEffect(() => {
    camera.position.set(px, py, pz);
    camera.lookAt(tx, ty, tz);
    camera.updateMatrixWorld();
  }, [camera, px, py, pz, tx, ty, tz]);
  camera.position.set(px, py, pz);
  camera.lookAt(tx, ty, tz);
  return null;
};

const SceneWorld: React.FC<{ frame: number }> = ({ frame }) => {
  const panelIn = interpolate(
    frame,
    [SCENE5_BEATS.panelIn, SCENE5_BEATS.panelIn + 18],
    [0, 1],
    { ...clamp, easing: Easing.out(Easing.back(1.1)) }
  );
  const panelOut = interpolate(
    frame,
    [SCENE5_BEATS.panelOut, SCENE5_BEATS.panelOut + 22],
    [1, 0],
    { ...clamp, easing: Easing.in(Easing.cubic) }
  );
  const panelLift = panelIn * panelOut;

  const spreadT = panelLift;
  const pcOffsetX = 0.16 - spreadT * 0.14;
  const tabOffsetX = -0.18 + spreadT * 0.16;

  const pcBadgeLift =
    frame < SCENE5_BEATS.endCardIn
      ? interpolate(frame, [10, 24], [0, 1], clamp)
      : interpolate(frame, [SCENE5_BEATS.endCardIn, SCENE5_BEATS.endCardIn + 16], [1, 0], clamp);
  const tabBadgeLift = pcBadgeLift;

  const activeChoice: 'none' | 'pc' | 'tab' | 'both' =
    frame >= SCENE5_BEATS.issueFocus
      ? 'both'
      : frame >= SCENE5_BEATS.choiceTab
      ? 'tab'
      : frame >= SCENE5_BEATS.choicePc
      ? 'pc'
      : 'none';

  const fullIssueText = 'Lemot saat antre? Kabel ribet?';
  const typedCount =
    frame >= SCENE5_BEATS.issueFocus
      ? Math.floor(
          interpolate(
            frame,
            [SCENE5_BEATS.issueFocus, SCENE5_BEATS.issueFocus + 36],
            [0, fullIssueText.length],
            clamp
          )
        )
      : 0;
  const typedPrompt = fullIssueText.slice(0, typedCount);
  const cursorOn = frame >= SCENE5_BEATS.panelIn + 12 && Math.floor(frame / 10) % 2 === 0;

  return (
    <>
      <color attach="background" args={[PALETTE.concreteLight]} />
      <hemisphereLight args={['#F4F7FA', '#94A3B8', 1.25]} />
      <directionalLight
        position={[3.4, 5.8, 4.4]}
        intensity={1.65}
        color="#FFFFFF"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-3.5}
        shadow-camera-right={3.5}
        shadow-camera-top={3.5}
        shadow-camera-bottom={-1}
        shadow-camera-near={1}
        shadow-camera-far={16}
        shadow-bias={-0.0005}
      />
      <directionalLight position={[-0.6, 2.4, 6.2]} intensity={0.62} color="#E2E8F0" />
      <directionalLight position={[-3.2, 3.0, -2.5]} intensity={0.58} color="#CBD5E1" />

      <CameraDriver frame={frame} />
      <DeskArena3D />
      <PcKasirScene4Rig3D
        offsetX={pcOffsetX}
        phase="coexist"
        badgeText={['PC KASIR', 'PILIHAN 1']}
        badgeLift={pcBadgeLift}
      />
      <TabletPosScene4Rig3D
        offsetX={tabOffsetX}
        phase="coexist"
        badgeText={['TABLET POS', 'PILIHAN 2']}
        badgeLift={tabBadgeLift}
        accentBadge
      />
      <CommentPanel3D
        lift={panelLift}
        activeChoice={activeChoice}
        typedPrompt={typedPrompt}
        cursorOn={cursorOn}
      />
      <VsScoreboardScene2Gantry3D
        pcScore={5}
        tabScore={3}
        activeRound={5}
        doneRounds={5}
        subLabel="SKOR AKHIR • 5 - 3"
        flashSide="none"
        flashStrength={0}
      />
    </>
  );
};

const WhatsAppIcon: React.FC<{ size?: number }> = ({ size = 44 }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
    <circle cx="32" cy="32" r="26" fill="#25D366" />
    <path
      d="M20 46L23 36.5C21.2 33.8 20.3 30.6 20.7 27.2C21.5 20.7 27.2 15.8 33.8 16C40.7 16.2 46 21.8 46 28.7C46 35.6 40.4 41.2 33.5 41.2C30.8 41.2 28.2 40.4 26.1 39L20 46Z"
      stroke="#FFFFFF"
      strokeWidth="3.2"
      strokeLinejoin="round"
    />
    <path
      d="M27.5 24.5C27.1 24.5 26.4 25.1 26.2 26.1C25.9 27.3 26.7 29.7 28.8 31.8C30.9 33.9 33.3 34.7 34.5 34.4C35.5 34.2 36.1 33.5 36.1 33.1L34.2 31.5C33.8 31.2 33.3 31.3 32.9 31.7L32.3 32.3C31.5 32 30.3 30.8 29.9 29.9L30.5 29.3C30.9 28.9 31 28.4 30.7 28L29.1 26.1C28.8 25.1 28.1 24.5 27.5 24.5Z"
      fill="#FFFFFF"
    />
  </svg>
);

export const Scene5ClosingCta: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const endCardT = spring({
    frame: Math.max(0, frame - SCENE5_BEATS.endCardIn),
    fps,
    config: { damping: 18, stiffness: 170, mass: 0.85 },
    durationInFrames: 26,
  });

  const showEndCard = frame >= SCENE5_BEATS.endCardIn;
  const topHudOpacity = showEndCard
    ? interpolate(frame, [SCENE5_BEATS.endCardIn, SCENE5_BEATS.endCardIn + 14], [1, 0], clamp)
    : 1;

  const headlineText =
    frame >= SCENE5_BEATS.panelIn && frame < SCENE5_BEATS.panelOut + 12
      ? 'KOMENTAR SEKARANG'
      : 'PILIHANMU YANG MANA?';

  return (
    <AbsoluteFill style={{ backgroundColor: PALETTE.concreteLight }}>
      <Audio src={staticFile(PC_VS_TAB_S5_VO_PATH)} volume={1} />

      <SfxCue frame={SCENE5_BEATS.pcFocus} sfx="transition-whoosh-soft" volume={0.2} />
      <SfxCue frame={SCENE5_BEATS.panelIn} sfx="pop-in" volume={0.26} />
      <SfxCue frame={SCENE5_BEATS.choicePc} sfx="click-select" volume={0.26} />
      <SfxCue frame={SCENE5_BEATS.choiceTab} sfx="click-select" volume={0.26} />
      <SfxCue frame={SCENE5_BEATS.issueFocus} sfx="typing-soft" volume={0.22} />
      <SfxCue frame={SCENE5_BEATS.panelOut} sfx="transition-minimize" volume={0.2} />
      <SfxCue frame={SCENE5_BEATS.endCardIn} sfx="confirm-glass" volume={0.3} />
      <SfxCue frame={SCENE5_BEATS.endCardSettle} sfx="confirm-chime" volume={0.28} />

      <ThreeCanvas
        width={PC_VS_TAB_WIDTH}
        height={PC_VS_TAB_HEIGHT}
        shadows="percentage"
        camera={{
          fov: SCENE5_START_STATE.fov,
          near: 0.1,
          far: 40,
          position: SCENE5_START_STATE.cameraPos,
        }}
        style={{ width: '100%', height: '100%' }}
      >
        <SceneWorld frame={frame} />
      </ThreeCanvas>

      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: 490,
          background:
            'linear-gradient(to top, rgba(22, 29, 40, 0.84) 0%, rgba(22, 29, 40, 0.56) 52%, rgba(22, 29, 40, 0) 100%)',
          pointerEvents: 'none',
        }}
      />

      {topHudOpacity > 0.01 && (
        <div
          style={{
            position: 'absolute',
            top: 204,
            left: 72,
            right: 72,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
            pointerEvents: 'none',
            opacity: topHudOpacity,
          }}
        >
          <div
            style={{
              fontFamily: FONTS.body,
              fontSize: 22,
              fontWeight: 700,
              letterSpacing: 3.2,
              color: PALETTE.slateMid,
              marginBottom: 6,
            }}
          >
            MOHEF TECH • SKOR AKHIR 5 - 3
          </div>
          <div
            style={{
              fontFamily: FONTS.display,
              fontSize: 80,
              fontWeight: 700,
              lineHeight: 0.96,
              letterSpacing: 1.5,
              color: PALETTE.slateDeep,
            }}
          >
            {headlineText}
          </div>
          <div
            style={{
              marginTop: 8,
              width: 84,
              height: 5,
              backgroundColor: PALETTE.accent,
            }}
          />
        </div>
      )}

      {showEndCard && (
        <div
          style={{
            position: 'absolute',
            top: 224,
            left: 76,
            right: 76,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            pointerEvents: 'none',
            opacity: Math.min(1, endCardT * 1.4),
            transform: `translate3d(0, ${(1 - endCardT) * 28}px, 0) scale(${0.95 + 0.05 * endCardT})`,
          }}
        >
          <div
            style={{
              marginBottom: 14,
              padding: '8px 24px',
              backgroundColor: PALETTE.slateDeep,
              border: `2px solid ${PALETTE.aluminum}`,
              color: PALETTE.aluminumLight,
              fontFamily: FONTS.body,
              fontSize: 20,
              fontWeight: 700,
              letterSpacing: 2.6,
            }}
          >
            SKOR AKHIR • PC KASIR 5 — 3 TABLET POS
          </div>

          <div
            style={{
              width: '100%',
              backgroundColor: 'rgba(27, 36, 50, 0.94)',
              border: `3px solid ${PALETTE.aluminum}`,
              boxShadow: '0 22px 48px rgba(27, 36, 50, 0.34)',
              padding: '34px 44px 36px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              textAlign: 'center',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 28,
                marginBottom: 22,
                padding: '12px 28px',
                backgroundColor: PALETTE.slateDeep,
                border: `2px solid ${PALETTE.slateMid}`,
              }}
            >
              <CustomSVGIcon
                name="globe-meridian"
                size={46}
                color={PALETTE.white}
                accentColor={PALETTE.accentBright}
                strokeWidth={3.2}
                startFrame={SCENE5_BEATS.endCardIn}
              />
              <BrandLogo brand="instagram" size={44} />
              <BrandLogo brand="tiktok" size={44} />
              <WhatsAppIcon size={44} />
            </div>

            <div
              style={{
                fontFamily: FONTS.display,
                fontSize: 82,
                fontWeight: 700,
                lineHeight: 0.96,
                letterSpacing: 3,
                color: PALETTE.white,
              }}
            >
              MOHEF TECH
            </div>

            <div
              style={{
                marginTop: 12,
                padding: '8px 26px',
                backgroundColor: PALETTE.accent,
                color: PALETTE.white,
                fontFamily: FONTS.body,
                fontSize: 28,
                fontWeight: 700,
                letterSpacing: 1.4,
              }}
            >
              Konsultasi Dulu Gratis
            </div>

            <div
              style={{
                width: '100%',
                height: 2,
                backgroundColor: PALETTE.slateMid,
                margin: '24px 0 22px',
              }}
            />

            <div
              style={{
                width: '100%',
                display: 'flex',
                flexDirection: 'column',
                gap: 12,
                textAlign: 'left',
              }}
            >
              {[
                { label: 'WEB', value: 'moheftech.pages.dev', accent: true },
                { label: 'IG', value: 'Instagram: moheftech', accent: false },
                { label: 'TT', value: 'TikTok: moheftech_', accent: false },
                { label: 'WA', value: 'WhatsApp: 082336744354', accent: false },
              ].map((item) => (
                <div
                  key={item.label}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    backgroundColor: PALETTE.slateDeep,
                    borderLeft: `6px solid ${item.accent ? PALETTE.accentBright : PALETTE.aluminum}`,
                    padding: '13px 22px',
                  }}
                >
                  <div
                    style={{
                      fontFamily: FONTS.body,
                      fontSize: 32,
                      fontWeight: 700,
                      color: PALETTE.white,
                      letterSpacing: 0.4,
                      lineHeight: 1.2,
                    }}
                  >
                    {item.value}
                  </div>
                  <div
                    style={{
                      fontFamily: FONTS.num,
                      fontSize: 20,
                      fontWeight: 700,
                      letterSpacing: 1.8,
                      color: item.accent ? PALETTE.accentBright : PALETTE.aluminumLight,
                    }}
                  >
                    {item.label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <BottomSubtitleBar
        words={SCENE5_WORDS}
        stylePreset={SUBTITLE_PRESET}
        fontSize={40}
        bottomOffset={316}
        maxWordsPerLine={6}
      />
    </AbsoluteFill>
  );
};
