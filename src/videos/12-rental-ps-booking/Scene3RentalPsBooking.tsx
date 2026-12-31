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
import { ForegroundPhone3D } from '../09-cctv/components/ForegroundPhone3D';
import { SceneEndHeadline, SceneHeadlineSpec } from '../09-cctv/components/SceneEndHeadline';
import { RenderQualityRig } from '../10-cctv-kabel-vs-tanpa-kabel/components/RenderQualityRig';
import { RentalPsRoom3D, SCHEDULE_TV_CENTER } from './components/RentalPsRoom3D';
import {
  drawNegativeTestPhoneCanvas,
  drawScene3CashierTabletCanvas,
  drawScene3ScheduleBoardCanvas,
  PHONE_H,
  PHONE_W,
  TABLET_H,
  TABLET_W,
} from './components/Scene3ScreensCanvas';
import {
  RENTAL_PALETTE as P,
  RENTAL_PS_S3_BEATS as B,
  RENTAL_PS_S3_DURATION,
  RENTAL_PS_S3_PHRASES,
  RENTAL_PS_S3_VO,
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

// Exact match to Scene 2 ending camera pose for seamless scene continuity
const S2_END_CONT: CameraPose = {
  pos: [1.05, 1.88, -0.92],
  target: [1.05, 1.88, -4.25],
  fov: 55.5,
};

// Shoot 1: Left-aisle diagonal showing glowing PS booths + wall calendar behind rejecting phone
const SHOOT1_PHONE: CameraPose = {
  pos: [-0.22, 1.6, 0.22],
  target: [1.02, 1.84, -4.25],
  fov: 57,
};

const SHOOT1_PHONE_HOLD: CameraPose = {
  pos: [-0.18, 1.6, 0.18],
  target: [1.02, 1.84, -4.25],
  fov: 56.8,
};

const SHOOT1_CAL: CameraPose = {
  pos: [0.98, 1.88, -0.86],
  target: SCHEDULE_TV_CENTER,
  fov: 55.5,
};

const SHOOT1_CAL_HOLD: CameraPose = {
  pos: [1.02, 1.88, -0.88],
  target: SCHEDULE_TV_CENTER,
  fov: 55.5,
};

// Shoot 2: Right-diagonal framing cashier desk + right booths + calendar, then centering onto schedule
const SHOOT2_ANGLE: CameraPose = {
  pos: [1.46, 1.72, -1.32],
  target: [1.02, 1.78, -4.25],
  fov: 56.5,
};

const SHOOT2_CAL: CameraPose = {
  pos: [1.05, 1.88, -0.88],
  target: [1.05, 1.88, -4.25],
  fov: 55.6,
};

const SHOOT2_END: CameraPose = {
  pos: [1.05, 1.88, -0.92],
  target: [1.05, 1.88, -4.25],
  fov: 55.5,
};

const curve = (points: Vec3[]) =>
  new THREE.CatmullRomCurve3(
    points.map((p) => new THREE.Vector3(...p)),
    false,
    'centripetal'
  );

const TO_S1_PHONE_POS = curve([
  S2_END_CONT.pos,
  [0.42, 1.74, -0.3],
  SHOOT1_PHONE.pos,
]);
const TO_S1_PHONE_TARGET = curve([
  S2_END_CONT.target,
  [1.03, 1.86, -4.25],
  SHOOT1_PHONE.target,
]);

const TO_S1_CAL_POS = curve([
  SHOOT1_PHONE_HOLD.pos,
  [0.42, 1.75, -0.38],
  SHOOT1_CAL.pos,
]);
const TO_S1_CAL_TARGET = curve([
  SHOOT1_PHONE_HOLD.target,
  [1.04, 1.88, -4.25],
  SHOOT1_CAL.target,
]);

const TO_S2_ANGLE_POS = curve([
  SHOOT1_CAL_HOLD.pos,
  [1.32, 1.8, -1.06],
  SHOOT2_ANGLE.pos,
]);
const TO_S2_ANGLE_TARGET = curve([
  SHOOT1_CAL_HOLD.target,
  [1.04, 1.84, -4.25],
  SHOOT2_ANGLE.target,
]);

const TO_S2_CAL_POS = curve([
  SHOOT2_ANGLE.pos,
  [1.26, 1.82, -1.08],
  SHOOT2_CAL.pos,
]);
const TO_S2_CAL_TARGET = curve([
  SHOOT2_ANGLE.target,
  [1.04, 1.85, -4.25],
  SHOOT2_CAL.target,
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

  if (frame <= B.s1CamArrive) {
    const u = interpolate(frame, [0, B.s1CamArrive], [0, 1], moveEase);
    pose = curvePose(TO_S1_PHONE_POS, TO_S1_PHONE_TARGET, u, S2_END_CONT.fov, SHOOT1_PHONE.fov);
  } else if (frame <= B.s1PhoneLowerStart) {
    const t = interpolate(frame, [B.s1CamArrive, B.s1PhoneLowerStart], [0, 1], holdEase);
    pose = lerpPose(SHOOT1_PHONE, SHOOT1_PHONE_HOLD, t);
  } else if (frame <= B.s1CalArrive) {
    const u = interpolate(frame, [B.s1PhoneLowerStart, B.s1CalArrive], [0, 1], moveEase);
    pose = curvePose(TO_S1_CAL_POS, TO_S1_CAL_TARGET, u, SHOOT1_PHONE_HOLD.fov, SHOOT1_CAL.fov);
  } else if (frame <= B.s1HoldEnd) {
    const t = interpolate(frame, [B.s1CalArrive, B.s1HoldEnd], [0, 1], holdEase);
    pose = lerpPose(SHOOT1_CAL, SHOOT1_CAL_HOLD, t);
  } else if (frame <= B.s2CamArrive) {
    const u = interpolate(frame, [B.s1HoldEnd, B.s2CamArrive], [0, 1], moveEase);
    pose = curvePose(TO_S2_ANGLE_POS, TO_S2_ANGLE_TARGET, u, SHOOT1_CAL_HOLD.fov, SHOOT2_ANGLE.fov);
  } else if (frame <= B.s2CalSettle) {
    const u = interpolate(frame, [B.s2CamArrive, B.s2CalSettle], [0, 1], moveEase);
    pose = curvePose(TO_S2_CAL_POS, TO_S2_CAL_TARGET, u, SHOOT2_ANGLE.fov, SHOOT2_CAL.fov);
  } else {
    const t = interpolate(frame, [B.s2CalSettle, RENTAL_PS_S3_DURATION - 1], [0, 1], {
      ...clamp,
      easing: Easing.out(Easing.sin),
    });
    pose = lerpPose(SHOOT2_CAL, SHOOT2_END, t);
  }

  const swayAmp = 0.0016;
  return {
    ...pose,
    pos: [
      pose.pos[0] + Math.sin(frame * 0.062) * swayAmp,
      pose.pos[1] + Math.sin(frame * 0.088 + 0.9) * swayAmp * 0.6,
      pose.pos[2],
    ],
  };
}

// Smooth continuity exit for Scene 2's closing headline
const S2_CLOSING_HEADLINE_SPEC: SceneHeadlineSpec = {
  top: 205,
  startFrame: 0,
  secondFrame: 0,
  line1Text: '3 jalur booking,',
  line1Size: 68,
  line1LetterSpacing: -1.4,
  line1Color: P.white,
  line1Shadow: '0 6px 28px rgba(4, 9, 21, 0.92)',
  line2Text: '1 kalender yang sama',
  line2Size: 74,
  line2LineHeight: 1.06,
  line2LetterSpacing: -1.6,
  line2Color: P.emeraldBright,
  line2Shadow:
    '0 8px 32px rgba(4, 9, 21, 0.94), 0 0 24px rgba(52, 211, 153, 0.34)',
  barWidth: 168,
  barStartColor: P.cyanBright,
};

const END_HEADLINE_SPEC: SceneHeadlineSpec = {
  top: 175,
  startFrame: B.headlineStart,
  secondFrame: B.headlineSecond,
  line1Text: 'Ditolak atau dilepas,',
  line1Size: 66,
  line1LetterSpacing: -1.3,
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
  const rejectPhone = useMemo(() => makeCanvasTex(PHONE_W, PHONE_H), []);
  const cashierTablet = useMemo(() => makeCanvasTex(TABLET_W, TABLET_H), []);

  useEffect(() => {
    return () => {
      scheduleBoard.tex.dispose();
      rejectPhone.tex.dispose();
      cashierTablet.tex.dispose();
    };
  }, [scheduleBoard, rejectPhone, cashierTablet]);

  const scene2Fade = interpolate(frame, [0, B.scene2FadeEnd], [1, 0], clamp);

  // Shoot 1 board state
  const rejectFocus =
    interpolate(frame, [B.s1RejectStart, B.s1RejectStart + 10], [0, 1], clamp) *
    interpolate(frame, [B.s1HoldEnd - 6, B.s1HoldEnd + 8], [1, 0], clamp);

  const nextGlow =
    interpolate(frame, [B.s1NextGlowStart, B.s1NextGlowStart + 12], [0, 1], clamp) *
    interpolate(frame, [B.s1HoldEnd - 6, B.s1HoldEnd + 8], [1, 0], clamp);

  // Shoot 2 board state
  const edgeFocus = interpolate(frame, [B.s2FocusIn, B.s2FocusIn + 14], [0, 1], clamp);
  const countdownRatio = interpolate(
    frame,
    [B.s2CountdownStart, B.s2CountdownEnd],
    [1, 0],
    clamp
  );
  const countdownSeconds =
    frame < B.s2Tick2
      ? 3
      : frame < B.s2Tick1
        ? 2
        : frame < B.s2CountdownEnd
          ? 1
          : 0;

  const releasedProgress = interpolate(
    frame,
    [B.s2ReleaseStart, B.s2ReleaseStart + 14],
    [0, 1],
    {
      ...clamp,
      easing: Easing.out(Easing.cubic),
    }
  );
  const refillProgress = interpolate(
    frame,
    [B.s2RefillStart, B.s2RefillSettled],
    [0, 1],
    {
      ...clamp,
      easing: Easing.out(Easing.back(1.2)),
    }
  );

  useMemo(() => {
    drawScene3ScheduleBoardCanvas(
      scheduleBoard.ctx,
      scheduleBoard.canvas.width,
      scheduleBoard.canvas.height,
      {
        frame,
        scene2Fade,
        rejectFocus,
        nextGlow,
        edgeFocus,
        countdownRatio,
        countdownSeconds,
        releasedProgress,
        refillProgress,
      }
    );
    scheduleBoard.tex.needsUpdate = true;
  }, [
    frame,
    scene2Fade,
    rejectFocus,
    nextGlow,
    edgeFocus,
    countdownRatio,
    countdownSeconds,
    releasedProgress,
    refillProgress,
    scheduleBoard,
  ]);

  // Shoot 1 customer phone canvas
  const s1Press = interpolate(frame, [B.s1Tap - 3, B.s1Tap, B.s1Tap + 5], [0, 1, 0], clamp);
  const s1Rejected = interpolate(frame, [B.s1RejectStart, B.s1RejectStart + 10], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.back(1.15)),
  });
  const s1NextGlow = interpolate(frame, [B.s1NextGlowStart, B.s1NextGlowStart + 12], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });

  useMemo(() => {
    if (frame >= B.s1PhoneEnter && frame <= B.s1PhoneLowerEnd + 4) {
      drawNegativeTestPhoneCanvas(rejectPhone.ctx, PHONE_W, PHONE_H, {
        buttonPress: s1Press,
        rejected: s1Rejected,
        nextGlow: s1NextGlow,
        frame,
      });
      rejectPhone.tex.needsUpdate = true;
    }
  }, [frame, s1Press, s1Rejected, s1NextGlow, rejectPhone]);

  // Cashier tablet canvas
  const tabletPhase =
    frame < B.s2FocusIn
      ? 'reject'
      : frame < B.s2ReleaseStart
        ? 'countdown'
        : frame < B.s2RefillStart
          ? 'released'
          : 'refilled';

  useMemo(() => {
    drawScene3CashierTabletCanvas(cashierTablet.ctx, TABLET_W, TABLET_H, {
      phase: tabletPhase,
      countdownSeconds,
    });
    cashierTablet.tex.needsUpdate = true;
  }, [tabletPhase, countdownSeconds, cashierTablet]);

  const camQuat = useMemo(() => {
    const m = new THREE.Matrix4().lookAt(
      new THREE.Vector3(...pose.pos),
      new THREE.Vector3(...pose.target),
      new THREE.Vector3(0, 1, 0)
    );
    return new THREE.Quaternion().setFromRotationMatrix(m);
  }, [pose.pos, pose.target]);

  const showS1Phone = frame >= B.s1PhoneEnter && frame <= B.s1PhoneLowerEnd + 4;
  const s1SlideY = interpolate(frame, [B.s1PhoneEnter, B.s1PhoneEnter + 16], [-0.22, 0], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });

  const dx = pose.target[0] - pose.pos[0];
  const dy = pose.target[1] - pose.pos[1];
  const dz = pose.target[2] - pose.pos[2];
  const focusDistance = Math.hypot(dx, dy, dz);

  // Zero bloom & zero DOF so calendar, phones, and room stay tack-sharp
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
        frame={frame}
        scheduleTexture={scheduleBoard.tex}
        cashierTabletTexture={cashierTablet.tex}
      />

      {showS1Phone && (
        <group position={pose.pos} quaternion={camQuat}>
          <ForegroundPhone3D
            frame={frame}
            screenTexture={rejectPhone.tex}
            tapFrame={B.s1Tap}
            tapTarget={[0.006, -0.028]}
            enterRange={[B.s1PhoneEnter, B.s1PhoneEnter + 16]}
            lowerRange={[B.s1PhoneLowerStart, B.s1PhoneLowerEnd]}
            enableShift={false}
            poseOffset={{
              pos: [-0.024, -0.014 + s1SlideY, -0.018],
              rot: [0.02, 0.14, -0.012],
            }}
          />
        </group>
      )}
    </>
  );
};

