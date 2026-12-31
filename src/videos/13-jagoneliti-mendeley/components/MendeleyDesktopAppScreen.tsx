import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { JAGONELITI_FONTS as F, JAGONELITI_PALETTE as P } from '../timeline';
import { JAGONELITI_S2_BEATS as B } from '../scene2Timeline';
import { MendeleyLogoMark } from './MendeleyDownloadBrowser';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const MENDELEY_BLUE = '#007398';

const SIDEBAR_ITEMS = [
  { label: 'All References', active: true },
  { label: 'Recently Added', active: false },
  { label: 'Recently Read', active: false },
  { label: 'Favorites', active: false },
  { label: 'My Publications', active: false },
  { label: 'Trash', active: false },
] as const;

export const MendeleyDesktopAppScreen: React.FC = () => {
  const frame = useCurrentFrame();

  const pulseStrength = interpolate(
    frame,
    [B.addNewPulseStart, B.addNewPulseStart + 14, B.zoomOutStart, B.zoomOutStart + 24],
    [0, 1, 1, 0],
    clamp
  );

  const ringPulse = 0.5 + 0.5 * Math.sin((frame - B.addNewPulseStart) * 0.24);

  return (
    <div
      style={{
        position: 'relative',
        width: 1080,
        height: 1920,
        backgroundColor: '#FFFFFF',
        fontFamily: F.wordUi,
        userSelect: 'none',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <div
        style={{
          height: 192,
          backgroundColor: '#F5F6F8',
          borderBottom: '1px solid #DDE2E8',
          padding: '112px 38px 20px',
          boxSizing: 'border-box',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 9, marginRight: 8 }}>
            <span style={{ width: 14, height: 14, borderRadius: 99, backgroundColor: '#FF5F57' }} />
            <span style={{ width: 14, height: 14, borderRadius: 99, backgroundColor: '#FEBC2E' }} />
            <span style={{ width: 14, height: 14, borderRadius: 99, backgroundColor: '#28C840' }} />
          </div>
          <MendeleyLogoMark size={34} />
          <span
            style={{
              fontFamily: F.heading,
              fontSize: 27,
              fontWeight: 700,
              color: '#1E293B',
              letterSpacing: -0.4,
            }}
          >
            Mendeley Reference Manager
          </span>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            color: '#64748B',
            fontSize: 19,
            fontWeight: 500,
          }}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path
              d="M20 16.5A4.5 4.5 0 0 0 17.5 8H16.4A6.5 6.5 0 1 0 4.5 13.4"
              stroke="#105654"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <path
              d="M9 15.5L11.5 18L16.5 13"
              stroke="#105654"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </div>

      <div style={{ flex: 1, display: 'flex', minHeight: 0 }}>
        <div
          style={{
            width: 332,
            backgroundColor: '#F7F8FA',
            borderRight: '1px solid #E2E6EC',
            padding: '34px 28px 34px 36px',
            boxSizing: 'border-box',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <div style={{ position: 'relative', marginBottom: 30 }}>
            {pulseStrength > 0.01 && (
              <div
                style={{
                  position: 'absolute',
                  inset: -8,
                  borderRadius: 14,
                  border: `4px solid ${P.orange}`,
                  opacity: pulseStrength * (0.45 + 0.45 * ringPulse),
                  boxShadow: `0 0 ${16 + 14 * ringPulse}px rgba(255, 96, 64, 0.45)`,
                  pointerEvents: 'none',
                }}
              />
            )}
            <div
              style={{
                height: 68,
                borderRadius: 8,
                backgroundColor: MENDELEY_BLUE,
                color: P.white,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 10,
                boxShadow: '0 8px 20px rgba(0, 115, 152, 0.28)',
              }}
            >
              <span
                style={{
                  fontFamily: F.heading,
                  fontSize: 30,
                  fontWeight: 700,
                  letterSpacing: -0.2,
                }}
              >
                + Add new
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {SIDEBAR_ITEMS.map((item) => (
              <div
                key={item.label}
                style={{
                  height: 54,
                  borderRadius: 8,
                  padding: '0 16px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  backgroundColor: item.active ? '#E6F3F8' : 'transparent',
                  borderLeft: item.active ? `4px solid ${MENDELEY_BLUE}` : '4px solid transparent',
                  color: item.active ? '#0B4F6C' : '#334155',
                  fontSize: 22,
                  fontWeight: item.active ? 700 : 500,
                }}
              >
                <span
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: 99,
                    backgroundColor: item.active ? MENDELEY_BLUE : '#94A3B8',
                  }}
                />
                <span>{item.label}</span>
              </div>
            ))}
          </div>

          <div
            style={{
              marginTop: 34,
              paddingTop: 24,
              borderTop: '1px solid #E2E6EC',
              paddingLeft: 12,
            }}
          >
            <div
              style={{
                fontSize: 18,
                fontWeight: 700,
                letterSpacing: 0.6,
                textTransform: 'uppercase',
                color: '#64748B',
                marginBottom: 14,
              }}
            >
              Collections
            </div>
            <div style={{ fontSize: 19, color: '#94A3B8', fontWeight: 500 }}>
              New Collection
            </div>
          </div>
        </div>

        <div
          style={{
            flex: 1,
            backgroundColor: '#FFFFFF',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <div
            style={{
              padding: '32px 38px 22px',
              borderBottom: '1px solid #E8ECF0',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 20,
            }}
          >
            <div
              style={{
                fontFamily: F.heading,
                fontSize: 32,
                fontWeight: 700,
                color: '#1E293B',
                letterSpacing: -0.5,
              }}
            >
              All References
            </div>

            <div
              style={{
                width: 240,
                height: 46,
                borderRadius: 8,
                border: '1px solid #CBD5E1',
                backgroundColor: '#F8FAFC',
                padding: '0 14px',
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                color: '#94A3B8',
                fontSize: 20,
              }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <circle cx="11" cy="11" r="7" stroke="#94A3B8" strokeWidth="2.2" />
                <path d="M20 20L16.2 16.2" stroke="#94A3B8" strokeWidth="2.2" strokeLinecap="round" />
              </svg>
              <span>Search</span>
            </div>
          </div>

          <div
            style={{
              height: 52,
              backgroundColor: '#FAFBFD',
              borderBottom: '1px solid #E8ECF0',
              padding: '0 38px',
              display: 'grid',
              gridTemplateColumns: '1.2fr 0.6fr 1.6fr 0.8fr',
              alignItems: 'center',
              fontSize: 19,
              fontWeight: 600,
              color: '#64748B',
            }}
          >
            <span>Authors</span>
            <span>Year</span>
            <span>Title</span>
            <span>Added</span>
          </div>

          <div
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'flex-start',
              padding: '140px 96px 0 48px',
              textAlign: 'center',
            }}
          >
            <div
              style={{
                width: 124,
                height: 124,
                borderRadius: 32,
                backgroundColor: '#F1F5F9',
                border: '2px dashed #CBD5E1',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: 30,
              }}
            >
              <svg width="58" height="58" viewBox="0 0 24 24" fill="none">
                <path
                  d="M6 4H14L19 9V20H6V4Z"
                  stroke="#64748B"
                  strokeWidth="1.8"
                  strokeLinejoin="round"
                />
                <path d="M14 4V9H19" stroke="#64748B" strokeWidth="1.8" strokeLinejoin="round" />
                <path d="M9.5 13H15.5M9.5 16.5H13.5" stroke="#94A3B8" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
            </div>

            <div
              style={{
                fontFamily: F.heading,
                fontSize: 34,
                fontWeight: 700,
                color: '#1E293B',
                letterSpacing: -0.4,
                marginBottom: 14,
              }}
            >
              Your library is empty
            </div>

            <div
              style={{
                fontSize: 22,
                lineHeight: 1.5,
                color: '#64748B',
                maxWidth: 420,
              }}
            >
              Click <strong style={{ color: MENDELEY_BLUE }}>+ Add new</strong> to add files or references to your library.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
