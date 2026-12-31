import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import { BookOpen, CalendarCheck } from 'lucide-react';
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
import { CctvEndCardFull } from '../09-cctv/components/CctvEndCardFull';
import { CctvQuestionPollCard, PollOptionSpec } from '../09-cctv/components/CctvQuestionPollCard';
import { ForegroundPhone3D } from '../09-cctv/components/ForegroundPhone3D';
import { SceneEndHeadline, SceneHeadlineSpec } from '../09-cctv/components/SceneEndHeadline';
import { RenderQualityRig } from '../10-cctv-kabel-vs-tanpa-kabel/components/RenderQualityRig';
import { RentalPsRoom3D } from './components/RentalPsRoom3D';
import { GAME_SCREEN_H, GAME_SCREEN_W } from './components/RentalScreensCanvas';
import {
  drawOwnerPhoneCanvas,
  drawScene4CashierTabletCanvas,
  drawScene4ScheduleBoardCanvas,
  drawUnit5TvCanvas,
  PHONE_H,
  PHONE_W,
  TABLET_H,
  TABLET_W,
} from './components/Scene4ScreensCanvas';
import { SimulationScoreboardCard } from './components/SimulationScoreboardCard';
import {
  RENTAL_PALETTE as P,
  RENTAL_PS_S4_DURATION,
  RENTAL_PS_S5_BEATS as B,
  RENTAL_PS_S5_DURATION,
  RENTAL_PS_S5_PHRASES,
  RENTAL_PS_S5_VO,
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

// Exact match to Scene 4 ending camera pose for seamless continuity
const S4_END_CONT: CameraPose = {
  pos: [-0.14, 1.6, 0.12],
  target: [1.02, 1.84, -4.25],
  fov: 56.8,
};

// Shoot 1: Pull back diagonally to reveal glowing 8-unit night rental room (TVs, sofas/chairs, posters) + packed schedule board
const ROOM_WIDE: CameraPose = {
  pos: [-1.18, 1.66, 3.68],
  target: [0.92, 1.48, -2.15],
  fov: 65,
};

const ROOM_WIDE_DRIFT: CameraPose = {
  pos: [-0.25, 1.7, 3.15],
  target: [0.15, 1.54, -2.55],
  fov: 64,
};

// Shoot 2: Smooth glide framing the packed schedule display & glowing booths behind Scoreboard
const CAL_ANGLE: CameraPose = {
  pos: [0.68, 1.84, 0.88],
  target: [0.98, 1.82, -4.25],
  fov: 57.5,
};

const CAL_ANGLE_DRIFT: CameraPose = {
  pos: [0.76, 1.84, 0.72],
  target: [0.98, 1.82, -4.25],
  fov: 57.2,
};

// Shoot 3 & 4: Opposite diagonal across glowing left booths & posters behind Question & End Cards
const ROOM_OPPOSITE: CameraPose = {
  pos: [1.34, 1.72, 1.92],
  target: [-0.88, 1.48, -2.05],
  fov: 60,
};

const ROOM_FINAL: CameraPose = {
  pos: [0.22, 1.72, 2.42],
  target: [0.05, 1.58, -3.55],
  fov: 60,
};

const curve = (points: Vec3[]) =>
  new THREE.CatmullRomCurve3(
    points.map((p) => new THREE.Vector3(...p)),
    false,
    'centripetal'
  );

const TO_WIDE_POS = curve([
  S4_END_CONT.pos,
  [-0.78, 1.63, 1.95],
  ROOM_WIDE.pos,
]);
const TO_WIDE_TARGET = curve([
  S4_END_CONT.target,
  [0.98, 1.62, -3.2],
  ROOM_WIDE.target,
]);

const TO_CAL_POS = curve([
  ROOM_WIDE_DRIFT.pos,
  [0.24, 1.78, 1.95],
  CAL_ANGLE.pos,
]);
const TO_CAL_TARGET = curve([
  ROOM_WIDE_DRIFT.target,
  [0.68, 1.72, -3.55],
  CAL_ANGLE.target,
]);

const TO_OPPOSITE_POS = curve([
  CAL_ANGLE_DRIFT.pos,
  [1.18, 1.78, 1.32],
  ROOM_OPPOSITE.pos,
]);
const TO_OPPOSITE_TARGET = curve([
  CAL_ANGLE_DRIFT.target,
  [0.02, 1.64, -3.1],
  ROOM_OPPOSITE.target,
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

  if (frame <= B.roomWideArrive) {
    const u = interpolate(frame, [0, B.roomWideArrive], [0, 1], moveEase);
    pose = curvePose(TO_WIDE_POS, TO_WIDE_TARGET, u, S4_END_CONT.fov, ROOM_WIDE.fov);
  } else if (frame <= B.roomWideHoldEnd) {
    const t = interpolate(frame, [B.roomWideArrive, B.roomWideHoldEnd], [0, 1], holdEase);
    pose = lerpPose(ROOM_WIDE, ROOM_WIDE_DRIFT, t);
  } else if (frame <= B.calAngleArrive) {
    const u = interpolate(frame, [B.roomWideHoldEnd, B.calAngleArrive], [0, 1], moveEase);
    pose = curvePose(TO_CAL_POS, TO_CAL_TARGET, u, ROOM_WIDE_DRIFT.fov, CAL_ANGLE.fov);
  } else if (frame <= B.scoreCardOut) {
    const t = interpolate(frame, [B.calAngleArrive, B.scoreCardOut], [0, 1], holdEase);
    pose = lerpPose(CAL_ANGLE, CAL_ANGLE_DRIFT, t);
  } else if (frame <= B.roomOppositeArrive) {
    const u = interpolate(frame, [B.scoreCardOut, B.roomOppositeArrive], [0, 1], moveEase);
    pose = curvePose(
      TO_OPPOSITE_POS,
      TO_OPPOSITE_TARGET,
      u,
      CAL_ANGLE_DRIFT.fov,
      ROOM_OPPOSITE.fov
    );
  } else {
    const t = interpolate(frame, [B.roomOppositeArrive, RENTAL_PS_S5_DURATION - 1], [0, 1], {
      ...clamp,
      easing: Easing.inOut(Easing.sin),
    });
    pose = lerpPose(ROOM_OPPOSITE, ROOM_FINAL, t);
  }

  const swayAmp = 0.0016;
  return {
    ...pose,
    pos: [
      pose.pos[0] + Math.sin(frame * 0.058) * swayAmp,
      pose.pos[1] + Math.sin(frame * 0.084 + 0.7) * swayAmp * 0.6,
      pose.pos[2],
    ],
  };
}

// Smooth continuity exit for Scene 4's closing headline
const S4_CLOSING_HEADLINE_SPEC: SceneHeadlineSpec = {
  top: 145,
  startFrame: 0,
  secondFrame: 0,
  line1Text: 'Tambah durasi, pindah unit,',
  line1Size: 62,
  line1LetterSpacing: -1.2,
  line1Color: P.white,
  line1Shadow: '0 6px 28px rgba(4, 9, 21, 0.92)',
  line2Text: 'langsung di HP',
  line2Size: 82,
  line2LineHeight: 1.05,
  line2LetterSpacing: -1.7,
  line2Color: P.emeraldBright,
  line2Shadow:
    '0 8px 32px rgba(4, 9, 21, 0.94), 0 0 26px rgba(52, 211, 153, 0.36)',
  barWidth: 164,
  barStartColor: P.cyanBright,
};

const POLL_OPTIONS: PollOptionSpec[] = [
  {
    label: 'Masih buku',
    enterFrame: B.optBook,
    accent: 'orange',
    icon: <BookOpen size={27} color={P.orangeBright} strokeWidth={2.5} />,
  },
  {
    label: 'Sudah sistem',
    enterFrame: B.optSystem,
    accent: 'emerald',
    icon: <CalendarCheck size={27} color={P.emeraldBright} strokeWidth={2.5} />,
  },
];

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

function makeCanvasTex(w: number, h: number) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  return { canvas, ctx, tex };
}

const SceneWorld: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pose = sampleCamera(frame);

  const scheduleBoard = useMemo(() => makeCanvasTex(1680, 1120), []);
  const cashierTablet = useMemo(() => makeCanvasTex(TABLET_W, TABLET_H), []);
  const ownerPhone = useMemo(() => makeCanvasTex(PHONE_W, PHONE_H), []);
  const unit5Tv = useMemo(() => makeCanvasTex(GAME_SCREEN_W, GAME_SCREEN_H), []);

  useEffect(() => {
    return () => {
      scheduleBoard.tex.dispose();
      cashierTablet.tex.dispose();
      ownerPhone.tex.dispose();
      unit5Tv.tex.dispose();
    };
  }, [scheduleBoard, cashierTablet, ownerPhone, unit5Tv]);

  const elapsedSeconds = 18 + Math.floor(frame / 30);

  useMemo(() => {
    drawScene4ScheduleBoardCanvas(
      scheduleBoard.ctx,
      scheduleBoard.canvas.width,
      scheduleBoard.canvas.height,
      {
        frame: frame + RENTAL_PS_S4_DURATION,
        scene3Fade: 0,
        playProgress: 1,
        elapsedSeconds: Math.min(59, elapsedSeconds),
        extendProgress: 1,
        moveProgress: 1,
        shoot2Focus: 0,
      }
    );
    scheduleBoard.tex.needsUpdate = true;
  }, [frame, elapsedSeconds, scheduleBoard]);

  useMemo(() => {
    drawScene4CashierTabletCanvas(cashierTablet.ctx, TABLET_W, TABLET_H, {
      clickProgress: 1,
      started: 1,
      elapsedSeconds: Math.min(59, elapsedSeconds),
      extended: true,
      moved: true,
    });
    cashierTablet.tex.needsUpdate = true;
  }, [elapsedSeconds, cashierTablet]);

  useMemo(() => {
    drawUnit5TvCanvas(unit5Tv.ctx, GAME_SCREEN_W, GAME_SCREEN_H, frame + RENTAL_PS_S4_DURATION, 1);
    unit5Tv.tex.needsUpdate = true;
  }, [frame, unit5Tv]);

  const showOwnerPhone = frame <= B.phoneLowerEnd + 4;
  useMemo(() => {
    if (showOwnerPhone) {
      drawOwnerPhoneCanvas(ownerPhone.ctx, PHONE_W, PHONE_H, {
        buttonPress: 0,
        scheduleOpen: 1,
        frame: frame + RENTAL_PS_S4_DURATION,
      });
      ownerPhone.tex.needsUpdate = true;
    }
  }, [frame, showOwnerPhone, ownerPhone]);

  const camQuat = useMemo(() => {
    const m = new THREE.Matrix4().lookAt(
      new THREE.Vector3(...pose.pos),
      new THREE.Vector3(...pose.target),
      new THREE.Vector3(0, 1, 0)
    );
    return new THREE.Quaternion().setFromRotationMatrix(m);
  }, [pose.pos, pose.target]);

  const dx = pose.target[0] - pose.pos[0];
  const dy = pose.target[1] - pose.pos[1];
  const dz = pose.target[2] - pose.pos[2];
  const focusDistance = Math.hypot(dx, dy, dz);

  // Zero bloom & zero DOF so night rental room & calendar stay razor-sharp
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

      <RentalPsRoom3D
        frame={frame + RENTAL_PS_S4_DURATION}
        scheduleTexture={scheduleBoard.tex}
        cashierTabletTexture={cashierTablet.tex}
        unitTvOverrides={{ 5: unit5Tv.tex }}
      />

      {showOwnerPhone && (
        <group position={pose.pos} quaternion={camQuat}>
          <ForegroundPhone3D
            frame={frame}
            screenTexture={ownerPhone.tex}
            tapFrame={-100}
            tapTarget={[0.006, -0.028]}
            enterRange={[-1, 0]}
            lowerRange={[B.phoneLowerStart, B.phoneLowerEnd]}
            enableShift={false}
            swayFrameOffset={RENTAL_PS_S4_DURATION}
            poseOffset={{
              pos: [-0.02, -0.012, -0.018],
              rot: [0.02, 0.12, -0.01],
            }}
          />
        </group>
      )}
    </>
  );
};

