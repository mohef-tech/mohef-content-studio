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
import { HomeWorldScene2, HomeWorldState } from './world/HomeWorldScene2';
import { ENTRANCE, KEEPER_POS, SHOP } from './world/layout';
import { SHOP_PALETTE as P } from './world/palette';
import { blendPose, idlePose, keeperBusyPose, walkPose } from './world/poses';
import { Scene2Person, Scene2WorldState, ShopWorldScene2 } from './world/ShopWorldScene2';
import {
  HEIGHT,
  S2_BEAT,
  S2_HOME_CAM,
  S2_QUESTION_BUBBLES,
  S2_SHOP_CAM,
  S2_SUBTITLE_PRESET,
  S2_VO_PATH,
  S2_WORDS,
  WIDTH,
} from './scene2Timeline';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const CUT_FRAME = 175;

function buildKeeper(frame: number) {
  const startBusy = interpolate(frame, [0, 32], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const waveEnd = Math.sin((frame / 30) * Math.PI * 2.2) * (1 - startBusy) * 0.14;
  const welcome = {
    ...idlePose(frame),
    rightShoulderX: -0.25,
    rightShoulderZ: -1.75 - waveEnd,
    rightElbowX: -0.28,
    rightElbowZ: -0.25 - waveEnd * 2,
  };

  const frantic = Math.sin(frame * 0.35);
  const overwhelmed = {
    ...keeperBusyPose(frame, 1),
    headTiltY: frantic * 0.55 - 0.15,
    torsoTwistY: frantic * 0.25 - 0.18,
    rightShoulderX: -0.55 - Math.abs(frantic) * 0.45,
    rightShoulderZ: -0.35 + frantic * 0.2,
  };

  return {
    pos: KEEPER_POS,
    rotY: 0.16 - 0.42 * startBusy,
    pose: blendPose(welcome, overwhelmed, startBusy),
    phoneGlow: 0.45 + 0.55 * Math.max(0, Math.sin(frame * 0.32)),
  };
}

function buildAskingPose(frame: number, phaseOffset: number, activeAsk: number) {
  const base = idlePose(frame + phaseOffset);
  const wave = Math.sin((frame + phaseOffset) * 0.28) * 0.12 * activeAsk;
  return {
    ...base,
    torsoLeanX: 0.06 * activeAsk,
    headTiltX: -0.06 * activeAsk,
    leftShoulderX: -0.68 * activeAsk,
    leftShoulderZ: 0.16,
    leftElbowX: -1.05 * activeAsk,
    rightShoulderX: -0.82 * activeAsk + wave,
    rightShoulderZ: -0.18,
    rightElbowX: -0.55 * activeAsk,
  };
}

function buildLeftQueue(frame: number): Scene2Person[] {
  const q1Move = interpolate(frame, [0, 38], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const q1Step: V3 = [
    ENTRANCE[0] + (-0.22 - ENTRANCE[0]) * q1Move,
    SHOP.slabH * interpolate(frame, [10, 26], [0, 1], clamp),
    ENTRANCE[2] + (0.42 - ENTRANCE[2]) * q1Move,
  ];
  const q1Walk = walkPose(q1Move * Math.PI * 3.5, interpolate(frame, [0, 8, 30, 38], [0.4, 1, 0.8, 0], clamp));
  const q1Ask = interpolate(frame, [78, 96], [0, 1], clamp);
  const q1Pose = blendPose(q1Walk, buildAskingPose(frame, 0, q1Ask), interpolate(frame, [32, 42], [0, 1], clamp));

  const q2Ask = interpolate(frame, [96, 114], [0, 1], clamp);
  const q2Pose = buildAskingPose(frame, 17, q2Ask);

  const q3Step = interpolate(frame, [45, 92], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const q3Pos: V3 = [-1.05 + 0.08 * q3Step, 0, 1.72 - 0.16 * q3Step];
  const q3Walk = walkPose(q3Step * Math.PI * 2, interpolate(frame, [45, 55, 82, 92], [0.3, 0.8, 0.5, 0], clamp));
  const q3Ask = interpolate(frame, [118, 134], [0, 1], clamp);
  const q3Pose = blendPose(q3Walk, buildAskingPose(frame, 33, q3Ask), interpolate(frame, [86, 98], [0, 1], clamp));

  return [
    {
      id: 'q1',
      pos: q1Step,
      rotY: 2.95 - 0.3 * q1Move,
      pose: q1Pose,
      shirtColor: P.sageMid,
      pantsColor: P.slatePine,
      hairColor: P.slatePine,
      phoneGlow: 0.7,
    },
    {
      id: 'q2',
      pos: [-0.64, SHOP.slabH, 0.84],
      rotY: 2.7,
      pose: q2Pose,
      shirtColor: P.oakLight,
      pantsColor: P.slatePine,
      hairColor: P.oakDark,
      phoneGlow: 0.55 * q2Ask,
    },
    {
      id: 'q3',
      pos: q3Pos,
      rotY: 2.78,
      pose: q3Pose,
      shirtColor: P.accentSoft,
      pantsColor: P.slatePine,
      hairColor: P.slatePine,
      phoneGlow: 0.4 * q3Ask,
    },
  ];
}

function buildShopState(frame: number, fps: number): Scene2WorldState {
  const cam = camPose(S2_SHOP_CAM, frame);
  const lblTenggelam =
    frame < S2_BEAT.postingan - 4
      ? 0
      : spring({ frame: frame - (S2_BEAT.postingan - 4), fps, config: { damping: 15, stiffness: 170 } });

  return {
    frame,
    cam,
    keeper: buildKeeper(frame),
    customers: buildLeftQueue(frame),
    questionBubbles: S2_QUESTION_BUBBLES,
    labels: [
      {
        text: 'POSTINGAN TENGGELAM · TANYA SATU-SATU',
        pos: [-1.25, 2.48, -0.42],
        show: lblTenggelam,
      },
    ],
  };
}

function buildHomeState(frame: number, fps: number): HomeWorldState {
  const cam = camPose(S2_HOME_CAM, frame);
  const personPos: V3 = [-0.68, 0.2, -0.68];
  const scrollFlick = Math.sin(frame * 0.28) * 0.08 * interpolate(frame, [205, 225, 295, 315], [0, 1, 1, 0], clamp);
  const tapNod = Math.sin(interpolate(frame, [306, 336], [0, Math.PI], clamp)) * 0.1;

  const personPose = {
    ...idlePose(frame),
    bobY: -0.3 + Math.sin(frame * 0.08) * 0.006,
    torsoLeanX: -0.06,
    torsoTwistY: 0.16,
    headTiltX: 0.18 + tapNod,
    headTiltY: 0.26,
    leftHipX: -1.45,
    rightHipX: -1.45,
    leftKneeX: 1.45,
    rightKneeX: 1.45,
    leftShoulderX: -0.72,
    leftShoulderZ: 0.18,
    leftElbowX: -1.06,
    leftElbowZ: -0.22,
    rightShoulderX: -0.54,
    rightShoulderZ: -0.18,
    rightElbowX: -0.96 + scrollFlick,
    rightElbowZ: 0.24,
  };

  const dx = cam.pos[0] - cam.target[0];
  const dy = cam.pos[1] - cam.target[1];
  const dz = cam.pos[2] - cam.target[2];
  const clen = Math.hypot(dx, dy, dz) || 1;
  const cx = dx / clen;
  const cy = dy / clen;
  const cz = dz / clen;

  const handPos: V3 = [personPos[0] + 0.24, 1.02, personPos[2] + 0.28];
  const heroBase: V3 = [1.42, 1.65, -0.38];
  const heroPos: V3 = [heroBase[0] + cx * 2.4, heroBase[1] + cy * 2.4, heroBase[2] + cz * 2.4];

  const emerge = spring({
    frame: Math.max(0, frame - (S2_BEAT.website + 6)),
    fps,
    config: { damping: 14, stiffness: 145, mass: 0.85 },
  });
  const travel = interpolate(frame, [182, 206], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const screenPos: V3 = [
    handPos[0] + (heroPos[0] - handPos[0]) * travel,
    handPos[1] + (heroPos[1] - handPos[1]) * travel + Math.sin(travel * Math.PI) * 0.24,
    handPos[2] + (heroPos[2] - handPos[2]) * travel,
  ];
  const tether = interpolate(frame, [184, 204], [0, 1], clamp);
  const scroll = interpolate(frame, [215, 302], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const priceHighlight = interpolate(frame, [S2_BEAT.hargaWeb, S2_BEAT.hargaWeb + 14], [0, 1], clamp);
  const stockHighlight = interpolate(frame, [S2_BEAT.stok, S2_BEAT.stok + 14], [0, 1], clamp);
  const tap = interpolate(frame, [S2_BEAT.bebasMilih, S2_BEAT.bebasMilih + 26], [0, 1], clamp);

  const ux = -cy * cx;
  const uy = cx * cx + cz * cz;
  const uz = -cy * cz;
  const ulen = Math.hypot(ux, uy, uz) || 1;
  const lblPos: V3 = [
    heroPos[0] + (ux / ulen) * 2.2,
    heroPos[1] + (uy / ulen) * 2.2,
    heroPos[2] + (uz / ulen) * 2.2,
  ];
  const lblShow =
    frame < S2_BEAT.rapi - 4
      ? 0
      : spring({ frame: frame - (S2_BEAT.rapi - 4), fps, config: { damping: 15, stiffness: 170 } });

  return {
    frame,
    cam,
    person: {
      pos: personPos,
      rotY: 0.28,
      pose: personPose,
      phoneGlow: 0.65 + 0.35 * Math.max(0, Math.sin(frame * 0.2)),
    },
    screen: {
      origin: handPos,
      pos: screenPos,
      scale: emerge,
      tether,
      scroll,
      priceHighlight,
      stockHighlight,
      selectedIndex: 2,
      tap,
    },
    label: {
      text: 'KATALOG RAPI · BEBAS PILIH',
      pos: lblPos,
      show: lblShow,
    },
  };
}

export const Scene2WebVsIgWa: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const isHome = frame >= CUT_FRAME;

  const shopState = !isHome ? buildShopState(frame, fps) : null;
  const homeState = isHome ? buildHomeState(frame, fps) : null;
  const activeCam = (homeState ?? shopState)!.cam;

  const glideX = isHome
    ? interpolate(frame, [CUT_FRAME, CUT_FRAME + 12], [180, 0], { ...clamp, easing: Easing.out(Easing.cubic) })
    : interpolate(frame, [CUT_FRAME - 10, CUT_FRAME], [0, -180], { ...clamp, easing: Easing.in(Easing.cubic) });

  const wipeOpacity = isHome
    ? interpolate(frame, [CUT_FRAME, CUT_FRAME + 10], [0, 1], clamp)
    : interpolate(frame, [CUT_FRAME - 8, CUT_FRAME], [1, 0], clamp);

  return (
    <AbsoluteFill style={{ backgroundColor: P.creamWall }}>
      <Audio src={staticFile(S2_VO_PATH)} volume={1} />

      <SfxCue frame={12} sfx="pop-plop" volume={0.2} />
      <SfxCue frame={28} sfx="k1" volume={0.22} />
      <SfxCue frame={48} sfx="k2" volume={0.22} />
      <SfxCue frame={66} sfx="k3" volume={0.22} />
      <SfxCue frame={86} sfx="pop-in" volume={0.22} />
      <SfxCue frame={102} sfx="pop-pluck" volume={0.2} />
      <SfxCue frame={126} sfx="pop-in" volume={0.2} />
      <SfxCue frame={170} sfx="transition-whoosh-soft" volume={0.26} />
      <SfxCue frame={182} sfx="pop-in" volume={0.24} />
      <SfxCue frame={208} sfx="confirm-chime" volume={0.2} />
      <SfxCue frame={232} sfx="click-soft" volume={0.2} />
      <SfxCue frame={258} sfx="data-reveal" volume={0.2} />
      <SfxCue frame={308} sfx="click-select" volume={0.24} />

      <AbsoluteFill
        style={{
          opacity: wipeOpacity,
          transform: `translate3d(${glideX}px, 0, 0)`,
        }}
      >
        <ThreeCanvas
          width={WIDTH}
          height={HEIGHT}
          orthographic
          shadows="percentage"
          camera={{
            position: activeCam.pos,
            zoom: activeCam.zoom,
            near: 0.1,
            far: 80,
          }}
          style={{ width: '100%', height: '100%' }}
        >
          {shopState && <ShopWorldScene2 state={shopState} />}
          {homeState && <HomeWorldScene2 state={homeState} />}
        </ThreeCanvas>
      </AbsoluteFill>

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
        words={S2_WORDS}
        stylePreset={S2_SUBTITLE_PRESET}
        fontSize={39}
        bottomOffset={306}
        maxWordsPerLine={6}
      />
    </AbsoluteFill>
  );
};
