import React, { useEffect, useMemo } from 'react';
import { Easing, interpolate } from 'remotion';
import { makeMicroPolymerMaps } from '../pbrTextures';
import { CCTV_PALETTE as P } from '../timeline';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

export interface ShopPerson3DProps {
  frame: number;
  enterFrame?: number;
}

export const ShopPerson3D: React.FC<ShopPerson3DProps> = ({
  frame,
  enterFrame = 72,
}) => {
  const fabricMaps = useMemo(() => makeMicroPolymerMaps(), []);

  useEffect(() => {
    return () => {
      fabricMaps.dispose();
    };
  }, [fabricMaps]);

  const progress = interpolate(frame, [enterFrame, enterFrame + 186], [0, 1], clamp);
  if (progress <= 0 || progress >= 1) return null;

  // Walk from right sidewalk (x = +1.82) across front door (x = 0) to left (x = -1.95),
  // slowing subtly right in front of the glass door to peer inside.
  let posX = 1.82;
  let walkCycleDistance = progress * 3.77;
  let headYaw = 0;

  if (frame < 176) {
    const t = interpolate(frame, [enterFrame, 176], [0, 1], {
      ...clamp,
      easing: Easing.linear,
    });
    posX = interpolate(t, [0, 1], [1.82, 0.22]);
    walkCycleDistance = (1.82 - posX) * 2.2;
    headYaw = interpolate(frame, [145, 176], [0, -0.32], clamp);
  } else if (frame <= 212) {
    const t = interpolate(frame, [176, 212], [0, 1], {
      ...clamp,
      easing: Easing.inOut(Easing.sin),
    });
    posX = interpolate(t, [0, 1], [0.22, -0.14]);
    walkCycleDistance = (1.82 - posX) * 2.2;
    const lookBell = Math.sin(t * Math.PI);
    headYaw = -0.32 - lookBell * 0.52;
  } else {
    const t = interpolate(frame, [212, enterFrame + 186], [0, 1], {
      ...clamp,
      easing: Easing.in(Easing.quad),
    });
    posX = interpolate(t, [0, 1], [-0.14, -1.95]);
    walkCycleDistance = (1.82 - posX) * 2.2;
    headYaw = interpolate(frame, [212, 232], [-0.32, 0], clamp);
  }

  const strideDamp = frame >= 182 && frame <= 206
    ? interpolate(Math.abs(frame - 194), [0, 12], [0.35, 1], clamp)
    : 1;

  const phase = walkCycleDistance * 2.7;
  const legSwing = Math.sin(phase) * 0.44 * strideDamp;
  const armSwing = -Math.sin(phase) * 0.34 * strideDamp;
  const bobY = Math.abs(Math.sin(phase)) * 0.026 * strideDamp;

  // Facing -X along sidewalk (rotationY = -Math.PI / 2 makes +Z local point -X)
  const sidewalkY = -0.06;

  return (
    <group position={[posX, sidewalkY + bobY, 0.78]} rotation={[0, -Math.PI / 2, 0]}>
      {/* Left Leg */}
      <group position={[-0.1, 0.84, 0]} rotation={[legSwing, 0, 0]}>
        <mesh position={[0, -0.2, 0]} castShadow receiveShadow>
          <capsuleGeometry args={[0.068, 0.32, 6, 12]} />
          <meshStandardMaterial color="#1E293B" roughness={0.85} metalness={0.04} />
        </mesh>
        <group position={[0, -0.4, 0]} rotation={[Math.max(0, -legSwing * 0.65), 0, 0]}>
          <mesh position={[0, -0.19, 0]} castShadow receiveShadow>
            <capsuleGeometry args={[0.056, 0.3, 6, 12]} />
            <meshStandardMaterial color="#1E293B" roughness={0.85} metalness={0.04} />
          </mesh>
          <mesh position={[0, -0.39, 0.04]} castShadow receiveShadow>
            <boxGeometry args={[0.105, 0.08, 0.23]} />
            <meshStandardMaterial color="#0F172A" roughness={0.72} metalness={0.08} />
          </mesh>
          <mesh position={[0, -0.422, 0.04]}>
            <boxGeometry args={[0.108, 0.024, 0.234]} />
            <meshStandardMaterial color="#CBD5E1" roughness={0.62} />
          </mesh>
        </group>
      </group>

      {/* Right Leg */}
      <group position={[0.1, 0.84, 0]} rotation={[-legSwing, 0, 0]}>
        <mesh position={[0, -0.2, 0]} castShadow receiveShadow>
          <capsuleGeometry args={[0.068, 0.32, 6, 12]} />
          <meshStandardMaterial color="#1E293B" roughness={0.85} metalness={0.04} />
        </mesh>
        <group position={[0, -0.4, 0]} rotation={[Math.max(0, legSwing * 0.65), 0, 0]}>
          <mesh position={[0, -0.19, 0]} castShadow receiveShadow>
            <capsuleGeometry args={[0.056, 0.3, 6, 12]} />
            <meshStandardMaterial color="#1E293B" roughness={0.85} metalness={0.04} />
          </mesh>
          <mesh position={[0, -0.39, 0.04]} castShadow receiveShadow>
            <boxGeometry args={[0.105, 0.08, 0.23]} />
            <meshStandardMaterial color="#0F172A" roughness={0.72} metalness={0.08} />
          </mesh>
          <mesh position={[0, -0.422, 0.04]}>
            <boxGeometry args={[0.108, 0.024, 0.234]} />
            <meshStandardMaterial color="#CBD5E1" roughness={0.62} />
          </mesh>
        </group>
      </group>

      {/* Jacket / Hoodie Torso */}
      <group position={[0, 1.16, 0]} rotation={[0.04, headYaw * 0.35, 0]}>
        <mesh castShadow receiveShadow>
          <capsuleGeometry args={[0.18, 0.34, 8, 16]} />
          <meshStandardMaterial
            color="#334155"
            roughness={0.76}
            metalness={0.06}
            roughnessMap={fabricMaps.roughnessMap}
            bumpMap={fabricMaps.bumpMap}
            bumpScale={0.002}
          />
        </mesh>
        {/* Subtle reflective jacket stripe for night readability */}
        <mesh position={[0, 0.04, 0]}>
          <cylinderGeometry args={[0.184, 0.184, 0.028, 20]} />
          <meshStandardMaterial color="#94A3B8" roughness={0.35} metalness={0.55} />
        </mesh>
        {/* Hoodie collar */}
        <mesh position={[0, 0.26, -0.04]} rotation={[0.25, 0, 0]} castShadow>
          <torusGeometry args={[0.11, 0.046, 10, 18]} />
          <meshStandardMaterial color="#1E293B" roughness={0.8} />
        </mesh>

        {/* Left Arm */}
        <group position={[-0.22, 0.18, 0]} rotation={[armSwing, 0, 0.08]}>
          <mesh position={[0, -0.15, 0]} castShadow receiveShadow>
            <capsuleGeometry args={[0.052, 0.24, 6, 12]} />
            <meshStandardMaterial color="#334155" roughness={0.78} />
          </mesh>
          <mesh position={[0, -0.36, 0.02]} rotation={[-0.22, 0, 0]} castShadow>
            <capsuleGeometry args={[0.045, 0.2, 6, 12]} />
            <meshStandardMaterial color="#334155" roughness={0.78} />
          </mesh>
          <mesh position={[0, -0.49, 0.05]}>
            <sphereGeometry args={[0.042, 10, 10]} />
            <meshStandardMaterial color="#D6A984" roughness={0.72} />
          </mesh>
        </group>

        {/* Right Arm */}
        <group position={[0.22, 0.18, 0]} rotation={[-armSwing, 0, -0.08]}>
          <mesh position={[0, -0.15, 0]} castShadow receiveShadow>
            <capsuleGeometry args={[0.052, 0.24, 6, 12]} />
            <meshStandardMaterial color="#334155" roughness={0.78} />
          </mesh>
          <mesh position={[0, -0.36, 0.02]} rotation={[-0.22, 0, 0]} castShadow>
            <capsuleGeometry args={[0.045, 0.2, 6, 12]} />
            <meshStandardMaterial color="#334155" roughness={0.78} />
          </mesh>
          <mesh position={[0, -0.49, 0.05]}>
            <sphereGeometry args={[0.042, 10, 10]} />
            <meshStandardMaterial color="#D6A984" roughness={0.72} />
          </mesh>
        </group>

        {/* Neck & Head */}
        <group position={[0, 0.34, 0.01]} rotation={[0, headYaw * 0.65, 0]}>
          <mesh position={[0, 0.02, 0]}>
            <cylinderGeometry args={[0.05, 0.055, 0.08, 12]} />
            <meshStandardMaterial color="#C99B76" roughness={0.72} />
          </mesh>
          <mesh position={[0, 0.14, 0.01]} castShadow>
            <sphereGeometry args={[0.115, 16, 14]} />
            <meshStandardMaterial color="#D6A984" roughness={0.7} />
          </mesh>
          {/* Cap / Hair */}
          <mesh position={[0, 0.18, -0.01]} castShadow>
            <sphereGeometry args={[0.121, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
            <meshStandardMaterial color={P.navyDeep} roughness={0.72} />
          </mesh>
          <mesh position={[0, 0.165, 0.105]} rotation={[0.14, 0, 0]} castShadow>
            <boxGeometry args={[0.15, 0.022, 0.09]} />
            <meshStandardMaterial color={P.navyDeep} roughness={0.68} />
          </mesh>
        </group>
      </group>
    </group>
  );
};