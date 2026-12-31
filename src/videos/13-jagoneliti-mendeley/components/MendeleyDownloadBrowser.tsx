import React from 'react';
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { AnimatedCursor, useCursorTargetState } from '../../../lib/motion-craft';
import { JAGONELITI_FONTS as F, JAGONELITI_PALETTE as P } from '../timeline';
import { JAGONELITI_S2_BEATS as B } from '../scene2Timeline';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

const MENDELEY_RED = '#A81E2C';
const MENDELEY_BLUE = '#007398';

export const MendeleyLogoMark: React.FC<{ size?: number }> = ({ size = 40 }) => (
  <svg width={size} height={size * 0.72} viewBox="0 0 64 46" fill="none">
    <path
      d="M7 36C4.2 36 2 33.8 2 31C2 28.5 3.8 26.5 6.2 26.1C7.4 25.9 8.6 25.1 9.2 23.9L15.1 12.2C16.7 9 20 7 23.6 7C27.2 7 30.4 9.1 31.9 12.4C33.4 9.1 36.6 7 40.2 7C43.8 7 47.1 9 48.7 12.2L54.6 23.9C55.2 25.1 56.4 25.9 57.6 26.1C60 26.5 61.8 28.5 61.8 31C61.8 33.8 59.6 36 56.8 36C54.3 36 52.3 34.2 51.9 31.8C51.6 30.1 50.6 28.7 49.1 27.9L44.2 25.3C41.8 24 38.8 24.9 37.5 27.3L36.2 29.7C35.3 31.4 33.6 32.5 31.9 32.5C30.2 32.5 28.5 31.4 27.6 29.7L26.3 27.3C25 24.9 22 24 19.6 25.3L14.7 27.9C13.2 28.7 12.2 30.1 11.9 31.8C11.5 34.2 9.5 36 7 36Z"
      fill={MENDELEY_RED}
    />
    <circle cx="22.8" cy="17.2" r="4.1" fill="#FFFFFF" />
    <circle cx="41.0" cy="17.2" r="4.1" fill="#FFFFFF" />
  </svg>
);

