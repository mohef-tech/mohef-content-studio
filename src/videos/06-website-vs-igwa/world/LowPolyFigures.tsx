import React, { useMemo } from 'react';
import {
  createCurvedTube,
  createRoundedBox,
  createSmoothLathe,
  createSoftLimb,
} from './lowPolyGeo';
import { SHOP_PALETTE as P } from './palette';
import { SoftFloorShadow } from './ShopFurniture';

type V3 = [number, number, number];

const SoftMat: React.FC<{ color: string; roughness?: number }> = ({
  color,
  roughness = 0.72,
}) => <meshStandardMaterial color={color} roughness={roughness} />;

export interface FigurePose {
  leftHipX?: number;
  rightHipX?: number;
  leftKneeX?: number;
  rightKneeX?: number;
  leftShoulderX?: number;
  leftShoulderZ?: number;
  leftElbowX?: number;
  leftElbowZ?: number;
  rightShoulderX?: number;
  rightShoulderZ?: number;
  rightElbowX?: number;
  rightElbowZ?: number;
  torsoTwistY?: number;
  torsoLeanX?: number;
  headTiltX?: number;
  headTiltY?: number;
  headTiltZ?: number;
  bobY?: number;
}

export interface CozyPersonProps {
  position: V3;
  rotationY: number;
  shirtColor: string;
  pantsColor: string;
  hairColor: string;
  variant: 'shopkeeper' | 'customer';
  pose: FigurePose;
  leftHand?: React.ReactNode;
  rightHand?: React.ReactNode;
  hideTote?: boolean;
  expression?: 'neutral' | 'panic' | 'smile';
}

