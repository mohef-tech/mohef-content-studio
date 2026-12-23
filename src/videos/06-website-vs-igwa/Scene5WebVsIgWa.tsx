import React from 'react';
import { ThreeCanvas } from '@remotion/three';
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
import { camPose, V3 } from './world/camera';
import {
  AdminActorState,
  HomeWorldScene5,
  ROOM_SPACING,
  Scene5WorldState,
} from './world/HomeWorldScene5';
import { SHOP_PALETTE as P } from './world/palette';
import { blendPose, idlePose } from './world/poses';
import {
  HEIGHT,
  S5_ADMIN_BUBBLES,
  S5_BEAT,
  S5_CAM,
  S5_CUT_ECOSYSTEM,
  S5_CUT_HOUSE,
  S5_ENDCARD_IN,
  S5_FONTS,
  S5_SUBTITLE_PRESET,
  S5_VO_PATH,
  S5_WORDS,
  WIDTH,
} from './scene5Timeline';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

function camVectors(cam: { pos: V3; target: V3 }) {
  const dx = cam.pos[0] - cam.target[0];
  const dy = cam.pos[1] - cam.target[1];
  const dz = cam.pos[2] - cam.target[2];
  const clen = Math.hypot(dx, dy, dz) || 1;
  const cx = dx / clen;
  const cy = dy / clen;
  const cz = dz / clen;
  const ux = -cy * cx;
  const uy = cx * cx + cz * cz;
  const uz = -cy * cz;
  const ulen = Math.hypot(ux, uy, uz) || 1;
  return { cx, cy, cz, ux: ux / ulen, uy: uy / ulen, uz: uz / ulen };
}

