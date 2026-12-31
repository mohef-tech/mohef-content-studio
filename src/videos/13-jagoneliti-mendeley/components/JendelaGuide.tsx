import React from 'react';
import { Easing, Img, interpolate, staticFile, useCurrentFrame } from 'remotion';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

export const JendelaGuide: React.FC = () => {
  const frame = useCurrentFrame();

  const posX = (() => {
    if (frame < 28) return 96;
    if (frame < 48) {
      return interpolate(frame, [28, 48], [96, 640], {
        ...clamp,
        easing: Easing.inOut(Easing.cubic),
      });
    }
    if (frame < 92) return 640;
    if (frame < 112) {
      return interpolate(frame, [92, 112], [640, 96], {
        ...clamp,
        easing: Easing.inOut(Easing.cubic),
      });
    }
    if (frame < 164) return 96;
    if (frame < 190) {
      return interpolate(frame, [164, 190], [96, 640], {
        ...clamp,
        easing: Easing.inOut(Easing.cubic),
      });
    }
    return 640;
  })();

  const flipX = (() => {
    if (frame < 34) return 1;
    if (frame < 42) {
      return interpolate(frame, [34, 42], [1, -1], {
        ...clamp,
        easing: Easing.inOut(Easing.sin),
      });
    }
    if (frame < 98) return -1;
    if (frame < 106) {
      return interpolate(frame, [98, 106], [-1, 1], {
        ...clamp,
        easing: Easing.inOut(Easing.sin),
      });
    }
    if (frame < 172) return 1;
    if (frame < 182) {
      return interpolate(frame, [172, 182], [1, -1], {
        ...clamp,
        easing: Easing.inOut(Easing.sin),
      });
    }
    return -1;
  })();

  const bobY = Math.sin(frame * 0.16) * 6;
  const swayDeg = Math.sin(frame * 0.11) * 2.2;

  return (
    <div
      style={{
        position: 'absolute',
        left: posX,
        top: 1292,
        width: 224,
        height: 224,
        pointerEvents: 'none',
        zIndex: 85,
        transform: `translate3d(0, ${bobY.toFixed(2)}px, 0) scaleX(${flipX.toFixed(3)}) rotate(${swayDeg.toFixed(2)}deg)`,
        transformOrigin: '50% 85%',
        filter: 'drop-shadow(0 10px 18px rgba(16, 40, 44, 0.22))',
      }}
    >
      <Img
        src={staticFile('brand/jendela-avatar-alpha.webp')}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'contain',
          display: 'block',
        }}
      />
    </div>
  );
};