export const CozyPerson: React.FC<CozyPersonProps> = ({
  position,
  rotationY,
  shirtColor,
  pantsColor,
  hairColor,
  variant,
  pose,
  leftHand,
  rightHand,
  hideTote = false,
  expression = 'neutral',
}) => {
  const geo = useMemo(() => {
    const pelvis = createSmoothLathe(
      [
        [0.001, 0],
        [0.145, 0.02],
        [0.175, 0.09],
        [0.165, 0.18],
        [0.001, 0.19],
      ],
      18
    );
    const torso = createSmoothLathe(
      [
        [0.001, 0],
        [0.155, 0.02],
        [0.195, 0.16],
        [0.215, 0.34],
        [0.195, 0.46],
        [0.115, 0.53],
        [0.001, 0.54],
      ],
      18
    );
    const collar = createSmoothLathe(
      [
        [0.072, 0],
        [0.125, 0.02],
        [0.12, 0.065],
        [0.072, 0.072],
      ],
      16
    );
    const neck = createSmoothLathe(
      [
        [0.064, 0],
        [0.058, 0.10],
        [0.056, 0.14],
      ],
      14
    );
    const head = createSmoothLathe(
      [
        [0.001, -0.155],
        [0.088, -0.135],
        [0.142, -0.06],
        [0.158, 0.02],
        [0.146, 0.11],
        [0.095, 0.165],
        [0.001, 0.182],
      ],
      20
    );

    const upperLeg = createSoftLimb(0.084, 0.070, 0.25, 14);
    const lowerLeg = createSoftLimb(0.068, 0.056, 0.25, 14);
    const shoe = createRoundedBox(0.135, 0.092, 0.235, 0.042, 4);
    const sole = createRoundedBox(0.142, 0.028, 0.242, 0.012, 3);

    const upperArm = createSoftLimb(0.064, 0.056, 0.19, 14);
    const forearm = createSoftLimb(0.054, 0.046, 0.18, 14);

    const apronBib = createRoundedBox(0.24, 0.26, 0.042, 0.02, 4);
    const apronStrapL = createCurvedTube(
      [
        [0.09, 0.45, 0.14],
        [0.10, 0.62, 0.06],
        [0.08, 0.56, -0.12],
      ],
      0.016,
      12,
      8
    );
    const apronStrapR = createCurvedTube(
      [
        [-0.09, 0.45, 0.14],
        [-0.10, 0.62, 0.06],
        [-0.08, 0.56, -0.12],
      ],
      0.016,
      12,
      8
    );
    const apronSkirt = createSmoothLathe(
      [
        [0.215, 0],
        [0.205, 0.18],
        [0.175, 0.34],
      ],
      18
    );
    const apronPocket = createRoundedBox(0.16, 0.11, 0.042, 0.02, 4);

    const toteBody = createRoundedBox(0.28, 0.28, 0.14, 0.048, 4);
    const toteStripe = createRoundedBox(0.286, 0.062, 0.146, 0.016, 3);
    const toteHandle = createCurvedTube(
      [
        [-0.085, 0.12, 0],
        [-0.065, 0.23, 0],
        [0, 0.26, 0],
        [0.065, 0.23, 0],
        [0.085, 0.12, 0],
      ],
      0.015,
      16,
      8
    );

    return {
      pelvis,
      torso,
      collar,
      neck,
      head,
      upperLeg,
      lowerLeg,
      shoe,
      sole,
      upperArm,
      forearm,
      apronBib,
      apronStrapL,
      apronStrapR,
      apronSkirt,
      apronPocket,
      toteBody,
      toteStripe,
      toteHandle,
    };
  }, []);

  const bobY = pose.bobY ?? 0;

  return (
    <group>
      <SoftFloorShadow
        position={[position[0], position[1], position[2]]}
        scaleX={0.86}
        scaleZ={0.86}
        opacity={0.34}
      />

      <group
        position={[position[0], position[1] + bobY, position[2]]}
        rotation={[0, rotationY, 0]}
      >
        <group position={[0.095, 0.75, 0]} rotation={[pose.leftHipX ?? 0, 0, 0]}>
          <mesh geometry={geo.upperLeg} position={[0, -0.17, 0]} castShadow>
            <SoftMat color={pantsColor} />
          </mesh>
          <group position={[0, -0.34, 0]} rotation={[pose.leftKneeX ?? 0, 0, 0]}>
            <mesh geometry={geo.lowerLeg} position={[0, -0.17, 0]} castShadow>
              <SoftMat color={pantsColor} />
            </mesh>
            <mesh geometry={geo.shoe} position={[0, -0.355, 0.04]} castShadow>
              <SoftMat color={variant === 'shopkeeper' ? P.oakDark : P.oakMid} roughness={0.68} />
            </mesh>
            <mesh geometry={geo.sole} position={[0, -0.395, 0.04]}>
              <SoftMat color={P.creamLight} roughness={0.82} />
            </mesh>
          </group>
        </group>
        <group position={[-0.095, 0.75, 0]} rotation={[pose.rightHipX ?? 0, 0, 0]}>
          <mesh geometry={geo.upperLeg} position={[0, -0.17, 0]} castShadow>
            <SoftMat color={pantsColor} />
          </mesh>
          <group position={[0, -0.34, 0]} rotation={[pose.rightKneeX ?? 0, 0, 0]}>
            <mesh geometry={geo.lowerLeg} position={[0, -0.17, 0]} castShadow>
              <SoftMat color={pantsColor} />
            </mesh>
            <mesh geometry={geo.shoe} position={[0, -0.355, 0.04]} castShadow>
              <SoftMat color={variant === 'shopkeeper' ? P.oakDark : P.oakMid} roughness={0.68} />
            </mesh>
            <mesh geometry={geo.sole} position={[0, -0.395, 0.04]}>
              <SoftMat color={P.creamLight} roughness={0.82} />
            </mesh>
          </group>
        </group>
        <group
          position={[0, 0.73, 0]}
          rotation={[pose.torsoLeanX ?? 0, pose.torsoTwistY ?? 0, 0]}
        >
          <mesh geometry={geo.pelvis} position={[0, -0.02, 0]} castShadow>
            <SoftMat color={pantsColor} />
          </mesh>
          <mesh geometry={geo.torso} position={[0, 0.11, 0]} scale={[1.08, 1, 0.88]} castShadow>
            <SoftMat color={shirtColor} />
          </mesh>
          <mesh geometry={geo.collar} position={[0, 0.62, 0]} castShadow>
            <SoftMat color={variant === 'shopkeeper' ? P.accent : P.creamLight} />
          </mesh>

          {variant === 'shopkeeper' && (
            <group>
              <mesh geometry={geo.apronBib} position={[0, 0.36, 0.165]} castShadow>
                <SoftMat color={P.slatePine} roughness={0.8} />
              </mesh>
              <mesh geometry={geo.apronStrapL} castShadow>
                <SoftMat color={P.slatePine} roughness={0.8} />
              </mesh>
              <mesh geometry={geo.apronStrapR} castShadow>
                <SoftMat color={P.slatePine} roughness={0.8} />
              </mesh>
              <mesh geometry={geo.apronSkirt} position={[0, -0.08, 0.02]} scale={[1.04, 1, 0.94]} castShadow>
                <SoftMat color={P.slatePine} roughness={0.8} />
              </mesh>
              <mesh geometry={geo.apronPocket} position={[0, 0.16, 0.21]} castShadow>
                <SoftMat color={P.accent} roughness={0.76} />
              </mesh>
            </group>
          )}
          <group
            position={[0.23, 0.54, 0]}
            rotation={[pose.leftShoulderX ?? 0, 0, pose.leftShoulderZ ?? 0.14]}
          >
            <mesh castShadow>
              <sphereGeometry args={[0.082, 14, 12]} />
              <SoftMat color={shirtColor} />
            </mesh>
            <mesh geometry={geo.upperArm} position={[0, -0.135, 0]} castShadow>
              <SoftMat color={shirtColor} />
            </mesh>
            <group
              position={[0, -0.255, 0]}
              rotation={[pose.leftElbowX ?? -0.14, 0, pose.leftElbowZ ?? 0]}
            >
              <mesh geometry={geo.forearm} position={[0, -0.12, 0]} castShadow>
                <SoftMat color={variant === 'shopkeeper' ? P.skinWarm : shirtColor} />
              </mesh>
              <mesh position={[0, -0.25, 0]} scale={[0.92, 1.08, 0.88]} castShadow>
                <sphereGeometry args={[0.056, 14, 12]} />
                <SoftMat color={P.skinWarm} roughness={0.68} />
              </mesh>
              {leftHand && <group position={[0, -0.27, 0.02]}>{leftHand}</group>}
            </group>
          </group>
          <group
            position={[-0.23, 0.54, 0]}
            rotation={[pose.rightShoulderX ?? 0, 0, pose.rightShoulderZ ?? -0.14]}
          >
            <mesh castShadow>
              <sphereGeometry args={[0.082, 14, 12]} />
              <SoftMat color={shirtColor} />
            </mesh>
            <mesh geometry={geo.upperArm} position={[0, -0.135, 0]} castShadow>
              <SoftMat color={shirtColor} />
            </mesh>
            <group
              position={[0, -0.255, 0]}
              rotation={[pose.rightElbowX ?? -0.14, 0, pose.rightElbowZ ?? 0]}
            >
              <mesh geometry={geo.forearm} position={[0, -0.12, 0]} castShadow>
                <SoftMat color={variant === 'shopkeeper' ? P.skinWarm : shirtColor} />
              </mesh>
              <mesh position={[0, -0.25, 0]} scale={[0.92, 1.08, 0.88]} castShadow>
                <sphereGeometry args={[0.056, 14, 12]} />
                <SoftMat color={P.skinWarm} roughness={0.68} />
              </mesh>

              {rightHand && <group position={[0, -0.27, 0.02]}>{rightHand}</group>}
              {variant === 'customer' && !hideTote && (
                <group position={[-0.03, -0.45, 0.02]} rotation={[0, Math.PI / 2, 0.06]}>
                  <mesh geometry={geo.toteBody} castShadow>
                    <SoftMat color={P.creamLight} roughness={0.82} />
                  </mesh>
                  <mesh geometry={geo.toteStripe} position={[0, -0.02, 0]} castShadow>
                    <SoftMat color={P.accent} roughness={0.78} />
                  </mesh>
                  <mesh geometry={geo.toteHandle} castShadow>
                    <SoftMat color={P.oakDark} roughness={0.74} />
                  </mesh>
                </group>
              )}
            </group>
          </group>
          <mesh geometry={geo.neck} position={[0, 0.64, 0]} castShadow>
            <SoftMat color={P.skinWarm} roughness={0.7} />
          </mesh>
          <group
            position={[0, 0.87, 0.01]}
            rotation={[pose.headTiltX ?? 0, pose.headTiltY ?? 0, pose.headTiltZ ?? 0]}
          >
            <mesh geometry={geo.head} castShadow>
              <SoftMat color={P.skinWarm} roughness={0.68} />
            </mesh>
            <mesh position={[-0.155, 0.0, -0.01]} scale={[0.6, 1, 0.8]} castShadow>
              <sphereGeometry args={[0.034, 12, 10]} />
              <SoftMat color={P.skinWarm} roughness={0.7} />
            </mesh>
            <mesh position={[0.155, 0.0, -0.01]} scale={[0.6, 1, 0.8]} castShadow>
              <sphereGeometry args={[0.034, 12, 10]} />
              <SoftMat color={P.skinWarm} roughness={0.7} />
            </mesh>
            <mesh position={[0, -0.012, 0.156]} scale={[0.9, 0.8, 1]}>
              <sphereGeometry args={[0.024, 12, 10]} />
              <SoftMat color={P.skinWarm} roughness={0.68} />
            </mesh>
            <mesh position={[-0.054, 0.024, 0.144]}>
              <sphereGeometry args={[0.019, 12, 10]} />
              <SoftMat color={P.slatePine} roughness={0.25} />
            </mesh>
            <mesh position={[0.054, 0.024, 0.144]}>
              <sphereGeometry args={[0.019, 12, 10]} />
              <SoftMat color={P.slatePine} roughness={0.25} />
            </mesh>
            <mesh position={[-0.088, -0.026, 0.125]} scale={[1.2, 0.7, 0.5]}>
              <sphereGeometry args={[0.024, 10, 10]} />
              <SoftMat color={P.skinBlush} roughness={0.85} />
            </mesh>
            <mesh position={[0.088, -0.026, 0.125]} scale={[1.2, 0.7, 0.5]}>
              <sphereGeometry args={[0.024, 10, 10]} />
              <SoftMat color={P.skinBlush} roughness={0.85} />
            </mesh>
            {expression === 'panic' && (
              <group>
                <mesh position={[-0.056, 0.068, 0.145]} rotation={[0, 0, -0.38]}>
                  <boxGeometry args={[0.046, 0.013, 0.014]} />
                  <SoftMat color={hairColor} />
                </mesh>
                <mesh position={[0.056, 0.068, 0.145]} rotation={[0, 0, 0.38]}>
                  <boxGeometry args={[0.046, 0.013, 0.014]} />
                  <SoftMat color={hairColor} />
                </mesh>
                <mesh position={[0, -0.072, 0.146]} scale={[1.25, 0.9, 0.65]}>
                  <sphereGeometry args={[0.024, 12, 10]} />
                  <SoftMat color={P.slatePine} roughness={0.5} />
                </mesh>
              </group>
            )}
            {expression === 'smile' && (
              <group>
                <mesh position={[-0.054, 0.06, 0.146]} rotation={[0, 0, 0.18]}>
                  <boxGeometry args={[0.042, 0.011, 0.012]} />
                  <SoftMat color={hairColor} />
                </mesh>
                <mesh position={[0.054, 0.06, 0.146]} rotation={[0, 0, -0.18]}>
                  <boxGeometry args={[0.042, 0.011, 0.012]} />
                  <SoftMat color={hairColor} />
                </mesh>
                <mesh position={[0, -0.058, 0.145]} rotation={[0.1, 0, Math.PI]}>
                  <torusGeometry args={[0.032, 0.009, 8, 14, Math.PI * 0.85]} />
                  <SoftMat color={P.accent} roughness={0.5} />
                </mesh>
              </group>
            )}
            <mesh position={[0, 0.068, -0.035]} scale={[1.05, 0.94, 1.06]} castShadow>
              <sphereGeometry args={[0.165, 18, 14]} />
              <SoftMat color={hairColor} roughness={0.82} />
            </mesh>
            <mesh position={[-0.065, 0.128, 0.07]} scale={[1.15, 0.65, 0.85]} rotation={[0.18, -0.2, 0.25]} castShadow>
              <sphereGeometry args={[0.085, 14, 12]} />
              <SoftMat color={hairColor} roughness={0.82} />
            </mesh>
            <mesh position={[0.065, 0.125, 0.072]} scale={[1.1, 0.62, 0.85]} rotation={[0.18, 0.2, -0.22]} castShadow>
              <sphereGeometry args={[0.082, 14, 12]} />
              <SoftMat color={hairColor} roughness={0.82} />
            </mesh>
            {variant === 'shopkeeper' ? (
              <mesh position={[0, 0.175, -0.135]} castShadow>
                <sphereGeometry args={[0.082, 14, 12]} />
                <SoftMat color={hairColor} roughness={0.82} />
              </mesh>
            ) : (
              <mesh position={[0, 0.155, 0.02]} scale={[1.2, 0.65, 1.08]} castShadow>
                <sphereGeometry args={[0.115, 16, 12]} />
                <SoftMat color={hairColor} roughness={0.82} />
              </mesh>
            )}
          </group>
        </group>
      </group>
    </group>
  );
};

