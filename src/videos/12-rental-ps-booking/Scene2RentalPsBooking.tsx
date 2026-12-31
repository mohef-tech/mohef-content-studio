import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';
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
import { BottomSubtitleBar, SfxCue } from '../../lib/motion-craft';
import { ForegroundPhone3D } from '../09-cctv/components/ForegroundPhone3D';
import { SceneEndHeadline, SceneHeadlineSpec } from '../09-cctv/components/SceneEndHeadline';
import { RenderQualityRig } from '../10-cctv-kabel-vs-tanpa-kabel/components/RenderQualityRig';
import { RentalPsRoom3D, SCHEDULE_TV_CENTER } from './components/RentalPsRoom3D';
import { BookingChannel, CHANNEL_STYLE } from './components/RentalScreensCanvas';
import {
  drawCashierTabletCanvas,
  drawChatBookingPhoneCanvas,
  drawOnlineBookingPhoneCanvas,
  drawScene2ScheduleBoardCanvas,
  PHONE_H,
  PHONE_W,
  TABLET_H,
  TABLET_W,
} from './components/Scene2ScreensCanvas';
import {
  RENTAL_FONTS as F,
  RENTAL_PALETTE as P,
  RENTAL_PS_S2_BEATS as B,
  RENTAL_PS_S2_DURATION,
  RENTAL_PS_S2_PHRASES,
  RENTAL_PS_S2_VO,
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

// Exact match to Scene 1 ending camera pose for seamless scene continuity
const S1_END_CONT: CameraPose = {
  pos: [1.05, 1.9, -0.84],
  target: SCHEDULE_TV_CENTER,
  fov: 55.3,
};

// Shoot 1: Left-aisle diagonal showing glowing booths + wall calendar behind Online HP
const SHOOT1_PHONE: CameraPose = {
  pos: [-0.32, 1.58, 0.25],
  target: [1.02, 1.84, -4.25],
  fov: 57,
};

const SHOOT1_CAL: CameraPose = {
  pos: [0.96, 1.88, -0.84],
  target: SCHEDULE_TV_CENTER,
  fov: 55.5,
};

const SHOOT1_HOLD_END: CameraPose = {
  pos: [0.98, 1.88, -0.86],
  target: SCHEDULE_TV_CENTER,
  fov: 55.4,
};

// Shoot 2: Right-side diagonal looking across room toward wall calendar behind Chat HP
const SHOOT2_CHAT: CameraPose = {
  pos: [1.72, 1.62, 0.15],
  target: [0.85, 1.84, -4.25],
  fov: 57,
};

const SHOOT2_CAL: CameraPose = {
  pos: [1.14, 1.88, -0.84],
  target: SCHEDULE_TV_CENTER,
  fov: 55.5,
};

const SHOOT2_HOLD_END: CameraPose = {
  pos: [1.12, 1.88, -0.86],
  target: SCHEDULE_TV_CENTER,
  fov: 55.4,
};

// Shoot 3a: Close angle onto the Cashier Desk & Tablet ("Datang langsung")
const SHOOT3_DESK: CameraPose = {
  pos: [0.96, 1.38, -2.36],
  target: [0.86, 1.13, -3.48],
  fov: 52,
};

const SHOOT3_DESK_HOLD: CameraPose = {
  pos: [0.94, 1.39, -2.32],
  target: [0.86, 1.13, -3.48],
  fov: 52.2,
};

// Shoot 3b: Pullback above cashier desk framing the full wall calendar & 3 adjacent colors
const SHOOT3_CAL_FINAL: CameraPose = {
  pos: [1.05, 1.86, -0.82],
  target: [1.05, 1.88, -4.25],
  fov: 56,
};

const SHOOT3_END: CameraPose = {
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
  S1_END_CONT.pos,
  [0.35, 1.74, -0.25],
  SHOOT1_PHONE.pos,
]);
const TO_S1_PHONE_TARGET = curve([
  S1_END_CONT.target,
  [1.03, 1.87, -4.25],
  SHOOT1_PHONE.target,
]);

