import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import {
  AbsoluteFill,
  Audio,
  Easing,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { BottomSubtitleBar, SfxCue } from '../../lib/motion-craft';
import { SceneEndHeadline, SceneHeadlineSpec } from '../09-cctv/components/SceneEndHeadline';
import { RenderQualityRig } from '../10-cctv-kabel-vs-tanpa-kabel/components/RenderQualityRig';
import { RentalPsRoom3D, SCHEDULE_TV_CENTER } from './components/RentalPsRoom3D';
import {
  drawScheduleBoardCanvas,
  SCHEDULE_H,
  SCHEDULE_W,
} from './components/RentalScreensCanvas';
import {
  RENTAL_PALETTE as P,
  RENTAL_PS_S1_BEATS as B,
  RENTAL_PS_S1_DURATION,
  RENTAL_PS_S1_PHRASES,
  RENTAL_PS_S1_VO,
  RENTAL_SUB_PRESET,
  Vec3,
} from './timeline';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const holdEase = { ...clamp, easing: Easing.inOut(Easing.sin) };
const moveEase = { ...clamp, easing: Easing.inOut(Easing.cubic) };

interface CameraPose {
  pos: Vec3;
  target: Vec3;
  fov: number;
}

// Shoot 1: Sweeping across the lively PlayStation rental room (right row TVs/sofas/chairs -> left row TVs/posters)
const ROOM_START: CameraPose = {
  pos: [-1.25, 1.54, 3.62],
  target: [1.18, 1.24, -0.35],
  fov: 63,
};

const ROOM_SWEEP_END: CameraPose = {
  pos: [0.62, 1.58, 1.62],
  target: [-1.05, 1.38, -1.65],
  fov: 61,
};

// Shoot 2: Cleanly centered on the one-side cashier wall schedule display (1.92m x 1.28m sharp & uncropped)
const BOARD_ARRIVE: CameraPose = {
  pos: [1.05, 1.88, -0.32],
  target: SCHEDULE_TV_CENTER,
  fov: 57,
};

const BOARD_HOLD_END: CameraPose = {
  pos: [1.05, 1.89, -0.42],
  target: SCHEDULE_TV_CENTER,
  fov: 56.5,
};

// Shoot 3: Smooth push-in closer onto the colorful 30-minute schedule & contested slot
const PUSH_ARRIVE: CameraPose = {
  pos: [1.05, 1.9, -0.68],
  target: SCHEDULE_TV_CENTER,
  fov: 56,
};

const PUSH_HOLD_END: CameraPose = {
  pos: [1.05, 1.9, -0.74],
  target: SCHEDULE_TV_CENTER,
  fov: 55.8,
};

// Shoot 4: Heroic steady lock on the giant "Bentrok 0" counter & final text reveal
const ZERO_ARRIVE: CameraPose = {
  pos: [1.05, 1.9, -0.8],
  target: SCHEDULE_TV_CENTER,
  fov: 55.5,
};

const ZERO_END: CameraPose = {
  pos: [1.05, 1.9, -0.84],
  target: SCHEDULE_TV_CENTER,
  fov: 55.3,
};

const curve = (points: Vec3[]) =>
  new THREE.CatmullRomCurve3(
    points.map((p) => new THREE.Vector3(...p)),
    false,
    'centripetal'
  );

const SWEEP_POS = curve([
  ROOM_START.pos,
  [-0.55, 1.56, 2.95],
  [0.12, 1.57, 2.25],
  ROOM_SWEEP_END.pos,
]);

const SWEEP_TARGET = curve([
  ROOM_START.target,
  [0.35, 1.32, -0.95],
  [-0.45, 1.36, -1.35],
  ROOM_SWEEP_END.target,
]);

const GLIDE_TO_BOARD_POS = curve([
  ROOM_SWEEP_END.pos,
  [0.72, 1.74, 0.72],
  [0.95, 1.84, 0.05],
  BOARD_ARRIVE.pos,
]);

const GLIDE_TO_BOARD_TARGET = curve([
  ROOM_SWEEP_END.target,
  [0.18, 1.66, -3.15],
  [0.82, 1.84, -3.95],
  BOARD_ARRIVE.target,
]);

function lerpPose(a: CameraPose, b: CameraPose, t: number): CameraPose {
  const l = (x: number, y: number) => x + (y - x) * t;
  return {
    pos: [l(a.pos[0], b.pos[0]), l(a.pos[1], b.pos[1]), l(a.pos[2], b.pos[2])],
    target: [
      l(a.target[0], b.target[0]),
      l(a.target[1], b.target[1]),
      l(a.target[2], b.target[2]),
    ],
    fov: l(a.fov, b.fov),
  };
}

function curvePose(
  posCurve: THREE.CatmullRomCurve3,
  targetCurve: THREE.CatmullRomCurve3,
  u: number,
  fovA: number,
  fovB: number
): CameraPose {
  const p = posCurve.getPoint(u);
  const t = targetCurve.getPoint(u);
  return {
    pos: [p.x, p.y, p.z],
    target: [t.x, t.y, t.z],
    fov: fovA + (fovB - fovA) * u,
  };
}

function sampleCamera(frame: number): CameraPose {
  let pose: CameraPose;

  if (frame <= B.roomSweepEnd) {
    const u = interpolate(frame, [0, B.roomSweepEnd], [0, 1], holdEase);
    pose = curvePose(SWEEP_POS, SWEEP_TARGET, u, ROOM_START.fov, ROOM_SWEEP_END.fov);
  } else if (frame <= B.boardArrive) {
    const u = interpolate(frame, [B.roomSweepEnd, B.boardArrive], [0, 1], moveEase);
    pose = curvePose(
      GLIDE_TO_BOARD_POS,
      GLIDE_TO_BOARD_TARGET,
      u,
      ROOM_SWEEP_END.fov,
      BOARD_ARRIVE.fov
    );
  } else if (frame <= B.boardHoldEnd) {
    const t = interpolate(frame, [B.boardArrive, B.boardHoldEnd], [0, 1], holdEase);
    pose = lerpPose(BOARD_ARRIVE, BOARD_HOLD_END, t);
  } else if (frame <= B.pushArrive) {
    const t = interpolate(frame, [B.boardHoldEnd, B.pushArrive], [0, 1], moveEase);
    pose = lerpPose(BOARD_HOLD_END, PUSH_ARRIVE, t);
  } else if (frame <= B.pushHoldEnd) {
    const t = interpolate(frame, [B.pushArrive, B.pushHoldEnd], [0, 1], holdEase);
    pose = lerpPose(PUSH_ARRIVE, PUSH_HOLD_END, t);
  } else if (frame <= B.zeroArrive) {
    const t = interpolate(frame, [B.pushHoldEnd, B.zeroArrive], [0, 1], moveEase);
    pose = lerpPose(PUSH_HOLD_END, ZERO_ARRIVE, t);
  } else {
    const t = interpolate(frame, [B.zeroArrive, RENTAL_PS_S1_DURATION - 1], [0, 1], {
      ...clamp,
      easing: Easing.out(Easing.sin),
    });
    pose = lerpPose(ZERO_ARRIVE, ZERO_END, t);
  }

  const swayAmp = interpolate(frame, [B.boardArrive - 18, B.pushArrive], [0.008, 0.0015], clamp);
  return {
    ...pose,
    pos: [
      pose.pos[0] + Math.sin(frame * 0.068) * swayAmp,
      pose.pos[1] + Math.sin(frame * 0.091 + 1.1) * swayAmp * 0.65,
      pose.pos[2],
    ],
  };
}

// End text: "8 unit, 3 jalur booking, 0 bentrok"
const END_HEADLINE_SPEC: SceneHeadlineSpec = {
  top: 205,
  startFrame: B.headlineStart,
  secondFrame: B.headlineSecond,
  line1Text: '8 unit, 3 jalur booking,',
  line1Size: 64,
  line1LetterSpacing: -1.2,
  line1Color: P.white,
  line1Shadow: '0 6px 28px rgba(4, 9, 21, 0.92)',
  line2Text: '0 bentrok',
  line2Size: 88,
  line2LineHeight: 1.05,
  line2LetterSpacing: -1.8,
  line2Color: P.emeraldBright,
  line2Shadow:
    '0 8px 32px rgba(4, 9, 21, 0.94), 0 0 26px rgba(52, 211, 153, 0.36)',
  barWidth: 164,
  barStartColor: P.cyanBright,
};

const CameraDriver: React.FC<{ pose: CameraPose }> = ({ pose }) => {
  const { camera } = useThree();
  const [px, py, pz] = pose.pos;
  const [tx, ty, tz] = pose.target;

  useEffect(() => {
    camera.position.set(px, py, pz);
    camera.lookAt(tx, ty, tz);
    if (camera instanceof THREE.PerspectiveCamera && camera.fov !== pose.fov) {
      camera.fov = pose.fov;
      camera.updateProjectionMatrix();
    }
    camera.updateMatrixWorld();
  }, [camera, px, py, pz, tx, ty, tz, pose.fov]);

  camera.position.set(px, py, pz);
  camera.lookAt(tx, ty, tz);
  if (camera instanceof THREE.PerspectiveCamera && camera.fov !== pose.fov) {
    camera.fov = pose.fov;
    camera.updateProjectionMatrix();
  }
  return null;
};

const SceneWorld: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pose = sampleCamera(frame);

  const scheduleBoard = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = SCHEDULE_W;
    canvas.height = SCHEDULE_H;
    const ctx = canvas.getContext('2d')!;
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    return { canvas, ctx, tex };
  }, []);

  useEffect(() => {
    return () => {
      scheduleBoard.tex.dispose();
    };
  }, [scheduleBoard]);

  const channelHighlight =
    interpolate(frame, [B.channelHighlightStart, B.channelHighlightStart + 12], [0, 1], clamp) *
    interpolate(frame, [B.channelHighlightEnd - 12, B.channelHighlightEnd], [1, 0], clamp);

  const contestedFocus =
    interpolate(frame, [B.contestedStart, B.contestedStart + 12], [0, 1], moveEase) *
    interpolate(frame, [B.contestedEnd, B.zeroRevealStart], [1, 0], clamp);

  const zeroReveal = interpolate(
    frame,
    [B.zeroRevealStart, B.zeroRevealSettled],
    [0, 1],
    {
      ...clamp,
      easing: Easing.out(Easing.back(1.2)),
    }
  );

  useMemo(() => {
    drawScheduleBoardCanvas(scheduleBoard.ctx, scheduleBoard.canvas.width, scheduleBoard.canvas.height, {
      frame,
      channelHighlight,
      contestedFocus,
      zeroReveal: Math.min(1, Math.max(0, zeroReveal)),
    });
    scheduleBoard.tex.needsUpdate = true;
  }, [frame, channelHighlight, contestedFocus, zeroReveal, scheduleBoard]);

  const dx = pose.target[0] - pose.pos[0];
  const dy = pose.target[1] - pose.pos[1];
  const dz = pose.target[2] - pose.pos[2];
  const focusDistance = Math.hypot(dx, dy, dz);

  // Zero bloom & zero haze/DOF so room, schedule calendar, and text stay tack-sharp
  return (
    <>
      <CameraDriver pose={pose} />
      <RenderQualityRig
        focusDistance={focusDistance}
        focusRange={5.0}
        dofBlur={0}
        bloomStrength={0}
        exposure={1.12}
        fps={fps}
      />

      <RentalPsRoom3D frame={frame} scheduleTexture={scheduleBoard.tex} />
    </>
  );
};