function buildAdminActor(
  frame: number,
  fps: number,
  v: ReturnType<typeof camVectors>
): AdminActorState {
  const personPos: V3 = [-0.74, 0.2, -0.96];
  const slumpT = interpolate(frame, [S5_BEAT.adminEffort - 8, S5_BEAT.tiapHari], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
  const sway = Math.sin(frame * 0.26);
  const tap = Math.sin(frame * 0.78) * 0.05;

  const busyPose = {
    ...idlePose(frame),
    bobY: -0.24 + Math.sin(frame * 0.16) * 0.008,
    torsoLeanX: 0.12,
    torsoTwistY: 0.16 + Math.sin(frame * 0.2) * 0.1,
    headTiltX: 0.24,
    headTiltY: 0.14,
    leftHipX: -1.45,
    rightHipX: -1.45,
    leftKneeX: 1.45,
    rightKneeX: 1.45,
    leftShoulderX: -0.78,
    leftShoulderZ: 0.22,
    leftElbowX: -1.16 + tap,
    leftElbowZ: -0.28,
    rightShoulderX: -0.7,
    rightShoulderZ: -0.18,
    rightElbowX: -0.92 + Math.sin(frame * 0.6) * 0.1,
  };

  const tiredPose = {
    ...busyPose,
    bobY: -0.27 + Math.sin(frame * 0.08) * 0.008,
    torsoLeanX: 0.32,
    torsoTwistY: sway * 0.12,
    headTiltX: 0.42,
    headTiltY: sway * 0.24,
    headTiltZ: sway * 0.12,
    leftShoulderX: -0.68,
    leftShoulderZ: 0.18,
    leftElbowX: -1.04,
    leftElbowZ: -0.2,
    rightShoulderX: -1.16,
    rightShoulderZ: -0.32,
    rightElbowX: -1.78,
    rightElbowZ: 0.42,
  };

  const handPos: V3 = [personPos[0] + 0.24, 1.06, personPos[2] + 0.26];
  const heroBase: V3 = [1.34, 1.62, -0.34];
  const heroPos: V3 = [heroBase[0] + v.cx * 2.4, heroBase[1] + v.cy * 2.4, heroBase[2] + v.cz * 2.4];

  const emerge = spring({
    frame: Math.max(0, frame - 10),
    fps,
    config: { damping: 14, stiffness: 150, mass: 0.85 },
  });
  const travel = interpolate(frame, [10, 30], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const screenPos: V3 = [
    handPos[0] + (heroPos[0] - handPos[0]) * travel,
    handPos[1] + (heroPos[1] - handPos[1]) * travel + Math.sin(travel * Math.PI) * 0.22,
    handPos[2] + (heroPos[2] - handPos[2]) * travel,
  ];

  const lblIn =
    frame < S5_BEAT.adminEffort - 6
      ? 0
      : spring({ frame: frame - (S5_BEAT.adminEffort - 6), fps, config: { damping: 15, stiffness: 170 } });
  const lblOut = interpolate(frame, [S5_CUT_ECOSYSTEM - 14, S5_CUT_ECOSYSTEM - 4], [1, 0], clamp);

  return {
    pos: personPos,
    rotY: 0.36,
    pose: blendPose(busyPose, tiredPose, slumpT),
    phoneGlow: 0.65 + 0.35 * Math.max(0, Math.sin(frame * 0.32)),
    expression: frame >= 52 ? 'panic' : 'neutral',
    screen: {
      origin: handPos,
      pos: screenPos,
      scale: emerge,
      tether: interpolate(frame, [12, 30], [0, 1], clamp),
      scroll: interpolate(frame, [24, 130], [0, 1], clamp),
      unread: 48 + Math.round(interpolate(frame, [14, 132], [0, 79], clamp)),
      pulse: 0.5 + 0.5 * Math.sin(frame * 0.32),
    },
    label: {
      text: 'EFFORT ADMIN TIAP HARI',
      pos: [heroPos[0] + v.ux * 2.18, heroPos[1] + v.uy * 2.18, heroPos[2] + v.uz * 2.18],
      show: lblIn * lblOut,
    },
  };
}

function buildWorldState(frame: number, fps: number): Scene5WorldState {
  const cam = camPose(S5_CAM, frame);
  const v = camVectors(cam);

  const pan1 = interpolate(frame, [0, 18], [0, ROOM_SPACING], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
  const pan2 = interpolate(frame, [S5_CUT_ECOSYSTEM - 10, S5_CUT_ECOSYSTEM + 16], [0, ROOM_SPACING], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
  const panX = pan1 + pan2;

  const nightIn = interpolate(frame, [166, 232], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const nightOut = interpolate(frame, [280, 314], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const nightT = nightIn * (1 - nightOut);

  const homesIn = interpolate(frame, [S5_CUT_ECOSYSTEM - 6, S5_CUT_ECOSYSTEM + 16], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.back(1.1)),
  });
  const homesOut = interpolate(frame, [S5_CUT_HOUSE - 6, S5_CUT_HOUSE + 18], [1, 0], {
    ...clamp,
    easing: Easing.in(Easing.cubic),
  });

  const roofT = interpolate(frame, [S5_BEAT.bukanMengganti, S5_BEAT.bukanMengganti + 26], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.back(1.15)),
  });
  const webSignT =
    frame < S5_BEAT.websiteRumah - 6
      ? 0
      : spring({ frame: frame - (S5_BEAT.websiteRumah - 6), fps, config: { damping: 14, stiffness: 165 } });
  const doorSignT =
    frame < S5_BEAT.igWaPintu - 8
      ? 0
      : spring({ frame: frame - (S5_BEAT.igWaPintu - 8), fps, config: { damping: 13, stiffness: 170 } });
  const doorOpenT = interpolate(frame, [S5_BEAT.igWaPintu, S5_BEAT.igWaPintu + 26], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });

  const lbl24hIn =
    frame < S5_BEAT.duaEmpatJam - 10
      ? 0
      : spring({ frame: frame - (S5_BEAT.duaEmpatJam - 10), fps, config: { damping: 15, stiffness: 170 } });
  const lbl24hOut = interpolate(frame, [S5_CUT_HOUSE - 10, S5_CUT_HOUSE], [1, 0], clamp);

  const lblHouseIn =
    frame < S5_BEAT.websiteRumah + 4
      ? 0
      : spring({ frame: frame - (S5_BEAT.websiteRumah + 4), fps, config: { damping: 15, stiffness: 170 } });
  const lblHouseOut = interpolate(frame, [S5_BEAT.questionIn - 10, S5_BEAT.questionIn + 4], [1, 0], clamp);

  const seatedBase = {
    ...idlePose(frame),
    bobY: -0.26 + Math.sin(frame * 0.1) * 0.006,
    leftHipX: -1.45,
    rightHipX: -1.45,
    leftKneeX: 1.45,
    rightKneeX: 1.45,
  };

  return {
    frame,
    cam,
    panX,
    nightT,
    carryOfficial:
      frame < 24
        ? {
            pos: [-0.74, 0.2, -0.96],
            rotY: 0.36,
            pose: {
              ...seatedBase,
              torsoLeanX: -0.04,
              headTiltX: 0.12,
              leftShoulderX: -0.74,
              leftShoulderZ: 0.18,
              leftElbowX: -1.08,
            },
            phoneGlow: 0.78,
          }
        : null,
    admin: frame < S5_CUT_ECOSYSTEM + 18 ? buildAdminActor(frame, fps, v) : null,
    adminBubbles: S5_ADMIN_BUBBLES,
    ecosystem: {
      show: frame >= S5_CUT_ECOSYSTEM - 18,
      homesT: homesIn * homesOut,
      orderPulse: (frame * 0.022) % 1,
      roofT,
      webSignT,
      doorSignT,
      doorOpenT,
      label24hShow: lbl24hIn * lbl24hOut,
      labelHouseShow: lblHouseIn * lblHouseOut,
      pcPose: {
        ...seatedBase,
        torsoLeanX: 0.06,
        headTiltX: 0.12,
        leftShoulderX: -0.58,
        leftElbowX: -0.82 + Math.sin(frame * 0.3) * 0.04,
        rightShoulderX: -0.56,
        rightElbowX: -0.8,
      },
      hpPose: {
        ...seatedBase,
        torsoLeanX: -0.04,
        headTiltX: 0.18,
        leftShoulderX: -0.72,
        leftShoulderZ: 0.18,
        leftElbowX: -1.05,
        leftElbowZ: -0.22,
        rightShoulderX: -0.45,
        rightElbowX: -0.78 + Math.sin(frame * 0.28) * 0.05,
      },
    },
  };
}

const WhatsAppBadgeIcon: React.FC<{ size?: number }> = ({ size = 40 }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
    <path
      d="M24 6C14.06 6 6 13.76 6 23.34C6 26.86 7.09 30.14 8.96 32.88L6.6 41.2L15.22 38.94C17.85 40.28 20.84 41.04 24 41.04C33.94 41.04 42 33.28 42 23.7C42 14.12 33.94 6 24 6Z"
      fill="#F7F1E5"
    />
    <path
      d="M19.3 15.8C18.9 15 18.5 14.9 18 14.9H17C16.5 14.9 15.8 15.1 15.3 15.7C14.8 16.3 13.6 17.4 13.6 19.7C13.6 22 15.3 24.3 15.5 24.6C15.8 24.9 18.8 29.8 23.6 31.7C27.5 33.2 28.3 32.9 29.2 32.8C30.1 32.7 32 31.6 32.4 30.5C32.8 29.4 32.8 28.5 32.7 28.3C32.5 28.1 32.1 28 31.6 27.7C31.1 27.4 28.5 26.2 28 26C27.5 25.8 27.1 25.7 26.8 26.2C26.4 26.7 25.5 27.8 25.2 28.1C24.9 28.5 24.6 28.5 24.1 28.2C23.6 28 21.9 27.4 20 25.7C18.5 24.4 17.5 22.7 17.2 22.2C16.9 21.7 17.2 21.4 17.4 21.2C17.7 20.9 18 20.5 18.2 20.2C18.5 19.9 18.6 19.7 18.8 19.3C19 19 18.9 18.6 18.7 18.3C18.6 18 17.6 15.7 19.3 15.8Z"
      fill="#314140"
    />
  </svg>
);

export const Scene5WebVsIgWa: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const worldState = buildWorldState(frame, fps);

  const qIn =
    frame < S5_BEAT.questionIn
      ? 0
      : spring({ frame: frame - S5_BEAT.questionIn, fps, config: { damping: 14, stiffness: 165 } });
  const qOut = interpolate(frame, [S5_ENDCARD_IN - 8, S5_ENDCARD_IN + 4], [1, 0], clamp);
  const questionShow = qIn * qOut;

  const endIn =
    frame < S5_ENDCARD_IN
      ? 0
      : spring({ frame: frame - S5_ENDCARD_IN, fps, config: { damping: 14, stiffness: 155 } });

  const cursorBlink = Math.floor(frame / 14) % 2 === 0 ? 1 : 0.15;

  return (
    <AbsoluteFill style={{ backgroundColor: P.creamWall }}>
      <Audio src={staticFile(S5_VO_PATH)} volume={1} />

      <SfxCue frame={14} sfx="pop-plop" volume={0.22} />
      <SfxCue frame={28} sfx="pop-in" volume={0.2} />
      <SfxCue frame={44} sfx="k1" volume={0.22} />
      <SfxCue frame={65} sfx="tick-soft" volume={0.24} />
      <SfxCue frame={92} sfx="k2" volume={0.22} />
      <SfxCue frame={108} sfx="pop-pluck" volume={0.2} />
      <SfxCue frame={138} sfx="transition-whoosh-soft" volume={0.26} />
      <SfxCue frame={165} sfx="data-reveal" volume={0.24} />
      <SfxCue frame={286} sfx="transition-minimize" volume={0.24} />
      <SfxCue frame={330} sfx="confirm-chime" volume={0.26} />
      <SfxCue frame={370} sfx="pop-in" volume={0.24} />
      <SfxCue frame={442} sfx="pop-plop" volume={0.26} />
      <SfxCue frame={S5_ENDCARD_IN} sfx="confirm-glass" volume={0.28} />

      <ThreeCanvas
        width={WIDTH}
        height={HEIGHT}
        orthographic
        shadows="percentage"
        camera={{
          position: worldState.cam.pos,
          zoom: worldState.cam.zoom,
          near: 0.1,
          far: 90,
        }}
        style={{ width: '100%', height: '100%' }}
      >
        <HomeWorldScene5 state={worldState} />
      </ThreeCanvas>

      {endIn > 0.01 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundColor: `rgba(49, 65, 64, ${0.42 * endIn})`,
            pointerEvents: 'none',
          }}
        />
      )}

      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: 440,
          background:
            'linear-gradient(to top, rgba(32, 43, 42, 0.84) 0%, rgba(32, 43, 42, 0.52) 55%, rgba(32, 43, 42, 0) 100%)',
          pointerEvents: 'none',
        }}
      />

      {questionShow > 0.01 && (
        <div
          style={{
            position: 'absolute',
            top: 204,
            left: 72,
            right: 72,
            opacity: questionShow,
            transform: `translate3d(0, ${(1 - questionShow) * 24}px, 0) scale(${0.95 + 0.05 * questionShow})`,
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              backgroundColor: 'rgba(247, 241, 229, 0.96)',
              borderRadius: 34,
              border: `4px solid ${P.slatePine}`,
              boxShadow: '0 22px 46px rgba(49, 65, 64, 0.24)',
              padding: '34px 36px 32px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              textAlign: 'center',
            }}
          >
            <div
              style={{
                padding: '7px 22px',
                borderRadius: 999,
                backgroundColor: P.accent,
                color: P.creamLight,
                fontFamily: S5_FONTS.body,
                fontSize: 22,
                fontWeight: 800,
                letterSpacing: 1.6,
                marginBottom: 16,
              }}
            >
              BAGIKAN CERITAMU
            </div>
            <div
              style={{
                fontFamily: S5_FONTS.display,
                fontSize: 66,
                fontWeight: 700,
                lineHeight: 1.02,
                color: P.slatePine,
                letterSpacing: 0.6,
              }}
            >
              Usahamu sekarang jualan lewat apa aja?
            </div>

            <div
              style={{
                marginTop: 24,
                width: '100%',
                backgroundColor: '#FFFFFF',
                borderRadius: 24,
                border: `3px solid ${P.sageLight}`,
                padding: '16px 20px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  fontFamily: S5_FONTS.body,
                  fontSize: 27,
                  fontWeight: 600,
                  color: P.sageDeep,
                }}
              >
                <span>Tulis di kolom komentar</span>
                <span
                  style={{
                    display: 'inline-block',
                    width: 3,
                    height: 28,
                    backgroundColor: P.accent,
                    opacity: cursorBlink,
                  }}
                />
              </div>
              <div
                style={{
                  padding: '10px 22px',
                  borderRadius: 16,
                  backgroundColor: P.slatePine,
                  color: P.creamLight,
                  fontFamily: S5_FONTS.body,
                  fontSize: 22,
                  fontWeight: 800,
                }}
              >
                Jawab
              </div>
            </div>

            <div
              style={{
                marginTop: 18,
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'center',
                gap: 12,
              }}
            >
              {['IG & WhatsApp', 'Sudah punya Website', 'Baru mau mulai'].map((chip) => (
                <div
                  key={chip}
                  style={{
                    padding: '9px 18px',
                    borderRadius: 999,
                    backgroundColor: P.creamWarm,
                    border: `2px solid ${P.oakMid}`,
                    color: P.slatePine,
                    fontFamily: S5_FONTS.body,
                    fontSize: 22,
                    fontWeight: 700,
                  }}
                >
                  {chip}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {endIn > 0.01 && (
        <div
          style={{
            position: 'absolute',
            top: 236,
            left: 76,
            right: 76,
            opacity: endIn,
            transform: `translate3d(0, ${(1 - endIn) * 32}px, 0) scale(${0.94 + 0.06 * endIn})`,
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              backgroundColor: 'rgba(247, 241, 229, 0.97)',
              borderRadius: 36,
              border: `4px solid ${P.slatePine}`,
              boxShadow: '0 28px 60px rgba(32, 43, 42, 0.36)',
              padding: '38px 42px 40px',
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
                gap: 26,
                padding: '14px 30px',
                borderRadius: 24,
                backgroundColor: P.slatePine,
                marginBottom: 22,
              }}
            >
              <CustomSVGIcon
                name="globe-meridian"
                size={42}
                color={P.creamLight}
                accentColor={P.accentSoft}
                strokeWidth={3.2}
                startFrame={S5_ENDCARD_IN}
              />
              <BrandLogo brand="instagram" size={40} />
              <BrandLogo brand="tiktok" size={40} />
              <WhatsAppBadgeIcon size={42} />
            </div>

            <div
              style={{
                fontFamily: S5_FONTS.display,
                fontSize: 88,
                fontWeight: 700,
                lineHeight: 0.96,
                letterSpacing: 3,
                color: P.slatePine,
              }}
            >
              MOHEF TECH
            </div>

            <div
              style={{
                marginTop: 14,
                padding: '10px 28px',
                borderRadius: 999,
                backgroundColor: P.accent,
                color: P.creamLight,
                fontFamily: S5_FONTS.body,
                fontSize: 30,
                fontWeight: 800,
                letterSpacing: 1.1,
              }}
            >
              Konsultasi Dulu Gratis
            </div>

            <div
              style={{
                width: '100%',
                height: 3,
                borderRadius: 2,
                backgroundColor: P.creamShadow,
                margin: '26px 0 22px',
              }}
            />

            <div
              style={{
                width: '100%',
                display: 'flex',
                flexDirection: 'column',
                gap: 13,
                textAlign: 'left',
              }}
            >
              {[
                { tag: 'WEB', text: 'moheftech.pages.dev', primary: true },
                { tag: 'IG', text: 'Instagram: moheftech', primary: false },
                { tag: 'TT', text: 'TikTok: moheftech_', primary: false },
                { tag: 'WA', text: 'WhatsApp: 082336744354', primary: false },
              ].map((row) => (
                <div
                  key={row.tag}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    backgroundColor: row.primary ? P.slatePine : '#FFFFFF',
                    borderRadius: 20,
                    border: `2px solid ${row.primary ? P.slatePine : P.creamShadow}`,
                    borderLeft: `8px solid ${row.primary ? P.accent : P.sageMid}`,
                    padding: '15px 22px',
                  }}
                >
                  <div
                    style={{
                      fontFamily: S5_FONTS.body,
                      fontSize: 33,
                      fontWeight: 700,
                      color: row.primary ? P.creamLight : P.slatePine,
                      letterSpacing: 0.3,
                      lineHeight: 1.2,
                    }}
                  >
                    {row.text}
                  </div>
                  <div
                    style={{
                      fontFamily: S5_FONTS.mono,
                      fontSize: 22,
                      fontWeight: 700,
                      letterSpacing: 1.6,
                      color: row.primary ? P.sunGlow : P.sageDeep,
                    }}
                  >
                    {row.tag}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <BottomSubtitleBar
        words={S5_WORDS}
        stylePreset={S5_SUBTITLE_PRESET}
        fontSize={39}
        bottomOffset={306}
        maxWordsPerLine={6}
      />
    </AbsoluteFill>
  );
};
