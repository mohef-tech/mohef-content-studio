import React from 'react';
import { useCurrentFrame } from 'remotion';

const rnd = (i: number) => {
  const s = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
  return s - Math.floor(s);
};

const PRODUCT_COLORS = [
  '#D9483B', '#F2A541', '#3E7CB1', '#4CAF7A', '#E8D8B0', '#8E5BA6',
  '#F06E9C', '#2F9C95', '#F4D35E', '#C8553D', '#5B8E7D', '#EDEDED',
];

const BOARDS = [380, 590, 800, 1010, 1220];
const SHELF_LEFT = 170;
const SHELF_RIGHT = 900;

type Product = { x: number; w: number; h: number; type: number; color: string; seed: number };

const buildRow = (row: number): Product[] => {
  const items: Product[] = [];
  let x = SHELF_LEFT + 8;
  let i = 0;
  while (x < SHELF_RIGHT - 30) {
    const seed = row * 100 + i;
    const type = Math.floor(rnd(seed) * 5);
    const w = type === 1 ? 34 + rnd(seed + 1) * 14 : 44 + rnd(seed + 1) * 46;
    const h = 70 + rnd(seed + 2) * 85;
    if (x + w > SHELF_RIGHT - 8) break;
    items.push({ x, w, h, type, color: PRODUCT_COLORS[Math.floor(rnd(seed + 3) * PRODUCT_COLORS.length)], seed });
    x += w + 5 + rnd(seed + 4) * 8;
    i++;
  }
  return items;
};

const ROWS = BOARDS.map((_, r) => buildRow(r + 1));

const ProductShape: React.FC<{ p: Product; base: number }> = ({ p, base }) => {
  const top = base - p.h;
  const label = rnd(p.seed + 9) > 0.5 ? '#FFFFFF' : '#1E1E1E';
  switch (p.type) {
    case 1:
      return (
        <g>
          <rect x={p.x + p.w * 0.32} y={top} width={p.w * 0.36} height={p.h * 0.22} rx={4} fill="#2B2B2B" />
          <rect x={p.x} y={top + p.h * 0.18} width={p.w} height={p.h * 0.82} rx={p.w * 0.3} fill={p.color} />
          <rect x={p.x + 4} y={top + p.h * 0.48} width={p.w - 8} height={p.h * 0.22} fill={label} opacity={0.75} />
        </g>
      );
    case 2:
      return (
        <g>
          <rect x={p.x - 2} y={top} width={p.w + 4} height={14} rx={4} fill="#3A3A3A" />
          <rect x={p.x} y={top + 10} width={p.w} height={p.h - 10} rx={10} fill={p.color} opacity={0.92} />
          <rect x={p.x + 6} y={top + p.h * 0.4} width={p.w - 12} height={p.h * 0.28} rx={4} fill={label} opacity={0.7} />
        </g>
      );
    case 3:
      return (
        <g>
          <rect x={p.x} y={top + 6} width={p.w} height={p.h - 6} rx={6} fill={p.color} />
          <ellipse cx={p.x + p.w / 2} cy={top + 6} rx={p.w / 2} ry={6} fill="#D8D8D8" />
          <rect x={p.x} y={top + p.h * 0.35} width={p.w} height={p.h * 0.18} fill={label} opacity={0.55} />
        </g>
      );
    case 4:
      return (
        <g>
          <path
            d={`M${p.x} ${base} L${p.x + 3} ${top + 16} Q${p.x + p.w / 2} ${top - 6} ${p.x + p.w - 3} ${top + 16} L${p.x + p.w} ${base} Z`}
            fill={p.color}
          />
          <rect x={p.x + 8} y={top + p.h * 0.3} width={p.w - 16} height={p.h * 0.3} rx={6} fill={label} opacity={0.65} />
        </g>
      );
    default:
      return (
        <g>
          <rect x={p.x} y={top} width={p.w} height={p.h} rx={3} fill={p.color} />
          <rect x={p.x} y={top} width={p.w} height={10} fill="#FFFFFF" opacity={0.22} />
          <rect x={p.x + 6} y={top + p.h * 0.3} width={p.w - 12} height={p.h * 0.34} rx={3} fill={label} opacity={0.6} />
          <rect x={p.x + p.w - 8} y={top} width={8} height={p.h} fill="#000000" opacity={0.18} />
        </g>
      );
  }
};

