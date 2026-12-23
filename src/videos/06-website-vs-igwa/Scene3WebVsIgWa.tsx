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
import { HomeWorldScene3, ROOM_SPACING, RoomActorState, Scene3WorldState } from './world/HomeWorldScene3';
import { SHOP_PALETTE as P } from './world/palette';
import { blendPose, idlePose } from './world/poses';
import {
  HEIGHT,
  S3_ADMIN_BUBBLES,
  S3_BEAT,
  S3_CAM,
  S3_CUT_CUSTOMER,
  S3_CUT_OWNER,
  S3_SUBTITLE_PRESET,
  S3_VO_PATH,
  S3_WORDS,
  WIDTH,
} from './scene3Timeline';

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

function buildAdminActor(frame: number, fps: number, v: ReturnType<typeof camVectors>): RoomActorState {
  const personPos: V3 = [-0.74, 0.2, -0.96];
  const panicT = interpolate(frame, [66, 94], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const frantic = Math.sin(frame * 0.42);
  const tap = Math.sin(frame * 0.85) * 0.06;

  const busyPose = {
    ...idlePose(frame),
    bobY: -0.24 + Math.sin(frame * 0.18) * 0.008,
    torsoLeanX: 0.12,
    torsoTwistY: 0.14 + Math.sin(frame * 0.22) * 0.12,
    headTiltX: 0.24,
    headTiltY: 0.12 + Math.sin(frame * 0.26) * 0.16,
    leftHipX: -1.45,
    rightHipX: -1.45,
    leftKneeX: 1.45,
    rightKneeX: 1.45,
    leftShoulderX: -0.78,
    leftShoulderZ: 0.22,
    leftElbowX: -1.16 + tap,
    leftElbowZ: -0.28,
    rightShoulderX: -0.72,
    rightShoulderZ: -0.18,
    rightElbowX: -0.92 + Math.sin(frame * 0.65) * 0.12,
  };

  const panicPose = {
    ...busyPose,
    torsoLeanX: -0.06 + frantic * 0.06,
    torsoTwistY: frantic * 0.24,
    headTiltX: -0.08 + Math.abs(frantic) * 0.08,
    headTiltY: frantic * 0.48,
    headTiltZ: frantic * 0.14,
    leftShoulderX: -1.25,
    leftShoulderZ: 0.48,
    leftElbowX: -1.65,
    leftElbowZ: -0.45,
    rightShoulderX: -1.28,
    rightShoulderZ: -0.48,
    rightElbowX: -1.65,
    rightElbowZ: 0.45,
  };

  const handPos: V3 = [personPos[0] + 0.24, 1.06, personPos[2] + 0.26];
  const heroBase: V3 = [1.34, 1.62, -0.34];
  const heroPos: V3 = [heroBase[0] + v.cx * 2.4, heroBase[1] + v.cy * 2.4, heroBase[2] + v.cz * 2.4];

  const emerge = spring({ frame: Math.max(0, frame - 4), fps, config: { damping: 14, stiffness: 150, mass: 0.85 } });
  const travel = interpolate(frame, [4, 24], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const screenPos: V3 = [
    handPos[0] + (heroPos[0] - handPos[0]) * travel,
    handPos[1] + (heroPos[1] - handPos[1]) * travel + Math.sin(travel * Math.PI) * 0.22,
    handPos[2] + (heroPos[2] - handPos[2]) * travel,
  ];

  const unreadCount = 24 + Math.round(interpolate(frame, [0, 120], [0, 22], clamp));
  const lblIn =
    frame < S3_BEAT.salahCatat - 4
      ? 0
      : spring({ frame: frame - (S3_BEAT.salahCatat - 4), fps, config: { damping: 15, stiffness: 170 } });
  const lblOut = interpolate(frame, [S3_CUT_CUSTOMER - 14, S3_CUT_CUSTOMER - 4], [1, 0], clamp);

  return {
    pos: personPos,
    rotY: 0.36,
    pose: blendPose(busyPose, panicPose, panicT),
    phoneGlow: 0.6 + 0.4 * Math.max(0, Math.sin(frame * 0.35)),
    expression: frame >= 56 ? 'panic' : 'neutral',
    variant: 'shopkeeper',
    shirtColor: P.creamLight,
    hairColor: P.oakDark,
    screen: {
      origin: handPos,
      pos: screenPos,
      scale: emerge,
      tether: interpolate(frame, [6, 24], [0, 1], clamp),
      scroll: interpolate(frame, [26, 118], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) }),
      unreadCount,
      errorPulse: interpolate(frame, [38, 65], [0, 1], clamp),
    },
    label: {
      text: 'REKAP MANUAL · RAWAN SALAH',
      pos: [heroPos[0] + v.ux * 2.15, heroPos[1] + v.uy * 2.15, heroPos[2] + v.uz * 2.15],
      show: lblIn * lblOut,
    },
  };
}

