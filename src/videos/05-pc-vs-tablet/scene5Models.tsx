import React, { useMemo } from 'react';
import { COUNTER_TOP_Y, PALETTE } from './constants';
import { makeCommentPanelTexture } from './scene5Textures';

export const CommentPanel3D: React.FC<{
  lift: number;
  activeChoice: 'none' | 'pc' | 'tab' | 'both';
  typedPrompt: string;
  cursorOn: boolean;
}> = ({ lift, activeChoice, typedPrompt, cursorOn }) => {
  const panelTex = useMemo(
    () => makeCommentPanelTexture(activeChoice, typedPrompt, cursorOn),
    [activeChoice, typedPrompt, cursorOn]
  );

  if (lift <= 0.01) return null;

  const y = COUNTER_TOP_Y + 0.36 + (lift - 1) * 0.42;
  const scale = 0.72 + 0.28 * lift;

  return (
    <group position={[0, y, 0.36]} rotation={[-0.16, 0, 0]} scale={[scale, scale, scale]}>
      <mesh position={[0, -0.35, -0.02]} castShadow receiveShadow>
        <boxGeometry args={[0.38, 0.036, 0.16]} />
        <meshStandardMaterial color={PALETTE.slateDeep} roughness={0.4} metalness={0.58} />
      </mesh>
      <mesh position={[0, -0.24, -0.02]} castShadow>
        <boxGeometry args={[0.12, 0.22, 0.04]} />
        <meshStandardMaterial color={PALETTE.aluminum} roughness={0.34} metalness={0.75} />
      </mesh>

      <mesh castShadow receiveShadow>
        <boxGeometry args={[0.98, 0.64, 0.044]} />
        <meshStandardMaterial color={PALETTE.slateDeep} roughness={0.38} metalness={0.52} />
      </mesh>
      <mesh position={[0, 0, 0.0235]}>
        <planeGeometry args={[0.93, 0.592]} />
        <meshStandardMaterial
          map={panelTex}
          roughness={0.28}
          metalness={0.04}
          emissive={PALETTE.screenLight}
          emissiveMap={panelTex}
          emissiveIntensity={0.24}
        />
      </mesh>
    </group>
  );
};
