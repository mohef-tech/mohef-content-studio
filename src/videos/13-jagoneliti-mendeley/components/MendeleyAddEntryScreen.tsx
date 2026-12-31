import React from 'react';
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { AnimatedCursor, useCursorTargetState } from '../../../lib/motion-craft';
import { JAGONELITI_FONTS as F, JAGONELITI_PALETTE as P } from '../timeline';
import {
  JAGONELITI_S3_BEATS as B,
  JAGONELITI_S3_ENTRY as ENTRY,
} from '../scene3Timeline';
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

function sliceTypedText(text: string, frame: number, startFrame: number, endFrame: number): string {
  if (frame < startFrame) return '';
  const progress = interpolate(frame, [startFrame, endFrame], [0, 1], clamp);
  const count = Math.round(progress * text.length);
  return text.slice(0, count);
}

interface FormFieldProps {
  label: string;
  value: string;
  isFocused: boolean;
  isMultiline?: boolean;
  placeholder?: string;
}

const ManualEntryField: React.FC<FormFieldProps> = ({
  label,
  value,
  isFocused,
  isMultiline = false,
  placeholder = '',
}) => {
  const showCaret = isFocused;
  const hasValue = value.length > 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <label
        style={{
          fontFamily: F.wordUi,
          fontSize: 22,
          fontWeight: 700,
          color: '#334155',
          letterSpacing: -0.1,
        }}
      >
        {label}
      </label>
      <div
        style={{
          minHeight: isMultiline ? 114 : 66,
          borderRadius: 10,
          border: isFocused ? `2.5px solid ${MENDELEY_BLUE}` : '1.5px solid #CBD5E1',
          backgroundColor: isFocused ? '#FFFFFF' : '#F8FAFC',
          padding: isMultiline ? '16px 20px' : '0 20px',
          display: 'flex',
          alignItems: isMultiline ? 'flex-start' : 'center',
          boxShadow: isFocused
            ? '0 0 0 4px rgba(0, 115, 152, 0.14)'
            : 'inset 0 1px 2px rgba(15, 23, 42, 0.04)',
          boxSizing: 'border-box',
        }}
      >
        <span
          style={{
            fontFamily: F.wordUi,
            fontSize: 28,
            fontWeight: hasValue ? 600 : 400,
            lineHeight: 1.38,
            color: hasValue ? '#0F172A' : '#94A3B8',
            wordBreak: 'break-word',
          }}
        >
          {hasValue ? value : placeholder}
          {showCaret && (
            <span
              style={{
                display: 'inline-block',
                width: 3,
                height: 30,
                marginLeft: 3,
                verticalAlign: 'middle',
                backgroundColor: MENDELEY_BLUE,
                borderRadius: 2,
              }}
            />
          )}
        </span>
      </div>
    </div>
  );
};

