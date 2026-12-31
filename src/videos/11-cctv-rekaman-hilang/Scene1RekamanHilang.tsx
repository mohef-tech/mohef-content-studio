import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { ThreeCanvas } from '@remotion/three';
import { useFrame, useThree } from '@react-three/fiber';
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
  drawPlaybackScreen,
  PLAYBACK_FEED_RECT,
  PLAYBACK_H,
  PLAYBACK_W,
} from './components/RecordingPlaybackScreen';
import {
  CCTV_HILANG_S1_BEATS as B,
  CCTV_HILANG_S1_DURATION,
  CCTV_HILANG_S1_PHRASES,
  CCTV_HILANG_S1_VO,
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

const ESTABLISH_START: CameraPose = {
  pos: [0.36, 1.68, -0.96],
  target: [-0.08, 1.88, -5.95],
  fov: 56,
};

const ESTABLISH_END: CameraPose = {
  pos: [0.26, 1.71, -1.12],
  target: [-0.14, 1.98, -5.98],
  fov: 55.5,
};

const CAMS_ARRIVE: CameraPose = {
  pos: [-0.32, 2.12, -1.95],
  target: [-0.14, 2.72, -6.06],
  fov: 54,
};

const CAMS_HOLD_END: CameraPose = {
  pos: [0.28, 2.16, -2.05],
  target: [0.12, 2.74, -6.06],
  fov: 53.5,
};

const MON_ARRIVE: CameraPose = {
  pos: [-1.52, 1.5, -2.08],
  target: [-1.79, 1.255, -3.684],
  fov: 46,
};

const MON_HOLD_END: CameraPose = {
  pos: [-1.545, 1.47, -2.18],
  target: [-1.795, 1.26, -3.684],
  fov: 45.6,
};

const MON_TIGHT: CameraPose = {
  pos: [-1.618, 1.356, -2.54],
  target: MONITOR_CENTER,
  fov: 45,
};

const MON_END: CameraPose = {
  pos: [-1.63, 1.352, -2.58],
  target: [-1.802, 1.268, -3.684],
  fov: 44.6,
};

const curve = (points: Vec3[]) =>
  new THREE.CatmullRomCurve3(
    points.map((p) => new THREE.Vector3(...p)),
    false,
    'centripetal'
  );

const RISE_POS = curve([ESTABLISH_END.pos, [0.02, 1.9, -1.5], CAMS_ARRIVE.pos]);
const RISE_TARGET = curve([ESTABLISH_END.target, [-0.14, 2.38, -6.02], CAMS_ARRIVE.target]);

const SWING_POS = curve([
  CAMS_HOLD_END.pos,
  [-0.35, 1.98, -1.85],
  [-1.12, 1.68, -1.92],
  MON_ARRIVE.pos,
]);
const SWING_TARGET = curve([
  CAMS_HOLD_END.target,
  [-0.7, 2.3, -5.4],
  [-1.45, 1.6, -4.3],
  MON_ARRIVE.target,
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
  if (frame <= B.establishHoldEnd) {
    pose = lerpPose(
      ESTABLISH_START,
      ESTABLISH_END,
      interpolate(frame, [0, B.establishHoldEnd], [0, 1], holdEase)
    );
  } else if (frame <= B.camsArrive) {
    const u = interpolate(frame, [B.establishHoldEnd, B.camsArrive], [0, 1], moveEase);
    pose = curvePose(RISE_POS, RISE_TARGET, u, ESTABLISH_END.fov, CAMS_ARRIVE.fov);
  } else if (frame <= B.camsHoldEnd) {
    pose = lerpPose(
      CAMS_ARRIVE,
      CAMS_HOLD_END,
      interpolate(frame, [B.camsArrive, B.camsHoldEnd], [0, 1], holdEase)
    );
  } else if (frame <= B.monitorArrive) {
    const u = interpolate(frame, [B.camsHoldEnd, B.monitorArrive], [0, 1], moveEase);
    pose = curvePose(SWING_POS, SWING_TARGET, u, CAMS_HOLD_END.fov, MON_ARRIVE.fov);
  } else if (frame <= B.selectStart) {
    pose = lerpPose(
      MON_ARRIVE,
      MON_HOLD_END,
      interpolate(frame, [B.monitorArrive, B.selectStart], [0, 1], holdEase)
    );
  } else if (frame <= B.pushEnd) {
    pose = lerpPose(
      MON_HOLD_END,
      MON_TIGHT,
      interpolate(frame, [B.selectStart, B.pushEnd], [0, 1], moveEase)
    );
  } else {
    pose = lerpPose(
      MON_TIGHT,
      MON_END,
      interpolate(frame, [B.pushEnd, CCTV_HILANG_S1_DURATION - 1], [0, 1], {
        ...clamp,
        easing: Easing.out(Easing.sin),
      })
    );
  }

  const swayAmp = interpolate(frame, [B.monitorArrive - 20, B.pushEnd], [0.006, 0.0018], clamp);
  return {
    ...pose,
    pos: [
      pose.pos[0] + Math.sin(frame * 0.071) * swayAmp,
      pose.pos[1] + Math.sin(frame * 0.093 + 1.3) * swayAmp * 0.7,
      pose.pos[2],
    ],
  };
}

export const S1_END_HEADLINE_SPEC: SceneHeadlineSpec = {
  top: 215,
  startFrame: B.headlineStart,
  secondFrame: B.headlineSecond,
  line1Text: 'Rekamannya',
  line1Size: 74,
  line1LetterSpacing: -1.4,
  line1Color: P.white,
  line1Shadow: '0 6px 28px rgba(4, 9, 21, 0.9)',
  line2Text: 'kok hilang?',
  line2Size: 86,
  line2LineHeight: 1.06,
  line2LetterSpacing: -1.6,
  line2Color: P.orangeBright,
  line2Shadow: '0 8px 32px rgba(4, 9, 21, 0.92), 0 0 22px rgba(249, 115, 22, 0.28)',
  barWidth: 148,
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
  const { gl, scene } = useThree();

  const pose = sampleCamera(frame);
  const selT = interpolate(frame, [B.selectStart, B.selectEnd], [0, 1], moveEase);
  const blankT = interpolate(frame, [B.blankStart - 4, B.blankStart + 2], [0, 1], clamp);
  const staticT = interpolate(
    frame,
    [B.selectEnd, B.selectEnd + 3, B.blankStart - 1, B.blankStart + 3],
    [0, 1, 1, 0],
    clamp
  );
  const isBlank = blankT > 0.5;

  const screenMeshRef = useRef<THREE.Mesh>(null);
  const feedPersonRef = useRef<THREE.Group>(null);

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
            feed *= 0.9;
            feed *= 0.97 + 0.03 * sin(fUv.y * 260.0 + uTime * 8.0);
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
    drawPlaybackScreen(hud.ctx, hud.canvas.width, hud.canvas.height, { frame, selT, blankT });
    hud.tex.needsUpdate = true;
    screenMaterial.uniforms.uTime.value = frame / 30;
    screenMaterial.uniforms.uStatic.value = staticT;
  }, [frame, selT, blankT, staticT, hud, screenMaterial]);

  const feedLive = frame >= B.camsHoldEnd && frame < B.blankStart + 4;

  useFrame(() => {
    const screen = screenMeshRef.current;
    const person = feedPersonRef.current;
    if (!screen || !person || !feedLive) return;

    const prevTarget = gl.getRenderTarget();
    const prevAutoClear = gl.autoClear;
    gl.autoClear = true;
    screen.visible = false;
    person.visible = true;
    gl.setRenderTarget(feedRT);
    gl.clear();
    gl.render(scene, feedCam);
    person.visible = false;
    screen.visible = true;
    gl.setRenderTarget(prevTarget);
    gl.autoClear = prevAutoClear;
  }, -1);

  const dx = pose.target[0] - pose.pos[0];
  const dy = pose.target[1] - pose.pos[1];
  const dz = pose.target[2] - pose.pos[2];
  const focusDistance = Math.hypot(dx, dy, dz);

  const closeUp = interpolate(frame, [B.camsHoldEnd + 10, B.monitorArrive], [0, 1], clamp);
  const camsClose =
    interpolate(frame, [B.establishHoldEnd, B.camsArrive], [0, 1], clamp) *
    interpolate(frame, [B.camsHoldEnd, B.camsHoldEnd + 30], [1, 0], clamp);
  const dofBlur = interpolate(closeUp, [0, 1], [0.001, 0.0018], clamp) + camsClose * 0.0004;
  const focusRange = interpolate(closeUp, [0, 1], [2.4, 0.85], clamp);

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

        <group ref={feedPersonRef} visible={false}>
          <ShopPerson3D frame={frame - B.monitorArrive + 140} enterFrame={72} />
        </group>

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

export const Scene1RekamanHilang: React.FC = () => {
  const { width, height } = useVideoConfig();

  return (
    <AbsoluteFill style={{ backgroundColor: P.navyDeep, overflow: 'hidden' }}>
      <Audio src={staticFile(CCTV_HILANG_S1_VO)} volume={1} />

      <SfxCue frame={B.establishHoldEnd + 4} sfx="transition-whoosh-soft" volume={0.08} />
      <SfxCue frame={B.camsHoldEnd + 4} sfx="transition-whoosh-soft" volume={0.08} />
      <SfxCue frame={B.selectStart} sfx="click-soft" volume={0.12} />
      <SfxCue frame={B.selectEnd} sfx="transition-glitch" volume={0.05} />
      <SfxCue frame={B.blankStart} sfx="toggle-off" volume={0.1} />
      <SfxCue frame={B.headlineSecond} sfx="impact-soft" volume={0.1} />

      <ThreeCanvas
        width={width}
        height={height}
        shadows="percentage"
        camera={{
          fov: ESTABLISH_START.fov,
          near: 0.05,
          far: 120,
          position: ESTABLISH_START.pos,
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
            'linear-gradient(to bottom, rgba(4, 9, 21, 0.5) 0%, rgba(11, 22, 44, 0.16) 58%, rgba(11, 22, 44, 0) 100%)',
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

      <SceneEndHeadline spec={S1_END_HEADLINE_SPEC} />

      {CCTV_HILANG_S1_PHRASES.map((phraseWords, idx) => (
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
