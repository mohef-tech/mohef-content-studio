import React, { useMemo } from 'react';
import * as THREE from 'three';
import { CCTV_PALETTE as P } from '../timeline';

function makeWalnutFloorTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#382519';
  ctx.fillRect(0, 0, 512, 512);

  for (let y = 0; y < 512; y += 64) {
    ctx.fillStyle = y % 128 === 0 ? '#3E2A1C' : '#332116';
    ctx.fillRect(0, y, 512, 62);
    ctx.fillStyle = '#24160E';
    ctx.fillRect(0, y + 62, 512, 2);
  }
  ctx.globalAlpha = 0.14;
  ctx.fillStyle = '#6A4A35';
  for (let i = 0; i < 42; i++) {
    ctx.fillRect(0, (i * 19) % 512, 512, 1);
  }
  ctx.globalAlpha = 1;

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  return tex;
}

function makeNightWindowTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 768;
  const ctx = c.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, 768);
  grad.addColorStop(0.0, '#040915');
  grad.addColorStop(0.45, '#09152B');
  grad.addColorStop(0.82, '#102242');
  grad.addColorStop(1.0, '#162D52');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 768);

  // Soft crescent moon & glow
  const moonGlow = ctx.createRadialGradient(360, 150, 8, 360, 150, 140);
  moonGlow.addColorStop(0, 'rgba(186, 230, 253, 0.55)');
  moonGlow.addColorStop(0.4, 'rgba(96, 165, 250, 0.16)');
  moonGlow.addColorStop(1, 'rgba(9, 21, 43, 0)');
  ctx.fillStyle = moonGlow;
  ctx.fillRect(180, 0, 332, 320);

  ctx.fillStyle = '#E0F2FE';
  ctx.beginPath();
  ctx.arc(360, 150, 24, 0, Math.PI * 2);
  ctx.fill();

  // Subtle stars
  let s = 411;
  const rand = () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
  ctx.fillStyle = '#E2E8F0';
  for (let i = 0; i < 42; i++) {
    const x = rand() * 512;
    const y = rand() * 440;
    ctx.globalAlpha = 0.25 + rand() * 0.55;
    ctx.fillRect(x, y, 2.5, 2.5);
  }
  ctx.globalAlpha = 1;

  // Distant residential roofline silhouette outside window
  ctx.fillStyle = '#071021';
  ctx.beginPath();
  ctx.moveTo(0, 768);
  ctx.lineTo(0, 590);
  ctx.lineTo(95, 560);
  ctx.lineTo(180, 595);
  ctx.lineTo(285, 540);
  ctx.lineTo(395, 585);
  ctx.lineTo(512, 555);
  ctx.lineTo(512, 768);
  ctx.closePath();
  ctx.fill();

  // Warm distant window lights
  ctx.fillStyle = 'rgba(253, 211, 132, 0.45)';
  ctx.fillRect(58, 625, 16, 22);
  ctx.fillRect(262, 608, 14, 18);
  ctx.fillRect(422, 635, 18, 22);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export const HomeNightWorld3D: React.FC = () => {
  const floorTex = useMemo(() => makeWalnutFloorTexture(), []);
  const windowTex = useMemo(() => makeNightWindowTexture(), []);

  return (
    <group>
      <color attach="background" args={['#0B111E']} />

      {/* Soft calm night home ambient lighting */}
      <hemisphereLight args={['#3B5278', '#1E1510', 0.46]} />

      {/* Cool moonlight from window on the left */}
      <directionalLight position={[-4.5, 4.2, -3.5]} intensity={0.42} color="#7BA6DE" />

      {/* Warm table lamp key light on the right */}
      <pointLight
        position={[0.88, 1.38, -1.75]}
        intensity={4.2}
        distance={7.5}
        decay={1.5}
        color="#FFB870"
        castShadow
      />

      {/* Soft warm fill toward the foreground hand/phone */}
      <pointLight
        position={[0.4, 1.65, 1.5]}
        intensity={1.35}
        distance={5.5}
        decay={1.6}
        color="#FFE0BA"
      />
      <pointLight
        position={[-0.6, 1.5, 1.4]}
        intensity={0.58}
        distance={5}
        decay={1.6}
        color="#8AB4E8"
      />

      {/* Wooden room floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -0.5]} receiveShadow>
        <planeGeometry args={[9.5, 8.5]} />
        <meshStandardMaterial map={floorTex} roughness={0.68} metalness={0.05} />
      </mesh>

      {/* Cozy area rug */}
      <mesh position={[0.1, 0.008, -1.35]} receiveShadow>
        <boxGeometry args={[3.4, 0.016, 2.5]} />
        <meshStandardMaterial color="#273144" roughness={0.94} />
      </mesh>

      {/* Room ceiling */}
      <mesh position={[0, 3.25, -0.5]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[9.5, 8.5]} />
        <meshStandardMaterial color="#161D2C" roughness={0.92} />
      </mesh>

      {/* Back wall + wainscot molding */}
      <mesh position={[0, 1.62, -3.2]} receiveShadow>
        <planeGeometry args={[9.5, 3.25]} />
        <meshStandardMaterial color="#1E2738" roughness={0.86} />
      </mesh>
      <mesh position={[0, 0.45, -3.18]} receiveShadow>
        <boxGeometry args={[9.5, 0.9, 0.04]} />
        <meshStandardMaterial color="#151D2B" roughness={0.78} />
      </mesh>
      <mesh position={[0, 0.92, -3.16]}>
        <boxGeometry args={[9.5, 0.045, 0.06]} />
        <meshStandardMaterial color="#3B2B22" roughness={0.64} />
      </mesh>

      {/* Left & right room walls */}
      <mesh position={[-4.2, 1.62, -0.5]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[8.5, 3.25]} />
        <meshStandardMaterial color="#1A2232" roughness={0.88} />
      </mesh>
      <mesh position={[4.2, 1.62, -0.5]} rotation={[0, -Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[8.5, 3.25]} />
        <meshStandardMaterial color="#1C2536" roughness={0.88} />
      </mesh>

      {/* Calm night window on left-back wall */}
      <group position={[-0.64, 1.88, -3.16]}>
        <mesh>
          <boxGeometry args={[1.38, 1.72, 0.07]} />
          <meshStandardMaterial color="#2E221B" roughness={0.62} />
        </mesh>
        <mesh position={[0, 0, 0.025]}>
          <planeGeometry args={[1.22, 1.56]} />
          <meshStandardMaterial
            map={windowTex}
            emissiveMap={windowTex}
            emissive="#FFFFFF"
            emissiveIntensity={0.68}
            roughness={0.22}
          />
        </mesh>
        {/* Window mullions */}
        <mesh position={[0, 0, 0.042]}>
          <boxGeometry args={[0.045, 1.58, 0.03]} />
          <meshStandardMaterial color="#2B1F19" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.1, 0.042]}>
          <boxGeometry args={[1.24, 0.045, 0.03]} />
          <meshStandardMaterial color="#2B1F19" roughness={0.6} />
        </mesh>
        {/* Subtle curtain panels */}
        {[-0.78, 0.78].map((cx) => (
          <mesh key={cx} position={[cx, -0.15, 0.08]} castShadow>
            <boxGeometry args={[0.26, 2.2, 0.08]} />
            <meshStandardMaterial color="#2A3447" roughness={0.9} />
          </mesh>
        ))}
      </group>

      {/* Framed wall art on right-back wall */}
      <group position={[0.72, 2.02, -3.16]}>
        <mesh castShadow>
          <boxGeometry args={[0.76, 0.56, 0.035]} />
          <meshStandardMaterial color="#3B2B20" roughness={0.58} />
        </mesh>
        <mesh position={[0, 0, 0.02]}>
          <planeGeometry args={[0.66, 0.46]} />
          <meshStandardMaterial color="#E6DDD0" roughness={0.85} />
        </mesh>
        <mesh position={[0, -0.02, 0.024]}>
          <circleGeometry args={[0.13, 24]} />
          <meshStandardMaterial color="#C87E56" roughness={0.78} />
        </mesh>
      </group>

      {/* Cozy sofa / armchair on the right */}
      <group position={[0.25, 0, -2.18]} rotation={[0, -0.22, 0]}>
        <mesh position={[0, 0.24, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.42, 0.34, 0.82]} />
          <meshStandardMaterial color="#2B364B" roughness={0.88} />
        </mesh>
        <mesh position={[0, 0.44, 0.04]} castShadow receiveShadow>
          <boxGeometry args={[1.28, 0.14, 0.74]} />
          <meshStandardMaterial color="#334059" roughness={0.88} />
        </mesh>
        <mesh position={[0, 0.66, -0.32]} castShadow receiveShadow>
          <boxGeometry args={[1.42, 0.56, 0.2]} />
          <meshStandardMaterial color="#2B364B" roughness={0.88} />
        </mesh>
        {[-0.64, 0.64].map((ax) => (
          <mesh key={ax} position={[ax, 0.48, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.16, 0.38, 0.82]} />
            <meshStandardMaterial color="#252F42" roughness={0.88} />
          </mesh>
        ))}
        {/* Warm throw pillow */}
        <mesh position={[-0.36, 0.62, -0.14]} rotation={[0.18, 0.24, 0.12]} castShadow>
          <boxGeometry args={[0.32, 0.3, 0.12]} />
          <meshStandardMaterial color="#B86B49" roughness={0.9} />
        </mesh>
      </group>

      {/* Wooden side table + glowing warm table lamp */}
      <group position={[0.92, 0, -1.78]}>
        <mesh position={[0, 0.62, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.32, 0.32, 0.045, 24]} />
          <meshStandardMaterial color="#5A3D2B" roughness={0.55} />
        </mesh>
        <mesh position={[0, 0.31, 0]} castShadow>
          <cylinderGeometry args={[0.045, 0.06, 0.62, 14]} />
          <meshStandardMaterial color="#2B221D" roughness={0.5} metalness={0.3} />
        </mesh>
        <mesh position={[0, 0.02, 0]} receiveShadow>
          <cylinderGeometry args={[0.2, 0.22, 0.04, 20]} />
          <meshStandardMaterial color="#2B221D" roughness={0.5} metalness={0.3} />
        </mesh>

        {/* Table lamp base + warm shade */}
        <mesh position={[-0.04, 0.76, -0.02]} castShadow>
          <cylinderGeometry args={[0.055, 0.075, 0.22, 16]} />
          <meshStandardMaterial color="#C89B6E" roughness={0.4} metalness={0.45} />
        </mesh>
        <mesh position={[-0.04, 0.99, -0.02]}>
          <cylinderGeometry args={[0.14, 0.21, 0.26, 22]} />
          <meshStandardMaterial
            color="#FFE4BC"
            emissive="#FFB263"
            emissiveIntensity={1.45}
            roughness={0.62}
          />
        </mesh>

        {/* Ceramic mug */}
        <mesh position={[0.14, 0.69, 0.1]} castShadow>
          <cylinderGeometry args={[0.042, 0.038, 0.09, 14]} />
          <meshStandardMaterial color={P.creamLight} roughness={0.42} />
        </mesh>
      </group>

      {/* Indoor plant on left */}
      <group position={[-0.92, 0, -2.38]}>
        <mesh position={[0, 0.22, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.18, 0.14, 0.44, 16]} />
          <meshStandardMaterial color="#D6CFC4" roughness={0.78} />
        </mesh>
        <mesh position={[0, 0.62, 0]} castShadow>
          <dodecahedronGeometry args={[0.26, 1]} />
          <meshStandardMaterial color="#2F5942" roughness={0.85} />
        </mesh>
        <mesh position={[0.12, 0.76, 0.06]} castShadow>
          <dodecahedronGeometry args={[0.18, 1]} />
          <meshStandardMaterial color="#3B6B50" roughness={0.85} />
        </mesh>
      </group>
    </group>
  );
};
