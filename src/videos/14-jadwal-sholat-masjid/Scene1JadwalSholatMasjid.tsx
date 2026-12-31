import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import { WifiOff } from 'lucide-react';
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
import { SceneEndHeadline, SceneHeadlineSpec } from '../09-cctv/components/SceneEndHeadline';
import { MosqueInterior3D } from './components/MosqueInterior3D';
import { MosqueRenderRig } from './components/MosqueRenderRig';
import {
  drawMosqueTvCanvas,
  TV_CANVAS_H,
  TV_CANVAS_W,
} from './components/MosqueTvScreenCanvas';
import {
  MASJID_FONTS as F,
  MASJID_PALETTE as P,
  MASJID_S1_BEATS as B,
  MASJID_S1_PHRASES,
  MASJID_S1_VO,
  MASJID_SUB_PRESET,
  MOSQUE_S1_END_CAMERA,
  MOSQUE_TV_CENTER,
  Vec3,
} from './timeline';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

interface CameraPose {
  pos: Vec3;
  target: Vec3;
  fov: number;
}

const WIDE_START: CameraPose = {
  pos: [-0.24, 1.76, 2.95],
  target: [0.02, 1.74, -5.3],
  fov: 56,
};

const WIDE_BREATH_END: CameraPose = {
  pos: [-0.16, 1.77, 2.7],
  target: [0.12, 1.77, -5.3],
  fov: 55.4,
};

const TV_ARRIVE: CameraPose = {
  pos: [1.35, 1.98, -0.84],
  target: MOSQUE_TV_CENTER,
  fov: 48.6,
};

const TV_FINAL_LOCK: CameraPose = {
  pos: MOSQUE_S1_END_CAMERA.pos,
  target: MOSQUE_S1_END_CAMERA.target,
  fov: MOSQUE_S1_END_CAMERA.fov,
};

const APPROACH_POS_CURVE = new THREE.CatmullRomCurve3(
  [
    new THREE.Vector3(...WIDE_BREATH_END.pos),
    new THREE.Vector3(0.42, 1.86, 1.48),
    new THREE.Vector3(1.06, 1.95, 0.25),
    new THREE.Vector3(...TV_ARRIVE.pos),
  ],
  false,
  'centripetal'
);

const APPROACH_TARGET_CURVE = new THREE.CatmullRomCurve3(
  [
    new THREE.Vector3(...WIDE_BREATH_END.target),
    new THREE.Vector3(0.68, 1.88, -5.3),
    new THREE.Vector3(1.16, 1.98, -5.3),
    new THREE.Vector3(...TV_ARRIVE.target),
  ],
  false,
  'centripetal'
);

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

function sampleCamera(frame: number): CameraPose {
  if (frame <= B.establishEnd) {
    const t = interpolate(frame, [0, B.establishEnd], [0, 1], {
      ...clamp,
      easing: Easing.inOut(Easing.sin),
    });
    return lerpPose(WIDE_START, WIDE_BREATH_END, t);
  }

  if (frame <= B.tvArriveFrame) {
    const u = interpolate(frame, [B.establishEnd, B.tvArriveFrame], [0, 1], {
      ...clamp,
      easing: Easing.inOut(Easing.cubic),
    });
    const p = APPROACH_POS_CURVE.getPoint(u);
    const t = APPROACH_TARGET_CURVE.getPoint(u);
    return {
      pos: [p.x, p.y, p.z],
      target: [t.x, t.y, t.z],
      fov: interpolate(u, [0, 1], [WIDE_BREATH_END.fov, TV_ARRIVE.fov]),
    };
  }

  if (frame <= B.readHoldEnd) {
    return TV_ARRIVE;
  }

  if (frame <= B.finalSettleFrame) {
    const t = interpolate(frame, [B.readHoldEnd, B.finalSettleFrame], [0, 1], {
      ...clamp,
      easing: Easing.out(Easing.cubic),
    });
    return lerpPose(TV_ARRIVE, TV_FINAL_LOCK, t);
  }

  // Completely stopped facing TV & schedule for clean hold & Scene 2 continuity
  return TV_FINAL_LOCK;
}

