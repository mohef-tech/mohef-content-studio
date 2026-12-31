import React from 'react';
import { Easing, interpolate, useCurrentFrame } from 'remotion';
import { AnimatedCursor, useCursorTargetState } from '../../../lib/motion-craft';
import { JAGONELITI_FONTS as F, JAGONELITI_PALETTE as P } from '../timeline';
import { JAGONELITI_S3_ENTRY as ENTRY } from '../scene3Timeline';
import { JAGONELITI_S4_BEATS as B } from '../scene4Timeline';
import { MendeleyLogoMark } from './MendeleyDownloadBrowser';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const MENDELEY_BLUE = '#007398';

const MENU_BAR_ITEMS = ['File', 'Edit', 'Tools', 'Help'] as const;

const SIDEBAR_ITEMS = [
  { label: 'All References', active: true },
  { label: 'Recently Added', active: false },
  { label: 'Recently Read', active: false },
  { label: 'Favorites', active: false },
  { label: 'My Publications', active: false },
  { label: 'Trash', active: false },
] as const;

export const MendeleyToolsScreen: React.FC = () => {
  const frame = useCurrentFrame();

  const toolsState = useCursorTargetState(frame, B.clickTools, 8);
  const installCiteState = useCursorTargetState(frame, B.clickInstallCite, 8);

  const dropdownProgress = interpolate(
    frame,
    [B.toolsDropdownOpen, B.toolsDropdownOpen + 10],
    [0, 1],
    { ...clamp, easing: Easing.out(Easing.cubic) }
  );
  const showDropdown = frame >= B.toolsDropdownOpen;

  const citeSelected = frame >= B.clickInstallCite;
  const citeBadgeProgress = interpolate(
    frame,
    [B.clickInstallCite + 2, B.clickInstallCite + 12],
    [0, 1],
    { ...clamp, easing: Easing.out(Easing.cubic) }
  );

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
      {/* Top Window Bar (matching end of Scene 3, zero user/account info) */}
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
          position: 'relative',
          zIndex: 25,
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

      {/* Authentic Mendeley Reference Manager Menu Bar */}
      <div
        style={{
          height: 46,
          backgroundColor: '#FAFBFD',
          borderBottom: '1px solid #DDE2E8',
          padding: '0 38px',
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          position: 'relative',
          zIndex: 35,
        }}
      >
        {MENU_BAR_ITEMS.map((item) => {
          const isTools = item === 'Tools';
          const toolsActive = isTools && (toolsState.isHovered || showDropdown);

          return (
            <div
              key={item}
              style={{
                position: 'relative',
                height: 34,
                padding: '0 14px',
                borderRadius: 6,
                display: 'flex',
                alignItems: 'center',
                fontSize: 21,
                fontWeight: toolsActive ? 700 : 500,
                color: toolsActive ? '#005F7D' : '#334155',
                backgroundColor: toolsActive ? '#E6F3F8' : 'transparent',
                transform: isTools
                  ? `scale(${toolsState.buttonScale.toFixed(4)})`
                  : undefined,
              }}
            >
              <span>{item}</span>

              {isTools && showDropdown && (
                <div
                  style={{
                    position: 'absolute',
                    left: 0,
                    top: 40,
                    width: 470,
                    backgroundColor: '#FFFFFF',
                    borderRadius: 10,
                    border: '1px solid #CBD5E1',
                    boxShadow:
                      '0 20px 42px rgba(15, 23, 42, 0.2), 0 4px 14px rgba(15, 23, 42, 0.08)',
                    padding: '8px 0',
                    zIndex: 50,
                    opacity: dropdownProgress,
                    transform: `translateY(${((1 - dropdownProgress) * -8).toFixed(1)}px) scale(${(
                      0.96 +
                      0.04 * dropdownProgress
                    ).toFixed(4)})`,
                    transformOrigin: 'top left',
                  }}
                >
                  {/* Item 1: Install Mendeley Web Importer */}
                  <div
                    style={{
                      height: 56,
                      padding: '0 20px',
                      display: 'flex',
                      alignItems: 'center',
                      color: '#334155',
                      fontSize: 21,
                      fontWeight: 500,
                    }}
                  >
                    Install Mendeley Web Importer
                  </div>

                  {/* Item 2: Install Mendeley Cite for Microsoft Word */}
                  <div
                    style={{
                      height: 58,
                      padding: '0 20px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 12,
                      backgroundColor:
                        installCiteState.isHovered || citeSelected ? '#E6F3F8' : 'transparent',
                      color:
                        installCiteState.isHovered || citeSelected ? '#005F7D' : '#1E293B',
                      fontSize: 21,
                      fontWeight: installCiteState.isHovered || citeSelected ? 700 : 500,
                      transform: `scale(${installCiteState.buttonScale.toFixed(4)})`,
                      transformOrigin: 'center left',
                    }}
                  >
                    <span>Install Mendeley Cite for Microsoft Word</span>
                    {citeSelected && (
                      <svg
                        width="22"
                        height="22"
                        viewBox="0 0 24 24"
                        fill="none"
                        style={{
                          flexShrink: 0,
                          opacity: citeBadgeProgress,
                          transform: `scale(${(0.75 + 0.25 * citeBadgeProgress).toFixed(3)})`,
                        }}
                      >
                        <circle cx="12" cy="12" r="10" fill={P.teal} />
                        <path
                          d="M7.5 12.2L10.6 15.2L16.8 9"
                          stroke="#FFFFFF"
                          strokeWidth="2.3"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Main Workspace (matching end of Scene 3 with Pratama 2023 in library) */}
      <div style={{ position: 'relative', flex: 1, display: 'flex', minHeight: 0 }}>
        {/* Left Sidebar */}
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
          <div
            style={{
              height: 68,
              borderRadius: 8,
              backgroundColor: MENDELEY_BLUE,
              color: P.white,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: 30,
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

        {/* Main Library Table Area */}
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
                <path
                  d="M20 20L16.2 16.2"
                  stroke="#94A3B8"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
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
              gridTemplateColumns: '1.15fr 0.55fr 1.85fr 0.75fr',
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

          <div style={{ padding: '18px 24px', display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div
              style={{
                borderRadius: 12,
                padding: '20px 18px',
                backgroundColor: 'rgba(230, 243, 248, 0.58)',
                border: '2px solid rgba(0, 115, 152, 0.42)',
                display: 'grid',
                gridTemplateColumns: '1.15fr 0.55fr 1.85fr 0.75fr',
                alignItems: 'start',
                gap: 8,
              }}
            >
              <div style={{ fontSize: 22, fontWeight: 700, color: '#0F172A' }}>
                {ENTRY.authors}
              </div>
              <div style={{ fontSize: 22, fontWeight: 600, color: '#334155' }}>
                {ENTRY.year}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, paddingRight: 8 }}>
                <div
                  style={{
                    fontSize: 21,
                    fontWeight: 700,
                    lineHeight: 1.32,
                    color: '#0B4F6C',
                  }}
                >
                  {ENTRY.title}
                </div>
                <div style={{ fontSize: 17, fontStyle: 'italic', color: '#475569' }}>
                  {ENTRY.journal}
                </div>
              </div>
              <div
                style={{
                  fontSize: 18,
                  fontWeight: 600,
                  color: P.teal,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                <span
                  style={{
                    width: 9,
                    height: 9,
                    borderRadius: 99,
                    backgroundColor: '#10B981',
                    flexShrink: 0,
                  }}
                />
                <span>Just now</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Cursor: click "Tools" -> move down & click "Install Mendeley Cite for Microsoft Word" */}
      <AnimatedCursor
        waypoints={[
          [88, 520, 440],
          [B.clickTools, 210, 216],
          [148, 210, 216],
          [B.clickInstallCite, 412, 326],
          [214, 412, 326],
        ]}
        clicks={[{ frame: B.clickTools }, { frame: B.clickInstallCite }]}
        size={40}
        color="#111827"
        strokeColor="#FFFFFF"
        accentColor={MENDELEY_BLUE}
        enableClickSfx={true}
      />
    </div>
  );
};
