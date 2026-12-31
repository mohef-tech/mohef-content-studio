import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { ThreeCanvas } from '@remotion/three';
import { createPortal, useFrame, useThree } from '@react-three/fiber';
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
import { ShopLightState, ShopWorld3D } from '../09-cctv/components/ShopWorld3D';
import { CctvMonitorDeskExtras3D } from '../10-cctv-kabel-vs-tanpa-kabel/components/CctvMonitorDeskExtras3D';
import { DetailedCctvUnit3D } from '../10-cctv-kabel-vs-tanpa-kabel/components/DetailedCctvUnit3D';
import { RenderQualityRig } from '../10-cctv-kabel-vs-tanpa-kabel/components/RenderQualityRig';
import { ShopInteriorEnhancements3D } from '../10-cctv-kabel-vs-tanpa-kabel/components/ShopInteriorEnhancements3D';
import { ShopPerson3D } from '../10-cctv-kabel-vs-tanpa-kabel/components/ShopPerson3D';
import {
  drawScene2PlaybackScreen,
  PLAYBACK_FEED_RECT,
  PLAYBACK_H,
  PLAYBACK_W,
  S2_CUTOFF_MIN,
  S2_TIMELINE_BAR,
  Scene2PlaybackState,
  Scene2ScreenMode,
} from './components/RecordingPlaybackScreen';
import {
  CCTV_HILANG_S2_BEATS as B,
  CCTV_HILANG_S2_DURATION,
  CCTV_HILANG_S2_PHRASES,
  CCTV_HILANG_S2_VO,
  CCTV_PALETTE as P,
  CCTV_SUB_PRESET,
  HERO_WIRED_POS,
  HERO_WIRELESS_POS,
  Vec3,
} from './timeline';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

interface CameraPose {
  pos: Vec3;
  target: Vec3;
  fov: number;
}

const MON_START: CameraPose = {
  pos: [-1.63, 1.352, -2.58],
  target: [-1.802, 1.268, -3.684],
  fov: 44.6,
};

const MON_HOLD: CameraPose = {
  pos: [-1.636, 1.348, -2.588],
  target: [-1.802, 1.266, -3.684],
  fov: 44.4,
};

const SHOOT2_LEFT: CameraPose = {
  pos: [-1.86, 1.32, -2.44],
  target: [-1.8, 1.262, -3.684],
  fov: 44.0,
};

const SHOOT2_HOLD: CameraPose = {
  pos: [-1.872, 1.318, -2.452],
  target: [-1.8, 1.262, -3.684],
  fov: 43.9,
};

const SHOOT3_RIGHT: CameraPose = {
  pos: [-1.38, 1.38, -2.2],
  target: [-1.74, 1.24, -3.684],
  fov: 47.0,
};

const SHOOT3_HOLD: CameraPose = {
  pos: [-1.372, 1.382, -2.188],
  target: [-1.738, 1.242, -3.684],
  fov: 47.2,
};

const PULLBACK_SETTLE: CameraPose = {
  pos: [-1.28, 1.46, -1.78],
  target: [-1.66, 1.31, -4.05],
  fov: 53.5,
};

const PULLBACK_END: CameraPose = {
  pos: [-1.25, 1.465, -1.75],
  target: [-1.64, 1.315, -4.05],
  fov: 53.2,
};

const curve = (points: Vec3[]) =>
  new THREE.CatmullRomCurve3(
    points.map((p) => new THREE.Vector3(...p)),
    false,
    'centripetal'
  );

const TO_SHOOT2_POS = curve([MON_HOLD.pos, [-1.76, 1.335, -2.5], SHOOT2_LEFT.pos]);
const TO_SHOOT2_TARGET = curve([MON_HOLD.target, [-1.801, 1.264, -3.684], SHOOT2_LEFT.target]);