export const Scene3RentalPsBooking: React.FC = () => {
  const { width, height } = useVideoConfig();

  return (
    <AbsoluteFill
      style={{
        backgroundColor: P.navyDeep,
        overflow: 'hidden',
      }}
    >
      <Audio src={staticFile(RENTAL_PS_S3_VO)} volume={1} />

      {/* Shoot 1 SFX */}
      <SfxCue frame={B.s1Tap} sfx="click" volume={0.12} />
      <SfxCue frame={B.s1RejectStart} sfx="impact-soft" volume={0.11} />
      <SfxCue frame={B.s1NextGlowStart} sfx="data-reveal" volume={0.1} />

      {/* Shoot 2 SFX */}
      <SfxCue frame={B.s1HoldEnd + 2} sfx="transition-whoosh-soft" volume={0.08} />
      <SfxCue frame={B.s2Tick2} sfx="tick-soft" volume={0.09} />
      <SfxCue frame={B.s2Tick1} sfx="tick-soft" volume={0.09} />
      <SfxCue frame={B.s2CountdownEnd} sfx="toggle-off" volume={0.11} />
      <SfxCue frame={B.s2ReleaseStart + 2} sfx="pop-plop" volume={0.1} />
      <SfxCue frame={B.s2RefillStart} sfx="pop-in" volume={0.12} />
      <SfxCue frame={B.s2RefillSettled - 4} sfx="confirm-chime" volume={0.12} />

      <ThreeCanvas
        width={width}
        height={height}
        shadows="percentage"
        camera={{
          fov: S2_END_CONT.fov,
          near: 0.05,
          far: 120,
          position: S2_END_CONT.pos,
        }}
        style={{ width: '100%', height: '100%' }}
      >
        <SceneWorld />
      </ThreeCanvas>

      {/* Top & bottom subtle gradient scrims so headlines & subtitles stay crisp */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 0,
          height: 440,
          background:
            'linear-gradient(to bottom, rgba(4, 9, 21, 0.56) 0%, rgba(11, 22, 44, 0.16) 56%, rgba(11, 22, 44, 0) 100%)',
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

      <SceneEndHeadline spec={S2_CLOSING_HEADLINE_SPEC} mode="exit" exitFrames={B.scene2FadeEnd} />
      <SceneEndHeadline spec={END_HEADLINE_SPEC} />

      {RENTAL_PS_S3_PHRASES.map((phraseWords, idx) => (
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