export const MendeleyAddEntryScreen: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const addNewState = useCursorTargetState(frame, B.clickAddNew, 8);
  const manualItemState = useCursorTargetState(frame, B.clickManual, 8);
  const submitState = useCursorTargetState(frame, B.clickSubmit, 8);

  const dropdownProgress = interpolate(
    frame,
    [B.dropdownOpen, B.dropdownOpen + 10],
    [0, 1],
    { ...clamp, easing: Easing.out(Easing.cubic) }
  );
  const showDropdown = frame >= B.dropdownOpen && frame < B.formOpenStart + 6;

  const formProgress = interpolate(
    frame,
    [B.formOpenStart, B.formOpenStart + 14],
    [0, 1],
    { ...clamp, easing: Easing.out(Easing.cubic) }
  );
  const formCloseProgress = interpolate(
    frame,
    [B.libraryAdded - 6, B.libraryAdded + 4],
    [0, 1],
    { ...clamp, easing: Easing.in(Easing.cubic) }
  );
  const formOpacity = formProgress * (1 - formCloseProgress);
  const showForm = frame >= B.formOpenStart && frame <= B.libraryAdded + 5;

  const isLibraryAdded = frame >= B.libraryAdded;
  const rowReveal = spring({
    frame: Math.max(0, frame - B.libraryAdded),
    fps,
    config: { damping: 14, stiffness: 170, mass: 0.7 },
  });
  const rowHighlightOpacity = interpolate(
    frame,
    [B.libraryAdded, B.libraryAdded + 12, B.zoomOutArrive + 32, B.zoomOutArrive + 64],
    [0, 1, 1, 0.25],
    clamp
  );

  const authorsValue = sliceTypedText(ENTRY.authors, frame, B.typeAuthorsStart, B.typeAuthorsEnd);
  const yearValue = sliceTypedText(ENTRY.year, frame, B.typeYearStart, B.typeYearEnd);
  const titleValue = sliceTypedText(ENTRY.title, frame, B.typeTitleStart, B.typeTitleEnd);
  const journalValue = sliceTypedText(ENTRY.journal, frame, B.typeJournalStart, B.typeJournalEnd);

  const authorsFocused = frame >= B.typeAuthorsStart - 2 && frame < B.typeYearStart - 2;
  const yearFocused = frame >= B.typeYearStart - 2 && frame < B.typeTitleStart - 2;
  const titleFocused = frame >= B.typeTitleStart - 2 && frame < B.typeJournalStart - 1;
  const journalFocused = frame >= B.typeJournalStart - 1 && frame <= B.typeJournalEnd + 4;

  const submitReady = frame >= B.typeJournalEnd - 2;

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
      {/* Top Window Bar (matching end of Scene 2, zero user/account info) */}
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
          zIndex: 20,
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

      {/* Main Workspace */}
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
            position: 'relative',
          }}
        >
          {/* + Add new Button */}
          <div style={{ position: 'relative', marginBottom: 30 }}>
            <div
              style={{
                height: 68,
                borderRadius: 8,
                backgroundColor:
                  addNewState.isHovered || showDropdown ? '#005F7D' : MENDELEY_BLUE,
                color: P.white,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 10,
                boxShadow: '0 8px 20px rgba(0, 115, 152, 0.28)',
                transform: `scale(${addNewState.buttonScale.toFixed(4)})`,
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

            {/* Authentic Mendeley Reference Manager Dropdown Menu */}
            {showDropdown && (
              <div
                style={{
                  position: 'absolute',
                  left: 0,
                  top: 76,
                  width: 348,
                  backgroundColor: '#FFFFFF',
                  borderRadius: 10,
                  border: '1px solid #CBD5E1',
                  boxShadow:
                    '0 18px 38px rgba(15, 23, 42, 0.18), 0 4px 12px rgba(15, 23, 42, 0.08)',
                  padding: '8px 0',
                  zIndex: 40,
                  opacity: dropdownProgress,
                  transform: `translateY(${((1 - dropdownProgress) * -10).toFixed(1)}px) scale(${(
                    0.96 +
                    0.04 * dropdownProgress
                  ).toFixed(4)})`,
                  transformOrigin: 'top left',
                }}
              >
                {/* Item 1: File(s) from computer */}
                <div
                  style={{
                    height: 54,
                    padding: '0 18px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 14,
                    color: '#334155',
                    fontSize: 22,
                    fontWeight: 500,
                  }}
                >
                  <svg width="21" height="21" viewBox="0 0 24 24" fill="none">
                    <path
                      d="M4 6C4 4.9 4.9 4 6 4H10L12 6H18C19.1 6 20 6.9 20 8V18C20 19.1 19.1 20 18 20H6C4.9 20 4 19.1 4 18V6Z"
                      stroke="#64748B"
                      strokeWidth="1.8"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <span>File(s) from computer</span>
                </div>

                {/* Item 2: Add entry manually */}
                <div
                  style={{
                    height: 56,
                    padding: '0 18px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 14,
                    backgroundColor:
                      manualItemState.isHovered || manualItemState.isClicked
                        ? '#E6F3F8'
                        : 'transparent',
                    color:
                      manualItemState.isHovered || manualItemState.isClicked
                        ? '#005F7D'
                        : '#1E293B',
                    fontSize: 22,
                    fontWeight:
                      manualItemState.isHovered || manualItemState.isClicked ? 700 : 500,
                    transform: `scale(${manualItemState.buttonScale.toFixed(4)})`,
                    transformOrigin: 'center left',
                  }}
                >
                  <svg width="21" height="21" viewBox="0 0 24 24" fill="none">
                    <path
                      d="M12 20H21"
                      stroke={
                        manualItemState.isHovered || manualItemState.isClicked
                          ? MENDELEY_BLUE
                          : '#64748B'
                      }
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                    <path
                      d="M16.5 3.5A2.12 2.12 0 0 1 19.5 6.5L7 19L3 20L4 16L16.5 3.5Z"
                      stroke={
                        manualItemState.isHovered || manualItemState.isClicked
                          ? MENDELEY_BLUE
                          : '#64748B'
                      }
                      strokeWidth="1.9"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <span>Add entry manually</span>
                </div>

                {/* Item 3: Import library */}
                <div
                  style={{
                    height: 54,
                    padding: '0 18px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    color: '#334155',
                    fontSize: 22,
                    fontWeight: 500,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                    <svg width="21" height="21" viewBox="0 0 24 24" fill="none">
                      <path
                        d="M12 4V15M12 15L8 11M12 15L16 11"
                        stroke="#64748B"
                        strokeWidth="1.9"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <path
                        d="M5 17V19C5 19.6 5.4 20 6 20H18C18.6 20 19 19.6 19 19V17"
                        stroke="#64748B"
                        strokeWidth="1.9"
                        strokeLinecap="round"
                      />
                    </svg>
                    <span>Import library</span>
                  </div>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                    <path
                      d="M9 6L15 12L9 18"
                      stroke="#64748B"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
              </div>
            )}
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

          {!isLibraryAdded ? (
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
                  <path
                    d="M9.5 13H15.5M9.5 16.5H13.5"
                    stroke="#94A3B8"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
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
                Click <strong style={{ color: MENDELEY_BLUE }}>+ Add new</strong> to add files or
                references to your library.
              </div>
            </div>
          ) : (
            <div style={{ padding: '18px 24px', display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div
                style={{
                  borderRadius: 12,
                  padding: '20px 18px',
                  backgroundColor: `rgba(230, 243, 248, ${(0.45 + 0.55 * rowHighlightOpacity).toFixed(2)})`,
                  border: `2px solid rgba(0, 115, 152, ${(0.28 + 0.62 * rowHighlightOpacity).toFixed(2)})`,
                  boxShadow:
                    rowHighlightOpacity > 0.1
                      ? `0 10px 26px rgba(0, 115, 152, ${(0.18 * rowHighlightOpacity).toFixed(3)})`
                      : 'none',
                  display: 'grid',
                  gridTemplateColumns: '1.15fr 0.55fr 1.85fr 0.75fr',
                  alignItems: 'start',
                  gap: 8,
                  transform: `translateY(${((1 - rowReveal) * 18).toFixed(1)}px) scale(${(
                    0.96 +
                    0.04 * rowReveal
                  ).toFixed(4)})`,
                  opacity: rowReveal,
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
          )}
        </div>

        {/* Full-Frame Mendeley "Add new entry" Form Panel */}
        {showForm && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundColor: '#F8FAFC',
              zIndex: 45,
              opacity: formOpacity,
              transform: `translateY(${((1 - formProgress) * 28).toFixed(1)}px)`,
              display: 'flex',
              flexDirection: 'column',
              padding: '34px 54px 0',
              boxSizing: 'border-box',
            }}
          >
            {/* Form Header */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                paddingBottom: 22,
                borderBottom: '1.5px solid #E2E8F0',
                marginBottom: 26,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <div
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 10,
                    backgroundColor: '#E6F3F8',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                    <path
                      d="M12 20H21"
                      stroke={MENDELEY_BLUE}
                      strokeWidth="2.2"
                      strokeLinecap="round"
                    />
                    <path
                      d="M16.5 3.5A2.12 2.12 0 0 1 19.5 6.5L7 19L3 20L4 16L16.5 3.5Z"
                      stroke={MENDELEY_BLUE}
                      strokeWidth="2"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
                <span
                  style={{
                    fontFamily: F.heading,
                    fontSize: 34,
                    fontWeight: 700,
                    color: '#0F172A',
                    letterSpacing: -0.5,
                  }}
                >
                  Add new entry
                </span>
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  backgroundColor: '#FFFFFF',
                  border: '1.5px solid #CBD5E1',
                  borderRadius: 10,
                  padding: '10px 18px',
                }}
              >
                <span style={{ fontSize: 18, color: '#64748B', fontWeight: 600 }}>
                  Reference type:
                </span>
                <span style={{ fontSize: 20, color: '#0F172A', fontWeight: 700 }}>
                  Journal Article
                </span>
                <span style={{ fontSize: 16, color: '#64748B' }}>▾</span>
              </div>
            </div>

            {/* White Form Card */}
            <div
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: 18,
                border: '1px solid #E2E8F0',
                boxShadow: '0 12px 30px rgba(15, 23, 42, 0.06)',
                padding: '32px 36px 34px',
                display: 'flex',
                flexDirection: 'column',
                gap: 24,
              }}
            >
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1.9fr 0.85fr',
                  gap: 22,
                }}
              >
                <ManualEntryField
                  label="Authors"
                  value={authorsValue}
                  isFocused={authorsFocused}
                  placeholder="Last, First"
                />
                <ManualEntryField
                  label="Year"
                  value={yearValue}
                  isFocused={yearFocused}
                  placeholder="YYYY"
                />
              </div>

              <ManualEntryField
                label="Title"
                value={titleValue}
                isFocused={titleFocused}
                isMultiline
                placeholder="Article title"
              />

              <ManualEntryField
                label="Journal"
                value={journalValue}
                isFocused={journalFocused}
                placeholder="Journal name"
              />

              {/* Form Footer Actions */}
              <div
                style={{
                  marginTop: 8,
                  paddingTop: 22,
                  borderTop: '1px solid #E2E8F0',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'flex-end',
                  gap: 18,
                }}
              >
                <div
                  style={{
                    height: 60,
                    padding: '0 28px',
                    borderRadius: 10,
                    border: '1.5px solid #CBD5E1',
                    backgroundColor: '#FFFFFF',
                    color: '#475569',
                    fontFamily: F.heading,
                    fontSize: 24,
                    fontWeight: 600,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  Cancel
                </div>

                <div
                  style={{
                    position: 'relative',
                    height: 62,
                    minWidth: 210,
                    padding: '0 32px',
                    borderRadius: 10,
                    backgroundColor: submitReady ? MENDELEY_BLUE : '#94A3B8',
                    color: '#FFFFFF',
                    fontFamily: F.heading,
                    fontSize: 25,
                    fontWeight: 700,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: submitReady
                      ? '0 10px 24px rgba(0, 115, 152, 0.34)'
                      : 'none',
                    transform: `scale(${submitState.buttonScale.toFixed(4)})`,
                  }}
                >
                  Add entry
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Cursor Phase 1: Click "+ Add new" -> move down & click "Add entry manually" */}
      <AnimatedCursor
        waypoints={[
          [38, 490, 420],
          [B.clickAddNew, 186, 262],
          [112, 186, 262],
          [B.clickManual, 214, 396],
          [156, 214, 396],
        ]}
        clicks={[{ frame: B.clickAddNew }, { frame: B.clickManual }]}
        size={40}
        color="#111827"
        strokeColor="#FFFFFF"
        accentColor={MENDELEY_BLUE}
        enableClickSfx={true}
      />

      {/* Cursor Phase 2: Move to and click "Add entry" button */}
      <AnimatedCursor
        waypoints={[
          [256, 660, 740],
          [B.clickSubmit, 885, 852],
          [292, 885, 852],
        ]}
        clicks={[{ frame: B.clickSubmit }]}
        size={40}
        color="#111827"
        strokeColor="#FFFFFF"
        accentColor={MENDELEY_BLUE}
        enableClickSfx={true}
      />
    </div>
  );
};