export const Scene5RentalPsBooking: React.FC = () => {
  const { width, height } = useVideoConfig();

  return (
    <AbsoluteFill
      style={{
        backgroundColor: P.navyDeep,
        overflow: 'hidden',
      }}
    >
      <Audio src={staticFile(RENTAL_PS_S5_VO)} volume={1} />

      {/* Subtle SFX cues well below VO */}
      <SfxCue frame={B.phoneLowerStart + 4} sfx="transition-whoosh-soft" volume={0.08} />
      <SfxCue frame={B.scoreCardIn} sfx="pop-in" volume={0.1} />
      <SfxCue frame={B.scoreRow1In} sfx="confirm-chime" volume={0.11} />
      <SfxCue frame={B.scoreRow2In} sfx="data-reveal" volume={0.1} />
      <SfxCue frame={B.scoreRow3In} sfx="tick-soft" volume={0.09} />
      <SfxCue frame={B.scoreCardOut} sfx="transition-swipe" volume={0.08} />
      <SfxCue frame={B.cardIn} sfx="pop-in" volume={0.1} />
      <SfxCue frame={B.optBook} sfx="tick-soft" volume={0.09} />
      <SfxCue frame={B.optSystem} sfx="tick-soft" volume={0.09} />
      <SfxCue frame={B.commentCue} sfx="click-soft" volume={0.09} />
      <SfxCue frame={B.cardOut} sfx="transition-swipe" volume={0.08} />
      <SfxCue frame={B.endCardStart} sfx="transition-whoosh-soft" volume={0.1} />
      <SfxCue frame={B.endCardSettled} sfx="confirm-chime" volume={0.11} />

      <ThreeCanvas
        width={width}
        height={height}
        shadows="percentage"
        camera={{
          fov: S4_END_CONT.fov,
          near: 0.05,
          far: 120,
          position: S4_END_CONT.pos,
        }}
        style={{ width: '100%', height: '100%' }}
      >
        <SceneWorld />
      </ThreeCanvas>

      {/* Bottom gradient scrim so subtitles stay crisp */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: 460,
          background:
            'linear-gradient(to top, rgba(4, 9, 21, 0.84) 0%, rgba(11, 22, 44, 0.4) 54%, rgba(11, 22, 44, 0) 100%)',
          pointerEvents: 'none',
        }}
      />

      <SceneEndHeadline
        spec={S4_CLOSING_HEADLINE_SPEC}
        mode="exit"
        exitFrames={B.scene4FadeEnd}
      />

      <SimulationScoreboardCard />

      <CctvQuestionPollCard
        question="Rentalmu masih catat booking di buku atau sudah pakai sistem?"
        questionFontSize={43}
        cardIn={B.cardIn}
        cardOut={B.cardOut}
        commentCue={B.commentCue}
        options={POLL_OPTIONS}
        safeTop={330}
        safeBottom={430}
        optionPadding="22px 28px"
        optionGap={18}
      />

      <CctvEndCardFull
        startFrame={B.endCardStart}
        settledFrame={B.endCardSettled}
      />

      {RENTAL_PS_S5_PHRASES.map((phraseWords, idx) => (
        <BottomSubtitleBar
          key={idx}
          words={phraseWords}
          stylePreset={RENTAL_SUB_PRESET}
          fontSize={40}
          bottomOffset={280}
          maxWordsPerLine={6}
        />
      ))}
    </AbsoluteFill>
  );
};
