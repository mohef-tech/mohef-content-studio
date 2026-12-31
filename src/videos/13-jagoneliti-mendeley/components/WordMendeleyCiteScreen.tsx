import React from 'react';
import { Easing, interpolate, useCurrentFrame } from 'remotion';
import { AnimatedCursor, useCursorTargetState } from '../../../lib/motion-craft';
import { JAGONELITI_FONTS as F, JAGONELITI_PALETTE as P } from '../timeline';
import { JAGONELITI_S3_ENTRY as ENTRY } from '../scene3Timeline';
import { JAGONELITI_S4_BEATS as B } from '../scene4Timeline';
import { MendeleyLogoMark } from './MendeleyDownloadBrowser';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const MENDELEY_BLUE = '#007398';

const WORD_TABS = ['File', 'Home', 'Insert', 'Layout', 'References', 'Review', 'View'] as const;

export const WordMendeleyCiteScreen: React.FC = () => {
  const frame = useCurrentFrame();

  const refTabState = useCursorTargetState(frame, B.clickReferences, 8);
  const mendeleyCiteState = useCursorTargetState(frame, B.clickMendeleyCite, 8);

  const isReferencesActive = frame >= B.clickReferences;

  const panelProgress = interpolate(
    frame,
    [B.panelOpenStart, B.panelOpenEnd],
    [0, 1],
    { ...clamp, easing: Easing.out(Easing.cubic) }
  );

  const panelWidth = Math.round(396 * panelProgress);
  const docPaperWidth = Math.round(interpolate(panelProgress, [0, 1], [932, 628], clamp));
  const docPaperPaddingX = Math.round(interpolate(panelProgress, [0, 1], [72, 42], clamp));

  return (
    <div
      style={{
        position: 'relative',
        width: 1080,
        height: 1920,
        backgroundColor: P.wordCanvasBg,
        fontFamily: F.wordUi,
        userSelect: 'none',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Word Top Title Bar (safe zone top offset) */}
      <div
        style={{
          height: 176,
          backgroundColor: P.wordBlue,
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          padding: '0 26px 14px',
          color: P.white,
          boxSizing: 'border-box',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path
              d="M5 4H16L20 8V20H5V4Z"
              stroke="#FFFFFF"
              strokeWidth="1.9"
              strokeLinejoin="round"
            />
            <rect x="8" y="4" width="7" height="5" stroke="#FFFFFF" strokeWidth="1.6" />
            <rect x="8" y="13" width="9" height="7" stroke="#FFFFFF" strokeWidth="1.6" />
          </svg>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path
              d="M9 10H4V5M4.5 10C6.2 7.2 9.2 5.5 12.6 5.5C17.2 5.5 20.5 8.8 20.5 13.2C20.5 16.5 18.4 19 15.2 20"
              stroke="#FFFFFF"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path
              d="M15 10H20V5M19.5 10C17.8 7.2 14.8 5.5 11.4 5.5C6.8 5.5 3.5 8.8 3.5 13.2C3.5 16.5 5.6 19 8.8 20"
              stroke="#FFFFFF"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        <div
          style={{
            fontSize: 20,
            fontWeight: 500,
            letterSpacing: 0.2,
            color: 'rgba(255,255,255,0.96)',
          }}
        >
          Skripsi_Bab2.docx - Word
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 22, opacity: 0.9 }}>
          <div style={{ width: 14, height: 2, backgroundColor: P.white }} />
          <div
            style={{
              width: 13,
              height: 13,
              border: '1.8px solid #FFFFFF',
              borderRadius: 1,
            }}
          />
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path
              d="M2 2L12 12M12 2L2 12"
              stroke="#FFFFFF"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>
        </div>
      </div>

      {/* Word Ribbon Tabs */}
      <div
        style={{
          height: 46,
          backgroundColor: P.wordBlue,
          display: 'flex',
          alignItems: 'flex-end',
          padding: '0 22px',
          gap: 6,
        }}
      >
        {WORD_TABS.map((tab) => {
          const isActive =
            (!isReferencesActive && tab === 'Home') ||
            (isReferencesActive && tab === 'References');
          const isRef = tab === 'References';
          const refHovered = isRef && !isReferencesActive && refTabState.isHovered;

          return (
            <div
              key={tab}
              style={{
                padding: '9px 18px 8px',
                fontSize: 19,
                fontWeight: isActive || refHovered ? 600 : 400,
                color: isActive ? P.wordBlue : P.white,
                backgroundColor: isActive
                  ? P.wordRibbonBg
                  : refHovered
                  ? 'rgba(255, 255, 255, 0.2)'
                  : 'transparent',
                borderTopLeftRadius: 5,
                borderTopRightRadius: 5,
                transform: isRef ? `scale(${refTabState.buttonScale.toFixed(4)})` : undefined,
              }}
            >
              {tab}
            </div>
          );
        })}
      </div>

      {/* Word Ribbon Content */}
      {!isReferencesActive ? (
        <div
          style={{
            height: 108,
            backgroundColor: P.wordRibbonBg,
            borderBottom: `1.5px solid ${P.wordBorder}`,
            display: 'flex',
            alignItems: 'stretch',
            padding: '12px 24px 8px',
            gap: 20,
            boxSizing: 'border-box',
          }}
        >
          {/* Font Group */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              paddingRight: 20,
              borderRight: `1px solid ${P.wordBorder}`,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div
                style={{
                  backgroundColor: P.white,
                  border: '1px solid #C8C6C4',
                  borderRadius: 3,
                  padding: '4px 12px',
                  fontSize: 16,
                  color: P.ink,
                  minWidth: 168,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <span>Times New Roman</span>
                <span style={{ fontSize: 11, color: P.inkMuted }}>▾</span>
              </div>
              <div
                style={{
                  backgroundColor: P.white,
                  border: '1px solid #C8C6C4',
                  borderRadius: 3,
                  padding: '4px 10px',
                  fontSize: 16,
                  color: P.ink,
                  minWidth: 52,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <span>12</span>
                <span style={{ fontSize: 11, color: P.inkMuted }}>▾</span>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 14, paddingLeft: 2 }}>
              <span style={{ fontSize: 18, fontWeight: 700, color: P.ink }}>B</span>
              <span
                style={{
                  fontSize: 18,
                  fontStyle: 'italic',
                  fontFamily: 'Georgia, serif',
                  color: P.ink,
                }}
              >
                I
              </span>
              <span style={{ fontSize: 18, textDecoration: 'underline', color: P.ink }}>U</span>
              <span
                style={{
                  fontSize: 18,
                  fontWeight: 600,
                  color: P.ink,
                  borderBottom: '3.5px solid #C81E1E',
                  lineHeight: 1.05,
                  padding: '0 2px',
                }}
              >
                A
              </span>
              <span style={{ marginLeft: 'auto', fontSize: 13, color: P.inkMuted }}>Font</span>
            </div>
          </div>

          {/* Paragraph Group */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              paddingRight: 20,
              borderRight: `1px solid ${P.wordBorder}`,
              minWidth: 230,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, paddingTop: 2 }}>
              {[0, 1, 2, 3].map((alignIdx) => (
                <svg key={alignIdx} width="22" height="18" viewBox="0 0 22 18" fill="none">
                  <line x1="1" y1="2" x2="21" y2="2" stroke="#323130" strokeWidth="1.8" />
                  <line
                    x1={alignIdx === 1 ? 4 : alignIdx === 2 ? 6 : 1}
                    y1="7"
                    x2={alignIdx === 1 ? 18 : alignIdx === 3 ? 21 : 16}
                    y2="7"
                    stroke="#323130"
                    strokeWidth="1.8"
                  />
                  <line x1="1" y1="12" x2="21" y2="12" stroke="#323130" strokeWidth="1.8" />
                  <line
                    x1={alignIdx === 1 ? 5 : alignIdx === 2 ? 8 : 1}
                    y1="17"
                    x2={alignIdx === 1 ? 17 : alignIdx === 3 ? 21 : 14}
                    y2="17"
                    stroke="#323130"
                    strokeWidth="1.8"
                  />
                </svg>
              ))}
            </div>
            <div style={{ textAlign: 'center', fontSize: 13, color: P.inkMuted }}>Paragraph</div>
          </div>

          {/* Styles Group */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              flex: 1,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div
                style={{
                  backgroundColor: P.white,
                  border: `1.5px solid ${P.wordBlue}`,
                  borderRadius: 3,
                  padding: '6px 14px',
                  minWidth: 108,
                  textAlign: 'center',
                }}
              >
                <div style={{ fontSize: 16, fontFamily: F.wordDoc, color: P.ink }}>AaBbCcDd</div>
                <div style={{ fontSize: 12, color: P.inkMuted, marginTop: 1 }}>Normal</div>
              </div>
              <div
                style={{
                  backgroundColor: P.white,
                  border: '1px solid #C8C6C4',
                  borderRadius: 3,
                  padding: '6px 14px',
                  minWidth: 112,
                  textAlign: 'center',
                }}
              >
                <div style={{ fontSize: 16, fontWeight: 600, color: '#2F5496' }}>AaBbCcDd</div>
                <div style={{ fontSize: 12, color: P.inkMuted, marginTop: 1 }}>Heading 1</div>
              </div>
            </div>
            <div style={{ textAlign: 'center', fontSize: 13, color: P.inkMuted }}>Styles</div>
          </div>
        </div>
      ) : (
        /* Word "References" Tab Ribbon */
        <div
          style={{
            height: 108,
            backgroundColor: P.wordRibbonBg,
            borderBottom: `1.5px solid ${P.wordBorder}`,
            display: 'flex',
            alignItems: 'stretch',
            padding: '10px 24px 8px',
            gap: 18,
            boxSizing: 'border-box',
          }}
        >
          {/* Table of Contents */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              alignItems: 'center',
              paddingRight: 18,
              borderRight: `1px solid ${P.wordBorder}`,
              minWidth: 136,
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
              <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
                <rect x="4" y="4" width="20" height="20" rx="2" fill="#FFFFFF" stroke="#605E5C" strokeWidth="1.5" />
                <line x1="8" y1="9" x2="20" y2="9" stroke={P.wordBlue} strokeWidth="2" />
                <line x1="10" y1="14" x2="20" y2="14" stroke="#605E5C" strokeWidth="1.6" />
                <line x1="10" y1="19" x2="18" y2="19" stroke="#605E5C" strokeWidth="1.6" />
              </svg>
              <span style={{ fontSize: 13, color: P.ink, textAlign: 'center', lineHeight: 1.15 }}>
                Table of Contents
              </span>
            </div>
            <span style={{ fontSize: 12, color: P.inkMuted }}>Table of Contents</span>
          </div>

          {/* Footnotes */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              alignItems: 'center',
              paddingRight: 18,
              borderRight: `1px solid ${P.wordBorder}`,
              minWidth: 124,
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
              <div
                style={{
                  fontSize: 22,
                  fontWeight: 700,
                  fontFamily: 'Georgia, serif',
                  color: P.ink,
                  lineHeight: 1.15,
                }}
              >
                AB<sup style={{ fontSize: 13, color: P.wordBlue }}>1</sup>
              </div>
              <span style={{ fontSize: 13, color: P.ink, textAlign: 'center', lineHeight: 1.15 }}>
                Insert Footnote
              </span>
            </div>
            <span style={{ fontSize: 12, color: P.inkMuted }}>Footnotes</span>
          </div>

          {/* Citations & Bibliography */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              paddingRight: 18,
              borderRight: `1px solid ${P.wordBorder}`,
              minWidth: 300,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3 }}>
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
                  <rect x="4" y="3" width="16" height="18" rx="2" fill="#FFFFFF" stroke="#605E5C" strokeWidth="1.5" />
                  <path d="M8 8H16M8 12H14M8 16H12" stroke={P.wordBlue} strokeWidth="1.7" strokeLinecap="round" />
                </svg>
                <span style={{ fontSize: 13, color: P.ink }}>Insert Citation</span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <div style={{ fontSize: 13, color: P.ink }}>Manage Sources</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ fontSize: 13, color: P.inkMuted }}>Style:</span>
                  <span
                    style={{
                      backgroundColor: P.white,
                      border: '1px solid #C8C6C4',
                      borderRadius: 3,
                      padding: '2px 10px',
                      fontSize: 13,
                      color: P.ink,
                    }}
                  >
                    APA ▾
                  </span>
                </div>
              </div>
            </div>
            <div style={{ textAlign: 'center', fontSize: 12, color: P.inkMuted }}>
              Citations &amp; Bibliography
            </div>
          </div>

          {/* Mendeley Cite Add-in Icon (center-right at x ≈ 785, well inside safe zone) */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              alignItems: 'center',
              paddingRight: 18,
              borderRight: `1px solid ${P.wordBorder}`,
              minWidth: 134,
            }}
          >
            <div
              style={{
                padding: '6px 14px',
                borderRadius: 6,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 4,
                backgroundColor:
                  mendeleyCiteState.isHovered || frame >= B.clickMendeleyCite
                    ? 'rgba(0, 115, 152, 0.14)'
                    : 'transparent',
                border:
                  mendeleyCiteState.isHovered || frame >= B.clickMendeleyCite
                    ? '1.5px solid rgba(0, 115, 152, 0.45)'
                    : '1.5px solid transparent',
                transform: `scale(${mendeleyCiteState.buttonScale.toFixed(4)})`,
              }}
            >
              <MendeleyLogoMark size={38} />
              <span
                style={{
                  fontSize: 14,
                  fontWeight: 600,
                  color: '#1E293B',
                  lineHeight: 1.15,
                  textAlign: 'center',
                }}
              >
                Mendeley Cite
              </span>
            </div>
            <span style={{ fontSize: 12, color: P.inkMuted }}>Mendeley</span>
          </div>

          {/* Captions */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              alignItems: 'center',
              flex: 1,
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
                <rect x="4" y="4" width="16" height="11" rx="1.5" stroke="#605E5C" strokeWidth="1.5" />
                <line x1="5" y1="19" x2="19" y2="19" stroke={P.wordBlue} strokeWidth="1.8" />
              </svg>
              <span style={{ fontSize: 13, color: P.ink }}>Insert Caption</span>
            </div>
            <span style={{ fontSize: 12, color: P.inkMuted }}>Captions</span>
          </div>
        </div>
      )}

      {/* Workspace Area: Document (Left) + Mendeley Cite Task Pane (Right, non-overlapping) */}
      <div style={{ flex: 1, display: 'flex', minHeight: 0, position: 'relative' }}>
        {/* Word Document Canvas */}
        <div
          style={{
            flex: 1,
            minWidth: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}
        >
          {/* Ruler */}
          <div
            style={{
              width: '100%',
              height: 26,
              backgroundColor: '#FAF9F8',
              borderBottom: `1px solid ${P.wordBorder}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <div
              style={{
                width: docPaperWidth,
                height: 18,
                backgroundColor: P.white,
                borderLeft: '44px solid #E1DFDD',
                borderRight: '44px solid #E1DFDD',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '0 20px',
                fontSize: 12,
                color: '#605E5C',
                boxSizing: 'border-box',
              }}
            >
              {['1', '2', '3', '4', '5', '6'].map((num) => (
                <span key={num}>{num}</span>
              ))}
            </div>
          </div>

          {/* Document Page (same Skripsi_Bab2.docx from Scene 1) */}
          <div
            style={{
              flex: 1,
              width: '100%',
              display: 'flex',
              justifyContent: 'center',
              paddingTop: 22,
              boxSizing: 'border-box',
            }}
          >
            <div
              style={{
                position: 'relative',
                width: docPaperWidth,
                height: 1120,
                backgroundColor: P.white,
                boxShadow: '0 12px 34px rgba(16, 36, 44, 0.14), 0 2px 6px rgba(0, 0, 0, 0.08)',
                border: '1px solid #D6D3D1',
                padding: `40px ${docPaperPaddingX}px`,
                boxSizing: 'border-box',
                fontFamily: F.wordDoc,
                color: P.ink,
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  top: 20,
                  right: docPaperPaddingX,
                  fontSize: 19,
                  color: '#6B7280',
                }}
              >
                14
              </div>

              <div
                style={{
                  fontSize: panelProgress > 0.4 ? 25 : 27,
                  fontWeight: 700,
                  marginTop: 8,
                  marginBottom: 16,
                  color: '#111827',
                }}
              >
                2.1 Kajian Pustaka
              </div>

              <p
                style={{
                  margin: 0,
                  fontSize: panelProgress > 0.4 ? 26 : 30,
                  lineHeight: 1.68,
                  textIndent: 44,
                  color: '#111827',
                }}
              >
                Motivasi belajar berpengaruh terhadap hasil belajar siswa (Pratama, 2023).
              </p>

              <div
                style={{
                  marginTop: 42,
                  marginBottom: 28,
                  borderTop: '1.5px dashed #D6D3D1',
                }}
              />

              <div
                style={{
                  textAlign: 'center',
                  fontSize: panelProgress > 0.4 ? 27 : 31,
                  fontWeight: 700,
                  marginBottom: 22,
                  color: '#111827',
                }}
              >
                Daftar Pustaka
              </div>

              <div
                style={{
                  fontSize: panelProgress > 0.4 ? 21 : 23,
                  lineHeight: 1.56,
                  paddingLeft: 36,
                  textIndent: -36,
                  marginBottom: 16,
                  color: '#1F2937',
                }}
              >
                Hidayat, D. (2021). Pengaruh lingkungan belajar terhadap prestasi akademik mahasiswa.{' '}
                <em>Jurnal Pendidikan Indonesia</em>, 10(2), 114–125.
              </div>

              <div
                style={{
                  fontSize: panelProgress > 0.4 ? 21 : 23,
                  lineHeight: 1.56,
                  paddingLeft: 36,
                  textIndent: -36,
                  color: '#1F2937',
                }}
              >
                Nugroho, A., &amp; Santoso, B. (2022). Strategi pembelajaran aktif pada pendidikan
                menengah. Pustaka Akademika.
              </div>
            </div>
          </div>
        </div>

        {/* Mendeley Cite Side Panel (zero account/email/user info, non-overlapping) */}
        {panelProgress > 0.01 && (
          <div
            style={{
              width: panelWidth,
              backgroundColor: '#FFFFFF',
              borderLeft: `1.5px solid ${P.wordBorder}`,
              boxShadow: '-6px 0 24px rgba(15, 23, 42, 0.08)',
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
              opacity: panelProgress,
            }}
          >
            <div
              style={{
                width: 396,
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                padding: '22px 28px 24px 22px',
                boxSizing: 'border-box',
              }}
            >
              {/* Panel Header */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  paddingBottom: 16,
                  borderBottom: '1px solid #E2E8F0',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <MendeleyLogoMark size={30} />
                  <span
                    style={{
                      fontFamily: F.heading,
                      fontSize: 22,
                      fontWeight: 700,
                      color: '#0F172A',
                      letterSpacing: -0.3,
                    }}
                  >
                    Mendeley Cite
                  </span>
                </div>
                <span style={{ fontSize: 18, color: '#94A3B8' }}>×</span>
              </div>

              {/* Panel Tabs */}
              <div
                style={{
                  display: 'flex',
                  gap: 18,
                  borderBottom: '1px solid #E2E8F0',
                  marginTop: 12,
                  paddingBottom: 10,
                  fontSize: 15,
                }}
              >
                <span
                  style={{
                    fontWeight: 700,
                    color: MENDELEY_BLUE,
                    borderBottom: `2.5px solid ${MENDELEY_BLUE}`,
                    paddingBottom: 8,
                    marginBottom: -11,
                  }}
                >
                  References
                </span>
                <span style={{ fontWeight: 500, color: '#64748B' }}>Citation settings</span>
                <span style={{ fontWeight: 500, color: '#64748B' }}>More</span>
              </div>

              {/* Search References */}
              <div
                style={{
                  marginTop: 16,
                  height: 42,
                  borderRadius: 8,
                  border: '1px solid #CBD5E1',
                  backgroundColor: '#F8FAFC',
                  padding: '0 12px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  fontSize: 15,
                  color: '#94A3B8',
                }}
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
                  <circle cx="11" cy="11" r="7" stroke="#94A3B8" strokeWidth="2.2" />
                  <path
                    d="M20 20L16.2 16.2"
                    stroke="#94A3B8"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  />
                </svg>
                <span>Search for references</span>
              </div>

              <div
                style={{
                  marginTop: 16,
                  fontSize: 14,
                  fontWeight: 700,
                  color: '#64748B',
                  textTransform: 'uppercase',
                  letterSpacing: 0.5,
                }}
              >
                All References
              </div>

              {/* Pratama 2023 Reference Card */}
              <div
                style={{
                  marginTop: 12,
                  padding: '16px 14px',
                  borderRadius: 12,
                  backgroundColor: '#E6F3F8',
                  border: `2px solid ${MENDELEY_BLUE}`,
                  boxShadow: '0 8px 20px rgba(0, 115, 152, 0.14)',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 12,
                }}
              >
                <div
                  style={{
                    width: 20,
                    height: 20,
                    marginTop: 3,
                    borderRadius: 4,
                    border: `2px solid ${MENDELEY_BLUE}`,
                    backgroundColor: '#FFFFFF',
                    flexShrink: 0,
                  }}
                />
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <div
                    style={{
                      fontSize: 18,
                      fontWeight: 700,
                      lineHeight: 1.32,
                      color: '#0B4F6C',
                    }}
                  >
                    {ENTRY.title}
                  </div>
                  <div
                    style={{
                      fontSize: 16,
                      fontWeight: 700,
                      color: '#0F172A',
                    }}
                  >
                    {ENTRY.authors} · {ENTRY.year}
                  </div>
                  <div style={{ fontSize: 14, fontStyle: 'italic', color: '#475569' }}>
                    {ENTRY.journal}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Word Bottom Status Bar */}
      <div
        style={{
          height: 42,
          backgroundColor: P.wordRibbonBg,
          borderTop: `1px solid ${P.wordBorder}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 24px',
          fontSize: 15,
          color: P.inkMuted,
        }}
      >
        <div style={{ display: 'flex', gap: 26 }}>
          <span>Page 1 of 2</span>
          <span>42 words</span>
          <span>Indonesian</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <span>100%</span>
        </div>
      </div>

      {/* Cursor: click "References" tab -> move to "Mendeley Cite" icon and click */}
      <AnimatedCursor
        waypoints={[
          [246, 720, 420],
          [B.clickReferences, 451, 200],
          [306, 451, 200],
          [B.clickMendeleyCite, 785, 276],
          [356, 785, 276],
        ]}
        clicks={[{ frame: B.clickReferences }, { frame: B.clickMendeleyCite }]}
        size={40}
        color="#111827"
        strokeColor="#FFFFFF"
        accentColor={P.wordBlue}
        enableClickSfx={true}
      />
    </div>
  );
};