const TO_SHOOT3_POS = curve([
  SHOOT2_HOLD.pos,
  [-1.64, 1.355, -2.32],
  [-1.46, 1.375, -2.23],
  SHOOT3_RIGHT.pos,
]);
const TO_SHOOT3_TARGET = curve([
  SHOOT2_HOLD.target,
  [-1.77, 1.252, -3.684],
  SHOOT3_RIGHT.target,
]);

const TO_PULLBACK_POS = curve([
  SHOOT3_HOLD.pos,
  [-1.33, 1.418, -2.02],
  [-1.3, 1.445, -1.88],
  PULLBACK_SETTLE.pos,
]);
const TO_PULLBACK_TARGET = curve([
  SHOOT3_HOLD.target,
  [-1.7, 1.275, -3.86],
  PULLBACK_SETTLE.target,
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
  if (frame <= B.shoot1HoldEnd) {
    pose = lerpPose(
      MON_START,
      MON_HOLD,
      interpolate(frame, [0, B.shoot1HoldEnd], [0, 1], holdEase)
    );
  } else if (frame <= B.shoot2Arrive) {
    const u = interpolate(frame, [B.shoot1HoldEnd, B.shoot2Arrive], [0, 1], moveEase);
    pose = curvePose(TO_SHOOT2_POS, TO_SHOOT2_TARGET, u, MON_HOLD.fov, SHOOT2_LEFT.fov);
  } else if (frame <= B.shoot3MoveStart) {
    pose = lerpPose(
      SHOOT2_LEFT,
      SHOOT2_HOLD,
      interpolate(frame, [B.shoot2Arrive, B.shoot3MoveStart], [0, 1], holdEase)
    );
  } else if (frame <= B.shoot3Arrive) {
    const u = interpolate(frame, [B.shoot3MoveStart, B.shoot3Arrive], [0, 1], moveEase);
    pose = curvePose(TO_SHOOT3_POS, TO_SHOOT3_TARGET, u, SHOOT2_HOLD.fov, SHOOT3_RIGHT.fov);
  } else if (frame <= B.pullbackStart) {
    pose = lerpPose(
      SHOOT3_RIGHT,
      SHOOT3_HOLD,
      interpolate(frame, [B.shoot3Arrive, B.pullbackStart], [0, 1], holdEase)
    );
  } else if (frame <= B.pullbackArrive) {
    const u = interpolate(frame, [B.pullbackStart, B.pullbackArrive], [0, 1], moveEase);
    pose = curvePose(
      TO_PULLBACK_POS,
      TO_PULLBACK_TARGET,
      u,
      SHOOT3_HOLD.fov,
      PULLBACK_SETTLE.fov
    );
  } else {
    pose = lerpPose(
      PULLBACK_SETTLE,
      PULLBACK_END,
      interpolate(frame, [B.pullbackArrive, CCTV_HILANG_S2_DURATION - 1], [0, 1], {
        ...clamp,
        easing: Easing.out(Easing.sin),
      })
    );
  }

  const swayAmp = interpolate(frame, [0, B.pullbackStart, B.pullbackArrive], [0.0018, 0.0024, 0.0014], clamp);
  return {
    ...pose,
    pos: [
      pose.pos[0] + Math.sin(frame * 0.071) * swayAmp,
      pose.pos[1] + Math.sin(frame * 0.093 + 1.3) * swayAmp * 0.7,
      pose.pos[2],
    ],
  };
}

function playheadXFromMin(min: number): number {
  return S2_TIMELINE_BAR.trackX + S2_TIMELINE_BAR.trackW * Math.max(0, Math.min(1, min / 1440));
}

interface ComputedTimeline {
  screen: Scene2PlaybackState;
  feedSimFrame: number;
  uStatic: number;
}

function computeTimeline(frame: number): ComputedTimeline {
  const START_MIN = 23 * 60 + 14;
  const LOW_MIN = 19 * 60 + 0;
  const SCRUB2_START = 22 * 60 + 2;
  const SCRUB2_PEAK = 23 * 60 + 34;
  const SCRUB2_END = 22 * 60 + 36;

  let playheadMin = START_MIN;
  let mode: Scene2ScreenMode = 'empty-start';
  let isBlank = true;
  let isFrozenFrame = false;
  let feedSimFrame = 214;

  if (frame < B.scrubBackStart) {
    playheadMin = START_MIN;
    mode = 'empty-start';
    isBlank = true;
  } else if (frame <= B.crossBackCutoff) {
    playheadMin = interpolate(frame, [B.scrubBackStart, B.crossBackCutoff], [START_MIN, S2_CUTOFF_MIN], {
      ...clamp,
      easing: Easing.in(Easing.quad),
    });
    mode = 'scrub-back';
    isBlank = playheadMin > S2_CUTOFF_MIN;
    feedSimFrame = 214;
  } else if (frame <= B.scrubBackEnd) {
    playheadMin = interpolate(frame, [B.crossBackCutoff, B.scrubBackEnd], [S2_CUTOFF_MIN, LOW_MIN], {
      ...clamp,
      easing: Easing.out(Easing.sin),
    });
    mode = 'scrub-back';
    isBlank = false;
    feedSimFrame = interpolate(frame, [B.crossBackCutoff, B.scrubBackEnd], [214, 118], clamp);
  } else if (frame < B.cutoffFreeze) {
    playheadMin = interpolate(frame, [B.scrubBackEnd, B.cutoffFreeze], [LOW_MIN, S2_CUTOFF_MIN], {
      ...clamp,
      easing: Easing.inOut(Easing.cubic),
    });
    mode = 'play-forward';
    isBlank = false;
    feedSimFrame = interpolate(frame, [B.scrubBackEnd, B.cutoffFreeze], [174, 214], clamp);
  } else if (frame < B.cutoffBlack) {
    playheadMin = S2_CUTOFF_MIN;
    mode = 'freeze-cutoff';
    isBlank = false;
    isFrozenFrame = true;
    feedSimFrame = 214;
  } else if (frame < B.scrubEmptyStart) {
    playheadMin = interpolate(frame, [B.cutoffBlack, B.cutoffBlack + 8], [S2_CUTOFF_MIN, SCRUB2_START], {
      ...clamp,
      easing: Easing.out(Easing.quad),
    });
    mode = 'empty-idle';
    isBlank = true;
  } else if (frame <= B.scrubEmptyPeak) {
    playheadMin = interpolate(frame, [B.scrubEmptyStart, B.scrubEmptyPeak], [SCRUB2_START, SCRUB2_PEAK], {
      ...clamp,
      easing: Easing.inOut(Easing.sin),
    });
    mode = 'scrub-empty';
    isBlank = true;
  } else if (frame <= B.scrubEmptyEnd) {
    playheadMin = interpolate(frame, [B.scrubEmptyPeak, B.scrubEmptyEnd], [SCRUB2_PEAK, SCRUB2_END], {
      ...clamp,
      easing: Easing.inOut(Easing.sin),
    });
    mode = 'scrub-empty';
    isBlank = true;
  } else {
    playheadMin = SCRUB2_END;
    mode = 'empty-idle';
    isBlank = true;
  }

  let cursorX = playheadXFromMin(playheadMin);
  let cursorY: number = S2_TIMELINE_BAR.playheadY;
  let cursorOpacity = 0;
  let cursorPressed = false;

  if (frame >= 10 && frame < B.scrubBackStart) {
    cursorOpacity = interpolate(frame, [10, 16], [0, 1], clamp);
    const glide = interpolate(frame, [12, B.scrubBackStart - 2], [0, 1], moveEase);
    cursorX = interpolate(glide, [0, 1], [1420, playheadXFromMin(START_MIN)]);
    cursorY = interpolate(glide, [0, 1], [800, S2_TIMELINE_BAR.playheadY]);
    cursorPressed = frame >= B.scrubBackStart - 1;
  } else if (frame >= B.scrubBackStart && frame <= B.cutoffFreeze) {
    cursorOpacity = 1;
    cursorPressed = true;
    cursorX = playheadXFromMin(playheadMin);
    cursorY = S2_TIMELINE_BAR.playheadY;
  } else if (frame > B.cutoffFreeze && frame < B.scrubEmptyStart) {
    cursorOpacity = 1;
    cursorPressed = false;
    const hoverT = interpolate(frame, [B.cutoffFreeze, B.cutoffBlack + 6, B.scrubEmptyStart - 1], [0, 1, 0], clamp);
    cursorX = interpolate(
      frame,
      [B.cutoffFreeze, B.scrubEmptyStart - 1],
      [playheadXFromMin(S2_CUTOFF_MIN), playheadXFromMin(SCRUB2_START)],
      holdEase
    );
    cursorY = S2_TIMELINE_BAR.playheadY - hoverT * 52;
  } else if (frame >= B.scrubEmptyStart && frame <= B.scrubEmptyEnd) {
    cursorOpacity = 1;
    cursorPressed = true;
    cursorX = playheadXFromMin(playheadMin);
    cursorY = S2_TIMELINE_BAR.playheadY;
  } else if (frame > B.scrubEmptyEnd && frame <= B.pullbackStart) {
    cursorOpacity = interpolate(frame, [B.scrubEmptyEnd + 2, B.pullbackStart - 2], [1, 0], clamp);
    cursorPressed = false;
    cursorX = playheadXFromMin(SCRUB2_END);
    cursorY = interpolate(frame, [B.scrubEmptyEnd, B.pullbackStart], [S2_TIMELINE_BAR.playheadY, 864], clamp);
  }

  const staticCross = interpolate(
    frame,
    [B.crossBackCutoff - 3, B.crossBackCutoff, B.crossBackCutoff + 4],
    [0, 0.32, 0],
    clamp
  );
  const staticCutoff = interpolate(
    frame,
    [B.cutoffBlack - 4, B.cutoffBlack - 1, B.cutoffBlack + 2],
    [0, 0.86, 0],
    clamp
  );

  return {
    screen: {
      frame,
      playheadMin,
      isBlank,
      isFrozenFrame,
      mode,
      cursorX,
      cursorY,
      cursorOpacity,
      cursorPressed,
    },
    feedSimFrame,
    uStatic: Math.max(staticCross, staticCutoff),
  };
}

export const S2_END_HEADLINE_SPEC: SceneHeadlineSpec = {
  top: 170,
  startFrame: B.headlineStart,
  secondFrame: B.headlineSecond,
  line1Text: 'CCTV-nya ada,',
  line1Size: 72,
  line1LetterSpacing: -1.4,
  line1Color: P.white,
  line1Shadow: '0 6px 28px rgba(4, 9, 21, 0.92)',
  line2Text: 'buktinya hilang',
  line2Size: 82,
  line2LineHeight: 1.06,
  line2LetterSpacing: -1.6,
  line2Color: P.orangeBright,
  line2Shadow: '0 8px 32px rgba(4, 9, 21, 0.94), 0 0 22px rgba(249, 115, 22, 0.3)',
  barWidth: 156,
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
  const timeline = computeTimeline(frame);
  const { screen: screenState, feedSimFrame, uStatic } = timeline;
  const isBlank = screenState.isBlank;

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
        uFrozen: { value: 0 },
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
        uniform float uFrozen;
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
            if (uFrozen > 0.5) {
              float luma = dot(feed, vec3(0.2126, 0.7152, 0.0722));
              feed = mix(feed, vec3(luma) * vec3(0.92, 0.96, 1.04), 0.3);
            } else {
              feed *= 0.97 + 0.03 * sin(fUv.y * 260.0 + uTime * 8.0);
            }
            float n = hash21(floor(fUv * vec2(320.0, 230.0)) + floor(uTime * 30.0));
            col = mix(feed, vec3(n * 0.55), uStatic * 0.85);
          }

          vec4 hudCol = texture2D(uHudTex, vUv);
          col = mix(col, hudCol.rgb * 0.88, hudCol.a);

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
    drawScene2PlaybackScreen(hud.ctx, hud.canvas.width, hud.canvas.height, screenState);
    hud.tex.needsUpdate = true;
    screenMaterial.uniforms.uTime.value = frame / 30;
    screenMaterial.uniforms.uStatic.value = uStatic;
    screenMaterial.uniforms.uFrozen.value = screenState.isFrozenFrame ? 1 : 0;
  }, [frame, screenState, uStatic, hud, screenMaterial]);

  const feedLive = frame >= B.crossBackCutoff - 4 && frame <= B.cutoffBlack + 4;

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

  const pullbackT = interpolate(frame, [B.pullbackStart, B.pullbackArrive], [0, 1], clamp);
  const dofBlur = interpolate(pullbackT, [0, 1], [0.0016, 0.001], clamp);
  const focusRange = interpolate(pullbackT, [0, 1], [0.9, 1.85], clamp);

  const lights: ShopLightState = {
    interiorRear: 0.58,
    interiorMid: 0.62,
    interiorFront: 0.5,
    frontCanopy: 0.18,
    frontSign: 0.3,
  };

  const screenGlow = isBlank ? 0.08 : 0.32;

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
        <ShopInteriorEnhancements3D volumetricStrength={0.6} />

        <CctvMonitorDeskExtras3D isFrozen={isBlank} frame={frame} />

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
          beamOpacity={0.06}
          coneLength={3.9}
          coneRadius={1.38}
          zoneLightIntensity={0.7}
        />

        <DetailedCctvUnit3D
          variant="wireless"
          mountPos={HERO_WIRELESS_POS}
          baseTarget={[0.62, 0.85, -2.55]}
          frame={frame}
          sweepAngleRad={0.05}
          sweepSpeed={0.026}
          sweepPhase={2.4}
          beamOpacity={0.06}
          coneLength={3.9}
          coneRadius={1.38}
          zoneLightIntensity={0.7}
        />
      </ShopWorld3D>
    </>
  );
};

