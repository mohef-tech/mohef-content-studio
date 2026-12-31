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
import {
  RENTAL_PALETTE as P,
  RENTAL_PS_S4_BEATS as B,
  RENTAL_PS_S4_DURATION,
  RENTAL_PS_S4_PHRASES,
  RENTAL_PS_S4_VO,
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

// Exact match to Scene 3 ending camera pose for seamless continuity
const S3_END_CONT: CameraPose = {
  pos: [1.05, 1.88, -0.92],
  target: [1.05, 1.88, -4.25],
  fov: 55.5,
};

// Shoot 1a: Close onto Cashier Desk & Tablet ("Mulai Main")
const SHOOT1_DESK: CameraPose = {
  pos: [0.94, 1.38, -2.36],
  target: [0.84, 1.13, -3.48],
  fov: 52,
};

const SHOOT1_DESK_HOLD: CameraPose = {
  pos: [0.92, 1.39, -2.32],
  target: [0.84, 1.13, -3.48],
  fov: 52.2,
};

// Shoot 1b: Wall schedule showing Unit 5 running play time
const SHOOT1_CAL: CameraPose = {
  pos: [1.05, 1.88, -1.02],
  target: SCHEDULE_TV_CENTER,
  fov: 55.5,
};

const SHOOT1_CAL_HOLD: CameraPose = {
  pos: [1.05, 1.88, -1.04],
  target: SCHEDULE_TV_CENTER,
  fov: 55.5,
};

// Shoot 1c: Smooth sweep across room to Unit 5's 60" TV turning ON to display game
const SHOOT1_UNIT5: CameraPose = {
  pos: [0.35, 1.64, 2.05],
  target: [3.18, 1.44, 2.62],
  fov: 57,
};

const SHOOT1_UNIT5_HOLD: CameraPose = {
  pos: [0.38, 1.64, 2.0],
  target: [3.18, 1.44, 2.62],
  fov: 56.8,
};

// Shoot 2: Wall schedule calendar framing Tambah Durasi + Pindah Unit cleanly
const SHOOT2_CAL: CameraPose = {
  pos: [1.05, 1.88, -0.92],
  target: SCHEDULE_TV_CENTER,
  fov: 55.5,
};

const SHOOT2_CAL_HOLD: CameraPose = {
  pos: [1.05, 1.88, -0.96],
  target: SCHEDULE_TV_CENTER,
  fov: 55.5,
};

// Shoot 3: Left-aisle diagonal showing glowing booths + wall calendar behind Owner's HP
const SHOOT3_PHONE: CameraPose = {
  pos: [-0.18, 1.6, 0.16],
  target: [1.02, 1.84, -4.25],
  fov: 57,
};

const SHOOT3_END: CameraPose = {
  pos: [-0.14, 1.6, 0.12],
  target: [1.02, 1.84, -4.25],
  fov: 56.8,
};

const curve = (points: Vec3[]) =>
  new THREE.CatmullRomCurve3(
    points.map((p) => new THREE.Vector3(...p)),
    false,
    'centripetal'
  );

const TO_S1_DESK_POS = curve([
  S3_END_CONT.pos,
  [0.98, 1.62, -1.65],
  SHOOT1_DESK.pos,
]);
const TO_S1_DESK_TARGET = curve([
  S3_END_CONT.target,
  [0.94, 1.48, -3.86],
  SHOOT1_DESK.target,
]);

const TO_S1_CAL_POS = curve([
  SHOOT1_DESK_HOLD.pos,
  [0.98, 1.64, -1.68],
  SHOOT1_CAL.pos,
]);
const TO_S1_CAL_TARGET = curve([
  SHOOT1_DESK_HOLD.target,
  [0.95, 1.54, -3.9],
  SHOOT1_CAL.target,
]);

const TO_S1_UNIT5_POS = curve([
  SHOOT1_CAL_HOLD.pos,
  [0.42, 1.76, 0.55],
  SHOOT1_UNIT5.pos,
]);
const TO_S1_UNIT5_TARGET = curve([
  SHOOT1_CAL_HOLD.target,
  [2.35, 1.62, -0.6],
  SHOOT1_UNIT5.target,
]);

const TO_S2_CAL_POS = curve([
  SHOOT1_UNIT5_HOLD.pos,
  [0.58, 1.76, 0.45],
  SHOOT2_CAL.pos,
]);
const TO_S2_CAL_TARGET = curve([
  SHOOT1_UNIT5_HOLD.target,
  [2.15, 1.66, -0.9],
  SHOOT2_CAL.target,
]);

const TO_S3_PHONE_POS = curve([
  SHOOT2_CAL_HOLD.pos,
  [0.42, 1.74, -0.32],
  SHOOT3_PHONE.pos,
]);
const TO_S3_PHONE_TARGET = curve([
  SHOOT2_CAL_HOLD.target,
  [1.03, 1.86, -4.25],
  SHOOT3_PHONE.target,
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

  if (frame <= B.s1DeskArrive) {
    const u = interpolate(frame, [0, B.s1DeskArrive], [0, 1], moveEase);
    pose = curvePose(TO_S1_DESK_POS, TO_S1_DESK_TARGET, u, S3_END_CONT.fov, SHOOT1_DESK.fov);
  } else if (frame <= B.s1DeskHoldEnd) {
    const t = interpolate(frame, [B.s1DeskArrive, B.s1DeskHoldEnd], [0, 1], holdEase);
    pose = lerpPose(SHOOT1_DESK, SHOOT1_DESK_HOLD, t);
  } else if (frame <= B.s1CalArrive) {
    const u = interpolate(frame, [B.s1DeskHoldEnd, B.s1CalArrive], [0, 1], moveEase);
    pose = curvePose(TO_S1_CAL_POS, TO_S1_CAL_TARGET, u, SHOOT1_DESK_HOLD.fov, SHOOT1_CAL.fov);
  } else if (frame <= B.s1CalHoldEnd) {
    const t = interpolate(frame, [B.s1CalArrive, B.s1CalHoldEnd], [0, 1], holdEase);
    pose = lerpPose(SHOOT1_CAL, SHOOT1_CAL_HOLD, t);
  } else if (frame <= B.s1UnitArrive) {
    const u = interpolate(frame, [B.s1CalHoldEnd, B.s1UnitArrive], [0, 1], moveEase);
    pose = curvePose(TO_S1_UNIT5_POS, TO_S1_UNIT5_TARGET, u, SHOOT1_CAL_HOLD.fov, SHOOT1_UNIT5.fov);
  } else if (frame <= B.s1HoldEnd) {
    const t = interpolate(frame, [B.s1UnitArrive, B.s1HoldEnd], [0, 1], holdEase);
    pose = lerpPose(SHOOT1_UNIT5, SHOOT1_UNIT5_HOLD, t);
  } else if (frame <= B.s2CalArrive) {
    const u = interpolate(frame, [B.s1HoldEnd, B.s2CalArrive], [0, 1], moveEase);
    pose = curvePose(TO_S2_CAL_POS, TO_S2_CAL_TARGET, u, SHOOT1_UNIT5_HOLD.fov, SHOOT2_CAL.fov);
  } else if (frame <= B.s2HoldEnd) {
    const t = interpolate(frame, [B.s2CalArrive, B.s2HoldEnd], [0, 1], holdEase);
    pose = lerpPose(SHOOT2_CAL, SHOOT2_CAL_HOLD, t);
  } else if (frame <= B.s3CamArrive) {
    const u = interpolate(frame, [B.s2HoldEnd, B.s3CamArrive], [0, 1], moveEase);
    pose = curvePose(TO_S3_PHONE_POS, TO_S3_PHONE_TARGET, u, SHOOT2_CAL_HOLD.fov, SHOOT3_PHONE.fov);
  } else {
    const t = interpolate(frame, [B.s3CamArrive, RENTAL_PS_S4_DURATION - 1], [0, 1], {
      ...clamp,
      easing: Easing.out(Easing.sin),
    });
    pose = lerpPose(SHOOT3_PHONE, SHOOT3_END, t);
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

// Smooth continuity exit for Scene 3's closing headline
const S3_CLOSING_HEADLINE_SPEC: SceneHeadlineSpec = {
  top: 175,
  startFrame: 0,
  secondFrame: 0,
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

const END_HEADLINE_SPEC: SceneHeadlineSpec = {
  top: 145,
  startFrame: B.headlineStart,
  secondFrame: B.headlineSecond,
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

  const scene3Fade = interpolate(frame, [0, B.scene3FadeEnd], [1, 0], clamp);

  // Shoot 1 state: Mulai Main clicked at cashier desk -> play time ticks -> Unit 5 TV turns on
  const playProgress = interpolate(frame, [B.s1PlayStart, B.s1PlayStart + 10], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const elapsedSeconds =
    frame < B.s1PlayStart ? 0 : Math.min(59, 1 + Math.floor((frame - B.s1PlayStart) / 28));

  const tvPowerOn = interpolate(frame, [B.s1TvOnStart, B.s1TvOnEnd], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });

  // Shoot 2 state: Tambah durasi (+1 Jam) + Pindah unit (Unit 5 -> Unit 4)
  const shoot2Focus =
    interpolate(frame, [B.s2FocusIn, B.s2FocusIn + 14], [0, 1], clamp) *
    interpolate(frame, [B.s2HoldEnd - 6, B.s2HoldEnd + 10], [1, 0], clamp);

  const extendProgress = interpolate(frame, [B.s2ExtendStart, B.s2ExtendEnd], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
  const moveProgress = interpolate(frame, [B.s2MoveStart, B.s2MoveEnd], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });

  useMemo(() => {
    drawScene4ScheduleBoardCanvas(
      scheduleBoard.ctx,
      scheduleBoard.canvas.width,
      scheduleBoard.canvas.height,
      {
        frame,
        scene3Fade,
        playProgress,
        elapsedSeconds,
        extendProgress,
        moveProgress,
        shoot2Focus,
      }
    );
    scheduleBoard.tex.needsUpdate = true;
  }, [
    frame,
    scene3Fade,
    playProgress,
    elapsedSeconds,
    extendProgress,
    moveProgress,
    shoot2Focus,
    scheduleBoard,
  ]);

  // Unit 5 TV screen (standby before Mulai Main -> powers on into gameplay)
  useMemo(() => {
    drawUnit5TvCanvas(unit5Tv.ctx, GAME_SCREEN_W, GAME_SCREEN_H, frame, tvPowerOn);
    unit5Tv.tex.needsUpdate = true;
  }, [frame, tvPowerOn, unit5Tv]);

  // Cashier tablet canvas
  const tabletClick = interpolate(
    frame,
    [B.s1TabletClick, B.s1TabletClick + 14],
    [0, 1],
    clamp
  );

  useMemo(() => {
    drawScene4CashierTabletCanvas(cashierTablet.ctx, TABLET_W, TABLET_H, {
      clickProgress: tabletClick,
      started: playProgress,
      elapsedSeconds,
      extended: extendProgress > 0.5,
      moved: moveProgress > 0.5,
    });
    cashierTablet.tex.needsUpdate = true;
  }, [
    tabletClick,
    playProgress,
    elapsedSeconds,
    extendProgress,
    moveProgress,
    cashierTablet,
  ]);

  // Shoot 3 Owner's HP canvas (instant switch on thumb tap, NO reload)
  const s3Press = interpolate(frame, [B.s3Tap - 3, B.s3Tap, B.s3Tap + 5], [0, 1, 0], clamp);
  const s3ScheduleOpen = interpolate(
    frame,
    [B.s3InstantShowStart, B.s3InstantShowEnd],
    [0, 1],
    {
      ...clamp,
      easing: Easing.out(Easing.cubic),
    }
  );

  useMemo(() => {
    if (frame >= B.s3PhoneEnter) {
      drawOwnerPhoneCanvas(ownerPhone.ctx, PHONE_W, PHONE_H, {
        buttonPress: s3Press,
        scheduleOpen: s3ScheduleOpen,
        frame,
      });
      ownerPhone.tex.needsUpdate = true;
    }
  }, [frame, s3Press, s3ScheduleOpen, ownerPhone]);

  const camQuat = useMemo(() => {
    const m = new THREE.Matrix4().lookAt(
      new THREE.Vector3(...pose.pos),
      new THREE.Vector3(...pose.target),
      new THREE.Vector3(0, 1, 0)
    );
    return new THREE.Quaternion().setFromRotationMatrix(m);
  }, [pose.pos, pose.target]);

  const showS3Phone = frame >= B.s3PhoneEnter;
  const s3SlideY = interpolate(frame, [B.s3PhoneEnter, B.s3PhoneEnter + 16], [-0.22, 0], {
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
        unitTvOverrides={{ 5: unit5Tv.tex }}
      />

      {showS3Phone && (
        <group position={pose.pos} quaternion={camQuat}>
          <ForegroundPhone3D
            frame={frame}
            screenTexture={ownerPhone.tex}
            tapFrame={B.s3Tap}
            tapTarget={[0.006, -0.028]}
            enterRange={[B.s3PhoneEnter, B.s3PhoneEnter + 16]}
            lowerRange={null}
            enableShift={false}
            poseOffset={{
              pos: [-0.02, -0.012 + s3SlideY, -0.018],
              rot: [0.02, 0.12, -0.01],
            }}
          />
        </group>
      )}
    </>
  );
};

export const Scene4RentalPsBooking: React.FC = () => {
  const { width, height } = useVideoConfig();

  return (
    <AbsoluteFill
      style={{
        backgroundColor: P.navyDeep,
        overflow: 'hidden',
      }}
    >
      <Audio src={staticFile(RENTAL_PS_S4_VO)} volume={1} />

      {/* Shoot 1 SFX */}
      <SfxCue frame={B.s1TabletClick} sfx="click-select" volume={0.12} />
      <SfxCue frame={B.s1PlayStart} sfx="confirm-chime" volume={0.11} />
      <SfxCue frame={B.s1CalHoldEnd + 4} sfx="transition-whoosh-soft" volume={0.08} />
      <SfxCue frame={B.s1TvOnStart + 2} sfx="toggle-on" volume={0.11} />
      <SfxCue frame={B.s1TvOnEnd - 2} sfx="confirm-glass" volume={0.1} />

      {/* Shoot 2 SFX */}
      <SfxCue frame={B.s1HoldEnd + 2} sfx="transition-whoosh-soft" volume={0.08} />
      <SfxCue frame={B.s2ExtendStart} sfx="pop-in" volume={0.11} />
      <SfxCue frame={B.s2ExtendEnd - 4} sfx="data-reveal" volume={0.1} />
      <SfxCue frame={B.s2MoveStart} sfx="transition-swipe" volume={0.09} />
      <SfxCue frame={B.s2MoveEnd - 4} sfx="confirm-chime" volume={0.11} />

      {/* Shoot 3 SFX */}
      <SfxCue frame={B.s2HoldEnd + 2} sfx="transition-whoosh-soft" volume={0.08} />
      <SfxCue frame={B.s3Tap} sfx="click" volume={0.12} />
      <SfxCue frame={B.s3InstantShowStart} sfx="data-reveal" volume={0.11} />

      <ThreeCanvas
        width={width}
        height={height}
        shadows="percentage"
        camera={{
          fov: S3_END_CONT.fov,
          near: 0.05,
          far: 120,
          position: S3_END_CONT.pos,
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

      <SceneEndHeadline spec={S3_CLOSING_HEADLINE_SPEC} mode="exit" exitFrames={B.scene3FadeEnd} />
      <SceneEndHeadline spec={END_HEADLINE_SPEC} />

      {RENTAL_PS_S4_PHRASES.map((phraseWords, idx) => (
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