const TO_S1_CAL_POS = curve([
  SHOOT1_PHONE.pos,
  [0.32, 1.75, -0.35],
  SHOOT1_CAL.pos,
]);
const TO_S1_CAL_TARGET = curve([
  SHOOT1_PHONE.target,
  [1.04, 1.88, -4.25],
  SHOOT1_CAL.target,
]);

const TO_S2_CHAT_POS = curve([
  SHOOT1_HOLD_END.pos,
  [1.48, 1.74, -0.3],
  SHOOT2_CHAT.pos,
]);
const TO_S2_CHAT_TARGET = curve([
  SHOOT1_HOLD_END.target,
  [0.94, 1.86, -4.25],
  SHOOT2_CHAT.target,
]);

const TO_S2_CAL_POS = curve([
  SHOOT2_CHAT.pos,
  [1.42, 1.76, -0.36],
  SHOOT2_CAL.pos,
]);
const TO_S2_CAL_TARGET = curve([
  SHOOT2_CHAT.target,
  [0.96, 1.88, -4.25],
  SHOOT2_CAL.target,
]);

const TO_S3_DESK_POS = curve([
  SHOOT2_HOLD_END.pos,
  [1.04, 1.62, -1.65],
  SHOOT3_DESK.pos,
]);
const TO_S3_DESK_TARGET = curve([
  SHOOT2_HOLD_END.target,
  [0.94, 1.48, -3.85],
  SHOOT3_DESK.target,
]);

const TO_S3_FINAL_POS = curve([
  SHOOT3_DESK_HOLD.pos,
  [1.0, 1.64, -1.55],
  SHOOT3_CAL_FINAL.pos,
]);
const TO_S3_FINAL_TARGET = curve([
  SHOOT3_DESK_HOLD.target,
  [0.96, 1.54, -3.92],
  SHOOT3_CAL_FINAL.target,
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
    pose = curvePose(TO_S1_PHONE_POS, TO_S1_PHONE_TARGET, u, S1_END_CONT.fov, SHOOT1_PHONE.fov);
  } else if (frame <= B.s1PhoneLowerStart) {
    pose = SHOOT1_PHONE;
  } else if (frame <= B.s1CalArrive) {
    const u = interpolate(frame, [B.s1PhoneLowerStart, B.s1CalArrive], [0, 1], moveEase);
    pose = curvePose(TO_S1_CAL_POS, TO_S1_CAL_TARGET, u, SHOOT1_PHONE.fov, SHOOT1_CAL.fov);
  } else if (frame <= B.s1HoldEnd) {
    const t = interpolate(frame, [B.s1CalArrive, B.s1HoldEnd], [0, 1], holdEase);
    pose = lerpPose(SHOOT1_CAL, SHOOT1_HOLD_END, t);
  } else if (frame <= B.s2CamArrive) {
    const u = interpolate(frame, [B.s1HoldEnd, B.s2CamArrive], [0, 1], moveEase);
    pose = curvePose(TO_S2_CHAT_POS, TO_S2_CHAT_TARGET, u, SHOOT1_HOLD_END.fov, SHOOT2_CHAT.fov);
  } else if (frame <= B.s2PhoneLowerStart) {
    pose = SHOOT2_CHAT;
  } else if (frame <= B.s2CalArrive) {
    const u = interpolate(frame, [B.s2PhoneLowerStart, B.s2CalArrive], [0, 1], moveEase);
    pose = curvePose(TO_S2_CAL_POS, TO_S2_CAL_TARGET, u, SHOOT2_CHAT.fov, SHOOT2_CAL.fov);
  } else if (frame <= B.s2HoldEnd) {
    const t = interpolate(frame, [B.s2CalArrive, B.s2HoldEnd], [0, 1], holdEase);
    pose = lerpPose(SHOOT2_CAL, SHOOT2_HOLD_END, t);
  } else if (frame <= B.s3DeskArrive) {
    const u = interpolate(frame, [B.s2HoldEnd, B.s3DeskArrive], [0, 1], moveEase);
    pose = curvePose(TO_S3_DESK_POS, TO_S3_DESK_TARGET, u, SHOOT2_HOLD_END.fov, SHOOT3_DESK.fov);
  } else if (frame <= B.s3DeskHoldEnd) {
    const t = interpolate(frame, [B.s3DeskArrive, B.s3DeskHoldEnd], [0, 1], holdEase);
    pose = lerpPose(SHOOT3_DESK, SHOOT3_DESK_HOLD, t);
  } else if (frame <= B.s3CalArrive) {
    const u = interpolate(frame, [B.s3DeskHoldEnd, B.s3CalArrive], [0, 1], moveEase);
    pose = curvePose(
      TO_S3_FINAL_POS,
      TO_S3_FINAL_TARGET,
      u,
      SHOOT3_DESK_HOLD.fov,
      SHOOT3_CAL_FINAL.fov
    );
  } else {
    const t = interpolate(frame, [B.s3CalArrive, RENTAL_PS_S2_DURATION - 1], [0, 1], {
      ...clamp,
      easing: Easing.out(Easing.sin),
    });
    pose = lerpPose(SHOOT3_CAL_FINAL, SHOOT3_END, t);
  }

  // Subtle organic camera steadiness micro-sway
  const swayAmp = 0.0018;
  return {
    ...pose,
    pos: [
      pose.pos[0] + Math.sin(frame * 0.062) * swayAmp,
      pose.pos[1] + Math.sin(frame * 0.088 + 0.9) * swayAmp * 0.6,
      pose.pos[2],
    ],
  };
}