export const Scene2RekamanHilang: React.FC = () => {
  const { width, height } = useVideoConfig();

  return (
    <AbsoluteFill style={{ backgroundColor: P.navyDeep, overflow: 'hidden' }}>
      <Audio src={staticFile(CCTV_HILANG_S2_VO)} volume={1} />

      <SfxCue frame={B.scrubBackStart - 1} sfx="click-soft" volume={0.11} />
      <SfxCue frame={B.crossBackCutoff} sfx="transition-whoosh-soft" volume={0.07} />
      <SfxCue frame={54} sfx="tick-soft" volume={0.06} />
      <SfxCue frame={B.cutoffFreeze} sfx="tick-soft" volume={0.1} />
      <SfxCue frame={B.cutoffBlack - 3} sfx="transition-glitch" volume={0.06} />
      <SfxCue frame={B.cutoffBlack} sfx="toggle-off" volume={0.11} />
      <SfxCue frame={B.shoot3MoveStart + 2} sfx="transition-whoosh-soft" volume={0.07} />
      <SfxCue frame={B.scrubEmptyStart} sfx="click-soft" volume={0.11} />
      <SfxCue frame={B.scrubEmptyPeak} sfx="tick-soft" volume={0.07} />
      <SfxCue frame={B.pullbackStart + 2} sfx="transition-whoosh-soft" volume={0.08} />
      <SfxCue frame={B.headlineSecond} sfx="impact-soft" volume={0.1} />

      <ThreeCanvas
        width={width}
        height={height}
        shadows="percentage"
        camera={{
          fov: MON_START.fov,
          near: 0.05,
          far: 120,
          position: MON_START.pos,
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
            'linear-gradient(to bottom, rgba(4, 9, 21, 0.54) 0%, rgba(11, 22, 44, 0.18) 58%, rgba(11, 22, 44, 0) 100%)',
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

      <SceneEndHeadline spec={S2_END_HEADLINE_SPEC} />

      {CCTV_HILANG_S2_PHRASES.map((phraseWords, idx) => (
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
