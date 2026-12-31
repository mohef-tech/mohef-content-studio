import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import {
  makeRoundedBodyGeo,
  makeRoundedPlaneGeo,
} from '../../09-cctv/components/ForegroundPhone3D';
import { PhoneHand3D } from '../../09-cctv/components/PhoneHand3D';

interface FingerJointSpec {
  basePos: [number, number, number];
  baseRot: [number, number, number];
  lengths: [number, number, number];
  radii: [number, number, number];
  curls: [number, number, number];
}

const SKIN_COLOR = '#D6A180';
const NAIL_COLOR = '#ECC8B4';
const SLEEVE_COLOR = '#16263F';

/** Articulated 3-segment 3D finger with spherical joints and subtle fingernail. */
const ArticulatedFinger: React.FC<FingerJointSpec> = ({
  basePos,
  baseRot,
  lengths,
  radii,
  curls,
}) => {
  const [l1, l2, l3] = lengths;
  const [r1, r2, r3] = radii;
  const [c1, c2, c3] = curls;

  return (
    <group position={basePos} rotation={baseRot}>
      <mesh castShadow>
        <sphereGeometry args={[r1 * 1.04, 12, 12]} />
        <meshStandardMaterial color={SKIN_COLOR} roughness={0.64} metalness={0.02} />
      </mesh>
      <group rotation={[c1, 0, 0]}>
        <mesh position={[0, l1 * 0.5, 0]} castShadow>
          <cylinderGeometry args={[r2, r1, l1, 14]} />
          <meshStandardMaterial color={SKIN_COLOR} roughness={0.64} metalness={0.02} />
        </mesh>
        <group position={[0, l1, 0]}>
          <mesh castShadow>
            <sphereGeometry args={[r2 * 1.02, 12, 12]} />
            <meshStandardMaterial color={SKIN_COLOR} roughness={0.64} metalness={0.02} />
          </mesh>
          <group rotation={[c2, 0, 0]}>
            <mesh position={[0, l2 * 0.5, 0]} castShadow>
              <cylinderGeometry args={[r3, r2, l2, 14]} />
              <meshStandardMaterial color={SKIN_COLOR} roughness={0.64} metalness={0.02} />
            </mesh>
            <group position={[0, l2, 0]}>
              <mesh castShadow>
                <sphereGeometry args={[r3 * 1.02, 12, 12]} />
                <meshStandardMaterial color={SKIN_COLOR} roughness={0.64} metalness={0.02} />
              </mesh>
              <group rotation={[c3, 0, 0]}>
                <mesh position={[0, l3 * 0.48, 0]} castShadow>
                  <cylinderGeometry args={[r3 * 0.82, r3, l3 * 0.92, 14]} />
                  <meshStandardMaterial color={SKIN_COLOR} roughness={0.62} metalness={0.02} />
                </mesh>
                <mesh position={[0, l3 * 0.92, 0]} castShadow>
                  <sphereGeometry args={[r3 * 0.82, 12, 12]} />
                  <meshStandardMaterial color={SKIN_COLOR} roughness={0.62} metalness={0.02} />
                </mesh>
                <mesh position={[0, l3 * 0.72, r3 * 0.74]} rotation={[-0.08, 0, 0]}>
                  <boxGeometry args={[r3 * 1.12, l3 * 0.42, r3 * 0.24]} />
                  <meshStandardMaterial color={NAIL_COLOR} roughness={0.38} metalness={0.04} />
                </mesh>
              </group>
            </group>
          </group>
        </group>
      </group>
    </group>
  );
};

export interface PovHandRemote3DProps {
  visible: boolean;
  thumbPress: number;
  irGlow: number;
}

