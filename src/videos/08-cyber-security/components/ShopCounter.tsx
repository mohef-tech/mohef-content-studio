import React from 'react';
import { useCurrentFrame } from 'remotion';

const qr = (i: number) => {
  const s = Math.sin(i * 91.17 + 3.1) * 15731.37;
  return s - Math.floor(s) > 0.5;
};

const TOP = 1290;

export const ShopCounter: React.FC = () => {
  const frame = useCurrentFrame();
  const steam = (i: number) => Math.sin(frame / 14 + i * 2) * 8;

  return (
    <svg
      viewBox="-200 1100 1480 1020"
      width={1480}
      height={1020}
      style={{ position: 'absolute', left: -200, top: 1100 }}
    >
      <defs>
        <linearGradient id="cs-wood" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#B07A4E" />
          <stop offset="1" stopColor="#7A4E30" />
        </linearGradient>
        <linearGradient id="cs-pos" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1E2A3A" />
          <stop offset="1" stopColor="#141C28" />
        </linearGradient>
      </defs>

      <rect x={-200} y={TOP - 8} width={1480} height={14} fill="#C99A6B" />
      <rect x={-200} y={TOP} width={1480} height={830} fill="url(#cs-wood)" />
      {Array.from({ length: 16 }).map((_, i) => {
        const bx = -260 + i * 110;
        const fx = 540 + (bx - 540) * 0.55;
        return <line key={i} x1={fx} y1={TOP} x2={bx} y2={2120} stroke="#5E3A22" strokeWidth={2} opacity={0.22} />;
      })}
      <rect x={-200} y={TOP + 6} width={1480} height={40} fill="#000000" opacity={0.12} />

      {/* Mesin kasir tablet */}
      <ellipse cx={110} cy={1500} rx={120} ry={22} fill="#000000" opacity={0.25} />
      <rect x={70} y={1400} width={80} height={100} rx={10} fill="#2B2F36" />
      <g transform="rotate(-4 110 1290)">
        <rect x={-70} y={1150} width={360} height={260} rx={22} fill="#0E1116" />
        <rect x={-56} y={1164} width={332} height={232} rx={12} fill="url(#cs-pos)" />
        {Array.from({ length: 6 }).map((_, i) => (
          <rect
            key={i}
            x={-44 + (i % 3) * 72}
            y={1180 + Math.floor(i / 3) * 74}
            width={62}
            height={62}
            rx={8}
            fill={['#F97316', '#38BDF8', '#22C55E', '#F4D35E', '#F06E9C', '#8E5BA6'][i]}
            opacity={0.85}
          />
        ))}
        <rect x={178} y={1180} width={86} height={200} rx={8} fill="#26354A" />
        <rect x={-44} y={1340} width={210} height={40} rx={8} fill="#F97316" />
      </g>

      {/* Standee QRIS */}
      <ellipse cx={960} cy={1400} rx={90} ry={16} fill="#000000" opacity={0.25} />
      <rect x={880} y={1180} width={160} height={215} rx={14} fill="#FFFFFF" />
      <rect x={880} y={1180} width={160} height={38} rx={14} fill="#D7263D" />
      <text x={960} y={1209} textAnchor="middle" fontFamily="Poppins, 'Avenir Next', sans-serif" fontWeight={800} fontSize={24} fill="#FFFFFF">
        QRIS
      </text>
      {Array.from({ length: 100 }).map((_, i) => {
        const cx = i % 10;
        const cy = Math.floor(i / 10);
        const finder = (cx < 3 && cy < 3) || (cx > 6 && cy < 3) || (cx < 3 && cy > 6);
        return qr(i) || finder ? (
          <rect key={i} x={906 + cx * 11} y={1232 + cy * 11} width={11} height={11} fill="#111" />
        ) : null;
      })}

      {/* Printer struk */}
      <rect x={830} y={1440} width={240} height={140} rx={18} fill="#E8E8E8" />
      <rect x={830} y={1440} width={240} height={30} rx={14} fill="#CFCFCF" />
      <path d="M880 1450 L1010 1450 L1000 1360 Q945 1340 890 1365 Z" fill="#FFFFFF" />
      {[1380, 1400, 1420].map((y) => (
        <rect key={y} x={905} y={y} width={80} height={6} rx={3} fill="#BBBBBB" />
      ))}

      {/* Buku catatan & pena */}
      <g transform="rotate(-10 60 1760)">
        <rect x={-150} y={1620} width={300} height={360} rx={10} fill="#1F4E79" />
        <rect x={-130} y={1640} width={270} height={320} rx={6} fill="#F7F1E3" />
        {Array.from({ length: 8 }).map((_, i) => (
          <line key={i} x1={-110} y1={1680 + i * 34} x2={120} y2={1680 + i * 34} stroke="#C9D6E8" strokeWidth={3} />
        ))}
        <rect x={150} y={1650} width={18} height={260} rx={9} fill="#F97316" transform="rotate(14 160 1780)" />
      </g>

      {/* Gelas kopi */}
      <ellipse cx={985} cy={1830} rx={110} ry={40} fill="#000000" opacity={0.22} />
      <circle cx={980} cy={1740} r={100} fill="#F4F1EC" />
      <circle cx={980} cy={1740} r={78} fill="#5B3A24" />
      <circle cx={980} cy={1740} r={78} fill="#000000" opacity={0.15} />
      <path d="M1072 1720 Q1140 1730 1078 1790" stroke="#F4F1EC" strokeWidth={22} fill="none" strokeLinecap="round" />
      {[0, 1].map((i) => (
        <path
          key={i}
          d={`M${960 + i * 40} 1690 q${steam(i)} -40 0 -80 q${-steam(i)} -40 0 -80`}
          stroke="#FFFFFF"
          strokeWidth={8}
          strokeLinecap="round"
          fill="none"
          opacity={0.22}
        />
      ))}
    </svg>
  );
};
