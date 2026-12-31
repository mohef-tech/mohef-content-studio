import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import { Clock, PencilLine, Tv } from 'lucide-react';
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
import {
  CctvQuestionPollCard,
  PollOptionSpec,
} from '../09-cctv/components/CctvQuestionPollCard';
import { MosqueInterior3D } from './components/MosqueInterior3D';
import { MosqueRenderRig } from './components/MosqueRenderRig';
import {
  drawMosqueScene4TvCanvas,
  makeRouterLabelTexture,
} from './components/MosqueScene4Screens';
import { MosqueScoreboardCard } from './components/MosqueScoreboardCard';
import { TV_CANVAS_H, TV_CANVAS_W } from './components/MosqueTvScreenCanvas';
import {
  MASJID_PALETTE as P,
  MASJID_S4_BEATS,
  MASJID_S4_DURATION,
  MASJID_S5_BEATS as B,
  MASJID_S5_DURATION,
  MASJID_S5_PHRASES,
  MASJID_S5_VO,
  MASJID_SUB_PRESET,
  MOSQUE_S4_END_CAMERA,
  MOSQUE_TV_CENTER,
  Vec3,
} from './timeline';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

const ROUTER_WORLD_POS: Vec3 = [
  MOSQUE_TV_CENTER[0] + 1.12,
  MOSQUE_TV_CENTER[1] - 0.44,
  MOSQUE_TV_CENTER[2] - 0.018,
];
const ROUTER_BTN_LOCAL: Vec3 = [0.082, 0.0, 0.084];

interface CameraPose {
  pos: Vec3;
  target: Vec3;
  fov: number;
}

const START_CAM: CameraPose = {
  pos: MOSQUE_S4_END_CAMERA.pos,
  target: MOSQUE_S4_END_CAMERA.target,
  fov: MOSQUE_S4_END_CAMERA.fov,
};

const WIDE_CAM: CameraPose = {
  pos: [0.56, 2.04, 1.48],
  target: [0.92, 1.88, -5.3],
  fov: 56,
};

const DRIFT_CAM: CameraPose = {
  pos: [0.16, 2.0, 1.85],
  target: [0.76, 1.86, -5.3],
  fov: 57,
};

const END_CAM: CameraPose = {
  pos: [0.32, 2.02, 2.08],
  target: [0.85, 1.88, -5.3],
  fov: 57,
};

function lerpVec3(a: Vec3, b: Vec3, t: number): Vec3 {
  return [
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t,
    a[2] + (b[2] - a[2]) * t,
  ];
}

function lerpPose(a: CameraPose, b: CameraPose, t: number): CameraPose {
  return {
    pos: lerpVec3(a.pos, b.pos, t),
    target: lerpVec3(a.target, b.target, t),
    fov: a.fov + (b.fov - a.fov) * t,
  };
}

function sampleCamera(frame: number): CameraPose {
  if (frame <= B.pullbackEnd) {
    const t = interpolate(frame, [B.pullbackStart, B.pullbackEnd], [0, 1], {
      ...clamp,
      easing: Easing.inOut(Easing.cubic),
    });
    return lerpPose(START_CAM, WIDE_CAM, t);
  }
  if (frame <= B.scoreCardOut) {
    const t = interpolate(frame, [B.pullbackEnd, B.scoreCardOut], [0, 1], {
      ...clamp,
      easing: Easing.inOut(Easing.sin),
    });
    return lerpPose(WIDE_CAM, DRIFT_CAM, t);
  }
  const t = interpolate(frame, [B.scoreCardOut, MASJID_S5_DURATION - 1], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.sin),
  });
  return lerpPose(DRIFT_CAM, END_CAM, t);
}

