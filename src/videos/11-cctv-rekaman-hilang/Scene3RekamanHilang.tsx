import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { ThreeCanvas } from '@remotion/three';
import { createPortal, useFrame, useThree } from '@react-three/fiber';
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
import { ShopLightState, ShopWorld3D } from '../09-cctv/components/ShopWorld3D';
import { CctvMonitorDeskExtras3D } from '../10-cctv-kabel-vs-tanpa-kabel/components/CctvMonitorDeskExtras3D';
import { DetailedCctvUnit3D } from '../10-cctv-kabel-vs-tanpa-kabel/components/DetailedCctvUnit3D';
import { RenderQualityRig } from '../10-cctv-kabel-vs-tanpa-kabel/components/RenderQualityRig';
import { ShopInteriorEnhancements3D } from '../10-cctv-kabel-vs-tanpa-kabel/components/ShopInteriorEnhancements3D';
import { ShopPerson3D } from '../10-cctv-kabel-vs-tanpa-kabel/components/ShopPerson3D';
import { RecorderDissection3D } from './components/RecorderDissection3D';
import {
  drawScene3PlaybackScreen,
  PLAYBACK_FEED_RECT,
  PLAYBACK_H,
  PLAYBACK_W,
  S3_SLIDER_GEOM,
  Scene3PlaybackState,
} from './components/RecordingPlaybackScreen';
import {
  CCTV_FONTS as F,
  CCTV_HILANG_S3_BEATS as B,
  CCTV_HILANG_S3_DURATION,
  CCTV_HILANG_S3_PHRASES,
  CCTV_HILANG_S3_VO,
  CCTV_PALETTE as P,
  CCTV_SUB_PRESET,
  HERO_WIRED_POS,
  HERO_WIRELESS_POS,
  MONITOR_CENTER,
  Vec3,
} from './timeline';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

interface CameraPose {
  pos: Vec3;
  target: Vec3;
  fov: number;
}

const START_POSE: CameraPose = {
  pos: [-1.25, 1.465, -1.75],
  target: [-1.64, 1.315, -4.05],
  fov: 53.2,
};

const START_HOLD: CameraPose = {
  pos: [-1.255, 1.46, -1.78],
  target: [-1.635, 1.308, -4.05],
  fov: 53.0,
};

const RECORDER_ARRIVE: CameraPose = {
  pos: [-1.25, 1.3, -3.2],
  target: [-1.445, 0.972, -3.85],
  fov: 45.0,
};

const CAUSE1_FOCUS: CameraPose = {
  pos: [-1.27, 1.29, -3.24],
  target: [-1.465, 0.97, -3.848],
  fov: 43.8,
};

const CAUSE1_HOLD_END: CameraPose = {
  pos: [-1.31, 1.28, -3.25],
  target: [-1.47, 0.97, -3.848],
  fov: 43.4,
};

const CAUSE2_VIEW: CameraPose = {
  pos: [-1.34, 1.29, -2.74],
  target: [-1.58, 1.11, -3.76],
  fov: 52.0,
};

const CAUSE2_HOLD_END: CameraPose = {
  pos: [-1.355, 1.285, -2.76],
  target: [-1.585, 1.105, -3.76],
  fov: 51.5,
};

const CAUSE3_MONITOR: CameraPose = {
  pos: [-1.615, 1.352, -2.54],
  target: MONITOR_CENTER,
  fov: 44.5,
};

const CAUSE3_END: CameraPose = {
  pos: [-1.628, 1.348, -2.58],
  target: MONITOR_CENTER,
  fov: 43.8,
};

const curve = (points: Vec3[]) =>
  new THREE.CatmullRomCurve3(
    points.map((p) => new THREE.Vector3(...p)),
    false,
    'centripetal'
  );

const DESCENT_POS = curve([
  START_HOLD.pos,
  [-1.22, 1.4, -2.45],
  [-1.23, 1.34, -2.92],
  RECORDER_ARRIVE.pos,
]);

const DESCENT_TARGET = curve([
  START_HOLD.target,
  [-1.56, 1.18, -3.96],
  [-1.47, 1.03, -3.88],
  RECORDER_ARRIVE.target,
]);

const TO_CAUSE2_POS = curve([
  CAUSE1_HOLD_END.pos,
  [-1.28, 1.29, -3.0],
  CAUSE2_VIEW.pos,
]);