/** Natural right-hand POV grip holding a sleek TV remote with articulated thumb press. */
export const PovHandRemote3D: React.FC<PovHandRemote3DProps> = ({
  visible,
  thumbPress,
  irGlow,
}) => {
  const menuTexture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 160;
    canvas.height = 72;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#EA580C';
    ctx.fillRect(0, 0, 160, 72);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 32px Poppins, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('MENU', 80, 38);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);

  useEffect(() => {
    return () => {
      menuTexture.dispose();
    };
  }, [menuTexture]);

  if (!visible) return null;

  const buttonSink = thumbPress * 0.0022;
  const thumbC1 = -0.18 - thumbPress * 0.18;
  const thumbC2 = -0.22 - thumbPress * 0.18;
  const thumbC3 = -0.12 - thumbPress * 0.08;

  return (
    <group>
      {/* Sleek Dark TV Remote */}
      <group>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.046, 0.168, 0.017]} />
          <meshStandardMaterial color="#181F2C" roughness={0.38} metalness={0.22} />
        </mesh>
        <mesh position={[0, 0, -0.001]}>
          <boxGeometry args={[0.049, 0.171, 0.011]} />
          <meshStandardMaterial color="#334155" roughness={0.3} metalness={0.62} />
        </mesh>
        {/* Top IR Emitter window */}
        <mesh position={[0, 0.085, 0.001]}>
          <sphereGeometry args={[0.0045, 12, 12]} />
          <meshBasicMaterial
            color={irGlow > 0.1 ? '#FB7185' : '#3F121D'}
            toneMapped={false}
          />
        </mesh>
        {/* Power button */}
        <mesh position={[-0.012, 0.068, 0.0095]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.0045, 0.0045, 0.003, 14]} />
          <meshStandardMaterial color="#EF4444" roughness={0.35} />
        </mesh>
        {/* D-Pad ring */}
        <mesh position={[0, 0.036, 0.009]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.016, 0.016, 0.0025, 22]} />
          <meshStandardMaterial color="#273244" roughness={0.36} metalness={0.35} />
        </mesh>
        <mesh position={[0, 0.036, 0.0105]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.0065, 0.0065, 0.0025, 18]} />
          <meshStandardMaterial color="#0F172A" roughness={0.32} />
        </mesh>

        {/* Highlighted MENU Button directly under thumb */}
        <group position={[0, 0.006, 0.0098 - buttonSink]}>
          <mesh castShadow>
            <boxGeometry args={[0.025, 0.012, 0.0035]} />
            <meshStandardMaterial
              color="#F97316"
              emissive="#EA580C"
              emissiveIntensity={0.28 + thumbPress * 0.65}
              roughness={0.3}
            />
          </mesh>
          <mesh position={[0, 0, 0.0019]}>
            <planeGeometry args={[0.022, 0.01]} />
            <meshBasicMaterial map={menuTexture} toneMapped={false} />
          </mesh>
        </group>

        {/* Lower keypad tactile buttons */}
        {[-0.015, -0.029, -0.043, -0.057].map((by, row) =>
          [-0.012, 0, 0.012].map((bx, col) => (
            <mesh key={`${row}-${col}`} position={[bx, by, 0.009]}>
              <boxGeometry args={[0.0085, 0.0065, 0.002]} />
              <meshStandardMaterial color="#2D3748" roughness={0.42} />
            </mesh>
          ))
        )}
      </group>

      {/* POV Right Hand cradling the remote */}
      <group>
        {/* Palm behind right side of remote */}
        <mesh position={[0.022, -0.032, -0.022]} rotation={[0.08, -0.14, -0.08]} castShadow>
          <boxGeometry args={[0.056, 0.082, 0.024]} />
          <meshStandardMaterial color={SKIN_COLOR} roughness={0.65} metalness={0.02} />
        </mesh>
        {/* Wrist & Sleeve */}
        <mesh position={[0.042, -0.115, -0.032]} rotation={[0.14, 0, -0.22]} castShadow>
          <cylinderGeometry args={[0.027, 0.032, 0.11, 18]} />
          <meshStandardMaterial color={SKIN_COLOR} roughness={0.66} />
        </mesh>
        <mesh position={[0.064, -0.19, -0.044]} rotation={[0.14, 0, -0.22]} castShadow>
          <cylinderGeometry args={[0.038, 0.042, 0.12, 18]} />
          <meshStandardMaterial color={SLEEVE_COLOR} roughness={0.78} />
        </mesh>

        {/* Four fingers wrapping from back-right across back onto left edge */}
        {[
          { y: -0.002, len: [0.036, 0.022, 0.017] as [number, number, number], r: 0.0086 },
          { y: -0.021, len: [0.038, 0.023, 0.017] as [number, number, number], r: 0.0086 },
          { y: -0.04, len: [0.035, 0.021, 0.016] as [number, number, number], r: 0.0082 },
          { y: -0.058, len: [0.03, 0.018, 0.015] as [number, number, number], r: 0.0074 },
        ].map((f, idx) => (
          <ArticulatedFinger
            key={idx}
            basePos={[0.016, f.y, -0.015]}
            baseRot={[0, 0, Math.PI * 0.5]}
            lengths={f.len}
            radii={[f.r, f.r * 0.88, f.r * 0.78]}
            curls={[0.08, 1.15, 1.08]}
          />
        ))}

        {/* Articulated Thumb reaching from right side onto MENU button */}
        <ArticulatedFinger
          basePos={[0.026, -0.028, 0.011]}
          baseRot={[0.28, 0, 0.62]}
          lengths={[0.019, 0.015, 0.014]}
          radii={[0.0106, 0.0094, 0.0084]}
          curls={[thumbC1, thumbC2, thumbC3]}
        />
      </group>
    </group>
  );
};