const HEADLINE_SPEC: SceneHeadlineSpec = {
  top: 224,
  startFrame: B.headlineStart,
  secondFrame: B.headlineSecond,
  line1Text: 'Tanpa internet,',
  line1Size: 78,
  line1LetterSpacing: -1.6,
  line1Color: P.navyDeep,
  line1Shadow:
    '0 4px 24px rgba(255, 252, 245, 0.96), 0 1px 6px rgba(255, 255, 255, 0.92)',
  line2Text: 'tetap jalan',
  line2Size: 90,
  line2LineHeight: 1.05,
  line2LetterSpacing: -2.0,
  line2Color: P.orangeDeep,
  line2Shadow:
    '0 4px 24px rgba(255, 252, 245, 0.96), 0 2px 10px rgba(255, 255, 255, 0.88)',
  barWidth: 164,
  barStartColor: P.emerald,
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

const InternetOffBadge: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (frame < B.internetOffFrame - 2) return null;

  const pop = spring({
    frame: frame - B.internetOffFrame,
    fps,
    config: { damping: 16, stiffness: 190 },
  });

  const pulseOpacity = 0.55 + 0.45 * Math.sin((frame - B.internetOffFrame) * 0.2);

  return (
    <div
      style={{
        position: 'absolute',
        top: 562,
        right: 68,
        display: 'flex',
        alignItems: 'center',
        gap: 14,
        padding: '15px 26px',
        borderRadius: 999,
        backgroundColor: 'rgba(11, 22, 44, 0.92)',
        border: '3px solid #EF4444',
        boxShadow:
          '0 12px 30px rgba(11, 22, 44, 0.26), 0 0 0 4px rgba(239, 68, 68, 0.16)',
        opacity: interpolate(
          frame,
          [B.internetOffFrame, B.internetOffFrame + 8],
          [0, 1],
          clamp
        ),
        scale: `${0.82 + 0.18 * pop}`,
        translate: `0px ${(1 - pop) * 18}px`,
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          width: 44,
          height: 44,
          borderRadius: 999,
          backgroundColor: 'rgba(239, 68, 68, 0.2)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <WifiOff size={25} color="#FCA5A5" strokeWidth={2.6} />
      </div>
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          lineHeight: 1.12,
        }}
      >
        <span
          style={{
            fontFamily: F.heading,
            fontWeight: 800,
            fontSize: 28,
            letterSpacing: -0.4,
            color: P.white,
          }}
        >
          Internet Mati
        </span>
      </div>
      <div
        style={{
          width: 12,
          height: 12,
          borderRadius: 999,
          backgroundColor: '#EF4444',
          opacity: pulseOpacity,
          marginLeft: 2,
        }}
      />
    </div>
  );
};

const SceneWorld: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pose = sampleCamera(frame);

  const tvScreen = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = TV_CANVAS_W;
    canvas.height = TV_CANVAS_H;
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
      tvScreen.tex.dispose();
    };
  }, [tvScreen]);

  useMemo(() => {
    drawMosqueTvCanvas(tvScreen.ctx, tvScreen.canvas.width, tvScreen.canvas.height, {
      frame,
      fps,
    });
    tvScreen.tex.needsUpdate = true;
  }, [frame, fps, tvScreen]);

  return (
    <>
      <CameraDriver pose={pose} />
      <MosqueRenderRig exposure={1.04} fps={fps} />
      <MosqueInterior3D
        frame={frame}
        internetOff={frame >= B.internetOffFrame}
        tvTexture={tvScreen.tex}
      />
    </>
  );
};

export const Scene1JadwalSholatMasjid: React.FC = () => {
  const { width, height } = useVideoConfig();

  return (
    <AbsoluteFill style={{ backgroundColor: P.ivoryWall, overflow: 'hidden' }}>
      <Audio src={staticFile(MASJID_S1_VO)} volume={1} />

      <SfxCue frame={B.establishEnd} sfx="transition-whoosh-soft" volume={0.07} />
      <SfxCue frame={B.internetOffFrame} sfx="toggle-off" volume={0.12} />
      <SfxCue frame={B.tvArriveFrame} sfx="tick-soft" volume={0.09} />
      <SfxCue frame={B.headlineStart} sfx="confirm-chime" volume={0.11} />
      <SfxCue frame={B.simCueFrame} sfx="pop-in" volume={0.08} />

      <ThreeCanvas
        width={width}
        height={height}
        shadows="percentage"
        camera={{
          fov: WIDE_START.fov,
          near: 0.05,
          far: 80,
          position: WIDE_START.pos,
        }}
        style={{ width: '100%', height: '100%' }}
      >
        <SceneWorld />
      </ThreeCanvas>

      {/* Very light bottom gradient only to ground subtitle readability without darkening the room */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: 360,
          background:
            'linear-gradient(to top, rgba(11, 22, 44, 0.34) 0%, rgba(11, 22, 44, 0.1) 52%, rgba(11, 22, 44, 0) 100%)',
          pointerEvents: 'none',
        }}
      />

      <SceneEndHeadline spec={HEADLINE_SPEC} />

      <InternetOffBadge />

      {MASJID_S1_PHRASES.map((phraseWords, idx) => (
        <BottomSubtitleBar
          key={idx}
          words={phraseWords}
          stylePreset={MASJID_SUB_PRESET}
          fontSize={40}
          bottomOffset={280}
          maxWordsPerLine={6}
        />
      ))}
    </AbsoluteFill>
  );
};
