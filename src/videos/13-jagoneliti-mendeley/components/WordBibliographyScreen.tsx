import React from 'react';
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { AnimatedCursor, useCursorTargetState } from '../../../lib/motion-craft';
import { JAGONELITI_FONTS as F, JAGONELITI_PALETTE as P } from '../timeline';
import { JAGONELITI_S3_ENTRY as ENTRY } from '../scene3Timeline';
import { JAGONELITI_S6_BEATS as B } from '../scene6Timeline';
import { MendeleyLogoMark } from './MendeleyDownloadBrowser';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const MENDELEY_BLUE = '#007398';

const WORD_TABS = ['File', 'Home', 'Insert', 'Layout', 'References', 'Review', 'View'] as const;

export const WordBibliographyScreen: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const moreBtnState = useCursorTargetState(frame, B.clickMore, 8);
  const insertBibBtnState = useCursorTargetState(frame, B.clickInsertBib, 8);

  // Seamless start from Scene 5 end state: "(Pratama, 2023)" settles from subtle highlight to normal text,
  // then pulses green together with the inserted bibliography entry during "cocok dengan sitasimu"
  const initialCitAlpha = interpolate(frame, [0, 18], [0.16, 0], clamp);
  const initialCitBorder = interpolate(frame, [0, 18], [0.35, 0], clamp);

  const isCaretPlaced = frame >= B.placeCaret;
  const caretGapHeight = isCaretPlaced
    ? interpolate(frame, [B.placeCaret - 4, B.placeCaret + 4], [0, 32], {
        ...clamp,
        easing: Easing.out(Easing.cubic),
      })
    : 0;

  const caretBlinkOn =
    isCaretPlaced &&
    frame < B.bibInsert &&
    Math.floor((frame - B.placeCaret) / 14) % 2 === 0;

  const isMoreOpen = frame >= B.moreDropdownOpen && frame < B.insertBibHoldEnd + 4;
  const moreDropdownProgress = isMoreOpen
    ? interpolate(frame, [B.moreDropdownOpen, B.moreDropdownReady], [0, 1], {
        ...clamp,
        easing: Easing.out(Easing.cubic),
      }) *
      interpolate(frame, [B.insertBibHoldEnd - 4, B.insertBibHoldEnd + 4], [1, 0], clamp)
    : 0;

  const isBibInserted = frame >= B.bibInsert;
  const bibSpring = isBibInserted
    ? spring({
        frame: Math.max(0, frame - B.bibInsert),
        fps,
        config: { damping: 14, stiffness: 200, mass: 0.65 },
      })
    : 0;

  const bibHighlightAlpha = isBibInserted
    ? interpolate(
        frame,
        [B.bibInsert, B.bibInsert + 10, B.zoomOutArrive + 10, B.closingEnter],
        [0, 0.28, 0.22, 0.08],
        clamp
      )
    : 0;

  const bibBorderAlpha = isBibInserted
    ? interpolate(
        frame,
        [B.bibInsert, B.bibInsert + 10, B.zoomOutArrive + 10, B.closingEnter],
        [0, 0.85, 0.65, 0.25],
        clamp
      )
    : 0;

  const matchCitAlpha =
    frame >= B.zoomOutStart - 6
      ? interpolate(
          frame,
          [B.zoomOutStart - 6, B.zoomOutStart + 8, B.zoomOutArrive + 12, B.closingEnter],
          [0, 0.3, 0.24, 0.08],
          clamp
        )
      : 0;

  const matchCitBorder =
    frame >= B.zoomOutStart - 6
      ? interpolate(
          frame,
          [B.zoomOutStart - 6, B.zoomOutStart + 8, B.zoomOutArrive + 12, B.closingEnter],
          [0, 0.85, 0.65, 0.25],
          clamp
        )
      : 0;

  const effectiveCitAlpha = Math.max(initialCitAlpha, matchCitAlpha);
  const effectiveCitBorder = Math.max(initialCitBorder, matchCitBorder);

  const cursorOpacity =
    interpolate(frame, [B.placeCaret - 12, B.placeCaret - 4], [0, 1], clamp) *
    interpolate(frame, [B.panBackBibStart + 2, B.panBackBibStart + 14], [1, 0], clamp);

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
      {/* Word Top Title Bar */}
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

      {/* Word Ribbon Tabs (References active, matching end of Scene 5) */}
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
          const isActive = tab === 'References';
          return (
            <div
              key={tab}
              style={{
                padding: '9px 18px 8px',
                fontSize: 19,
                fontWeight: isActive ? 600 : 400,
                color: isActive ? P.wordBlue : P.white,
                backgroundColor: isActive ? P.wordRibbonBg : 'transparent',
                borderTopLeftRadius: 5,
                borderTopRightRadius: 5,
              }}
            >
              {tab}
            </div>
          );
        })}
      </div>

      {/* Word References Ribbon */}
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
              <rect
                x="4"
                y="4"
                width="20"
                height="20"
                rx="2"
                fill="#FFFFFF"
                stroke="#605E5C"
                strokeWidth="1.5"
              />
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
                <rect
                  x="4"
                  y="3"
                  width="16"
                  height="18"
                  rx="2"
                  fill="#FFFFFF"
                  stroke="#605E5C"
                  strokeWidth="1.5"
                />
                <path
                  d="M8 8H16M8 12H14M8 16H12"
                  stroke={P.wordBlue}
                  strokeWidth="1.7"
                  strokeLinecap="round"
                />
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
              backgroundColor: 'rgba(0, 115, 152, 0.14)',
              border: '1.5px solid rgba(0, 115, 152, 0.45)',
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

      {/* Workspace Area: Document (Left) + Mendeley Cite Task Pane (Right) */}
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
                width: 628,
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

          {/* Document Page */}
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
                width: 628,
                height: 1120,
                backgroundColor: P.white,
                boxShadow: '0 12px 34px rgba(16, 36, 44, 0.14), 0 2px 6px rgba(0, 0, 0, 0.08)',
                border: '1px solid #D6D3D1',
                padding: '40px 42px',
                boxSizing: 'border-box',
                fontFamily: F.wordDoc,
                color: P.ink,
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  top: 20,
                  right: 42,
                  fontSize: 19,
                  color: '#6B7280',
                }}
              >
                14
              </div>

              <div
                style={{
                  fontSize: 25,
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
                  fontSize: 26,
                  lineHeight: 1.68,
                  textIndent: 44,
                  color: '#111827',
                }}
              >
                Motivasi belajar berpengaruh terhadap hasil belajar siswa
                <span
                  style={{
                    display: 'inline-block',
                    marginLeft: 5,
                    padding: '1px 7px',
                    textIndent: 0,
                    borderRadius: 6,
                    backgroundColor: `rgba(16, 185, 129, ${effectiveCitAlpha.toFixed(3)})`,
                    border: `1.5px solid rgba(16, 86, 84, ${effectiveCitBorder.toFixed(3)})`,
                    fontWeight: 600,
                    color: '#0F172A',
                  }}
                >
                  (Pratama, 2023)
                </span>.</p>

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
                  fontSize: 27,
                  fontWeight: 700,
                  marginBottom: 22,
                  color: '#111827',
                }}
              >
                Daftar Pustaka
              </div>

              {/* Caret line below "Daftar Pustaka" */}
              {isCaretPlaced && !isBibInserted && (
                <div
                  style={{
                    height: Math.round(caretGapHeight),
                    display: 'flex',
                    alignItems: 'center',
                    marginBottom: 6,
                  }}
                >
                  <span
                    style={{
                      display: 'inline-block',
                      width: 3,
                      height: 28,
                      backgroundColor: '#111827',
                      opacity: caretBlinkOn ? 1 : 0,
                    }}
                  />
                </div>
              )}

              {/* Automatically generated bibliography entry */}
              {isBibInserted && (
                <div
                  style={{
                    overflow: 'hidden',
                    maxHeight: Math.round(160 * Math.min(1, bibSpring)),
                    opacity: Math.min(1, bibSpring * 1.4),
                    marginBottom: 16,
                    padding: '8px 12px',
                    marginLeft: -12,
                    marginRight: -12,
                    borderRadius: 8,
                    backgroundColor: `rgba(16, 185, 129, ${bibHighlightAlpha.toFixed(3)})`,
                    border: `1.5px solid rgba(16, 86, 84, ${bibBorderAlpha.toFixed(3)})`,
                    boxShadow:
                      bibHighlightAlpha > 0.14
                        ? `0 4px 14px rgba(16, 185, 129, ${(bibHighlightAlpha * 0.75).toFixed(3)})`
                        : undefined,
                    fontSize: 21,
                    lineHeight: 1.56,
                    paddingLeft: 48,
                    textIndent: -36,
                    color: '#111827',
                    transform: `translateY(${((1 - Math.min(1, bibSpring)) * 8).toFixed(2)}px)`,
                  }}
                >
                  {ENTRY.authors}. ({ENTRY.year}). {ENTRY.title}. <em>{ENTRY.journal}</em>.
                </div>
              )}

              <div
                style={{
                  fontSize: 21,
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
                  fontSize: 21,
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

        {/* Mendeley Cite Side Panel */}
        <div
          style={{
            width: 396,
            backgroundColor: '#FFFFFF',
            borderLeft: `1.5px solid ${P.wordBorder}`,
            boxShadow: '-6px 0 24px rgba(15, 23, 42, 0.08)',
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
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
              position: 'relative',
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
                position: 'relative',
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                borderBottom: '1px solid #E2E8F0',
                marginTop: 12,
                paddingBottom: 6,
                fontSize: 15,
              }}
            >
              <span
                style={{
                  width: 92,
                  fontWeight: isMoreOpen ? 500 : 700,
                  color: isMoreOpen ? '#64748B' : MENDELEY_BLUE,
                  borderBottom: isMoreOpen ? '2.5px solid transparent' : `2.5px solid ${MENDELEY_BLUE}`,
                  paddingBottom: 8,
                  marginBottom: -2,
                }}
              >
                References
              </span>
              <span
                style={{
                  width: 124,
                  fontWeight: 500,
                  color: '#64748B',
                  paddingBottom: 8,
                  marginBottom: -2,
                }}
              >
                Citation settings
              </span>

              {/* "More" button with 3 dots: x = 706 + 92 + 12 + 124 + 12 = 946..1042 (width 96, center X = 994), y = 412..446 (center Y = 429) */}
              <div
                style={{
                  width: 96,
                  height: 34,
                  borderRadius: 6,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 6,
                  fontWeight: isMoreOpen || moreBtnState.isHovered ? 700 : 500,
                  color: isMoreOpen || moreBtnState.isHovered ? MENDELEY_BLUE : '#475569',
                  backgroundColor: isMoreOpen
                    ? '#E6F3F8'
                    : moreBtnState.isHovered
                    ? '#F1F5F9'
                    : 'transparent',
                  border: isMoreOpen
                    ? `1.5px solid ${MENDELEY_BLUE}`
                    : '1.5px solid transparent',
                  transform: `scale(${moreBtnState.buttonScale.toFixed(4)})`,
                  boxSizing: 'border-box',
                }}
              >
                <span>More</span>
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <circle cx="3.2" cy="8" r="1.4" fill="currentColor" />
                  <circle cx="8" cy="8" r="1.4" fill="currentColor" />
                  <circle cx="12.8" cy="8" r="1.4" fill="currentColor" />
                </svg>
              </div>

              {/* Authentic Mendeley Cite "More" Dropdown Menu */}
              {moreDropdownProgress > 0.01 && (
                <div
                  style={{
                    position: 'absolute',
                    top: 40,
                    right: 0,
                    width: 270,
                    padding: 8,
                    borderRadius: 10,
                    backgroundColor: '#FFFFFF',
                    border: '1.5px solid #CBD5E1',
                    boxShadow: '0 14px 32px rgba(15, 23, 42, 0.2)',
                    zIndex: 30,
                    opacity: moreDropdownProgress,
                    transform: `translateY(${((1 - moreDropdownProgress) * -8).toFixed(2)}px) scale(${(0.96 + 0.04 * moreDropdownProgress).toFixed(3)})`,
                    transformOrigin: 'top right',
                    boxSizing: 'border-box',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 4,
                  }}
                >
                  {/* First item: "Insert Bibliography" -> x = 793..1044 (center X = 918.5), y = 461.5..509.5 (center Y = 485.5) */}
                  <div
                    style={{
                      width: '100%',
                      height: 48,
                      borderRadius: 7,
                      padding: '0 12px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                      backgroundColor:
                        insertBibBtnState.isClicked || frame >= B.clickInsertBib
                          ? '#CFEAF4'
                          : insertBibBtnState.isHovered
                          ? '#E6F3F8'
                          : 'transparent',
                      border:
                        insertBibBtnState.isHovered || frame >= B.clickInsertBib
                          ? `1.5px solid ${MENDELEY_BLUE}`
                          : '1.5px solid transparent',
                      color: '#0F172A',
                      fontSize: 16,
                      fontWeight: 600,
                      transform: `scale(${insertBibBtnState.buttonScale.toFixed(4)})`,
                      boxSizing: 'border-box',
                    }}
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                      <path
                        d="M5 6H19M5 12H19M5 18H14"
                        stroke={MENDELEY_BLUE}
                        strokeWidth="2.1"
                        strokeLinecap="round"
                      />
                    </svg>
                    <span>Insert Bibliography</span>
                  </div>

                  <div
                    style={{
                      width: '100%',
                      height: 40,
                      borderRadius: 7,
                      padding: '0 12px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                      color: '#475569',
                      fontSize: 15,
                      fontWeight: 500,
                      boxSizing: 'border-box',
                    }}
                  >
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none">
                      <path
                        d="M20 11A8 8 0 0 0 6.3 5.3L4 8M4 4V8H8M4 13A8 8 0 0 0 17.7 18.7L20 16M20 20V16H16"
                        stroke="#64748B"
                        strokeWidth="1.9"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    <span>Update from library</span>
                  </div>
                </div>
              )}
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

            {/* Pratama 2023 Reference Card (checked from end of Scene 5) */}
            <div
              style={{
                marginTop: 12,
                padding: '16px 14px',
                borderRadius: 12,
                backgroundColor: '#DCF0F7',
                border: `2px solid ${MENDELEY_BLUE}`,
                boxShadow: '0 10px 24px rgba(0, 115, 152, 0.2)',
                display: 'flex',
                alignItems: 'flex-start',
                gap: 12,
              }}
            >
              <div
                style={{
                  width: 22,
                  height: 22,
                  marginTop: 2,
                  borderRadius: 4,
                  border: `2px solid ${MENDELEY_BLUE}`,
                  backgroundColor: MENDELEY_BLUE,
                  flexShrink: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <path
                    d="M2.5 7.2L5.6 10.3L11.5 3.7"
                    stroke="#FFFFFF"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>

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

            {/* Mendeley Cite Action Footer (matching end of Scene 5) */}
            <div
              style={{
                marginTop: 34,
                paddingTop: 18,
                borderTop: '1px solid #E2E8F0',
              }}
            >
              <div
                style={{
                  width: '100%',
                  height: 52,
                  borderRadius: 8,
                  backgroundColor: MENDELEY_BLUE,
                  color: '#FFFFFF',
                  fontFamily: F.wordUi,
                  fontSize: 18,
                  fontWeight: 600,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 4px 12px rgba(0, 115, 152, 0.24)',
                }}
              >
                Insert citation
              </div>
            </div>
          </div>
        </div>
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
          <span>{isBibInserted ? '55 words' : '44 words'}</span>
          <span>Indonesian</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <span>100%</span>
        </div>
      </div>

      {/* Cursor: Below "Daftar Pustaka" -> exact center of "More ⋯" -> exact center of "Insert Bibliography" */}
      {cursorOpacity > 0.01 && (
        <div style={{ opacity: cursorOpacity, pointerEvents: 'none' }}>
          <AnimatedCursor
            waypoints={[
              [B.placeCaret - 12, 115, 745],
              [B.placeCaret, 76, 738],
              [B.bibHoldEnd, 76, 738],
              [B.panMoreArrive, 989, 425],
              [B.clickMore, 989, 425],
              [B.moreDropdownReady, 989, 425],
              [B.zoomInsertBibArrive, 913, 481],
              [B.clickInsertBib, 913, 481],
              [B.panBackBibStart + 16, 913, 481],
            ]}
            clicks={[
              { frame: B.placeCaret },
              { frame: B.clickMore },
              { frame: B.clickInsertBib },
            ]}
            size={40}
            color="#111827"
            strokeColor="#FFFFFF"
            accentColor={MENDELEY_BLUE}
            enableClickSfx={true}
          />
        </div>
      )}
    </div>
  );
};