export const MendeleyDownloadBrowser: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const btnState = useCursorTargetState(frame, B.downloadClick, 6);

  const downloadBarReveal = spring({
    frame: Math.max(0, frame - B.downloadToastIn),
    fps,
    config: { damping: 16, stiffness: 190, mass: 0.7 },
  });

  const downloadProgress = interpolate(
    frame,
    [B.downloadToastIn + 4, B.downloadComplete],
    [0, 100],
    { ...clamp, easing: Easing.out(Easing.cubic) }
  );

  const isDownloaded = frame >= B.downloadComplete;

  return (
    <div
      style={{
        position: 'relative',
        width: 1080,
        height: 1920,
        backgroundColor: '#FFFFFF',
        fontFamily: F.body,
        userSelect: 'none',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          height: 140,
          backgroundColor: '#DFE3E8',
          paddingTop: 72,
          paddingLeft: 28,
          paddingRight: 28,
          boxSizing: 'border-box',
          display: 'flex',
          alignItems: 'flex-end',
          gap: 18,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            paddingBottom: 20,
          }}
        >
          <span style={{ width: 14, height: 14, borderRadius: 99, backgroundColor: '#FF5F57' }} />
          <span style={{ width: 14, height: 14, borderRadius: 99, backgroundColor: '#FEBC2E' }} />
          <span style={{ width: 14, height: 14, borderRadius: 99, backgroundColor: '#28C840' }} />
        </div>

        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderTopLeftRadius: 14,
            borderTopRightRadius: 14,
            padding: '14px 26px',
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            boxShadow: '0 -2px 8px rgba(15, 23, 42, 0.06)',
          }}
        >
          <MendeleyLogoMark size={24} />
          <span
            style={{
              fontSize: 22,
              fontWeight: 600,
              color: '#1E293B',
              letterSpacing: -0.2,
            }}
          >
            Download Mendeley Reference Manager
          </span>
        </div>
      </div>

      <div
        style={{
          height: 78,
          backgroundColor: '#FFFFFF',
          borderBottom: '1px solid #E2E8F0',
          padding: '0 32px',
          display: 'flex',
          alignItems: 'center',
          gap: 18,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, color: '#64748B' }}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
            <path d="M15 18L9 12L15 6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
            <path d="M9 18L15 12L9 6" stroke="#CBD5E1" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path d="M21 12A9 9 0 1 1 18.36 5.64M21 4V9H16" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>

        <div
          style={{
            flex: 1,
            height: 48,
            backgroundColor: '#F1F5F9',
            borderRadius: 24,
            padding: '0 22px',
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            border: '1px solid #E2E8F0',
          }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
            <rect x="5" y="11" width="14" height="9" rx="2" stroke="#105654" strokeWidth="2" />
            <path d="M8 11V7.5A4 4 0 0 1 16 7.5V11" stroke="#105654" strokeWidth="2" />
          </svg>
          <span
            style={{
              fontSize: 22,
              fontWeight: 500,
              color: '#334155',
              letterSpacing: -0.1,
            }}
          >
            mendeley.com/download-reference-manager
          </span>
        </div>
      </div>

      <div
        style={{
          height: 86,
          backgroundColor: '#FFFFFF',
          borderBottom: '1px solid #EAECEF',
          padding: '0 56px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <MendeleyLogoMark size={44} />
          <span
            style={{
              fontSize: 30,
              fontWeight: 800,
              color: '#1A1A1A',
              letterSpacing: -0.5,
            }}
          >
            Mendeley
          </span>
        </div>
        <span
          style={{
            fontSize: 18,
            fontWeight: 600,
            color: '#64748B',
            letterSpacing: 1.4,
            textTransform: 'uppercase',
          }}
        >
          ELSEVIER
        </span>
      </div>

      <div
        style={{
          position: 'relative',
          padding: '92px 72px 0',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          background: 'linear-gradient(180deg, #FBFBFD 0%, #F3F6F9 62%, #FFFFFF 100%)',
          minHeight: 1616,
          boxSizing: 'border-box',
        }}
      >
        <div
          style={{
            width: 80,
            height: 80,
            borderRadius: 20,
            backgroundColor: '#FFFFFF',
            border: '1px solid #E5E7EB',
            boxShadow: '0 10px 26px rgba(15, 23, 42, 0.08)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 28,
          }}
        >
          <MendeleyLogoMark size={52} />
        </div>

        <h1
          style={{
            margin: 0,
            height: 152,
            fontFamily: F.heading,
            fontSize: 66,
            fontWeight: 800,
            lineHeight: 1.15,
            letterSpacing: -1.4,
            color: '#111827',
            maxWidth: 860,
          }}
        >
          Mendeley Reference
          <br />
          Manager
        </h1>

        <p
          style={{
            margin: '22px 0 46px',
            height: 36,
            fontSize: 25,
            fontWeight: 500,
            lineHeight: '36px',
            color: '#475569',
            whiteSpace: 'nowrap',
          }}
        >
          Download Mendeley Reference Manager for Desktop
        </p>

        <div style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
          <div
            style={{
              height: 98,
              boxSizing: 'border-box',
              transform: `scale(${btnState.buttonScale.toFixed(4)})`,
              backgroundColor: btnState.isClicked
                ? '#0D5E7C'
                : btnState.isHovered
                ? '#005F80'
                : MENDELEY_BLUE,
              color: P.white,
              borderRadius: 12,
              padding: '0 58px',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 18,
              boxShadow: btnState.isClicked
                ? '0 0 0 8px rgba(0, 115, 152, 0.22), 0 12px 26px rgba(0, 115, 152, 0.34)'
                : '0 14px 32px rgba(0, 115, 152, 0.32)',
              border: '2px solid rgba(255, 255, 255, 0.24)',
            }}
          >
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
              <path
                d="M12 4V15M12 15L7.5 10.5M12 15L16.5 10.5M4 19H20"
                stroke="#FFFFFF"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span
              style={{
                fontFamily: F.heading,
                fontSize: 34,
                fontWeight: 700,
                letterSpacing: -0.3,
              }}
            >
              Download now
            </span>
          </div>
        </div>

        <div
          style={{
            marginTop: 28,
            fontSize: 22,
            fontWeight: 500,
            color: '#64748B',
            letterSpacing: 0.2,
          }}
        >
          Windows  ·  macOS  ·  Linux
        </div>

        {frame >= B.downloadToastIn && (
          <div
            style={{
              marginTop: 42,
              width: 560,
              backgroundColor: '#FFFFFF',
              borderRadius: 16,
              border: `2px solid ${isDownloaded ? P.teal : '#CBD5E1'}`,
              padding: '18px 24px',
              boxShadow: '0 14px 30px rgba(15, 23, 42, 0.12)',
              opacity: interpolate(downloadBarReveal, [0, 1], [0, 1], clamp),
              transform: `translateY(${interpolate(downloadBarReveal, [0, 1], [16, 0], clamp).toFixed(1)}px)`,
              textAlign: 'left',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: 8,
                    backgroundColor: isDownloaded ? P.teal : '#E0F2FE',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {isDownloaded ? (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                      <path d="M5 13L9.5 17.5L19 7.5" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  ) : (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                      <path d="M12 4V15M12 15L8 11M12 15L16 11M5 19H19" stroke={MENDELEY_BLUE} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                </div>
                <span style={{ fontSize: 20, fontWeight: 600, color: '#1E293B' }}>
                  mendeley-reference-manager-setup.exe
                </span>
              </div>
              <span style={{ fontSize: 18, fontWeight: 700, color: isDownloaded ? P.teal : MENDELEY_BLUE }}>
                {Math.round(downloadProgress)}%
              </span>
            </div>
            <div
              style={{
                width: '100%',
                height: 8,
                borderRadius: 99,
                backgroundColor: '#E2E8F0',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  width: `${downloadProgress.toFixed(1)}%`,
                  height: '100%',
                  borderRadius: 99,
                  backgroundColor: isDownloaded ? P.teal : MENDELEY_BLUE,
                }}
              />
            </div>
          </div>
        )}

        <div
          style={{
            marginTop: frame >= B.downloadToastIn ? 48 : 88,
            width: 880,
            height: 360,
            borderRadius: 18,
            backgroundColor: '#FFFFFF',
            border: '1px solid #E2E8F0',
            boxShadow: '0 20px 50px rgba(15, 23, 42, 0.08)',
            overflow: 'hidden',
            opacity: 0.72,
          }}
        >
          <div
            style={{
              height: 44,
              backgroundColor: '#F8FAFC',
              borderBottom: '1px solid #E2E8F0',
              display: 'flex',
              alignItems: 'center',
              padding: '0 20px',
              gap: 10,
            }}
          >
            <MendeleyLogoMark size={20} />
            <span style={{ fontSize: 16, fontWeight: 600, color: '#475569' }}>
              Mendeley Reference Manager
            </span>
          </div>
          <div style={{ display: 'flex', height: 316 }}>
            <div style={{ width: 220, backgroundColor: '#F8FAFC', borderRight: '1px solid #E2E8F0', padding: 18 }}>
              <div
                style={{
                  height: 34,
                  width: 140,
                  borderRadius: 6,
                  backgroundColor: MENDELEY_BLUE,
                  opacity: 0.85,
                  marginBottom: 18,
                }}
              />
              {[130, 112, 120, 96].map((w, i) => (
                <div
                  key={i}
                  style={{
                    height: 12,
                    width: w,
                    borderRadius: 6,
                    backgroundColor: i === 0 ? '#CBD5E1' : '#E2E8F0',
                    marginBottom: 14,
                  }}
                />
              ))}
            </div>
            <div style={{ flex: 1, padding: 24 }}>
              {[0, 1, 2, 3].map((row) => (
                <div
                  key={row}
                  style={{
                    height: 16,
                    width: `${82 - row * 9}%`,
                    borderRadius: 6,
                    backgroundColor: '#F1F5F9',
                    marginBottom: 22,
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      <AnimatedCursor
        waypoints={[
          [12, 748, 1020],
          [B.downloadClick, 560, 810],
          [82, 560, 810],
        ]}
        clicks={[{ frame: B.downloadClick }]}
        accentColor={P.orange}
        size={40}
        enableClickSfx={true}
      />
    </div>
  );
};