const FridgeBottles: React.FC = () => {
  const rows = [470, 680, 890, 1100];
  return (
    <g>
      {rows.map((y, r) =>
        Array.from({ length: 6 }).map((_, i) => {
          const x = -160 + i * 52;
          const c = PRODUCT_COLORS[(r * 3 + i * 5) % PRODUCT_COLORS.length];
          return (
            <g key={`${r}-${i}`}>
              <rect x={x + 14} y={y - 150} width={14} height={30} rx={4} fill="#EDEDED" opacity={0.8} />
              <rect x={x + 4} y={y - 126} width={34} height={126} rx={12} fill={c} opacity={0.85} />
              <rect x={x + 4} y={y - 80} width={34} height={26} fill="#FFFFFF" opacity={0.55} />
            </g>
          );
        })
      )}
      {rows.map((y) => (
        <rect key={y} x={-200} y={y} width={395} height={8} fill="#E6F4FB" opacity={0.7} />
      ))}
    </g>
  );
};

export const ShopBackdrop: React.FC = () => {
  const frame = useCurrentFrame();
  const lampBreath = 0.92 + Math.sin(frame / 22) * 0.05;
  const passer = ((frame - 20) / 150) * 520;

  return (
    <svg
      viewBox="-200 -200 1480 2320"
      width={1480}
      height={2320}
      style={{ position: 'absolute', left: -200, top: -200 }}
    >
      <defs>
        <linearGradient id="cs-wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4A3426" />
          <stop offset="1" stopColor="#2E2019" />
        </linearGradient>
        <linearGradient id="cs-shelfback" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6B4B35" />
          <stop offset="1" stopColor="#4A3325" />
        </linearGradient>
        <linearGradient id="cs-window" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFF1D2" />
          <stop offset="0.6" stopColor="#F9D9A6" />
          <stop offset="1" stopColor="#D9B88A" />
        </linearGradient>
        <linearGradient id="cs-fridge" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#BFE8FA" />
          <stop offset="1" stopColor="#5DA6CC" />
        </linearGradient>
        <radialGradient id="cs-lamp" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#FFE2A8" stopOpacity="0.85" />
          <stop offset="1" stopColor="#FFE2A8" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="cs-beam" x1="1" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFE9C0" stopOpacity="0.35" />
          <stop offset="1" stopColor="#FFE9C0" stopOpacity="0" />
        </linearGradient>
      </defs>

      <rect x={-200} y={-200} width={1480} height={2320} fill="url(#cs-wall)" />

      {/* Rak dinding */}
      <rect x={SHELF_LEFT - 20} y={160} width={SHELF_RIGHT - SHELF_LEFT + 40} height={1200} fill="url(#cs-shelfback)" />
      {[SHELF_LEFT - 20, 530, SHELF_RIGHT + 4].map((x) => (
        <rect key={x} x={x} y={160} width={16} height={1200} fill="#3B281C" />
      ))}
      {ROWS.map((row, r) => (
        <g key={r}>
          {row.map((p) => (
            <ProductShape key={p.seed} p={p} base={BOARDS[r]} />
          ))}
          <rect x={SHELF_LEFT - 20} y={BOARDS[r]} width={SHELF_RIGHT - SHELF_LEFT + 40} height={20} fill="#8A6347" />
          <rect x={SHELF_LEFT - 20} y={BOARDS[r] + 20} width={SHELF_RIGHT - SHELF_LEFT + 40} height={14} fill="#000000" opacity={0.25} />
          {row.filter((_, i) => i % 3 === 0).map((p) => (
            <rect key={`t-${p.seed}`} x={p.x + 4} y={BOARDS[r] + 3} width={30} height={14} rx={2} fill="#F7E27A" />
          ))}
        </g>
      ))}

      {/* Kulkas minuman kiri */}
      <rect x={-200} y={240} width={400} height={1120} rx={18} fill="#D9DEE4" />
      <rect x={-200} y={240} width={400} height={70} rx={18} fill="#C0392B" />
      <rect x={-185} y={325} width={370} height={1010} rx={10} fill="url(#cs-fridge)" />
      <FridgeBottles />
      <rect x={-185} y={325} width={90} height={1010} fill="#FFFFFF" opacity={0.14} />
      <rect x={170} y={700} width={12} height={180} rx={6} fill="#9AA3AD" />

      {/* Pintu kaca & cahaya luar kanan */}
      <rect x={910} y={200} width={370} height={1160} fill="#2A1D15" />
      <rect x={935} y={225} width={345} height={1110} fill="url(#cs-window)" />
      <rect x={935} y={900} width={345} height={435} fill="#C9A77C" opacity={0.6} />
      <rect x={990} y={520} width={150} height={360} fill="#E9C99A" opacity={0.6} />
      <g transform={`translate(${880 + passer} 0)`} opacity={frame > 20 && frame < 170 ? 0.35 : 0}>
        <ellipse cx={0} cy={1020} rx={70} ry={26} fill="#3A2A20" />
        <rect x={-24} y={880} width={48} height={130} rx={22} fill="#3A2A20" />
        <circle cx={0} cy={860} r={26} fill="#3A2A20" />
      </g>
      <rect x={935} y={760} width={345} height={14} fill="#2A1D15" />
      <g transform={`rotate(${Math.sin(frame / 18) * 2} 1060 420)`}>
        <line x1={1060} y1={300} x2={1010} y2={420} stroke="#3B281C" strokeWidth={3} />
        <line x1={1060} y1={300} x2={1110} y2={420} stroke="#3B281C" strokeWidth={3} />
        <rect x={980} y={420} width={160} height={76} rx={10} fill="#C0392B" />
        <text x={1060} y={472} textAnchor="middle" fontFamily="Poppins, 'Avenir Next', sans-serif" fontWeight={800} fontSize={40} fill="#FFFFFF">
          BUKA
        </text>
      </g>
      <polygon points="935,225 1280,225 700,1500 200,1500" fill="url(#cs-beam)" />

      {/* Rentengan sachet */}
      {[640, 700, 760].map((x, s) => (
        <g key={x} transform={`rotate(${Math.sin(frame / 26 + s) * 2.2} ${x} 150)`}>
          <line x1={x} y1={140} x2={x} y2={170} stroke="#2A1D15" strokeWidth={3} />
          {Array.from({ length: 6 }).map((_, i) => (
            <rect
              key={i}
              x={x - 24}
              y={170 + i * 56}
              width={48}
              height={52}
              rx={4}
              fill={PRODUCT_COLORS[(s * 4 + i * 3 + 1) % PRODUCT_COLORS.length]}
              stroke="#00000033"
              strokeWidth={2}
            />
          ))}
        </g>
      ))}

      {/* Plafon & lampu gantung */}
      <rect x={-200} y={-200} width={1480} height={350} fill="#241912" />
      {[-40, 280, 600].map((x) => (
        <rect key={x} x={x} y={-200} width={36} height={350} fill="#1A120D" />
      ))}
      <rect x={-200} y={140} width={1480} height={16} fill="#1A120D" />
      {[330, 820].map((x) => (
        <g key={x}>
          <circle cx={x} cy={220} r={260} fill="url(#cs-lamp)" opacity={lampBreath} />
          <line x1={x} y1={-200} x2={x} y2={150} stroke="#111" strokeWidth={4} />
          <path d={`M${x - 70} 230 L${x - 32} 150 L${x + 32} 150 L${x + 70} 230 Z`} fill="#2F3A33" />
          <ellipse cx={x} cy={232} rx={56} ry={14} fill="#FFF3D6" opacity={lampBreath} />
        </g>
      ))}

      {/* Debu dalam cahaya */}
      {Array.from({ length: 14 }).map((_, i) => {
        const bx = 400 + rnd(i + 300) * 600;
        const by = 400 + rnd(i + 400) * 900;
        const y = by - ((frame * (0.4 + rnd(i + 500) * 0.6)) % 300);
        const x = bx + Math.sin(frame / 30 + i) * 14;
        return <circle key={i} cx={x} cy={y} r={2 + rnd(i + 600) * 3} fill="#FFF1D2" opacity={0.35} />;
      })}
    </svg>
  );
};