const END_HEADLINE_SPEC: SceneHeadlineSpec = {
  top: 205,
  startFrame: B.headlineStart,
  secondFrame: B.headlineSecond,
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

const ChannelLabelPill: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  let channel: BookingChannel | null = null;
  let winStart = 0;
  let winEnd = 0;

  if (frame >= 16 && frame <= 126) {
    channel = 'online';
    winStart = 16;
    winEnd = 126;
  } else if (frame >= 140 && frame <= 250) {
    channel = 'chat';
    winStart = 140;
    winEnd = 250;
  } else if (frame >= 262 && frame <= 386) {
    channel = 'datang';
    winStart = 262;
    winEnd = 386;
  }

  if (!channel) return null;

  const st = CHANNEL_STYLE[channel];
  const enter = spring({
    frame: frame - winStart,
    fps,
    config: { damping: 18, stiffness: 200 },
  });
  const exitOpacity = interpolate(frame, [winEnd - 10, winEnd], [1, 0], clamp);
  const opacity = Math.min(enter, exitOpacity);

  return (
    <div
      style={{
        position: 'absolute',
        top: 148,
        left: 0,
        right: 0,
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
        opacity,
        translate: `0px ${(1 - enter) * -14}px`,
      }}
    >
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 14,
          padding: '14px 28px',
          borderRadius: 999,
          backgroundColor: 'rgba(7, 17, 36, 0.88)',
          border: `2.5px solid ${st.border}`,
          boxShadow: `0 10px 30px rgba(4, 9, 21, 0.55)`,
        }}
      >
        <span
          style={{
            width: 14,
            height: 14,
            borderRadius: '50%',
            backgroundColor: st.border,
          }}
        />
        <span
          style={{
            fontFamily: F.heading,
            fontWeight: 800,
            fontSize: 32,
            letterSpacing: -0.4,
            color: P.white,
          }}
        >
          {st.label}
        </span>
      </div>
    </div>
  );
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
  const onlinePhone = useMemo(() => makeCanvasTex(PHONE_W, PHONE_H), []);
  const chatPhone = useMemo(() => makeCanvasTex(PHONE_W, PHONE_H), []);
  const cashierTablet = useMemo(() => makeCanvasTex(TABLET_W, TABLET_H), []);

  useEffect(() => {
    return () => {
      scheduleBoard.tex.dispose();
      onlinePhone.tex.dispose();
      chatPhone.tex.dispose();
      cashierTablet.tex.dispose();
    };
  }, [scheduleBoard, onlinePhone, chatPhone, cashierTablet]);

  const scene1ZeroFade = interpolate(frame, [0, B.scene1FadeEnd], [1, 0], clamp);

  const slot1Progress = interpolate(frame, [B.s1SlotFillStart, B.s1SlotFillEnd], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.back(1.2)),
  });
  const slot2Progress = interpolate(frame, [B.s2SlotFillStart, B.s2SlotFillEnd], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.back(1.2)),
  });
  const slot3Progress = interpolate(frame, [B.s3SlotFillStart, B.s3SlotFillEnd], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.back(1.2)),
  });

  const compareFocus = interpolate(frame, [B.compareFocusStart, B.compareFocusEnd], [0, 1], moveEase);

  const activeChannel: BookingChannel | null =
    frame < B.s1HoldEnd
      ? 'online'
      : frame < B.s2HoldEnd
        ? 'chat'
        : frame < B.compareFocusStart
          ? 'datang'
          : null;

  useMemo(() => {
    drawScene2ScheduleBoardCanvas(
      scheduleBoard.ctx,
      scheduleBoard.canvas.width,
      scheduleBoard.canvas.height,
      {
        frame,
        scene1ZeroFade,
        slot1Progress,
        slot2Progress,
        slot3Progress,
        activeChannel,
        compareFocus,
      }
    );
    scheduleBoard.tex.needsUpdate = true;
  }, [
    frame,
    scene1ZeroFade,
    slot1Progress,
    slot2Progress,
    slot3Progress,
    activeChannel,
    compareFocus,
    scheduleBoard,
  ]);

  // Shoot 1 Online Phone Canvas
  const s1Fill = interpolate(frame, [B.s1FormFillStart, B.s1FormFillEnd], [0, 1], clamp);
  const s1Press = interpolate(frame, [B.s1Tap - 3, B.s1Tap, B.s1Tap + 5], [0, 1, 0], clamp);
  const s1Confirmed = interpolate(frame, [B.s1ConfirmStart, B.s1ConfirmStart + 10], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.back(1.2)),
  });

  useMemo(() => {
    if (frame >= B.s1PhoneEnter && frame <= B.s1PhoneLowerEnd + 4) {
      drawOnlineBookingPhoneCanvas(onlinePhone.ctx, PHONE_W, PHONE_H, {
        fillProgress: s1Fill,
        buttonPress: s1Press,
        confirmed: s1Confirmed,
      });
      onlinePhone.tex.needsUpdate = true;
    }
  }, [frame, s1Fill, s1Press, s1Confirmed, onlinePhone]);

  // Shoot 2 Chat Phone Canvas
  const s2Msg1 = interpolate(frame, [B.s2Msg1Start, B.s2Msg1Start + 10], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const s2Msg2 = interpolate(frame, [B.s2Msg2Start, B.s2Msg2Start + 12], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.back(1.15)),
  });

  useMemo(() => {
    if (frame >= B.s2PhoneEnter && frame <= B.s2PhoneLowerEnd + 4) {
      drawChatBookingPhoneCanvas(chatPhone.ctx, PHONE_W, PHONE_H, {
        frame,
        msg1Progress: s2Msg1,
        msg2Progress: s2Msg2,
      });
      chatPhone.tex.needsUpdate = true;
    }
  }, [frame, s2Msg1, s2Msg2, chatPhone]);

  // Shoot 3 Cashier Tablet Canvas
  const s3Click = interpolate(frame, [B.s3TabletClick, B.s3TabletClick + 14], [0, 1], clamp);
  const s3Confirmed = interpolate(
    frame,
    [B.s3TabletConfirmStart, B.s3TabletConfirmStart + 10],
    [0, 1],
    {
      ...clamp,
      easing: Easing.out(Easing.back(1.2)),
    }
  );

  useMemo(() => {
    drawCashierTabletCanvas(cashierTablet.ctx, TABLET_W, TABLET_H, {
      clickProgress: s3Click,
      confirmed: s3Confirmed,
    });
    cashierTablet.tex.needsUpdate = true;
  }, [s3Click, s3Confirmed, cashierTablet]);

  // Camera quaternion for foreground POV phones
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

  const showS2Phone = frame >= B.s2PhoneEnter && frame <= B.s2PhoneLowerEnd + 4;
  const s2SlideY = interpolate(frame, [B.s2PhoneEnter, B.s2PhoneEnter + 16], [-0.22, 0], {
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
            screenTexture={onlinePhone.tex}
            tapFrame={B.s1Tap}
            tapTarget={[0.006, -0.028]}
            enterRange={[B.s1PhoneEnter, B.s1PhoneEnter + 16]}
            lowerRange={[B.s1PhoneLowerStart, B.s1PhoneLowerEnd]}
            enableShift={false}
            poseOffset={{
              pos: [-0.026, -0.014 + s1SlideY, -0.018],
              rot: [0.02, 0.14, -0.012],
            }}
          />
        </group>
      )}

      {showS2Phone && (
        <group position={pose.pos} quaternion={camQuat}>
          <ForegroundPhone3D
            frame={frame}
            screenTexture={chatPhone.tex}
            tapFrame={99999}
            enterRange={[B.s2PhoneEnter, B.s2PhoneEnter + 16]}
            lowerRange={[B.s2PhoneLowerStart, B.s2PhoneLowerEnd]}
            enableShift={false}
            swayFrameOffset={25}
            poseOffset={{
              pos: [0.024, -0.014 + s2SlideY, -0.018],
              rot: [0.02, -0.14, 0.012],
            }}
          />
        </group>
      )}
    </>
  );
};