const TO_CAUSE2_TARGET = curve([
  CAUSE1_HOLD_END.target,
  [-1.53, 1.04, -3.8],
  CAUSE2_VIEW.target,
]);

const RISE_MON_POS = curve([
  CAUSE2_HOLD_END.pos,
  [-1.48, 1.32, -2.62],
  CAUSE3_MONITOR.pos,
]);

const RISE_MON_TARGET = curve([
  CAUSE2_HOLD_END.target,
  [-1.71, 1.2, -3.72],
  CAUSE3_MONITOR.target,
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
  return { pos: [p.x, p.y, p.z], target: [t.x, t.y, t.z], fov: fovA + (fovB - fovA) * u };
}

const holdEase = { ...clamp, easing: Easing.inOut(Easing.sin) };
const moveEase = { ...clamp, easing: Easing.inOut(Easing.cubic) };

function sampleCamera(frame: number): CameraPose {
  let pose: CameraPose;

  if (frame <= B.monitorHoldEnd) {
    pose = lerpPose(
      START_POSE,
      START_HOLD,
      interpolate(frame, [0, B.monitorHoldEnd], [0, 1], holdEase)
    );
  } else if (frame <= B.recorderArrive) {
    const u = interpolate(frame, [B.descentStart, B.recorderArrive], [0, 1], moveEase);
    pose = curvePose(DESCENT_POS, DESCENT_TARGET, u, START_HOLD.fov, RECORDER_ARRIVE.fov);
  } else if (frame <= B.cause1Arrive) {
    pose = lerpPose(
      RECORDER_ARRIVE,
      CAUSE1_FOCUS,
      interpolate(frame, [B.recorderArrive, B.cause1Arrive], [0, 1], moveEase)
    );
  } else if (frame <= B.cause1HoldEnd) {
    pose = lerpPose(
      CAUSE1_FOCUS,
      CAUSE1_HOLD_END,
      interpolate(frame, [B.cause1Arrive, B.cause1HoldEnd], [0, 1], holdEase)
    );
  } else if (frame <= B.cause2Arrive) {
    const u = interpolate(frame, [B.cause1HoldEnd, B.cause2Arrive], [0, 1], moveEase);
    pose = curvePose(TO_CAUSE2_POS, TO_CAUSE2_TARGET, u, CAUSE1_HOLD_END.fov, CAUSE2_VIEW.fov);
  } else if (frame <= B.cause2HoldEnd) {
    pose = lerpPose(
      CAUSE2_VIEW,
      CAUSE2_HOLD_END,
      interpolate(frame, [B.cause2Arrive, B.cause2HoldEnd], [0, 1], holdEase)
    );
  } else if (frame <= B.cause3Arrive) {
    const u = interpolate(frame, [B.cause2HoldEnd, B.cause3Arrive], [0, 1], moveEase);
    pose = curvePose(RISE_MON_POS, RISE_MON_TARGET, u, CAUSE2_HOLD_END.fov, CAUSE3_MONITOR.fov);
  } else {
    pose = lerpPose(
      CAUSE3_MONITOR,
      CAUSE3_END,
      interpolate(frame, [B.cause3Arrive, CCTV_HILANG_S3_DURATION - 1], [0, 1], {
        ...clamp,
        easing: Easing.out(Easing.sin),
      })
    );
  }

  const swayAmp = interpolate(frame, [0, B.recorderArrive, B.cause3Arrive], [0.0014, 0.0011, 0.0015], clamp);
  return {
    ...pose,
    pos: [
      pose.pos[0] + Math.sin(frame * 0.071) * swayAmp,
      pose.pos[1] + Math.sin(frame * 0.093 + 1.3) * swayAmp * 0.7,
      pose.pos[2],
    ],
  };
}

function computeFanAngle(frame: number): number {
  const speed = 0.36;
  const coastStart = B.powerDrop - 4;
  const coastDur = 24;
  const resumeFrame = B.cause2HoldEnd + 4;

  if (frame <= coastStart) return frame * speed;
  if (frame <= coastStart + coastDur) {
    const t = (frame - coastStart) / coastDur;
    return coastStart * speed + speed * coastDur * (t - 0.5 * t * t);
  }
  const stoppedAngle = coastStart * speed + speed * coastDur * 0.5;
  if (frame <= resumeFrame) return stoppedAngle;
  return stoppedAngle + (frame - resumeFrame) * speed;
}

function computeScreenState(frame: number): {
  screen: Scene3PlaybackState;
  power01: number;
  uStatic: number;
} {
  let power01 = 1;
  if (frame >= B.powerDrop - 6 && frame < B.cause2HoldEnd + 4) {
    if (frame < B.powerDrop - 2) {
      power01 = 0.85;
    } else if (frame < B.powerDrop) {
      power01 = 0.25;
    } else if (frame < B.powerDrop + 2) {
      power01 = 0.9;
    } else {
      power01 = interpolate(frame, [B.powerDrop + 2, B.powerDrop + 7], [0.9, 0], clamp);
    }
  } else if (frame >= B.cause2HoldEnd + 4 && frame <= B.cause2HoldEnd + 16) {
    power01 = interpolate(frame, [B.cause2HoldEnd + 4, B.cause2HoldEnd + 16], [0, 1], clamp);
  }

  const uStatic = interpolate(
    frame,
    [B.powerDrop - 3, B.powerDrop, B.powerDrop + 4],
    [0, 0.72, 0],
    clamp
  );

  const inClockMode = frame >= B.cause2HoldEnd + 4;
  if (!inClockMode) {
    return {
      screen: {
        frame,
        mode: 'blank-start',
        dateFix01: 0,
        footageReveal01: 0,
        cursorX: 0,
        cursorY: 0,
        cursorOpacity: 0,
        cursorPressed: false,
      },
      power01,
      uStatic,
    };
  }

  const dateFix01 = interpolate(
    frame,
    [B.dateSlideStart, B.dateSlideEnd],
    [0, 1],
    { ...clamp, easing: Easing.inOut(Easing.cubic) }
  );

  const footageReveal01 = interpolate(
    frame,
    [B.footageReveal, B.footageReveal + 10],
    [0, 1],
    { ...clamp, easing: Easing.out(Easing.cubic) }
  );

  const thumbX = S3_SLIDER_GEOM.x0 + S3_SLIDER_GEOM.w * dateFix01;
  let cursorX = thumbX;
  let cursorY: number = S3_SLIDER_GEOM.y;
  let cursorOpacity = 0;
  let cursorPressed = false;

  if (frame >= B.cause3Arrive + 12 && frame < B.cursorGrab) {
    cursorOpacity = interpolate(frame, [B.cause3Arrive + 12, B.cause3Arrive + 20], [0, 1], clamp);
    const glide = interpolate(frame, [B.cause3Arrive + 14, B.cursorGrab - 1], [0, 1], moveEase);
    cursorX = interpolate(glide, [0, 1], [1340, S3_SLIDER_GEOM.x0]);
    cursorY = interpolate(glide, [0, 1], [760, S3_SLIDER_GEOM.y]);
  } else if (frame >= B.cursorGrab && frame <= B.dateSlideEnd + 2) {
    cursorOpacity = 1;
    cursorPressed = true;
    cursorX = thumbX;
    cursorY = S3_SLIDER_GEOM.y;
  } else if (frame > B.dateSlideEnd + 2 && frame <= B.footageReveal + 12) {
    cursorOpacity = interpolate(frame, [B.dateSlideEnd + 2, B.footageReveal + 10], [1, 0], clamp);
    cursorPressed = false;
    cursorX = S3_SLIDER_GEOM.x0 + S3_SLIDER_GEOM.w;
    cursorY = S3_SLIDER_GEOM.y + 18;
  }

  return {
    screen: {
      frame,
      mode: 'clock-fix',
      dateFix01,
      footageReveal01,
      cursorX,
      cursorY,
      cursorOpacity,
      cursorPressed,
    },
    power01,
    uStatic,
  };
}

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

const NightFeedWorld: React.FC<{
  feedSimFrame: number;
  blankPosTex: THREE.CanvasTexture;
}> = ({ feedSimFrame, blankPosTex }) => {
  const nightLights: ShopLightState = {
    interiorRear: 0.14,
    interiorMid: 0.18,
    interiorFront: 0.22,
    frontCanopy: 0.82,
    frontSign: 0.42,
  };

  return (
    <ShopWorld3D
      doorOpen={0}
      nightProgress={1}
      lights={nightLights}
      doorClosed
      showSideAndBackDetail
      posTexture={blankPosTex}
    >
      <pointLight
        position={[0.15, 2.75, 1.55]}
        intensity={2.2}
        distance={7.2}
        decay={1.55}
        color="#FFE3BD"
      />
      <ShopPerson3D frame={feedSimFrame} enterFrame={72} />
    </ShopWorld3D>
  );
};

const SceneWorld: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { gl, scene } = useThree();

  const pose = sampleCamera(frame);
  const { screen: screenState, power01, uStatic } = computeScreenState(frame);

  const lidOpen01 = interpolate(frame, [B.lidOpenStart, B.lidOpenEnd], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const newBlockIn01 = interpolate(frame, [B.newBlockInStart, B.newBlockReady], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const push01 = interpolate(frame, [B.pushStart, B.pushEnd], [0, 1], moveEase);
  const highlightBay01 =
    interpolate(frame, [B.cause1Arrive - 8, B.cause1Arrive + 6], [0, 1], clamp) *
    interpolate(frame, [B.cause1HoldEnd - 6, B.cause2Arrive], [1, 0], clamp);

  const unplug01 =
    frame < B.cause2HoldEnd + 4
      ? interpolate(frame, [B.unplugStart, B.unplugEnd], [0, 1], moveEase)
      : interpolate(frame, [B.cause2HoldEnd + 4, B.cause2HoldEnd + 14], [1, 0], clamp);

  const fanAngle = computeFanAngle(frame);

  const screenMeshRef = useRef<THREE.Mesh>(null);
  const feedScene = useMemo(() => new THREE.Scene(), []);

  const blankPosTex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 16;
    c.height = 16;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#070F20';
    ctx.fillRect(0, 0, 16, 16);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);

  const hud = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = PLAYBACK_W;
    canvas.height = PLAYBACK_H;
    const ctx = canvas.getContext('2d')!;
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    return { canvas, ctx, tex };
  }, []);

  const { feedRT, feedCam } = useMemo(() => {
    const supportsFloat =
      gl.capabilities.isWebGL2 &&
      (gl.extensions.has('EXT_color_buffer_float') ||
        gl.extensions.has('EXT_color_buffer_half_float'));
    const rt = new THREE.WebGLRenderTarget(PLAYBACK_FEED_RECT.w, PLAYBACK_FEED_RECT.h, {
      type: supportsFloat ? THREE.HalfFloatType : THREE.UnsignedByteType,
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
    });
    const cam = new THREE.PerspectiveCamera(
      52,
      PLAYBACK_FEED_RECT.w / PLAYBACK_FEED_RECT.h,
      0.1,
      80
    );
    cam.position.set(0.32, 2.38, -2.58);
    cam.lookAt(-0.04, 1.18, 0.55);
    cam.updateMatrixWorld();
    return { feedRT: rt, feedCam: cam };
  }, [gl]);

  const screenMaterial = useMemo(() => {
    const F = PLAYBACK_FEED_RECT;
    return new THREE.ShaderMaterial({
      uniforms: {
        uFeedTex: { value: feedRT.texture },
        uHudTex: { value: hud.tex },
        uFeedRect: {
          value: new THREE.Vector4(
            F.x / PLAYBACK_W,
            1 - (F.y + F.h) / PLAYBACK_H,
            F.w / PLAYBACK_W,
            F.h / PLAYBACK_H
          ),
        },
        uTime: { value: 0 },
        uStatic: { value: 0 },
        uPower: { value: 1 },
      },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform sampler2D uFeedTex;
        uniform sampler2D uHudTex;
        uniform vec4 uFeedRect;
        uniform float uTime;
        uniform float uStatic;
        uniform float uPower;
        varying vec2 vUv;

        float hash21(vec2 p) {
          p = fract(p * vec2(123.34, 456.21));
          p += dot(p, p + 45.32);
          return fract(p.x * p.y);
        }

        void main() {
          vec3 col = vec3(0.02, 0.04, 0.08);

          if (
            vUv.x >= uFeedRect.x && vUv.x <= uFeedRect.x + uFeedRect.z &&
            vUv.y >= uFeedRect.y && vUv.y <= uFeedRect.y + uFeedRect.w
          ) {
            vec2 fUv = (vUv - uFeedRect.xy) / uFeedRect.zw;
            float band = hash21(vec2(floor(fUv.y * 40.0), floor(uTime * 24.0)));
            vec2 sUv = fUv + vec2((band - 0.5) * 0.06 * uStatic, 0.0);
            vec3 feed = texture2D(uFeedTex, clamp(sUv, 0.002, 0.998)).rgb;
            feed = feed / (1.0 + feed * 0.42);
            feed *= 0.92;
            feed *= 0.97 + 0.03 * sin(fUv.y * 260.0 + uTime * 8.0);
            float n = hash21(floor(fUv * vec2(320.0, 230.0)) + floor(uTime * 30.0));
            col = mix(feed, vec3(n * 0.55), uStatic * 0.85);
          }

          vec4 hudCol = texture2D(uHudTex, vUv);
          col = mix(col, hudCol.rgb * 0.88, hudCol.a);

          vec3 offScreen = vec3(0.009, 0.013, 0.021);
          col = mix(offScreen, col, uPower);

          float sheen = smoothstep(0.55, 0.0, abs(vUv.x - vUv.y * 0.6 - 0.18)) * 0.018;
          col += vec3(sheen);

          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
  }, [feedRT.texture, hud.tex]);

  useEffect(() => {
    return () => {
      blankPosTex.dispose();
      hud.tex.dispose();
      feedRT.dispose();
      screenMaterial.dispose();
    };
  }, [blankPosTex, hud, feedRT, screenMaterial]);

  useMemo(() => {
    drawScene3PlaybackScreen(hud.ctx, hud.canvas.width, hud.canvas.height, screenState);
    hud.tex.needsUpdate = true;
    screenMaterial.uniforms.uTime.value = frame / 30;
    screenMaterial.uniforms.uStatic.value = uStatic;
    screenMaterial.uniforms.uPower.value = power01;
  }, [frame, screenState, uStatic, power01, hud, screenMaterial]);

  const feedSimFrame = 175 + Math.max(0, frame - B.footageReveal) * 0.7;
  const feedLive = frame >= B.footageReveal - 4;

  useFrame(() => {
    if (!feedLive) return;
    if (scene.environment && feedScene.environment !== scene.environment) {
      feedScene.environment = scene.environment;
      feedScene.environmentIntensity = 0.45;
    }
    const prevTarget = gl.getRenderTarget();
    const prevAutoClear = gl.autoClear;
    gl.autoClear = true;
    gl.setRenderTarget(feedRT);
    gl.clear();
    gl.render(feedScene, feedCam);
    gl.setRenderTarget(prevTarget);
    gl.autoClear = prevAutoClear;
  }, -1);

  const dx = pose.target[0] - pose.pos[0];
  const dy = pose.target[1] - pose.pos[1];
  const dz = pose.target[2] - pose.pos[2];
  const focusDistance = Math.hypot(dx, dy, dz);

  const closeRecorder =
    interpolate(frame, [B.descentStart + 10, B.recorderArrive], [0, 1], clamp) *
    interpolate(frame, [B.cause2HoldEnd, B.cause3Arrive], [1, 0], clamp);
  const dofBlur = interpolate(closeRecorder, [0, 1], [0.0012, 0.0016], clamp);
  const focusRange = interpolate(closeRecorder, [0, 1], [1.25, 0.72], clamp);

  const lights: ShopLightState = {
    interiorRear: 0.58,
    interiorMid: 0.62,
    interiorFront: 0.5,
    frontCanopy: 0.18,
    frontSign: 0.3,
  };

  const screenGlow =
    (screenState.mode === 'blank-start' ? 0.08 : screenState.footageReveal01 > 0.2 ? 0.34 : 0.24) *
    power01;

  const inspectLight =
    interpolate(frame, [B.lidOpenStart, B.lidOpenEnd], [0, 0.62], clamp) *
    interpolate(frame, [B.cause2HoldEnd, B.cause3Arrive], [1, 0.18], clamp);

  return (
    <>
      <CameraDriver pose={pose} />
      <RenderQualityRig
        focusDistance={focusDistance}
        focusRange={focusRange}
        dofBlur={dofBlur}
        bloomStrength={0.17}
        exposure={0.98}
        fps={fps}
      />

      {createPortal(
        <NightFeedWorld feedSimFrame={feedSimFrame} blankPosTex={blankPosTex} />,
        feedScene
      )}

      <ShopWorld3D
        doorOpen={0}
        nightProgress={0.14}
        lights={lights}
        showSideAndBackDetail
        posTexture={blankPosTex}
      >
        <ShopInteriorEnhancements3D volumetricStrength={0.55} />

        <CctvMonitorDeskExtras3D isFrozen={true} frame={frame} showRecorder={false} />

        <RecorderDissection3D
          frame={frame}
          lidOpen01={lidOpen01}
          newBlockIn01={newBlockIn01}
          push01={push01}
          power01={power01}
          unplug01={unplug01}
          fanAngle={fanAngle}
          highlightBay01={highlightBay01}
        />

        <pointLight
          position={[-1.36, 1.32, -3.55]}
          intensity={inspectLight}
          distance={1.2}
          decay={2}
          color="#FFF5E6"
        />

        <group position={[-1.58, 0, -3.7]}>
          <group position={[-0.22, 0.94, 0.02]} rotation={[0, 0.16, 0]}>
            <group position={[0, 0.34, -0.02]} rotation={[-0.08, 0, 0]}>
              <mesh ref={screenMeshRef} position={[0, 0, 0.0155]} material={screenMaterial}>
                <planeGeometry args={[0.445, 0.275]} />
              </mesh>
            </group>
          </group>
        </group>

        <pointLight
          position={[-1.74, 1.3, -3.42]}
          intensity={screenGlow}
          distance={1.1}
          decay={2}
          color="#A5E4FF"
        />

        <DetailedCctvUnit3D
          variant="wired"
          mountPos={HERO_WIRED_POS}
          baseTarget={[-0.65, 0.82, -2.55]}
          frame={frame}
          sweepAngleRad={0.05}
          sweepSpeed={0.026}
          sweepPhase={0.2}
          beamOpacity={0.05}
          coneLength={3.9}
          coneRadius={1.38}
          zoneLightIntensity={0.65}
        />

        <DetailedCctvUnit3D
          variant="wireless"
          mountPos={HERO_WIRELESS_POS}
          baseTarget={[0.62, 0.85, -2.55]}
          frame={frame}
          sweepAngleRad={0.05}
          sweepSpeed={0.026}
          sweepPhase={2.4}
          beamOpacity={0.05}
          coneLength={3.9}
          coneRadius={1.38}
          zoneLightIntensity={0.65}
        />
      </ShopWorld3D>
    </>
  );
};

interface CauseLabelSpec {
  text: string;
  startFrame: number;
  endFrame: number;
  accent: string;
}

const CauseLabelPill: React.FC<{ spec: CauseLabelSpec }> = ({ spec }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (frame < spec.startFrame || frame > spec.endFrame + 10) return null;

  const enter = spring({
    frame: frame - spec.startFrame,
    fps,
    config: { damping: 18, stiffness: 180 },
  });
  const exitOpacity = interpolate(frame, [spec.endFrame - 4, spec.endFrame + 6], [1, 0], clamp);
  const enterOpacity = interpolate(frame, [spec.startFrame, spec.startFrame + 8], [0, 1], clamp);
  const opacity = Math.min(enterOpacity, exitOpacity);

  return (
    <div
      style={{
        position: 'absolute',
        top: 295,
        left: 0,
        right: 0,
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
        zIndex: 60,
        opacity,
        translate: `0px ${(1 - enter) * 18}px`,
      }}
    >
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 14,
          padding: '13px 28px',
          borderRadius: 999,
          background: 'rgba(7, 15, 32, 0.88)',
          border: `1.5px solid ${spec.accent}`,
          boxShadow: '0 10px 30px rgba(4, 9, 21, 0.6)',
        }}
      >
        <span
          style={{
            width: 11,
            height: 11,
            borderRadius: 999,
            backgroundColor: spec.accent,
            boxShadow: `0 0 12px ${spec.accent}`,
            flexShrink: 0,
          }}
        />
        <span
          style={{
            fontFamily: F.heading,
            fontWeight: 700,
            fontSize: 32,
            letterSpacing: -0.3,
            color: P.white,
          }}
        >
          {spec.text}
        </span>
      </div>
    </div>
  );
};

