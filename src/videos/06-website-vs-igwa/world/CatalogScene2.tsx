import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { interpolate, spring } from 'remotion';
import { QuestionBubbleSpawn, S2_BEAT } from '../scene2Timeline';
import { V3 } from './camera';
import { SHOP } from './layout';
import { SHOP_PALETTE as P } from './palette';
import { RoundedMesh, SoftFloorShadow } from './ShopFurniture';
import { canvasTexture, roundRectPath } from './ShopShell';

const FONT = '"Avenir Next", "Helvetica Neue", Arial, sans-serif';
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const pop = (age: number, damping = 12) =>
  age <= 0 ? 0 : spring({ frame: age, fps: 30, config: { damping, stiffness: 190, mass: 0.72 } });

const PostCardMesh: React.FC<{
  position: V3;
  rotation: V3;
  tint: string;
  isOld?: boolean;
  scale?: number;
}> = ({ position, rotation, tint, isOld = false, scale = 1 }) => {
  const tex = useMemo(
    () =>
      canvasTexture(192, 224, (ctx) => {
        ctx.fillStyle = isOld ? '#EDE3D2' : P.creamLight;
        roundRectPath(ctx, 4, 4, 184, 216, 22);
        ctx.fill();
        ctx.fillStyle = tint;
        roundRectPath(ctx, 18, 18, 156, 126, 14);
        ctx.fill();
        ctx.fillStyle = isOld ? P.creamShadow : P.creamLight;
        ctx.beginPath();
        ctx.arc(96, 81, 30, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = isOld ? P.sageDeep : P.slatePine;
        roundRectPath(ctx, 20, 158, 92, 14, 7);
        ctx.fill();
        ctx.fillStyle = isOld ? P.creamShadow : P.accent;
        roundRectPath(ctx, 20, 182, 54, 14, 7);
        ctx.fill();
        ctx.fillStyle = P.accent;
        ctx.font = `800 22px ${FONT}`;
        ctx.fillText('?', 154, 188);
      }),
    [tint, isOld]
  );
  useEffect(() => () => tex.dispose(), [tex]);

  return (
    <group position={position} rotation={rotation} scale={scale}>
      <RoundedMesh size={[0.3, 0.35, 0.034]} radius={0.015} color={P.creamWarm} />
      <mesh position={[0, 0, 0.019]}>
        <planeGeometry args={[0.27, 0.32]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
    </group>
  );
};

export const ClutteredCatalogLeft: React.FC<{ frame: number }> = ({ frame }) => {
  const sinkT = interpolate(frame, [S2_BEAT.postingan - 6, S2_BEAT.tenggelam + 20], [0, 1], clamp);
  const newDrop1 = pop(frame - 28, 13);
  const newDrop2 = pop(frame - 48, 13);
  const newDrop3 = pop(frame - 66, 13);
  const newDrop4 = pop(frame - 82, 13);

  const oldDropY = -0.15 * sinkT;
  const oldTilt = 0.28 * sinkT;

  return (
    <group>
      <group position={[-0.95, SHOP.slabH, 0.28]}>
        <SoftFloorShadow position={[0, 0, 0]} scaleX={0.85} scaleZ={0.88} opacity={0.3} />
        <RoundedMesh size={[0.56, 0.46, 0.58]} radius={0.04} position={[0, 0.23, 0]} rotation={[0, 0.08, 0]} color={P.oakMid} />
        <RoundedMesh size={[0.62, 0.055, 0.64]} radius={0.025} position={[0, 0.48, 0]} rotation={[0, 0.08, 0]} color={P.oakLight} />

        <RoundedMesh size={[0.24, 0.18, 0.24]} radius={0.03} position={[-0.12, 0.6, -0.12]} rotation={[0.04, 0.32, -0.05]} color={P.oakDark} />
        <RoundedMesh size={[0.22, 0.16, 0.22]} radius={0.03} position={[0.14, 0.59, 0.12]} rotation={[-0.06, -0.45, 0.08]} color={P.sageMid} />
        <RoundedMesh size={[0.2, 0.14, 0.2]} radius={0.03} position={[-0.1, 0.74, -0.08]} rotation={[0.12, -0.25, 0.14]} color={P.accentSoft} />

        <PostCardMesh position={[-0.06, 0.72 + oldDropY, 0.06]} rotation={[-0.25 - oldTilt, 0.65, 0.18]} tint={P.sageLight} isOld />
        <PostCardMesh position={[0.08, 0.76 + oldDropY, -0.04]} rotation={[-0.18 - oldTilt, 0.42, -0.22]} tint={P.oakMid} isOld />

        {newDrop1 > 0.01 && (
          <PostCardMesh
            position={[-0.04, 0.82 + (1 - newDrop1) * 0.6, 0.12]}
            rotation={[-0.38, 0.58, -0.14]}
            tint={P.accent}
            scale={newDrop1}
          />
        )}
        {newDrop2 > 0.01 && (
          <PostCardMesh
            position={[0.09, 0.88 + (1 - newDrop2) * 0.65, 0.04]}
            rotation={[-0.48, 0.82, 0.16]}
            tint={P.sageDeep}
            scale={newDrop2}
          />
        )}
        {newDrop3 > 0.01 && (
          <PostCardMesh
            position={[-0.1, 0.94 + (1 - newDrop3) * 0.65, 0.16]}
            rotation={[-0.55, 0.45, 0.24]}
            tint={P.oakLight}
            scale={newDrop3}
          />
        )}
      </group>

      <group position={[-1.24, SHOP.slabH, 0.76]}>
        <SoftFloorShadow position={[0, 0, 0]} scaleX={0.68} scaleZ={0.68} opacity={0.28} />
        <RoundedMesh size={[0.36, 0.26, 0.34]} radius={0.035} position={[0, 0.13, 0]} rotation={[0, -0.24, 0]} color={P.oakDark} />
        <RoundedMesh size={[0.3, 0.2, 0.28]} radius={0.03} position={[0.04, 0.36, -0.02]} rotation={[0.08, 0.35, -0.1]} color={P.oakLight} />
        {newDrop4 > 0.01 && (
          <PostCardMesh
            position={[0.05, 0.58 + (1 - newDrop4) * 0.55, 0.05]}
            rotation={[-0.32, 0.72, -0.1]}
            tint={P.accentSoft}
            scale={newDrop4}
          />
        )}
      </group>

      <group position={[-1.44, SHOP.slabH + 1.16, -0.12]}>
        <PostCardMesh position={[0, -0.04 * sinkT, 0.08]} rotation={[0.14, 1.35, -0.22 - 0.18 * sinkT]} tint={P.oakMid} isOld scale={0.82} />
        <PostCardMesh position={[0.04, 0.04, -0.18]} rotation={[-0.12, 1.18, 0.24]} tint={P.accent} scale={0.82} />
      </group>
    </group>
  );
};

const QuestionBubble3D: React.FC<{
  text: string;
  fromKeeper?: boolean;
  scale: number;
  camQuat: THREE.Quaternion;
}> = ({ text, fromKeeper = false, scale, camQuat }) => {
  const { tex, cw, ch } = useMemo(() => {
    const fontPx = 42;
    const m = document.createElement('canvas').getContext('2d')!;
    m.font = `800 ${fontPx}px ${FONT}`;
    const tw = m.measureText(text).width;
    const w = Math.ceil(tw + 108);
    const h = 112;
    const t = canvasTexture(w, h, (ctx) => {
      ctx.fillStyle = fromKeeper ? P.slatePine : P.creamLight;
      roundRectPath(ctx, 4, 4, w - 8, 84, 42);
      ctx.fill();
      ctx.strokeStyle = fromKeeper ? P.oakMid : P.accent;
      ctx.lineWidth = 5;
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(w / 2 - 14, 86);
      ctx.lineTo(w / 2, 108);
      ctx.lineTo(w / 2 + 14, 86);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = fromKeeper ? P.oakLight : P.accent;
      ctx.beginPath();
      ctx.arc(42, 46, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = fromKeeper ? P.slatePine : P.creamLight;
      ctx.font = `800 24px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(fromKeeper ? '!' : '?', 42, 47);

      ctx.fillStyle = fromKeeper ? P.creamLight : P.slatePine;
      ctx.font = `800 ${fontPx}px ${FONT}`;
      ctx.textAlign = 'left';
      ctx.fillText(text, 72, 47);
    });
    return { tex: t, cw: w, ch: h };
  }, [text, fromKeeper]);
  useEffect(() => () => tex.dispose(), [tex]);

  if (scale <= 0.01) return null;
  const unit = 0.0021;

  return (
    <group quaternion={camQuat} scale={scale}>
      <mesh renderOrder={18}>
        <planeGeometry args={[cw * unit, ch * unit]} />
        <meshBasicMaterial map={tex} transparent opacity={Math.min(1, scale * 1.15)} depthTest={false} depthWrite={false} toneMapped={false} />
      </mesh>
    </group>
  );
};

export const QuestionBubbles: React.FC<{
  frame: number;
  spawns: QuestionBubbleSpawn[];
  camQuat: THREE.Quaternion;
}> = ({ frame, spawns, camQuat }) => {
  const life = 78;
  return (
    <group>
      {spawns.map((s, i) => {
        const age = frame - s.f;
        if (age < 0 || age > life) return null;
        const grow = pop(age, 11);
        const fade = Math.min(1, (life - age) / 14);
        const driftY = age * 0.0055;
        const swayX = Math.sin((frame + i * 19) / 12) * 0.025;
        return (
          <group key={`${s.f}-${i}`} position={[s.pos[0] + swayX, s.pos[1] + driftY, s.pos[2]]}>
            <QuestionBubble3D
              text={s.text}
              fromKeeper={s.fromKeeper}
              scale={Math.max(0.001, grow * fade)}
              camQuat={camQuat}
            />
          </group>
        );
      })}
    </group>
  );
};