export const Scene2RentalPsBooking: React.FC = () => {
  const { width, height } = useVideoConfig();

  return (
    <AbsoluteFill
      style={{
        backgroundColor: P.navyDeep,
        overflow: 'hidden',
      }}
    >
      <Audio src={staticFile(RENTAL_PS_S2_VO)} volume={1} />

      <SfxCue frame={B.s1Tap} sfx="click" volume={0.12} />
      <SfxCue frame={B.s1ConfirmStart} sfx="confirm-chime" volume={0.12} />
      <SfxCue frame={B.s1SlotFillStart} sfx="pop-in" volume={0.11} />

      <SfxCue frame={B.s1HoldEnd + 2} sfx="transition-whoosh-soft" volume={0.08} />
      <SfxCue frame={B.s2Msg1Start} sfx="pop-plop" volume={0.09} />
      <SfxCue frame={B.s2Msg2Start} sfx="confirm-glass" volume={0.11} />
      <SfxCue frame={B.s2SlotFillStart} sfx="pop-in" volume={0.11} />

      <SfxCue frame={B.s2HoldEnd + 2} sfx="transition-whoosh-soft" volume={0.08} />
      <SfxCue frame={B.s3TabletClick} sfx="click-select" volume={0.12} />
      <SfxCue frame={B.s3TabletConfirmStart} sfx="confirm-chime" volume={0.12} />
      <SfxCue frame={B.s3SlotFillStart} sfx="pop-in" volume={0.12} />
      <SfxCue frame={B.compareFocusStart + 4} sfx="data-reveal" volume={0.1} />

      <ThreeCanvas
        width={width}
        height={height}
        shadows="percentage"
        camera={{
          fov: S1_END_CONT.fov,
          near: 0.05,
          far: 120,
          position: S1_END_CONT.pos,
        }}
        style={{ width: '100%', height: '100%' }}
      >
        <SceneWorld />
      </ThreeCanvas>

      {/* Top & bottom subtle gradient scrims so labels, headline, and subtitles stay crisp */}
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

      <ChannelLabelPill />
      <SceneEndHeadline spec={END_HEADLINE_SPEC} />

      {RENTAL_PS_S2_PHRASES.map((phraseWords, idx) => (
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