export const S3EndCausePillExit: React.FC<{ exitFrames?: number }> = ({
  exitFrames = 12,
}) => {
  const frame = useCurrentFrame();
  if (frame >= exitFrames) return null;

  const opacity = interpolate(frame, [0, exitFrames], [1, 0], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const lift = (1 - opacity) * -12;

  return (
    <div
      style={{
        position: 'absolute',
        top: 295,
        left: 0,
        right: 0,
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
        zIndex: 60,
        opacity,
        translate: `0px ${lift}px`,
      }}
    >
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 14,
          padding: '13px 28px',
          borderRadius: 999,
          background: 'rgba(7, 15, 32, 0.88)',
          border: `1.5px solid ${P.emeraldBright}`,
          boxShadow: '0 10px 30px rgba(4, 9, 21, 0.6)',
        }}
      >
        <span
          style={{
            width: 11,
            height: 11,
            borderRadius: 999,
            backgroundColor: P.emeraldBright,
            boxShadow: `0 0 12px ${P.emeraldBright}`,
            flexShrink: 0,
          }}
        />
        <span
          style={{
            fontFamily: F.heading,
            fontWeight: 700,
            fontSize: 32,
            letterSpacing: -0.3,
            color: P.white,
          }}
        >
          Jamnya salah
        </span>
      </div>
    </div>
  );
};