function buildCustomerActor(frame: number, fps: number, v: ReturnType<typeof camVectors>): RoomActorState {
  const personPos: V3 = [-0.74, 0.2, -0.96];
  const tapGesture = Math.sin(frame * 0.3) * 0.05 * interpolate(frame, [210, 295], [1, 0], clamp);

  const personPose = {
    ...idlePose(frame),
    bobY: -0.24 + Math.sin(frame * 0.08) * 0.006,
    torsoLeanX: 0.04,
    torsoTwistY: 0.14,
    headTiltX: 0.16,
    headTiltY: 0.22,
    leftHipX: -1.45,
    rightHipX: -1.45,
    leftKneeX: 1.45,
    rightKneeX: 1.45,
    leftShoulderX: -0.74,
    leftShoulderZ: 0.18,
    leftElbowX: -1.08,
    leftElbowZ: -0.22,
    rightShoulderX: -0.58,
    rightShoulderZ: -0.16,
    rightElbowX: -0.88 + tapGesture,
    rightElbowZ: 0.18,
  };

  const handPos: V3 = [personPos[0] + 0.24, 1.06, personPos[2] + 0.26];
  const heroBase: V3 = [1.38, 1.62, -0.34];
  const heroPos: V3 = [heroBase[0] + v.cx * 2.4, heroBase[1] + v.cy * 2.4, heroBase[2] + v.cz * 2.4];

  const emerge = spring({
    frame: Math.max(0, frame - (S3_CUT_CUSTOMER + 6)),
    fps,
    config: { damping: 14, stiffness: 150, mass: 0.85 },
  });
  const travel = interpolate(frame, [S3_CUT_CUSTOMER + 6, S3_CUT_CUSTOMER + 26], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const screenPos: V3 = [
    handPos[0] + (heroPos[0] - handPos[0]) * travel,
    handPos[1] + (heroPos[1] - handPos[1]) * travel + Math.sin(travel * Math.PI) * 0.22,
    handPos[2] + (heroPos[2] - handPos[2]) * travel,
  ];

  const stepIndex = frame < S3_BEAT.checkout - 6 ? 0 : frame < S3_BEAT.pembayaran - 8 ? 1 : 2;
  const tap1 = interpolate(frame, [S3_BEAT.keranjang + 10, S3_BEAT.keranjang + 24], [0, 1], clamp);
  const tap2 = interpolate(frame, [S3_BEAT.checkout + 12, S3_BEAT.checkout + 26], [0, 1], clamp);
  const tap = stepIndex === 0 ? tap1 : stepIndex === 1 ? tap2 : 0;

  const lblIn =
    frame < S3_BEAT.keranjang - 12
      ? 0
      : spring({ frame: frame - (S3_BEAT.keranjang - 12), fps, config: { damping: 15, stiffness: 170 } });
  const lblOut = interpolate(frame, [S3_CUT_OWNER - 14, S3_CUT_OWNER - 4], [1, 0], clamp);

  return {
    pos: personPos,
    rotY: 0.36,
    pose: personPose,
    phoneGlow: 0.75,
    expression: 'smile',
    variant: 'customer',
    shirtColor: P.sageMid,
    hairColor: P.slatePine,
    screen: {
      origin: handPos,
      pos: screenPos,
      scale: emerge,
      tether: interpolate(frame, [S3_CUT_CUSTOMER + 8, S3_CUT_CUSTOMER + 26], [0, 1], clamp),
      stepIndex,
      tap,
    },
    label: {
      text: 'KERANJANG → CHECKOUT → BAYAR',
      pos: [heroPos[0] + v.ux * 2.18, heroPos[1] + v.uy * 2.18, heroPos[2] + v.uz * 2.18],
      show: lblIn * lblOut,
    },
  };
}

function buildOwnerActor(frame: number, fps: number, v: ReturnType<typeof camVectors>): RoomActorState {
  const personPos: V3 = [-0.74, 0.2, -0.96];
  const nod = Math.sin(interpolate(frame, [S3_CUT_OWNER + 10, S3_CUT_OWNER + 40], [0, Math.PI], clamp)) * 0.08;

  const personPose = {
    ...idlePose(frame),
    bobY: -0.24 + Math.sin(frame * 0.08) * 0.008,
    torsoLeanX: -0.05,
    torsoTwistY: 0.14,
    headTiltX: -0.02 + nod,
    headTiltY: 0.18,
    leftHipX: -1.45,
    rightHipX: -1.45,
    leftKneeX: 1.45,
    rightKneeX: 1.45,
    leftShoulderX: -0.35,
    leftShoulderZ: 0.16,
    leftElbowX: -0.68,
    rightShoulderX: -0.38,
    rightShoulderZ: -0.16,
    rightElbowX: -0.64,
  };

  const deskOrigin: V3 = [-0.18, 0.94, -0.3];
  const heroBase: V3 = [1.36, 1.62, -0.34];
  const heroPos: V3 = [heroBase[0] + v.cx * 2.4, heroBase[1] + v.cy * 2.4, heroBase[2] + v.cz * 2.4];
  const emerge = spring({
    frame: Math.max(0, frame - (S3_CUT_OWNER + 6)),
    fps,
    config: { damping: 14, stiffness: 155, mass: 0.85 },
  });

  const lblShow =
    frame < S3_CUT_OWNER + 10
      ? 0
      : spring({ frame: frame - (S3_CUT_OWNER + 10), fps, config: { damping: 15, stiffness: 170 } });

  return {
    pos: personPos,
    rotY: 0.36,
    pose: personPose,
    phoneGlow: 0,
    expression: 'smile',
    variant: 'shopkeeper',
    shirtColor: P.creamLight,
    hairColor: P.oakDark,
    screen: {
      origin: deskOrigin,
      pos: heroPos,
      scale: emerge,
      tether: interpolate(frame, [S3_CUT_OWNER + 8, S3_CUT_OWNER + 22], [0, 1], clamp),
      reveal: interpolate(frame, [S3_CUT_OWNER + 8, S3_CUT_OWNER + 38], [0, 1], {
        ...clamp,
        easing: Easing.out(Easing.cubic),
      }),
    },
    label: {
      text: 'ORDER TERTATA · TERCATAT OTOMATIS',
      pos: [heroPos[0] + v.ux * 2.18, heroPos[1] + v.uy * 2.18, heroPos[2] + v.uz * 2.18],
      show: lblShow,
    },
  };
}

function buildWorldState(frame: number, fps: number): Scene3WorldState {
  const cam = camPose(S3_CAM, frame);
  const v = camVectors(cam);

  const pan1 = interpolate(frame, [S3_CUT_CUSTOMER - 10, S3_CUT_CUSTOMER + 14], [0, ROOM_SPACING], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
  const pan2 = interpolate(frame, [S3_CUT_OWNER - 10, S3_CUT_OWNER + 12], [0, ROOM_SPACING], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
  const panX = pan1 + pan2;
  const nightFactor = interpolate(frame, [S3_CUT_CUSTOMER - 8, S3_CUT_CUSTOMER + 12], [1, 0], clamp);

  return {
    frame,
    cam,
    panX,
    nightFactor,
    admin: frame < S3_CUT_CUSTOMER + 18 ? buildAdminActor(frame, fps, v) : null,
    customer:
      frame >= S3_CUT_CUSTOMER - 14 && frame < S3_CUT_OWNER + 16
        ? buildCustomerActor(frame, fps, v)
        : null,
    owner: frame >= S3_CUT_OWNER - 14 ? buildOwnerActor(frame, fps, v) : null,
    adminBubbles: S3_ADMIN_BUBBLES,
  };
}

export const Scene3WebVsIgWa: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const worldState = buildWorldState(frame, fps);

  return (
    <AbsoluteFill style={{ backgroundColor: P.creamWall }}>
      <Audio src={staticFile(S3_VO_PATH)} volume={1} />

      <SfxCue frame={6} sfx="pop-plop" volume={0.22} />
      <SfxCue frame={20} sfx="pop-in" volume={0.2} />
      <SfxCue frame={34} sfx="k1" volume={0.22} />
      <SfxCue frame={46} sfx="k2" volume={0.22} />
      <SfxCue frame={62} sfx="k3" volume={0.22} />
      <SfxCue frame={78} sfx="pop-pluck" volume={0.24} />
      <SfxCue frame={96} sfx="impact-soft" volume={0.2} />
      <SfxCue frame={136} sfx="transition-whoosh-soft" volume={0.26} />
      <SfxCue frame={150} sfx="pop-in" volume={0.24} />
      <SfxCue frame={236} sfx="click-select" volume={0.24} />
      <SfxCue frame={266} sfx="click-select" volume={0.24} />
      <SfxCue frame={292} sfx="confirm-chime" volume={0.26} />
      <SfxCue frame={300} sfx="transition-swipe" volume={0.24} />
      <SfxCue frame={314} sfx="confirm-glass" volume={0.26} />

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
        <HomeWorldScene3 state={worldState} />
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

      <BottomSubtitleBar
        words={S3_WORDS}
        stylePreset={S3_SUBTITLE_PRESET}
        fontSize={39}
        bottomOffset={306}
        maxWordsPerLine={6}
      />
    </AbsoluteFill>
  );
};
