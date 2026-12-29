import React, { useMemo } from 'react';
import * as THREE from 'three';
import { CCTV_PALETTE as P, Vec3 } from '../timeline';
import { makeSoftSpotGlowTexture } from '../textures';

export interface DashedZoneFrame3DProps {
  position: Vec3;
  rotation?: Vec3;
  width: number;
  height: number;
  opacity: number;
  frame: number;
  accentColor?: string;
  dashLength?: number;
  dashGap?: number;
  thickness?: number;
  spotRadius?: number;
  lightIntensity?: number;
  lightOffset?: Vec3;
}

export const DashedZoneFrame3D: React.FC<DashedZoneFrame3DProps> = ({
  position,
  rotation = [0, 0, 0],
  width,
  height,
  opacity,
  frame,
  accentColor = P.orangeBright,
  dashLength = 0.14,
  dashGap = 0.1,
  thickness = 0.022,
  spotRadius = 1.25,
  lightIntensity = 0.72,
  lightOffset = [0, 0, 0.35],
}) => {
  const spotTex = useMemo(
    () =>
      makeSoftSpotGlowTexture(
        'rgba(249, 115, 22, 0.42)',
        'rgba(249, 115, 22, 0.12)'
      ),
    []
  );

  if (opacity <= 0.005) return null;

  const pulse = 0.82 + 0.18 * Math.sin(frame * 0.14);
  const effectiveOpacity = opacity * pulse;
  const step = dashLength + dashGap;
  const hw = width / 2;
  const hh = height / 2;

  const hCount = Math.max(2, Math.floor((width - 0.18) / step));
  const vCount = Math.max(2, Math.floor((height - 0.18) / step));
  const hStart = -((hCount - 1) * step) / 2;
  const vStart = -((vCount - 1) * step) / 2;
  const cornerLen = Math.min(0.24, width * 0.22, height * 0.22);

  return (
    <group position={position} rotation={rotation}>
      {spotRadius > 0 && (
        <mesh position={[0, 0, -0.008]}>
          <planeGeometry args={[spotRadius * 2, spotRadius * 2]} />
          <meshBasicMaterial
            map={spotTex}
            transparent
            opacity={0.7 * effectiveOpacity}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}

      {Array.from({ length: hCount }).map((_, i) => {
        const x = hStart + i * step;
        return (
          <React.Fragment key={`h-${i}`}>
            <mesh position={[x, hh, 0]}>
              <planeGeometry args={[dashLength, thickness]} />
              <meshBasicMaterial
                color={accentColor}
                transparent
                opacity={0.68 * effectiveOpacity}
                depthWrite={false}
                side={THREE.DoubleSide}
              />
            </mesh>
            <mesh position={[x, -hh, 0]}>
              <planeGeometry args={[dashLength, thickness]} />
              <meshBasicMaterial
                color={accentColor}
                transparent
                opacity={0.68 * effectiveOpacity}
                depthWrite={false}
                side={THREE.DoubleSide}
              />
            </mesh>
          </React.Fragment>
        );
      })}

      {Array.from({ length: vCount }).map((_, i) => {
        const y = vStart + i * step;
        return (
          <React.Fragment key={`v-${i}`}>
            <mesh position={[-hw, y, 0]}>
              <planeGeometry args={[thickness, dashLength]} />
              <meshBasicMaterial
                color={accentColor}
                transparent
                opacity={0.68 * effectiveOpacity}
                depthWrite={false}
                side={THREE.DoubleSide}
              />
            </mesh>
            <mesh position={[hw, y, 0]}>
              <planeGeometry args={[thickness, dashLength]} />
              <meshBasicMaterial
                color={accentColor}
                transparent
                opacity={0.68 * effectiveOpacity}
                depthWrite={false}
                side={THREE.DoubleSide}
              />
            </mesh>
          </React.Fragment>
        );
      })}

      {[
        [-1, 1],
        [1, 1],
        [-1, -1],
        [1, -1],
      ].map(([sx, sy], idx) => (
        <group key={`c-${idx}`}>
          <mesh position={[sx * (hw - cornerLen / 2), sy * hh, 0.004]}>
            <planeGeometry args={[cornerLen, thickness * 1.75]} />
            <meshBasicMaterial
              color={accentColor}
              transparent
              opacity={0.95 * effectiveOpacity}
              depthWrite={false}
              side={THREE.DoubleSide}
            />
          </mesh>
          <mesh position={[sx * hw, sy * (hh - cornerLen / 2), 0.004]}>
            <planeGeometry args={[thickness * 1.75, cornerLen]} />
            <meshBasicMaterial
              color={accentColor}
              transparent
              opacity={0.95 * effectiveOpacity}
              depthWrite={false}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>
      ))}

      {lightIntensity > 0 && (
        <pointLight
          position={lightOffset}
          intensity={lightIntensity * effectiveOpacity}
          distance={4.2}
          decay={1.8}
          color={accentColor}
        />
      )}
    </group>
  );
};

export interface DashedReticle3DProps {
  position: Vec3;
  rotation?: Vec3;
  radius?: number;
  opacity: number;
  frame: number;
  accentColor?: string;
}

export const DashedReticle3D: React.FC<DashedReticle3DProps> = ({
  position,
  rotation = [0, 0, 0],
  radius = 0.28,
  opacity,
  frame,
  accentColor = P.cyanBright,
}) => {
  if (opacity <= 0.005) return null;

  const pulse = 0.78 + 0.22 * Math.sin(frame * 0.16);
  const eff = opacity * pulse;
  const segments = 12;
  const rotZ = frame * 0.008;

  return (
    <group position={position} rotation={rotation}>
      <group rotation={[0, 0, rotZ]}>
        {Array.from({ length: segments }).map((_, i) => {
          const a = (i / segments) * Math.PI * 2;
          return (
            <mesh
              key={i}
              position={[Math.cos(a) * radius, Math.sin(a) * radius, 0]}
              rotation={[0, 0, a + Math.PI / 2]}
            >
              <planeGeometry args={[0.068, 0.018]} />
              <meshBasicMaterial
                color={accentColor}
                transparent
                opacity={0.82 * eff}
                depthWrite={false}
                side={THREE.DoubleSide}
              />
            </mesh>
          );
        })}
      </group>
      <mesh position={[0, 0, 0.004]} rotation={[0, 0, Math.PI / 4]}>
        <planeGeometry args={[radius * 0.82, 0.022]} />
        <meshBasicMaterial
          color={P.orangeBright}
          transparent
          opacity={0.78 * eff}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh position={[0, 0, 0.004]} rotation={[0, 0, -Math.PI / 4]}>
        <planeGeometry args={[radius * 0.82, 0.022]} />
        <meshBasicMaterial
          color={P.orangeBright}
          transparent
          opacity={0.78 * eff}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
};