export const Scene1RentalPsBooking: React.FC = () => {
  const { width, height } = useVideoConfig();

  return (
    <AbsoluteFill
      style={{
        backgroundColor: P.navyDeep,
        overflow: 'hidden'
      }}
    >
      <Audio src={staticFile(RENTAL_PS_S1_VO)} volume={1} />

      <SfxCue frame={B.roomSweepEnd + 2} sfx="transition-whoosh-soft" volume={0.09} />
      <SfxCue frame={B.boardArrive} sfx="tick-soft" volume={0.1} />
      <SfxCue frame={B.contestedStart + 2} sfx="data-reveal" volume={0.09} />
      <SfxCue frame={B.zeroRevealStart} sfx="confirm-chime" volume={0.14} />
      <SfxCue frame={B.headlineSecond} sfx="pop-in" volume={0.11} />

      <ThreeCanvas
        width={width}
        height={height}
        shadows="percentage"
        camera={{
          fov: ROOM_START.fov,
          near: 0.05,
          far: 120,
          position: ROOM_START.pos,
        }}
        style={{ width: '100%', height: '100%' }}
      >
        <SceneWorld />
      </ThreeCanvas>

      {/* Top & bottom subtle gradient scrims so end text & subtitles stay crisp */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 0,
          height: 440,
          background:
            'linear-gradient(to bottom, rgba(4, 9, 21, 0.58) 0%, rgba(11, 22, 44, 0.18) 56%, rgba(11, 22, 44, 0) 100%)',
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: 460,
          background:
            'linear-gradient(to top, rgba(4, 9, 21, 0.84) 0%, rgba(11, 22, 44, 0.38) 54%, rgba(11, 22, 44, 0) 100%)',
          pointerEvents: 'none',
        }}
      />

      <SceneEndHeadline spec={END_HEADLINE_SPEC} />

      {RENTAL_PS_S1_PHRASES.map((phraseWords, idx) => (
        <BottomSubtitleBar
          key={idx}
          words={phraseWords}
          stylePreset={RENTAL_SUB_PRESET}
          fontSize={40}
          bottomOffset={300}
          maxWordsPerLine={6}
        />
      ))}
    </AbsoluteFill>
  );
};
