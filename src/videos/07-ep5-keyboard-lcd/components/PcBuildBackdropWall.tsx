import React, { useId } from 'react';
import { useCurrentFrame } from 'remotion';

export const PcBuildBackdropWall: React.FC = () => {
  const frame = useCurrentFrame();
  const uid = useId().replace(/:/g, '');

  const topWallId = `${uid}-topWall`;
  const roomDepthId = `${uid}-roomDepth`;
  const keyLightId = `${uid}-keyLight`;
  const glassSheenId = `${uid}-glassSheen`;
  const roomGlowId = `${uid}-roomGlow`;
  const monitorGlowId = `${uid}-monGlow`;
  const pcGlowId = `${uid}-pcGlow`;
  const deskGradId = `${uid}-backDesk`;
  const topFadeMaskId = `${uid}-topFade`;
  const bottomVignetteId = `${uid}-botVig`;

  const breathY = Math.sin(frame * 0.055) * 2.4;
  const headTilt = Math.sin(frame * 0.045 - 0.5) * 2.6;
  const rightArmReach = Math.sin(frame * 0.095) * 7.5;
  const rightArmLift = Math.cos(frame * 0.095) * 5.2;
  const wristTwist = Math.sin(frame * 0.24) * 5.5;
  const leftArmShift = Math.sin(frame * 0.065 + 1.2) * 3.8;
  const fanAngle = (frame * 4.5) % 360;
  const ledPulse = 0.72 + 0.28 * Math.sin(frame * 0.09);

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        width: 1080,
        height: 1044,
        overflow: 'hidden',
        pointerEvents: 'none',
        zIndex: 1,
      }}
    >
      <svg width={1080} height={1044} viewBox="0 0 1080 1044" style={{ display: 'block' }}>
        <defs>
          <linearGradient id={topWallId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#051319" />
            <stop offset="46%" stopColor="#071E26" />
            <stop offset="100%" stopColor="#0A2A35" />
          </linearGradient>

          <linearGradient id={roomDepthId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#071B22" />
            <stop offset="52%" stopColor="#0A2A35" />
            <stop offset="100%" stopColor="#113847" />
          </linearGradient>

          <radialGradient id={keyLightId} cx="50%" cy="12%" r="64%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.18} />
            <stop offset="40%" stopColor="#38BDF8" stopOpacity={0.09} />
            <stop offset="100%" stopColor="#0A2A35" stopOpacity={0} />
          </radialGradient>

          <radialGradient id={roomGlowId} cx="58%" cy="56%" r="48%">
            <stop offset="0%" stopColor="#0056D2" stopOpacity={0.22 * ledPulse} />
            <stop offset="48%" stopColor="#38BDF8" stopOpacity={0.09} />
            <stop offset="100%" stopColor="#071E26" stopOpacity={0} />
          </radialGradient>

          <radialGradient id={monitorGlowId} cx="50%" cy="50%" r="55%">
            <stop offset="0%" stopColor="#38BDF8" stopOpacity={0.34} />
            <stop offset="55%" stopColor="#0056D2" stopOpacity={0.14} />
            <stop offset="100%" stopColor="#071E26" stopOpacity={0} />
          </radialGradient>

          <linearGradient id={pcGlowId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#38BDF8" stopOpacity={0.55 * ledPulse} />
            <stop offset="50%" stopColor="#0056D2" stopOpacity={0.7 * ledPulse} />
            <stop offset="100%" stopColor="#38BDF8" stopOpacity={0.35 * ledPulse} />
          </linearGradient>

          <linearGradient id={deskGradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#123C4C" />
            <stop offset="28%" stopColor="#0B2934" />
            <stop offset="100%" stopColor="#06171E" />
          </linearGradient>

          <linearGradient id={glassSheenId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#BAE6FD" stopOpacity={0.08} />
            <stop offset="35%" stopColor="#FFFFFF" stopOpacity={0.02} />
            <stop offset="68%" stopColor="#38BDF8" stopOpacity={0.05} />
            <stop offset="100%" stopColor="#071E26" stopOpacity={0.02} />
          </linearGradient>

          <linearGradient id={topFadeMaskId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#061820" stopOpacity={0.94} />
            <stop offset="56%" stopColor="#071E26" stopOpacity={0.68} />
            <stop offset="100%" stopColor="#071E26" stopOpacity={0} />
          </linearGradient>

          <linearGradient id={bottomVignetteId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#06161D" stopOpacity={0} />
            <stop offset="100%" stopColor="#051319" stopOpacity={0.72} />
          </linearGradient>
        </defs>

        <rect x={0} y={0} width={1080} height={1044} fill={`url(#${topWallId})`} />

        <g>
          <rect x={0} y={488} width={1080} height={556} fill={`url(#${roomDepthId})`} />
          <rect x={0} y={488} width={1080} height={556} fill={`url(#${roomGlowId})`} />

          <rect x={330} y={536} width={450} height={8} rx={4} fill="#143D4D" />
          <rect x={352} y={541} width={406} height={4} rx={2} fill="#7DD3FC" opacity={0.34} />

          <g opacity={0.42}>
            <rect x={76} y={592} width={182} height={14} rx={3} fill="#081E27" />
            <rect x={92} y={546} width={44} height={46} rx={4} fill="#0D2F3D" stroke="#1C4E62" strokeWidth={1.2} />
            <rect x={144} y={554} width={56} height={38} rx={4} fill="#0A2733" stroke="#194659" strokeWidth={1.2} />
            <rect x={208} y={562} width={34} height={30} rx={4} fill="#0F3544" />

            <rect x={76} y={692} width={182} height={14} rx={3} fill="#081E27" />
            <rect x={88} y={644} width={72} height={48} rx={4} fill="#0B2B38" stroke="#1B4B5E" strokeWidth={1.2} />
            <rect x={170} y={656} width={68} height={36} rx={4} fill="#0E3443" stroke="#1D5166" strokeWidth={1.2} />
          </g>

          <g opacity={0.32}>
            <rect x={872} y={598} width={152} height={12} rx={3} fill="#081E27" />
            <rect x={886} y={556} width={54} height={42} rx={4} fill="#0C2E3C" stroke="#1C4E62" strokeWidth={1.2} />
            <rect x={948} y={564} width={58} height={34} rx={4} fill="#0A2632" />
          </g>

          <g transform="translate(0, 8)">
            <ellipse cx={378} cy={768} rx={120} ry={78} fill={`url(#${monitorGlowId})`} />

            <polygon
              points="214,846 924,846 968,892 172,892"
              fill={`url(#${deskGradId})`}
              stroke="#1E5266"
              strokeWidth={1.6}
            />
            <rect x={172} y={892} width={796} height={16} fill="#071B23" />
            <rect x={218} y={908} width={22} height={128} fill="#06171E" />
            <rect x={896} y={908} width={22} height={128} fill="#06171E" />

            <g transform="translate(278, 704)">
              <polygon
                points="14,12 176,0 184,104 22,114"
                fill="#071921"
                stroke="#1E5166"
                strokeWidth={2}
              />
              <polygon
                points="22,20 168,10 174,94 28,103"
                fill="#0C2F42"
              />
              <rect x={36} y={32} width={76} height={8} rx={3} fill="#38BDF8" opacity={0.34} transform="skewY(-3.5)" />
              <rect x={36} y={48} width={108} height={6} rx={2} fill="#60A5FA" opacity={0.22} transform="skewY(-3.5)" />
              <rect x={36} y={62} width={92} height={6} rx={2} fill="#38BDF8" opacity={0.2} transform="skewY(-3.5)" />
              <rect x={36} y={76} width={64} height={6} rx={2} fill="#0056D2" opacity={0.38} transform="skewY(-3.5)" />
              <rect x={92} y={108} width={18} height={28} rx={3} fill="#081C24" />
              <polygon points="62,136 144,132 152,142 54,145" fill="#0B2632" stroke="#194456" strokeWidth={1.2} />
            </g>

            <polygon points="314,858 438,856 446,872 304,874" fill="#081D26" stroke="#184354" strokeWidth={1.2} />

            <g transform="translate(504, 650)">
              <polygon points="0,18 28,2 28,196 0,210" fill="#061820" stroke="#1B4D61" strokeWidth={1.4} />
              <rect x={28} y={2} width={166} height={194} rx={8} fill="#071B24" stroke="#225B72" strokeWidth={2} />
              <rect x={38} y={14} width={146} height={170} rx={5} fill="#051319" stroke="#143D4D" strokeWidth={1.4} />

              <rect x={44} y={20} width={3} height={158} rx={1.5} fill={`url(#${pcGlowId})`} />
              <rect x={176} y={20} width={3} height={158} rx={1.5} fill={`url(#${pcGlowId})`} />

              <rect x={54} y={24} width={114} height={118} rx={4} fill="#0A2430" stroke="#1A4B5E" strokeWidth={1.4} />
              <rect x={82} y={40} width={44} height={44} rx={6} fill="#0E3444" stroke="#38BDF8" strokeOpacity={0.38} strokeWidth={1.4} />
              <circle cx={104} cy={62} r={14} fill="#071D26" stroke="#38BDF8" strokeOpacity={0.45} strokeWidth={1.4} />
              <g transform={`translate(104, 62) rotate(${fanAngle.toFixed(1)})`} opacity={0.45}>
                <line x1={-9} y1={0} x2={9} y2={0} stroke="#7DD3FC" strokeWidth={2} />
                <line x1={0} y1={-9} x2={0} y2={9} stroke="#7DD3FC" strokeWidth={2} />
              </g>

              <rect x={134} y={36} width={6} height={48} rx={2} fill="#1B5570" />
              <rect x={144} y={36} width={6} height={48} rx={2} fill="#1B5570" />

              <rect x={60} y={102} width={104} height={24} rx={4} fill="#0D3142" stroke="#0056D2" strokeOpacity={0.6} strokeWidth={1.6} />
              <line x1={68} y1={114} x2={154} y2={114} stroke="#38BDF8" strokeOpacity={0.42 * ledPulse} strokeWidth={2.2} strokeLinecap="round" />

              <rect x={44} y={148} width={132} height={30} rx={4} fill="#081E28" stroke="#164253" strokeWidth={1.2} />

              {[48, 92, 136].map((fy, idx) => (
                <g key={fy} transform={`translate(184, ${fy})`}>
                  <ellipse cx={-10} cy={0} rx={4} ry={16} fill="#0C2E3D" stroke="#38BDF8" strokeOpacity={0.28} strokeWidth={1.2} />
                  <circle
                    cx={-10}
                    cy={Math.sin((frame * 0.25) + idx * 2) * 5}
                    r={1.8}
                    fill="#38BDF8"
                    opacity={0.4}
                  />
                </g>
              ))}
            </g>

            <g transform={`translate(0, ${breathY.toFixed(2)})`}>
              <path
                d="M 768 852 L 856 858 L 870 1036 L 748 1036 Z"
                fill="#06171E"
                stroke="#153E4E"
                strokeWidth={1.6}
              />

              <path
                d={`M 756 710 Q 704 ${(734 + leftArmShift).toFixed(1)} 674 ${(766 + leftArmShift * 0.7).toFixed(1)} L 690 ${(786 + leftArmShift * 0.7).toFixed(1)} Q 724 ${(760 + leftArmShift).toFixed(1)} 766 742 Z`}
                fill="#071C24"
                stroke="#1A495C"
                strokeWidth={1.6}
              />

              <path
                d="M 744 686 Q 790 676 832 698 Q 860 726 854 812 L 848 898 L 732 894 L 736 746 Q 736 704 744 686 Z"
                fill="#081E27"
                stroke="#1E5266"
                strokeWidth={2}
              />
              <path
                d="M 746 692 Q 778 688 806 700"
                fill="none"
                stroke="#38BDF8"
                strokeOpacity={0.24}
                strokeWidth={2.2}
                strokeLinecap="round"
              />

              <g transform={`translate(768, 636) rotate(${headTilt.toFixed(2)})`}>
                <rect x={-12} y={24} width={24} height={28} rx={8} fill="#081D26" />
                <ellipse cx={-2} cy={0} rx={31} ry={34} fill="#081E27" stroke="#1F556B" strokeWidth={1.8} />
                <path
                  d="M -28 -10 Q -26 -38 6 -36 Q 32 -32 30 -4 Q 14 -14 -8 -10 Z"
                  fill="#06161D"
                />
                <path
                  d="M -28 -4 Q -32 10 -24 22"
                  fill="none"
                  stroke="#38BDF8"
                  strokeOpacity={0.22}
                  strokeWidth={2}
                  strokeLinecap="round"
                />
              </g>

              <g>
                <path
                  d={`M 792 716 Q 752 ${(764 + rightArmLift * 0.5).toFixed(1)} ${(702 + rightArmReach * 0.55).toFixed(1)} ${(772 + rightArmLift).toFixed(1)} L ${(646 + rightArmReach).toFixed(1)} ${(746 + rightArmLift * 0.9).toFixed(1)}`}
                  fill="none"
                  stroke="#09222C"
                  strokeWidth={30}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d={`M 792 716 Q 752 ${(764 + rightArmLift * 0.5).toFixed(1)} ${(702 + rightArmReach * 0.55).toFixed(1)} ${(772 + rightArmLift).toFixed(1)} L ${(646 + rightArmReach).toFixed(1)} ${(746 + rightArmLift * 0.9).toFixed(1)}`}
                  fill="none"
                  stroke="#1E5469"
                  strokeWidth={2.2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity={0.75}
                />

                <g
                  transform={`translate(${(642 + rightArmReach).toFixed(1)}, ${(744 + rightArmLift * 0.9).toFixed(1)}) rotate(${(-24 + wristTwist).toFixed(1)})`}
                >
                  <circle cx={0} cy={0} r={10} fill="#0B2834" stroke="#24617A" strokeWidth={1.5} />
                  <rect x={-32} y={-3} width={28} height={6} rx={3} fill="#0056D2" opacity={0.72} />
                  <line x1={-32} y1={0} x2={-56} y2={0} stroke="#7DD3FC" strokeWidth={2.4} strokeLinecap="round" opacity={0.68} />
                </g>
              </g>
            </g>
          </g>

          <rect x={0} y={488} width={1080} height={556} fill={`url(#${glassSheenId})`} />

          <rect x={0} y={486} width={1080} height={14} fill="#09212B" stroke="#1E5266" strokeWidth={1.4} />
          <rect x={118} y={500} width={14} height={544} fill="#071B23" opacity={0.72} />
          <rect x={948} y={500} width={14} height={544} fill="#071B23" opacity={0.72} />
          <line x1={476} y1={500} x2={476} y2={1044} stroke="#1B4D61" strokeWidth={2} opacity={0.34} />

          <path d="M 150 502 L 268 502 L 166 1044 L 132 1044 Z" fill="#BAE6FD" opacity={0.035} />
          <path d="M 812 502 L 882 502 L 774 1044 L 716 1044 Z" fill="#BAE6FD" opacity={0.03} />

          <rect x={0} y={488} width={1080} height={176} fill={`url(#${topFadeMaskId})`} />
          <rect x={0} y={916} width={1080} height={128} fill={`url(#${bottomVignetteId})`} />
        </g>

        {[24, 58, 92, 988, 1022, 1056].map((x) => (
          <rect key={x} x={x} y={0} width={14} height={486} fill="rgba(5, 16, 22, 0.4)" />
        ))}

        <rect x={230} y={102} width={620} height={18} rx={9} fill="#141A21" stroke="#334155" strokeWidth={1.5} />
        <rect x={246} y={114} width={588} height={8} rx={4} fill="#FFFFFF" opacity={0.92} />
        <path d="M 246 122 L 834 122 L 1060 1044 L 20 1044 Z" fill={`url(#${keyLightId})`} />
      </svg>
    </div>
  );
};