export interface PovHandPhone3DProps {
  frame: number;
  phoneTexture: THREE.Texture;
  liveFeedTexture?: THREE.Texture;
  scannerOverlayTexture?: THREE.Texture;
  scannerMode?: boolean;
  showHand?: boolean;
}

/** Detailed rounded 3D smartphone with natural organic POV right-hand grip. */
export const PovHandPhone3D: React.FC<PovHandPhone3DProps> = ({
  frame,
  phoneTexture,
  liveFeedTexture,
  scannerOverlayTexture,
  scannerMode = false,
  showHand = true,
}) => {
  const bodyGeo = useMemo(() => makeRoundedBodyGeo(0.084, 0.168, 0.0085, 0.011), []);
  const bezelGeo = useMemo(() => makeRoundedPlaneGeo(0.081, 0.164, 0.0095), []);
  const screenGeo = useMemo(() => makeRoundedPlaneGeo(0.0765, 0.159, 0.0082), []);

  useEffect(() => {
    return () => {
      bodyGeo.dispose();
      bezelGeo.dispose();
      screenGeo.dispose();
    };
  }, [bodyGeo, bezelGeo, screenGeo]);

  return (
    <group>
      {/* Rounded Smartphone matching PhoneHand3D ergonomics (0.084m x 0.168m) */}
      <group>
        <mesh geometry={bodyGeo} castShadow receiveShadow>
          <meshStandardMaterial color="#1E2532" roughness={0.32} metalness={0.74} />
        </mesh>
        <mesh position={[0.0435, 0.022, 0]}>
          <boxGeometry args={[0.0022, 0.019, 0.0032]} />
          <meshStandardMaterial color="#64748B" roughness={0.3} metalness={0.82} />
        </mesh>
        <mesh position={[-0.0435, 0.032, 0]}>
          <boxGeometry args={[0.0022, 0.014, 0.0032]} />
          <meshStandardMaterial color="#64748B" roughness={0.3} metalness={0.82} />
        </mesh>
        <mesh position={[-0.0435, 0.012, 0]}>
          <boxGeometry args={[0.0022, 0.014, 0.0032]} />
          <meshStandardMaterial color="#64748B" roughness={0.3} metalness={0.82} />
        </mesh>
        <mesh geometry={bezelGeo} position={[0, 0, 0.0061]}>
          <meshStandardMaterial color="#090C12" roughness={0.22} metalness={0.2} />
        </mesh>

        {/* Tact-sharp OLED Display */}
        {scannerMode && liveFeedTexture ? (
          <>
            <mesh geometry={screenGeo} position={[0, 0, 0.0065]}>
              <meshBasicMaterial map={liveFeedTexture} />
            </mesh>
            {scannerOverlayTexture && (
              <mesh geometry={screenGeo} position={[0, 0, 0.0067]}>
                <meshBasicMaterial
                  map={scannerOverlayTexture}
                  transparent
                  toneMapped={false}
                  depthWrite={false}
                />
              </mesh>
            )}
          </>
        ) : (
          <mesh geometry={screenGeo} position={[0, 0, 0.0065]}>
            <meshBasicMaterial map={phoneTexture} toneMapped={false} />
          </mesh>
        )}

        {/* Top front camera pill */}
        <mesh position={[0, 0.0755, 0.0068]}>
          <boxGeometry args={[0.016, 0.0038, 0.0004]} />
          <meshStandardMaterial color="#020617" roughness={0.15} />
        </mesh>

        {/* Subtle contact shadow where fingers & thumb meet outer frame edge */}
        {showHand && (
          <>
            <mesh position={[-0.0412, 0.002, 0.00625]}>
              <planeGeometry args={[0.0055, 0.068]} />
              <meshBasicMaterial color="#050811" transparent opacity={0.26} depthWrite={false} />
            </mesh>
            <mesh position={[0.0408, 0.01, 0.00625]}>
              <planeGeometry args={[0.0048, 0.036]} />
              <meshBasicMaterial color="#050811" transparent opacity={0.24} depthWrite={false} />
            </mesh>
          </>
        )}
      </group>

      {showHand && (
        <PhoneHand3D
          frame={frame}
          restThumbTip={[0.0452, 0.02, 0.0105]}
          sleeveColor={SLEEVE_COLOR}
        />
      )}
    </group>
  );
};
