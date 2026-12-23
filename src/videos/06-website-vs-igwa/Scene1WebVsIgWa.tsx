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
import { BottomSubtitleBar, SfxCue } from '../../lib/motion-craft';
import { camPose, V3 } from './world/camera';
import { ENTRANCE, KEEPER_POS, PHONE_HERO } from './world/layout';
import { SHOP_PALETTE as P } from './world/palette';
import { blendPose, idlePose, keeperBusyPose, walkPose } from './world/poses';
import { PersonState, ShopWorld, WorldState } from './world/ShopWorld';
import {
  HEIGHT,
  S1_BEAT,
  S1_BUBBLES,
  S1_CAM,
  S1_CUSTOMER,
  S1_FONTS,
  S1_PARCELS,
  S1_SUBTITLE_PRESET,
  S1_VO_PATH,
  S1_WORDS,
  WIDTH,
} from './scene1Timeline';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const QUERY_LEN = 15;

function buildCustomer(frame: number): PersonState | null {
  if (frame < 146) return null;

  const [sx, sy, sz] = S1_CUSTOMER.enterFrom;
  const [mx, , mz] = S1_CUSTOMER.stopAt;
  const [ex, , ez] = ENTRANCE;

  const enterT = interpolate(frame, [152, 208], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const approachT = interpolate(frame, [354, 408], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });

  const pos: V3 = [
    sx + (mx - sx) * enterT + (ex - mx) * approachT,
    sy,
    sz + (mz - sz) * enterT + (ez - mz) * approachT,
  ];

  const turnStop = interpolate(frame, [198, 214], [Math.PI / 2, 0.85], {
    ...clamp,
    easing: Easing.inOut(Easing.quad),
  });
  const turnDoor = interpolate(frame, [348, 376], [0, 2.15], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
  const rotY = turnStop + turnDoor;
  const phoneHold = interpolate(frame, [282, 296], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const phoneGlow = phoneHold > 0.05 ? 0.55 + 0.45 * Math.max(0, Math.sin(frame * 0.22)) : 0;

  if (frame < 208) {
    const speed = interpolate(frame, [152, 162, 196, 208], [0.5, 1, 0.75, 0], clamp);
    return { pos, rotY, pose: walkPose(enterT * Math.PI * 5.2, speed), phoneGlow: 0 };
  }

  if (frame < 354) {
    const confEnv =
      interpolate(frame, [208, 222], [0, 1], clamp) *
      interpolate(frame, [276, 290], [1, 0], clamp);
    const look = Math.sin(((frame - 210) / 30) * Math.PI * 1.35) * confEnv;
    const base = idlePose(frame);
    const confused = {
      ...base,
      torsoTwistY: look * 0.16,
      headTiltY: look * 0.68,
      headTiltZ: look * 0.08,
      leftShoulderX: -0.35 * confEnv,
      leftShoulderZ: 0.14 + 0.28 * confEnv,
      leftElbowX: -0.16 - 0.68 * confEnv,
    };
    const tap = Math.sin(frame * 0.75) * 0.04 * interpolate(frame, [295, 326, 336], [0, 1, 0], clamp);
    const checkPhone = {
      ...base,
      torsoLeanX: 0.05,
      headTiltX: 0.34,
      headTiltY: 0.14,
      leftShoulderX: -0.76,
      leftShoulderZ: 0.2,
      leftElbowX: -1.18 + tap,
      leftElbowZ: -0.32,
      rightShoulderX: -0.26,
      rightShoulderZ: -0.16,
      rightElbowX: -0.45,
    };
    return {
      pos,
      rotY,
      pose: blendPose(confused, checkPhone, phoneHold),
      phoneGlow,
    };
  }

  const speed = interpolate(frame, [354, 364, 396, 408], [0.4, 1, 0.7, 0], clamp);
  const arriveBlend = interpolate(frame, [400, 412], [0, 1], clamp);
  const nod = Math.sin(interpolate(frame, [408, 423], [0, Math.PI], clamp)) * 0.12;
  const walkWithPhone = {
    ...walkPose(approachT * Math.PI * 3.2, speed),
    leftShoulderX: -0.52,
    leftShoulderZ: 0.18,
    leftElbowX: -0.92,
    leftElbowZ: -0.2,
  };
  const stand = {
    ...idlePose(frame),
    headTiltX: -0.05 + nod,
    leftShoulderX: -0.46,
    leftShoulderZ: 0.18,
    leftElbowX: -0.82,
    leftElbowZ: -0.18,
  };
  return {
    pos,
    rotY,
    pose: blendPose(walkWithPhone, stand, arriveBlend),
    phoneGlow,
  };
}

function buildKeeper(frame: number): { keeper: PersonState; phoneGlow: number } {
  const greetT = interpolate(frame, [362, 396], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
  const busy = keeperBusyPose(frame, 1 - greetT * 0.9);
  const wave =
    Math.sin(((frame - 380) / 30) * Math.PI * 2.6) *
    interpolate(frame, [378, 394], [0, 1], clamp);
  const welcome = {
    bobY: Math.sin((frame / 30) * Math.PI * 1.1) * 0.012,
    torsoLeanX: 0.04,
    torsoTwistY: 0.04,
    headTiltX: 0.02,
    headTiltY: 0.04,
    headTiltZ: 0.05 + wave * 0.04,
    leftShoulderX: -0.22,
    leftShoulderZ: 0.18,
    leftElbowX: -0.5,
    rightShoulderX: -0.25,
    rightShoulderZ: -1.95 - wave * 0.16,
    rightElbowX: -0.28,
    rightElbowZ: -0.28 - wave * 0.34,
  };
  const phoneGlow =
    (1 - greetT) * (0.35 + 0.65 * Math.max(0, Math.sin(frame * 0.25)));

  return {
    keeper: {
      pos: KEEPER_POS,
      rotY: 0.16,
      pose: blendPose(busy, welcome, greetT),
    },
    phoneGlow,
  };
}

function buildWorldState(frame: number, fps: number): WorldState {
  const cam = camPose(S1_CAM, frame);
  const { keeper, phoneGlow } = buildKeeper(frame);
  const customer = buildCustomer(frame);
  const custPos = customer ? customer.pos : S1_CUSTOMER.stopAt;

  const dx = cam.pos[0] - cam.target[0];
  const dy = cam.pos[1] - cam.target[1];
  const dz = cam.pos[2] - cam.target[2];
  const clen = Math.hypot(dx, dy, dz) || 1;
  const cx = dx / clen;
  const cy = dy / clen;
  const cz = dz / clen;

  const heroPos: V3 = [
    PHONE_HERO[0] + cx * 2.6,
    PHONE_HERO[1] + cy * 2.6,
    PHONE_HERO[2] + cz * 2.6,
  ];
  const handPos: V3 = [custPos[0] + 0.3, 1.12, custPos[2] + 0.15];

  const emerge =
    frame < S1_BEAT.website - 4
      ? 0
      : spring({
          frame: frame - (S1_BEAT.website - 4),
          fps,
          config: { damping: 14, stiffness: 145, mass: 0.85 },
        });
  const travel = interpolate(frame, [287, 312], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const phonePos: V3 = [
    handPos[0] + (heroPos[0] - handPos[0]) * travel,
    handPos[1] + (heroPos[1] - handPos[1]) * travel + Math.sin(travel * Math.PI) * 0.32,
    handPos[2] + (heroPos[2] - handPos[2]) * travel,
  ];
  const tether =
    interpolate(frame, [288, 298], [0, 1], clamp) *
    interpolate(frame, [322, 344], [1, 0], clamp);

  const typed = Math.round(interpolate(frame, [295, 324], [0, QUERY_LEN], clamp));
  const results = interpolate(frame, [325, 340], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const highlight = interpolate(frame, [334, 348], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const tap = interpolate(frame, [354, 365], [0, 1], clamp);
  const browser = interpolate(frame, [362, 380], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });

  const lblKenalIn =
    frame < S1_BEAT.kenal + 4
      ? 0
      : spring({
          frame: frame - (S1_BEAT.kenal + 4),
          fps,
          config: { damping: 14, stiffness: 180 },
        });
  const lblKenalOut = interpolate(frame, [280, 292], [1, 0], clamp);
  const lblKenalShow = lblKenalIn * lblKenalOut;

  const lblFoundShow =
    frame < S1_BEAT.menemukan - 4
      ? 0
      : spring({
          frame: frame - (S1_BEAT.menemukan - 4),
          fps,
          config: { damping: 14, stiffness: 180 },
        });

  const ux = -cy * cx;
  const uy = cx * cx + cz * cz;
  const uz = -cy * cz;
  const ulen = Math.hypot(ux, uy, uz) || 1;
  const lblFoundPos: V3 = [
    heroPos[0] + (ux / ulen) * 2.1,
    heroPos[1] + (uy / ulen) * 2.1,
    heroPos[2] + (uz / ulen) * 2.1,
  ];

  return {
    frame,
    cam,
    bubbles: S1_BUBBLES,
    parcels: S1_PARCELS,
    keeper,
    phoneGlow,
    customer,
    floatingPhone:
      emerge > 0.005
        ? {
            origin: handPos,
            pos: phonePos,
            scale: emerge,
            tether,
            typed,
            results,
            highlight,
            tap,
            browser,
          }
        : null,
    labels: [
      {
        text: 'CUMA YANG SUDAH KENAL',
        pos: [custPos[0], 2.42, custPos[2]],
        show: lblKenalShow,
      },
      {
        text: 'BISA DITEMUKAN',
        pos: lblFoundPos,
        show: lblFoundShow,
      },
    ],
  };
}

export const Scene1WebVsIgWa: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const worldState = buildWorldState(frame, fps);

  const titleIn = spring({
    frame,
    fps,
    config: { damping: 18, stiffness: 180 },
    durationInFrames: 18,
  });

  return (
    <AbsoluteFill style={{ backgroundColor: P.creamWall }}>
      <Audio src={staticFile(S1_VO_PATH)} volume={1} />

      <SfxCue frame={6} sfx="pop-plop" volume={0.22} />
      <SfxCue frame={22} sfx="pop-in" volume={0.2} />
      <SfxCue frame={52} sfx="pop-plop" volume={0.18} />
      <SfxCue frame={84} sfx="click-soft" volume={0.18} />
      <SfxCue frame={118} sfx="pop-in" volume={0.18} />
      <SfxCue frame={150} sfx="transition-whoosh-soft" volume={0.24} />
      <SfxCue frame={198} sfx="pop-pluck" volume={0.22} />
      <SfxCue frame={288} sfx="pop-in" volume={0.26} />
      <SfxCue frame={296} sfx="typing-soft" volume={0.2} />
      <SfxCue frame={330} sfx="confirm-glass" volume={0.24} />
      <SfxCue frame={355} sfx="click-select" volume={0.24} />
      <SfxCue frame={363} sfx="transition-swipe" volume={0.22} />

      <ThreeCanvas
        width={WIDTH}
        height={HEIGHT}
        orthographic
        shadows="percentage"
        camera={{
          position: worldState.cam.pos,
          zoom: worldState.cam.zoom,
          near: 0.1,
          far: 80,
        }}
        style={{ width: '100%', height: '100%' }}
      >
        <ShopWorld state={worldState} />
      </ThreeCanvas>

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

      <div
        style={{
          position: 'absolute',
          top: 196,
          left: 64,
          right: 64,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          pointerEvents: 'none',
          opacity: 0.92 + 0.08 * titleIn,
          transform: `translate3d(0, ${(1 - titleIn) * 10}px, 0)`,
        }}
      >
        <div
          style={{
            fontFamily: S1_FONTS.display,
            fontSize: 78,
            fontWeight: 700,
            lineHeight: 0.98,
            letterSpacing: 1.4,
            color: P.slatePine,
          }}
        >
          WEBSITE{' '}
          <span style={{ color: P.accent }}>vs</span>{' '}
          CUMA IG/WA
        </div>
        <div
          style={{
            marginTop: 12,
            width: 76,
            height: 5,
            borderRadius: 3,
            backgroundColor: P.accent,
          }}
        />
      </div>

      <BottomSubtitleBar
        words={S1_WORDS}
        stylePreset={S1_SUBTITLE_PRESET}
        fontSize={39}
        bottomOffset={306}
        maxWordsPerLine={6}
      />
    </AbsoluteFill>
  );
};
