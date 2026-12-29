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
import { ShopLightState, ShopWorld3D } from '../09-cctv/components/ShopWorld3D';
import { CctvMonitorDeskExtras3D } from './components/CctvMonitorDeskExtras3D';
import {
  drawCctvMonitorHud,
  MONITOR_FEED_RECTS,
} from './components/CctvMonitorOverlayCanvas';
import { DetailedCctvUnit3D } from './components/DetailedCctvUnit3D';
import { RenderQualityRig } from './components/RenderQualityRig';
import { ShopInteriorEnhancements3D } from './components/ShopInteriorEnhancements3D';
import { ShopPerson3D } from './components/ShopPerson3D';
import {
  CCTV_CMP_S2_BEATS as B,
  CCTV_CMP_S2_DURATION,
  CCTV_CMP_S2_PHRASES,
  CCTV_CMP_S2_VO,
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

const MONITOR_CENTER: Vec3 = [-1.801, 1.268, -3.684];

const SHOOT1_START: CameraPose = {
  pos: [-1.18, 1.54, -1.58],
  target: [-1.66, 1.24, -3.68],
  fov: 50,
};

const SHOOT1_END: CameraPose = {
  pos: [-1.24, 1.51, -1.72],
  target: [-1.7, 1.25, -3.68],
  fov: 49.5,
};

const SHOOT2_CLOSE: CameraPose = {
  pos: [-1.618, 1.356, -2.54],
  target: MONITOR_CENTER,
  fov: 45,
};

const SHOOT3_END: CameraPose = {
  pos: [-1.655, 1.348, -2.59],
  target: [-1.804, 1.268, -3.684],
  fov: 44.2,
};

const PUSH_POS_CURVE = new THREE.CatmullRomCurve3(
  [
    new THREE.Vector3(...SHOOT1_END.pos),
    new THREE.Vector3(-1.42, 1.44, -2.06),
    new THREE.Vector3(-1.56, 1.38, -2.36),
    new THREE.Vector3(...SHOOT2_CLOSE.pos),
  ],
  false,
  'centripetal'
);

const PUSH_TARGET_CURVE = new THREE.CatmullRomCurve3(
  [
    new THREE.Vector3(...SHOOT1_END.target),
    new THREE.Vector3(-1.75, 1.26, -3.68),
    new THREE.Vector3(-1.79, 1.266, -3.684),
    new THREE.Vector3(...SHOOT2_CLOSE.target),
  ],
  false,
  'centripetal'
);

function lerpPose(a: CameraPose, b: CameraPose, t: number): CameraPose {
  return {
    pos: [
      interpolate(t, [0, 1], [a.pos[0], b.pos[0]]),
      interpolate(t, [0, 1], [a.pos[1], b.pos[1]]),
      interpolate(t, [0, 1], [a.pos[2], b.pos[2]]),
    ],
    target: [
      interpolate(t, [0, 1], [a.target[0], b.target[0]]),
      interpolate(t, [0, 1], [a.target[1], b.target[1]]),
      interpolate(t, [0, 1], [a.target[2], b.target[2]]),
    ],
    fov: interpolate(t, [0, 1], [a.fov, b.fov]),
  };
}

function sampleMainCamera(frame: number): CameraPose {
  if (frame <= B.shoot1HoldEnd) {
    const t = interpolate(frame, [0, B.shoot1HoldEnd], [0, 1], {
      ...clamp,
      easing: Easing.inOut(Easing.sin),
    });
    return lerpPose(SHOOT1_START, SHOOT1_END, t);
  }

  if (frame <= B.freezeFrame - 10) {
    const u = interpolate(frame, [B.shoot1HoldEnd, B.freezeFrame - 10], [0, 1], {
      ...clamp,
      easing: Easing.inOut(Easing.cubic),
    });
    const p = PUSH_POS_CURVE.getPoint(u);
    const t = PUSH_TARGET_CURVE.getPoint(u);
    return {
      pos: [p.x, p.y, p.z],
      target: [t.x, t.y, t.z],
      fov: interpolate(u, [0, 1], [SHOOT1_END.fov, SHOOT2_CLOSE.fov]),
    };
  }

  if (frame <= B.shoot3Start) {
    return SHOOT2_CLOSE;
  }

  const endT = interpolate(
    frame,
    [B.shoot3Start, CCTV_CMP_S2_DURATION - 1],
    [0, 1],
    {
      ...clamp,
      easing: Easing.inOut(Easing.sin),
    }
  );
  return lerpPose(SHOOT2_CLOSE, SHOOT3_END, endT);
}

function computeRightSimFrame(frame: number): number {
  if (frame < B.stutterStart) return frame;
  if (frame < 129) return B.stutterStart + Math.floor((frame - B.stutterStart) / 3) * 3;
  if (frame < 150) return 129 + Math.floor((frame - 129) / 5) * 5;
  if (frame < B.freezeFrame) return 150 + Math.floor((frame - 150) / 7) * 7;
  return B.freezeFrame;
}

function computeMacroblockGlitch(frame: number): number {
  if (frame >= 130 && frame <= 137) {
    return Math.sin(((frame - 130) / 7) * Math.PI) * 0.55;
  }
  if (frame >= 146 && frame <= 154) {
    return Math.sin(((frame - 146) / 8) * Math.PI) * 0.78;
  }
  if (frame >= 162 && frame <= 183) {
    if (frame <= 176) {
      return interpolate(frame, [162, 176], [0.45, 1.0], clamp);
    }
    return interpolate(frame, [176, 183], [1.0, 0], clamp);
  }
  return 0;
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

const SceneWorld: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { gl, scene } = useThree();

  const pose = sampleMainCamera(frame);
  const leftSimFrame = frame;
  const rightSimFrame = computeRightSimFrame(frame);
  const isFrozen = frame >= B.freezeFrame;
  const glitchIntensity = computeMacroblockGlitch(frame);

  const screenMeshRef = useRef<THREE.Mesh>(null);
  const leftPersonGroupRef = useRef<THREE.Group>(null);
  const rightPersonGroupRef = useRef<THREE.Group>(null);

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

  const hudCanvasTex = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 1600;
    canvas.height = 1000;
    const ctx = canvas.getContext('2d')!;
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    return { canvas, ctx, tex };
  }, []);

  const { leftRT, rightRT, leftCam, rightCam } = useMemo(() => {
    const supportsFloat =
      gl.capabilities.isWebGL2 &&
      (gl.extensions.has('EXT_color_buffer_float') ||
        gl.extensions.has('EXT_color_buffer_half_float'));
    const rtType = supportsFloat ? THREE.HalfFloatType : THREE.UnsignedByteType;
    const rtW = 762;
    const rtH = 774;

    const lrt = new THREE.WebGLRenderTarget(rtW, rtH, {
      type: rtType,
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
    });
    const rrt = new THREE.WebGLRenderTarget(rtW, rtH, {
      type: rtType,
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
    });

    const aspect = rtW / rtH;
    const camPos = new THREE.Vector3(0.32, 2.38, -2.58);
    const camTarget = new THREE.Vector3(-0.04, 1.18, 0.55);

    const lc = new THREE.PerspectiveCamera(52, aspect, 0.1, 80);
    lc.position.copy(camPos);
    lc.lookAt(camTarget);
    lc.updateMatrixWorld();

    const rc = new THREE.PerspectiveCamera(52, aspect, 0.1, 80);
    rc.position.copy(camPos);
    rc.lookAt(camTarget);
    rc.updateMatrixWorld();

    return { leftRT: lrt, rightRT: rrt, leftCam: lc, rightCam: rc };
  }, [gl]);

  const screenMaterial = useMemo(() => {
    const W = 1600;
    const H = 1000;
    const L = MONITOR_FEED_RECTS.left;
    const R = MONITOR_FEED_RECTS.right;

    return new THREE.ShaderMaterial({
      uniforms: {
        uLeftTex: { value: leftRT.texture },
        uRightTex: { value: rightRT.texture },
        uHudTex: { value: hudCanvasTex.tex },
        uLeftRect: {
          value: new THREE.Vector4(L.x / W, 1 - (L.y + L.h) / H, L.w / W, L.h / H),
        },
        uRightRect: {
          value: new THREE.Vector4(R.x / W, 1 - (R.y + R.h) / H, R.w / W, R.h / H),
        },
        uTime: { value: 0 },
        uRightGlitch: { value: 0 },
        uRightFrozen: { value: 0 },
      },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform sampler2D uLeftTex;
        uniform sampler2D uRightTex;
        uniform sampler2D uHudTex;
        uniform vec4 uLeftRect;
        uniform vec4 uRightRect;
        uniform float uTime;
        uniform float uRightGlitch;
        uniform float uRightFrozen;
        varying vec2 vUv;

        float hash21(vec2 p) {
          p = fract(p * vec2(123.34, 456.21));
          p += dot(p, p + 45.32);
          return fract(p.x * p.y);
        }

        vec3 sampleFeed(sampler2D tex, vec2 uv) {
          vec3 col = texture2D(tex, clamp(uv, 0.002, 0.998)).rgb;
          col = col / (1.0 + col * 0.28);
          return col * 0.92;
        }

        void main() {
          vec3 col = vec3(0.02, 0.04, 0.08);

          if (
            vUv.x >= uLeftRect.x &&
            vUv.x <= uLeftRect.x + uLeftRect.z &&
            vUv.y >= uLeftRect.y &&
            vUv.y <= uLeftRect.y + uLeftRect.w
          ) {
            vec2 fUv = (vUv - uLeftRect.xy) / uLeftRect.zw;
            col = sampleFeed(uLeftTex, fUv);
            float scan = 0.97 + 0.03 * sin(fUv.y * 260.0 + uTime * 8.0);
            col *= scan;
          }

          if (
            vUv.x >= uRightRect.x &&
            vUv.x <= uRightRect.x + uRightRect.z &&
            vUv.y >= uRightRect.y &&
            vUv.y <= uRightRect.y + uRightRect.w
          ) {
            vec2 fUv = (vUv - uRightRect.xy) / uRightRect.zw;

            if (uRightGlitch > 0.01) {
              float tStep = floor(uTime * 16.0);
              vec2 blockId = floor(fUv * vec2(14.0, 18.0));
              vec2 fineBlock = floor(fUv * vec2(26.0, 30.0));
              float bandRand = hash21(vec2(blockId.y, tStep));
              float blkRand = hash21(blockId + tStep);
              float fineRand = hash21(fineBlock + tStep * 1.7);

              if (blkRand < uRightGlitch * 0.52 || bandRand < uRightGlitch * 0.28) {
                vec2 qUv = (fineBlock + 0.5) / vec2(26.0, 30.0);
                float hShift = (bandRand - 0.5) * 0.075 * uRightGlitch;
                vec2 gUv = vec2(qUv.x + hShift, qUv.y);
                col = sampleFeed(uRightTex, gUv);

                if (fineRand > 0.68) {
                  col = mix(col, vec3(col.r * 0.65, col.g * 1.15, col.b * 0.72), 0.55);
                } else if (fineRand < 0.22) {
                  col *= 0.45;
                }
              } else {
                col = sampleFeed(uRightTex, fUv);
              }
            } else {
              col = sampleFeed(uRightTex, fUv);
            }

            if (uRightFrozen > 0.5) {
              float luma = dot(col, vec3(0.2126, 0.7152, 0.0722));
              col = mix(col, vec3(luma) * vec3(0.92, 0.96, 1.04), 0.28);
            } else {
              float scan = 0.97 + 0.03 * sin(fUv.y * 260.0 + uTime * 8.0);
              col *= scan;
            }
          }

          vec4 hud = texture2D(uHudTex, vUv);
          vec3 hudLin = hud.rgb * 0.88;
          col = mix(col, hudLin, hud.a);

          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
  }, [leftRT.texture, rightRT.texture, hudCanvasTex.tex]);

  useEffect(() => {
    return () => {
      blankPosTex.dispose();
      hudCanvasTex.tex.dispose();
      leftRT.dispose();
      rightRT.dispose();
      screenMaterial.dispose();
    };
  }, [blankPosTex, hudCanvasTex, leftRT, rightRT, screenMaterial]);

  useMemo(() => {
    drawCctvMonitorHud(
      hudCanvasTex.ctx,
      hudCanvasTex.canvas.width,
      hudCanvasTex.canvas.height,
      frame,
      leftSimFrame,
      rightSimFrame
    );
    hudCanvasTex.tex.needsUpdate = true;

    screenMaterial.uniforms.uTime.value = frame / 30;
    screenMaterial.uniforms.uRightGlitch.value = glitchIntensity;
    screenMaterial.uniforms.uRightFrozen.value = isFrozen ? 1 : 0;
  }, [frame, leftSimFrame, rightSimFrame, glitchIntensity, isFrozen, hudCanvasTex, screenMaterial]);

  useFrame(() => {
    const screen = screenMeshRef.current;
    const leftGroup = leftPersonGroupRef.current;
    const rightGroup = rightPersonGroupRef.current;
    if (!screen || !leftGroup || !rightGroup) return;

    const prevTarget = gl.getRenderTarget();
    const prevAutoClear = gl.autoClear;
    gl.autoClear = true;
    screen.visible = false;

    leftGroup.visible = true;
    rightGroup.visible = false;
    gl.setRenderTarget(leftRT);
    gl.clear();
    gl.render(scene, leftCam);

    leftGroup.visible = false;
    rightGroup.visible = true;
    gl.setRenderTarget(rightRT);
    gl.clear();
    gl.render(scene, rightCam);

    leftGroup.visible = true;
    rightGroup.visible = false;
    screen.visible = true;
    gl.setRenderTarget(prevTarget);
    gl.autoClear = prevAutoClear;
  }, -1);

  const dx = pose.target[0] - pose.pos[0];
  const dy = pose.target[1] - pose.pos[1];
  const dz = pose.target[2] - pose.pos[2];
  const focusDistance = Math.hypot(dx, dy, dz);

  const lights: ShopLightState = {
    interiorRear: 0.44,
    interiorMid: 0.56,
    interiorFront: 0.52,
    frontCanopy: 0.85,
    frontSign: 0.45,
  };

  return (
    <>
      <CameraDriver pose={pose} />
      <RenderQualityRig
        focusDistance={focusDistance}
        focusRange={0.85}
        dofBlur={0.0018}
        bloomStrength={0.18}
        exposure={1.06}
        fps={fps}
      />

      <ShopWorld3D
        doorOpen={0}
        nightProgress={1}
        lights={lights}
        doorClosed
        showSideAndBackDetail
        posTexture={blankPosTex}
      >
        <ShopInteriorEnhancements3D volumetricStrength={0.85} />

        <CctvMonitorDeskExtras3D isFrozen={isFrozen} frame={frame} />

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
          position={[0.15, 2.75, 1.55]}
          intensity={2.1}
          distance={6.8}
          decay={1.55}
          color="#FFE3BD"
        />

        <group ref={leftPersonGroupRef}>
          <ShopPerson3D frame={leftSimFrame} enterFrame={B.personEnter} />
        </group>
        <group ref={rightPersonGroupRef} visible={false}>
          <ShopPerson3D frame={rightSimFrame} enterFrame={B.personEnter} />
        </group>

        <DetailedCctvUnit3D
          variant="wired"
          mountPos={HERO_WIRED_POS}
          baseTarget={[-0.65, 0.82, -2.55]}
          frame={frame}
          sweepAngleRad={0.05}
          sweepSpeed={0.026}
          sweepPhase={0.2}
          beamOpacity={0.09}
          coneLength={3.9}
          coneRadius={1.38}
          zoneLightIntensity={0.85}
        />

        <DetailedCctvUnit3D
          variant="wireless"
          mountPos={HERO_WIRELESS_POS}
          baseTarget={[0.62, 0.85, -2.55]}
          frame={frame}
          sweepAngleRad={0.05}
          sweepSpeed={0.026}
          sweepPhase={2.4}
          beamOpacity={0.09}
          coneLength={3.9}
          coneRadius={1.38}
          zoneLightIntensity={0.85}
        />
      </ShopWorld3D>
    </>
  );
};

export const Scene2KabelVsTanpaKabel: React.FC = () => {
  const { width, height } = useVideoConfig();

  return (
    <AbsoluteFill style={{ backgroundColor: P.navyDeep, overflow: 'hidden' }}>
      <Audio src={staticFile(CCTV_CMP_S2_VO)} volume={1} />

      <SfxCue frame={B.shoot1HoldEnd + 2} sfx="transition-whoosh-soft" volume={0.07} />
      <SfxCue frame={B.wifiDrop1} sfx="tick-soft" volume={0.08} />
      <SfxCue frame={B.freezeFrame} sfx="toggle-off" volume={0.12} />

      <ThreeCanvas
        width={width}
        height={height}
        shadows="percentage"
        camera={{
          fov: SHOOT1_START.fov,
          near: 0.05,
          far: 120,
          position: SHOOT1_START.pos,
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
          height: 360,
          background:
            'linear-gradient(to bottom, rgba(4, 9, 21, 0.52) 0%, rgba(11, 22, 44, 0.16) 58%, rgba(11, 22, 44, 0) 100%)',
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

      {CCTV_CMP_S2_PHRASES.map((phraseWords, idx) => (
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