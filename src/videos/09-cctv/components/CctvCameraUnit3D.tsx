import React, { useMemo } from 'react';
import * as THREE from 'three';
import { Easing, interpolate } from 'remotion';
import { CCTV_PALETTE as P, Vec3 } from '../timeline';
import { makeSoftSpotGlowTexture } from '../textures';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

function makeConeBeamTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 512;
  const ctx = c.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0.0, 'rgba(165, 243, 252, 0.92)');
  grad.addColorStop(0.14, 'rgba(34, 211, 238, 0.62)');
  grad.addColorStop(0.48, 'rgba(6, 182, 212, 0.34)');
  grad.addColorStop(0.82, 'rgba(6, 182, 212, 0.14)');
  grad.addColorStop(1.0, 'rgba(6, 182, 212, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 512);

  ctx.strokeStyle = 'rgba(186, 230, 253, 0.22)';
  ctx.lineWidth = 2;
  for (let y = 36; y < 480; y += 54) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(256, y);
    ctx.stroke();
  }

  for (let x = 0; x < 256; x += 64) {
    const rayGrad = ctx.createLinearGradient(0, 0, 0, 512);
    rayGrad.addColorStop(0.0, 'rgba(224, 242, 254, 0.65)');
    rayGrad.addColorStop(0.75, 'rgba(34, 211, 238, 0.22)');
    rayGrad.addColorStop(1.0, 'rgba(34, 211, 238, 0.0)');
    ctx.fillStyle = rayGrad;
    ctx.fillRect(x, 0, 3, 512);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

function makeFloorCoverageTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(128, 128, 10, 128, 128, 122);
  grad.addColorStop(0.0, 'rgba(34, 211, 238, 0.44)');
  grad.addColorStop(0.55, 'rgba(6, 182, 212, 0.24)');
  grad.addColorStop(0.86, 'rgba(6, 182, 212, 0.09)');
  grad.addColorStop(1.0, 'rgba(6, 182, 212, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = 'rgba(103, 232, 249, 0.42)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(128, 128, 108, 0, Math.PI * 2);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function computeAimQuaternion(from: Vec3, to: Vec3): THREE.Quaternion {
  const dir = new THREE.Vector3(to[0] - from[0], to[1] - from[1], to[2] - from[2]).normalize();
  const up = new THREE.Vector3(0, 1, 0);
  const right = new THREE.Vector3().crossVectors(up, dir);
  if (right.lengthSq() < 0.0001) {
    right.set(1, 0, 0);
  } else {
    right.normalize();
  }
  const trueUp = new THREE.Vector3().crossVectors(dir, right).normalize();
  const mat = new THREE.Matrix4().makeBasis(right, trueUp, dir);
  return new THREE.Quaternion().setFromRotationMatrix(mat);
}

export interface CctvCameraUnit3DProps {
  mountPos: Vec3;
  baseTarget: Vec3;
  wallOffset: Vec3;
  frame: number;
  activateFrame: number;
  coneLength?: number;
  coneRadius?: number;
  sweepAngleRad?: number;
  sweepSpeed?: number;
  sweepPhase?: number;
  floorGlowRadius?: number;
  zoneLightIntensity?: number;
  floorY?: number;
  floorClampX?: [number, number];
  floorClampZ?: [number, number];
}

export const CctvCameraUnit3D: React.FC<CctvCameraUnit3DProps> = ({
  mountPos,
  baseTarget,
  wallOffset,
  frame,
  activateFrame,
  coneLength = 4.6,
  coneRadius = 2.05,
  sweepAngleRad = 0.16,
  sweepSpeed = 0.055,
  sweepPhase = 0,
  floorGlowRadius = 1.95,
  zoneLightIntensity = 1.65,
  floorY = 0.018,
  floorClampX = [-2.3, 2.3],
  floorClampZ = [-5.85, -0.25],
}) => {
  const coneTex = useMemo(() => makeConeBeamTexture(), []);
  const floorTex = useMemo(() => makeFloorCoverageTexture(), []);
  const haloTex = useMemo(
    () => makeSoftSpotGlowTexture('rgba(34, 211, 238, 0.85)', 'rgba(6, 182, 212, 0.22)'),
    []
  );

  const powerOn = interpolate(frame, [activateFrame, activateFrame + 10], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });

  const coneGrow = interpolate(frame, [activateFrame + 3, activateFrame + 24], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });

  const scanPulse = interpolate(frame, [activateFrame + 4, activateFrame + 30], [0, 1], clamp);
  const scanRingOpacity = Math.sin(scanPulse * Math.PI) * 0.72 * powerOn;

  const sweepBlend = interpolate(frame, [activateFrame + 8, activateFrame + 28], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.sin),
  });
  const sweepYaw = Math.sin((frame - activateFrame) * sweepSpeed + sweepPhase) * sweepAngleRad * sweepBlend;

  const dx = baseTarget[0] - mountPos[0];
  const dy = baseTarget[1] - mountPos[1];
  const dz = baseTarget[2] - mountPos[2];
  const cosY = Math.cos(sweepYaw);
  const sinY = Math.sin(sweepYaw);
  const sweptTarget: Vec3 = [
    mountPos[0] + dx * cosY - dz * sinY,
    mountPos[1] + dy,
    mountPos[2] + dx * sinY + dz * cosY,
  ];

  const aimQuat = computeAimQuaternion(mountPos, sweptTarget);

  const tFloor = dy < -0.05 ? (floorY - mountPos[1]) / dy : 1;
  const clampedT = Math.max(0.2, Math.min(1.15, tFloor));
  const floorHit: Vec3 = [
    Math.max(floorClampX[0], Math.min(floorClampX[1], mountPos[0] + (sweptTarget[0] - mountPos[0]) * clampedT)),
    floorY,
    Math.max(floorClampZ[0], Math.min(floorClampZ[1], mountPos[2] + (sweptTarget[2] - mountPos[2]) * clampedT)),
  ];

  const zoneLightPos: Vec3 = [
    mountPos[0] + (sweptTarget[0] - mountPos[0]) * 0.68,
    Math.max(0.95, mountPos[1] + (sweptTarget[1] - mountPos[1]) * 0.62),
    mountPos[2] + (sweptTarget[2] - mountPos[2]) * 0.68,
  ];

  const activeLen = Math.max(0.08, coneLength * coneGrow);
  const activeRad = Math.max(0.06, coneRadius * coneGrow);
  const lensOffsetZ = 0.16;

  return (
    <group>
      <group position={mountPos}>
        <mesh position={[0, wallOffset[1] * 0.5, 0]}>
          <cylinderGeometry args={[0.022, 0.026, Math.max(0.12, Math.abs(wallOffset[1])), 12]} />
          <meshStandardMaterial color={P.charcoal} roughness={0.44} metalness={0.55} />
        </mesh>
        <mesh position={[0, wallOffset[1], 0]}>
          <boxGeometry args={[0.16, 0.036, 0.16]} />
          <meshStandardMaterial color={P.navyDeep} roughness={0.48} metalness={0.45} />
        </mesh>
        <mesh>
          <sphereGeometry args={[0.046, 14, 12]} />
          <meshStandardMaterial color={P.charcoal} roughness={0.42} metalness={0.55} />
        </mesh>

        <group quaternion={aimQuat}>
          <mesh position={[0, 0, 0.08]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.068, 0.074, 0.21, 18]} />
            <meshStandardMaterial color={P.offWhite} roughness={0.44} metalness={0.1} />
          </mesh>
          <mesh position={[0, 0.036, 0.1]} castShadow>
            <boxGeometry args={[0.15, 0.055, 0.24]} />
            <meshStandardMaterial color={P.navyDeep} roughness={0.46} metalness={0.32} />
          </mesh>
          <mesh position={[0, 0, 0.04]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.072, 0.072, 0.018, 18]} />
            <meshStandardMaterial
              color={powerOn > 0.05 ? P.cyanBright : P.slateDark}
              emissive={P.cyanBright}
              emissiveIntensity={1.4 * powerOn}
              roughness={0.28}
            />
          </mesh>
          <mesh position={[0, 0, 0.185]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.056, 0.064, 0.028, 18]} />
            <meshStandardMaterial color={P.black} roughness={0.34} metalness={0.52} />
          </mesh>
          <mesh position={[0, 0, 0.196]}>
            <sphereGeometry args={[0.036, 16, 12]} />
            <meshStandardMaterial
              color="#0B2239"
              emissive={P.cyan}
              emissiveIntensity={0.45 * powerOn}
              roughness={0.12}
              metalness={0.72}
            />
          </mesh>
          <mesh position={[0, 0, 0.199]}>
            <ringGeometry args={[0.041, 0.051, 24]} />
            <meshStandardMaterial
              color={powerOn > 0.05 ? P.cyanBright : P.slateDark}
              emissive={P.cyanBright}
              emissiveIntensity={2.4 * powerOn}
              roughness={0.22}
              side={THREE.DoubleSide}
            />
          </mesh>
          <mesh position={[0.044, 0.038, 0.192]}>
            <sphereGeometry args={[0.0085, 10, 10]} />
            <meshStandardMaterial
              color={powerOn > 0.05 ? P.emeraldBright : P.slateDark}
              emissive={P.emeraldBright}
              emissiveIntensity={2.6 * powerOn}
            />
          </mesh>

          {powerOn > 0.01 && (
            <mesh position={[0, 0, 0.215]}>
              <planeGeometry args={[0.42, 0.42]} />
              <meshBasicMaterial
                map={haloTex}
                transparent
                opacity={0.75 * powerOn}
                blending={THREE.AdditiveBlending}
                depthWrite={false}
                side={THREE.DoubleSide}
              />
            </mesh>
          )}

          {coneGrow > 0.01 && (
            <group position={[0, 0, lensOffsetZ]}>
              <mesh
                position={[0, 0, activeLen / 2]}
                rotation={[-Math.PI / 2, 0, 0]}
              >
                <coneGeometry args={[activeRad, activeLen, 36, 1, true]} />
                <meshBasicMaterial
                  map={coneTex}
                  color={P.cyanBright}
                  transparent
                  opacity={0.34 * powerOn}
                  blending={THREE.AdditiveBlending}
                  depthWrite={false}
                  side={THREE.DoubleSide}
                />
              </mesh>

              <mesh
                position={[0, 0, activeLen * 0.46]}
                rotation={[-Math.PI / 2, 0, 0]}
              >
                <coneGeometry args={[activeRad * 0.62, activeLen * 0.92, 28, 1, true]} />
                <meshBasicMaterial
                  map={coneTex}
                  color="#67E8F9"
                  transparent
                  opacity={0.22 * powerOn}
                  blending={THREE.AdditiveBlending}
                  depthWrite={false}
                  side={THREE.DoubleSide}
                />
              </mesh>

              <mesh
                position={[0, 0, activeLen / 2]}
                rotation={[-Math.PI / 2, 0, 0]}
              >
                <coneGeometry args={[activeRad, activeLen, 32, 1, true]} />
                <meshBasicMaterial
                  map={coneTex}
                  color={P.cyan}
                  transparent
                  opacity={0.14 * powerOn}
                  depthWrite={false}
                  side={THREE.DoubleSide}
                />
              </mesh>

              {scanRingOpacity > 0.02 && (
                <mesh position={[0, 0, activeLen * scanPulse]}>
                  <ringGeometry
                    args={[
                      Math.max(0.05, activeRad * scanPulse * 0.92),
                      Math.max(0.08, activeRad * scanPulse),
                      36,
                    ]}
                  />
                  <meshBasicMaterial
                    color="#A5F3FC"
                    transparent
                    opacity={scanRingOpacity}
                    blending={THREE.AdditiveBlending}
                    depthWrite={false}
                    side={THREE.DoubleSide}
                  />
                </mesh>
              )}
            </group>
          )}
        </group>
      </group>

      {coneGrow > 0.05 && (
        <>
          <mesh position={floorHit} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[floorGlowRadius * 2 * coneGrow, floorGlowRadius * 2 * coneGrow]} />
            <meshBasicMaterial
              map={floorTex}
              transparent
              opacity={0.52 * powerOn}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
              side={THREE.DoubleSide}
            />
          </mesh>
          <pointLight
            position={zoneLightPos}
            intensity={zoneLightIntensity * powerOn}
            distance={6.2}
            decay={1.65}
            color="#9CEEFF"
          />
        </>
      )}
    </group>
  );
};