const POLL_OPTIONS: PollOptionSpec[] = [
  {
    label: 'Papan tulis',
    enterFrame: B.optBoardIn,
    accent: 'orange',
    icon: <PencilLine size={27} color={P.orangeBright} strokeWidth={2.5} />,
  },
  {
    label: 'Jam digital biasa',
    enterFrame: B.optClockIn,
    accent: 'cyan',
    icon: <Clock size={27} color={P.cyanBright} strokeWidth={2.5} />,
  },
  {
    label: 'Sudah TV',
    enterFrame: B.optTvIn,
    accent: 'emerald',
    icon: <Tv size={27} color={P.emeraldBright} strokeWidth={2.5} />,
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

const RouterOffOverlay3D: React.FC = () => {
  const offLabelTex = useMemo(() => {
    const tex = new THREE.CanvasTexture(makeRouterLabelTexture(true));
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);

  useEffect(() => {
    return () => {
      offLabelTex.dispose();
    };
  }, [offLabelTex]);

  return (
    <group position={ROUTER_WORLD_POS}>
      <mesh position={[0, 0.0185, 0.0815]}>
        <planeGeometry args={[0.19, 0.018]} />
        <meshBasicMaterial map={offLabelTex} />
      </mesh>
      {[-0.055, 0.015, 0.055].map((lx, idx) => (
        <mesh key={idx} position={[lx, 0, 0.0852]}>
          <sphereGeometry args={[0.0086, 12, 12]} />
          <meshStandardMaterial color="#0F172A" roughness={0.48} metalness={0.18} />
        </mesh>
      ))}
      <group position={ROUTER_BTN_LOCAL}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.0118, 0.0126, 0.006, 20]} />
          <meshStandardMaterial color="#0F172A" roughness={0.38} metalness={0.42} />
        </mesh>
        <mesh position={[0, 0, 0.0027]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.0086, 0.009, 0.0068, 20]} />
          <meshStandardMaterial color="#1E293B" roughness={0.34} metalness={0.35} />
        </mesh>
        <mesh position={[0, 0, 0.0065]}>
          <ringGeometry args={[0.0042, 0.0066, 24]} />
          <meshBasicMaterial color="#475569" toneMapped={false} />
        </mesh>
      </group>
    </group>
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
    drawMosqueScene4TvCanvas(tvScreen.ctx, tvScreen.canvas.width, tvScreen.canvas.height, {
      frame: frame + MASJID_S4_DURATION,
      fps,
      iqomahStartFrame: MASJID_S4_BEATS.iqomahStartFrame,
    });
    tvScreen.tex.needsUpdate = true;
  }, [frame, fps, tvScreen]);

  return (
    <>
      <CameraDriver pose={pose} />
      <MosqueRenderRig exposure={1.04} fps={fps} />
      <MosqueInterior3D
        frame={frame + MASJID_S4_DURATION}
        internetOff={true}
        tvTexture={tvScreen.tex}
      />
      <RouterOffOverlay3D />
    </>
  );
};

export const Scene5JadwalSholatMasjid: React.FC = () => {
  const { width, height } = useVideoConfig();

  return (
    <AbsoluteFill style={{ backgroundColor: P.ivoryWall, overflow: 'hidden' }}>
      <Audio src={staticFile(MASJID_S5_VO)} volume={1} />

      <SfxCue frame={B.pullbackStart + 2} sfx="transition-whoosh-soft" volume={0.07} />
      <SfxCue frame={B.scoreCardIn} sfx="pop-in" volume={0.1} />
      <SfxCue frame={B.check1In} sfx="tick-soft" volume={0.08} />
      <SfxCue frame={B.check2In} sfx="tick-soft" volume={0.08} />
      <SfxCue frame={B.check3In} sfx="confirm-chime" volume={0.11} />
      <SfxCue frame={B.honestNoteIn} sfx="data-reveal" volume={0.09} />
      <SfxCue frame={B.scoreCardOut} sfx="transition-swipe" volume={0.08} />
      <SfxCue frame={B.pollCardIn} sfx="pop-in" volume={0.1} />
      <SfxCue frame={B.optBoardIn} sfx="tick-soft" volume={0.08} />
      <SfxCue frame={B.optClockIn} sfx="tick-soft" volume={0.08} />
      <SfxCue frame={B.optTvIn} sfx="tick-soft" volume={0.08} />
      <SfxCue frame={B.commentCue} sfx="click-soft" volume={0.09} />
      <SfxCue frame={B.pollCardOut} sfx="transition-swipe" volume={0.08} />
      <SfxCue frame={B.endCardStart} sfx="transition-whoosh-soft" volume={0.09} />
      <SfxCue frame={B.endCardSettled} sfx="confirm-chime" volume={0.11} />

      <ThreeCanvas
        width={width}
        height={height}
        shadows="percentage"
        camera={{
          fov: START_CAM.fov,
          near: 0.05,
          far: 80,
          position: START_CAM.pos,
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
          bottom: 0,
          height: 360,
          background:
            'linear-gradient(to top, rgba(11, 22, 44, 0.34) 0%, rgba(11, 22, 44, 0.1) 52%, rgba(11, 22, 44, 0) 100%)',
          pointerEvents: 'none',
        }}
      />

      <MosqueScoreboardCard />

      <CctvQuestionPollCard
        question="Di masjidmu, jadwal sholatnya pakai apa?"
        questionFontSize={46}
        cardIn={B.pollCardIn}
        cardOut={B.pollCardOut}
        commentCue={B.commentCue}
        options={POLL_OPTIONS}
        safeTop={310}
        safeBottom={430}
        optionPadding="22px 28px"
        optionGap={18}
      />

      <CctvEndCardFull
        startFrame={B.endCardStart}
        settledFrame={B.endCardSettled}
      />

      {MASJID_S5_PHRASES.map((phraseWords, idx) => (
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