export const Scene3RekamanHilang: React.FC = () => {
  const { width, height } = useVideoConfig();
  const frame = useCurrentFrame();

  const causeLabels: CauseLabelSpec[] = [
    {
      text: 'Penuh, yang lama tertimpa',
      startFrame: B.cause1LabelIn,
      endFrame: B.cause1HoldEnd,
      accent: P.orangeBright,
    },
    {
      text: 'Alatnya mati',
      startFrame: B.cause2LabelIn,
      endFrame: B.cause2HoldEnd,
      accent: '#EF4444',
    },
    {
      text: 'Jamnya salah',
      startFrame: B.cause3LabelIn,
      endFrame: CCTV_HILANG_S3_DURATION,
      accent: frame >= B.footageReveal ? P.emeraldBright : P.cyanBright,
    },
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: P.navyDeep, overflow: 'hidden' }}>
      <Audio src={staticFile(CCTV_HILANG_S3_VO)} volume={1} />

      <SfxCue frame={B.descentStart + 4} sfx="transition-whoosh-soft" volume={0.07} />
      <SfxCue frame={B.lidOpenStart} sfx="click-soft" volume={0.09} />
      <SfxCue frame={B.lidOpenStart + 4} sfx="transition-whoosh-soft" volume={0.06} />
      <SfxCue frame={B.newBlockInStart + 2} sfx="pop-in" volume={0.08} />
      <SfxCue frame={B.pushStart + 2} sfx="transition-swipe" volume={0.07} />
      <SfxCue frame={B.pushEnd - 6} sfx="pop-drop" volume={0.07} />
      <SfxCue frame={B.cause1HoldEnd + 2} sfx="transition-whoosh-soft" volume={0.06} />
      <SfxCue frame={B.unplugStart + 2} sfx="click-soft" volume={0.09} />
      <SfxCue frame={B.powerDrop} sfx="toggle-off" volume={0.1} />
      <SfxCue frame={B.cause2HoldEnd + 2} sfx="transition-whoosh-soft" volume={0.07} />
      <SfxCue frame={B.cursorGrab} sfx="click-soft" volume={0.09} />
      <SfxCue frame={B.footageReveal} sfx="confirm-chime" volume={0.09} />

      <ThreeCanvas
        width={width}
        height={height}
        shadows="percentage"
        camera={{
          fov: START_POSE.fov,
          near: 0.05,
          far: 120,
          position: START_POSE.pos,
        }}
        style={{ width: '100%', height: '100%' }}
      >
        <SceneWorld />
      </ThreeCanvas>

      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 0,
          height: 420,
          background:
            'linear-gradient(to bottom, rgba(4, 9, 21, 0.56) 0%, rgba(11, 22, 44, 0.18) 58%, rgba(11, 22, 44, 0) 100%)',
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
            'linear-gradient(to top, rgba(4, 9, 21, 0.84) 0%, rgba(11, 22, 44, 0.4) 54%, rgba(11, 22, 44, 0) 100%)',
          pointerEvents: 'none',
        }}
      />

      {causeLabels.map((spec) => (
        <CauseLabelPill key={spec.text} spec={spec} />
      ))}

      {CCTV_HILANG_S3_PHRASES.map((phraseWords, idx) => (
        <BottomSubtitleBar
          key={idx}
          words={phraseWords}
          stylePreset={CCTV_SUB_PRESET}
          fontSize={40}
          bottomOffset={300}
          maxWordsPerLine={6}
        />
      ))}
    </AbsoluteFill>
  );
};
