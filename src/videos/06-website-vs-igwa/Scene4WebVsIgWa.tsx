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
import {
  HomeWorldScene4,
  OfficialActorState,
  ROOM_SPACING,
  ScamActorState,
  Scene4WorldState,
} from './world/HomeWorldScene4';
import { SHOP_PALETTE as P } from './world/palette';
import { blendPose, idlePose } from './world/poses';
import {
  HEIGHT,
  S4_BEAT,
  S4_CAM,
  S4_CUT_WEB,
  S4_SCAM_BUBBLES,
  S4_SUBTITLE_PRESET,
  S4_VO_PATH,
  S4_WORDS,
  WIDTH,
} from './scene4Timeline';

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

function buildScamActor(frame: number, fps: number, v: ReturnType<typeof camVectors>): ScamActorState {
  const personPos: V3 = [-0.66, 0.2, -0.72];
  const confuseT = interpolate(frame, [S4_BEAT.dibajak - 4, S4_BEAT.ditiru], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
  const sway = Math.sin(frame * 0.22);

  const calmPose = {
    ...idlePose(frame),
    bobY: -0.3 + Math.sin(frame * 0.1) * 0.006,
    torsoLeanX: -0.06,
    torsoTwistY: 0.16,
    headTiltX: 0.18,
    headTiltY: 0.24,
    leftHipX: -1.45,
    rightHipX: -1.45,
    leftKneeX: 1.45,
    rightKneeX: 1.45,
    leftShoulderX: -0.74,
    leftShoulderZ: 0.18,
    leftElbowX: -1.08,
    leftElbowZ: -0.22,
    rightShoulderX: -0.52,
    rightShoulderZ: -0.18,
    rightElbowX: -0.92 + Math.sin(frame * 0.35) * 0.05,
    rightElbowZ: 0.2,
  };

  const confusedPose = {
    ...calmPose,
    torsoLeanX: -0.02,
    torsoTwistY: 0.12 + sway * 0.1,
    headTiltX: 0.12,
    headTiltY: 0.18 + sway * 0.34,
    headTiltZ: sway * 0.12,
    rightShoulderX: -0.82,
    rightShoulderZ: -0.24,
    rightElbowX: -1.18 + Math.sin(frame * 0.32) * 0.08,
    rightElbowZ: 0.34,
  };

  const handPos: V3 = [personPos[0] + 0.24, 1.02, personPos[2] + 0.28];
  const heroBase: V3 = [1.34, 1.62, -0.34];
  const heroPos: V3 = [heroBase[0] + v.cx * 2.4, heroBase[1] + v.cy * 2.4, heroBase[2] + v.cz * 2.4];

  const emerge = spring({
    frame: Math.max(0, frame - 4),
    fps,
    config: { damping: 14, stiffness: 150, mass: 0.85 },
  });
  const travel = interpolate(frame, [4, 24], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const screenPos: V3 = [
    handPos[0] + (heroPos[0] - handPos[0]) * travel,
    handPos[1] + (heroPos[1] - handPos[1]) * travel + Math.sin(travel * Math.PI) * 0.22,
    handPos[2] + (heroPos[2] - handPos[2]) * travel,
  ];

  const warnRamp = interpolate(frame, [S4_BEAT.dibajak - 4, S4_BEAT.dibajak + 14], [0, 1], clamp);
  const warnPulse = warnRamp * (0.75 + 0.25 * Math.sin(frame * 0.35));
  const chatProgress = interpolate(frame, [S4_BEAT.dibajak + 12, S4_BEAT.tokomu + 12], [0, 1], clamp);

  const lblIn =
    frame < S4_BEAT.dibajak - 6
      ? 0
      : spring({ frame: frame - (S4_BEAT.dibajak - 6), fps, config: { damping: 15, stiffness: 170 } });
  const lblOut = interpolate(frame, [S4_CUT_WEB - 16, S4_CUT_WEB - 4], [1, 0], clamp);

  return {
    pos: personPos,
    rotY: 0.34,
    pose: blendPose(calmPose, confusedPose, confuseT),
    phoneGlow: 0.6 + 0.4 * Math.max(0, Math.sin(frame * 0.32)),
    expression: frame >= S4_BEAT.dibajak ? 'panic' : 'neutral',
    screen: {
      origin: handPos,
      pos: screenPos,
      scale: emerge,
      tether: interpolate(frame, [6, 24], [0, 1], clamp),
      warnPulse,
      chatProgress,
    },
    label: {
      text: 'DUA AKUN MIRIP · RAWAN PENIPU',
      pos: [heroPos[0] + v.ux * 2.18, heroPos[1] + v.uy * 2.18, heroPos[2] + v.uz * 2.18],
      show: lblIn * lblOut,
    },
  };
}

function buildOfficialActor(
  frame: number,
  fps: number,
  v: ReturnType<typeof camVectors>
): OfficialActorState {
  const personPos: V3 = [-0.74, 0.2, -0.96];
  const nod =
    Math.sin(interpolate(frame, [S4_BEAT.memastikan - 8, S4_BEAT.memastikan + 28], [0, Math.PI], clamp)) *
    0.09;
  const tap = Math.sin(frame * 0.26) * 0.04 * interpolate(frame, [200, 260], [1, 0], clamp);

  const personPose = {
    ...idlePose(frame),
    bobY: -0.24 + Math.sin(frame * 0.08) * 0.006,
    torsoLeanX: -0.04,
    torsoTwistY: 0.14,
    headTiltX: 0.12 + nod,
    headTiltY: 0.2,
    leftHipX: -1.45,
    rightHipX: -1.45,
    leftKneeX: 1.45,
    rightKneeX: 1.45,
    leftShoulderX: -0.74,
    leftShoulderZ: 0.18,
    leftElbowX: -1.08,
    leftElbowZ: -0.22,
    rightShoulderX: -0.52,
    rightShoulderZ: -0.16,
    rightElbowX: -0.82 + tap,
    rightElbowZ: 0.18,
  };

  const handPos: V3 = [personPos[0] + 0.24, 1.06, personPos[2] + 0.26];
  const heroBase: V3 = [1.38, 1.62, -0.34];
  const heroPos: V3 = [heroBase[0] + v.cx * 2.4, heroBase[1] + v.cy * 2.4, heroBase[2] + v.cz * 2.4];

  const emerge = spring({
    frame: Math.max(0, frame - (S4_CUT_WEB + 6)),
    fps,
    config: { damping: 14, stiffness: 150, mass: 0.85 },
  });
  const travel = interpolate(frame, [S4_CUT_WEB + 6, S4_CUT_WEB + 26], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const screenPos: V3 = [
    handPos[0] + (heroPos[0] - handPos[0]) * travel,
    handPos[1] + (heroPos[1] - handPos[1]) * travel + Math.sin(travel * Math.PI) * 0.22,
    handPos[2] + (heroPos[2] - handPos[2]) * travel,
  ];

  const verifyProgress = interpolate(frame, [S4_BEAT.alamatResmi, S4_BEAT.kepercayaan + 28], [0, 1], clamp);
  const checkPop =
    frame < S4_BEAT.memastikan - 10
      ? 0
      : spring({ frame: frame - (S4_BEAT.memastikan - 10), fps, config: { damping: 12, stiffness: 175 } });

  const lblShow =
    frame < S4_BEAT.alamatResmi - 6
      ? 0
      : spring({ frame: frame - (S4_BEAT.alamatResmi - 6), fps, config: { damping: 15, stiffness: 170 } });

  return {
    pos: personPos,
    rotY: 0.36,
    pose: personPose,
    phoneGlow: 0.78,
    expression: 'smile',
    screen: {
      origin: handPos,
      pos: screenPos,
      scale: emerge,
      tether: interpolate(frame, [S4_CUT_WEB + 8, S4_CUT_WEB + 26], [0, 1], clamp),
      verifyProgress,
      checkPop,
    },
    label: {
      text: 'ALAMAT RESMI · MUDAH DIPASTIKAN',
      pos: [heroPos[0] + v.ux * 2.18, heroPos[1] + v.uy * 2.18, heroPos[2] + v.uz * 2.18],
      show: lblShow,
    },
  };
}

function buildWorldState(frame: number, fps: number): Scene4WorldState {
  const cam = camPose(S4_CAM, frame);
  const v = camVectors(cam);

  const panX = interpolate(frame, [S4_CUT_WEB - 10, S4_CUT_WEB + 14], [0, ROOM_SPACING], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
  const duskFactor = interpolate(frame, [S4_CUT_WEB - 8, S4_CUT_WEB + 12], [1, 0], clamp);

  return {
    frame,
    cam,
    panX,
    duskFactor,
    scamActor: frame < S4_CUT_WEB + 18 ? buildScamActor(frame, fps, v) : null,
    officialActor: frame >= S4_CUT_WEB - 14 ? buildOfficialActor(frame, fps, v) : null,
    scamBubbles: S4_SCAM_BUBBLES,
  };
}

export const Scene4WebVsIgWa: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const worldState = buildWorldState(frame, fps);

  return (
    <AbsoluteFill style={{ backgroundColor: P.creamWall }}>
      <Audio src={staticFile(S4_VO_PATH)} volume={1} />

      <SfxCue frame={6} sfx="pop-plop" volume={0.22} />
      <SfxCue frame={18} sfx="pop-in" volume={0.22} />
      <SfxCue frame={52} sfx="impact-soft" volume={0.22} />
      <SfxCue frame={76} sfx="k1" volume={0.22} />
      <SfxCue frame={92} sfx="k2" volume={0.22} />
      <SfxCue frame={108} sfx="k3" volume={0.22} />
      <SfxCue frame={124} sfx="pop-pluck" volume={0.22} />
      <SfxCue frame={158} sfx="transition-whoosh-soft" volume={0.26} />
      <SfxCue frame={172} sfx="pop-in" volume={0.24} />
      <SfxCue frame={194} sfx="click-select" volume={0.22} />
      <SfxCue frame={241} sfx="data-reveal" volume={0.24} />
      <SfxCue frame={288} sfx="confirm-chime" volume={0.26} />
      <SfxCue frame={312} sfx="confirm-glass" volume={0.24} />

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
        <HomeWorldScene4 state={worldState} />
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
        words={S4_WORDS}
        stylePreset={S4_SUBTITLE_PRESET}
        fontSize={39}
        bottomOffset={306}
        maxWordsPerLine={6}
      />
    </AbsoluteFill>
  );
};
