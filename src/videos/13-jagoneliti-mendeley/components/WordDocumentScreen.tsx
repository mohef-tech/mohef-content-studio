import React from 'react';
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { AnimatedCursor } from '../../../lib/motion-craft';
import {
  JAGONELITI_FONTS as F,
  JAGONELITI_PALETTE as P,
  JAGONELITI_S1_BEATS as B,
} from '../timeline';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

const WORD_TABS = ['File', 'Home', 'Insert', 'Layout', 'References', 'Review', 'View'] as const;

export const WordDocumentScreen: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const circleProgress = interpolate(
    frame,
    [B.citationCircleStart, B.citationCircleStart + 18],
    [0, 1],
    { ...clamp, easing: Easing.out(Easing.cubic) }
  );

  const circlePulse =
    frame >= B.citationCircleStart + 18 && frame <= B.bibPanArrive
      ? 1 + 0.025 * Math.sin((frame - B.citationCircleStart) * 0.28)
      : 1;

  const citationTintOpacity = interpolate(
    frame,
    [B.citationCircleStart + 4, B.citationCircleStart + 16, B.bibPanArrive, B.zoomOutArrive],
    [0, 0.16, 0.16, 0.1],
    clamp
  );

  const bibBoxOpacity = interpolate(
    frame,
    [B.bibHighlightStart, B.bibHighlightStart + 14],
    [0, 1],
    { ...clamp, easing: Easing.out(Easing.cubic) }
  );

  const questionSpring = spring({
    frame: Math.max(0, frame - B.bibQuestionPop),
    fps,
    config: { damping: 11, stiffness: 190, mass: 0.7 },
  });

  const questionVisible = frame >= B.bibQuestionPop;
  const questionPulse = questionVisible
    ? 1 + 0.045 * Math.sin((frame - B.bibQuestionPop) * 0.24)
    : 1;

  const referencesGlow = interpolate(
    frame,
    [B.referencesGlowStart, B.referencesGlowStart + 18],
    [0, 1],
    { ...clamp, easing: Easing.out(Easing.cubic) }
  );

  const referencesPulse =
    frame >= B.referencesGlowStart
      ? 0.55 + 0.45 * Math.sin((frame - B.referencesGlowStart) * 0.22)
      : 0;

  const ovalPerimeter = 640;
  const ovalOffset = ovalPerimeter * (1 - circleProgress);

  return (
    <div
      style={{
        position: 'relative',
        width: 1080,
        height: 1552,
        backgroundColor: P.wordCanvasBg,
        fontFamily: F.wordUi,
        userSelect: 'none',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          height: 46,
          backgroundColor: P.wordBlue,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 22px',
          color: P.white,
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
            fontSize: 19,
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

      <div
        style={{
          height: 44,
          backgroundColor: P.wordBlue,
          display: 'flex',
          alignItems: 'flex-end',
          padding: '0 20px',
          gap: 6,
        }}
      >
        {WORD_TABS.map((tab) => {
          const isHome = tab === 'Home';
          const isReferences = tab === 'References';
          const refHighlighted = isReferences && referencesGlow > 0.02;

          return (
            <div
              key={tab}
              style={{
                position: 'relative',
                padding: '9px 18px 8px',
                fontSize: 19,
                fontWeight: isHome || refHighlighted ? 600 : 400,
                color: isHome ? P.wordBlue : P.white,
                backgroundColor: isHome
                  ? P.wordRibbonBg
                  : refHighlighted
                  ? `rgba(255, 96, 64, ${(0.88 * referencesGlow).toFixed(2)})`
                  : 'transparent',
                borderTopLeftRadius: 5,
                borderTopRightRadius: 5,
                boxShadow: refHighlighted
                  ? `0 0 ${14 + 8 * referencesPulse}px rgba(255, 96, 64, ${(0.75 * referencesGlow).toFixed(2)})`
                  : undefined,
              }}
            >
              {tab}
            </div>
          );
        })}
      </div>

      <div
        style={{
          height: 98,
          backgroundColor: P.wordRibbonBg,
          borderBottom: `1.5px solid ${P.wordBorder}`,
          display: 'flex',
          alignItems: 'stretch',
          padding: '10px 22px 6px',
          gap: 20,
        }}
      >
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
                border: `1px solid #C8C6C4`,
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
                border: `1px solid #C8C6C4`,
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
            <span style={{ fontSize: 18, fontStyle: 'italic', fontFamily: 'Georgia, serif', color: P.ink }}>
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
            <svg width="22" height="18" viewBox="0 0 22 18" fill="none">
              <path d="M5 3V15M5 3L2.5 5.5M5 3L7.5 5.5M5 15L2.5 12.5M5 15L7.5 12.5" stroke="#185ABD" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              <line x1="11" y1="4" x2="21" y2="4" stroke="#323130" strokeWidth="1.8" />
              <line x1="11" y1="9" x2="21" y2="9" stroke="#323130" strokeWidth="1.8" />
              <line x1="11" y1="14" x2="21" y2="14" stroke="#323130" strokeWidth="1.8" />
            </svg>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', gap: 12 }}>
              <svg width="20" height="16" viewBox="0 0 20 16" fill="none">
                <circle cx="2.5" cy="3" r="1.5" fill="#323130" />
                <circle cx="2.5" cy="8" r="1.5" fill="#323130" />
                <circle cx="2.5" cy="13" r="1.5" fill="#323130" />
                <line x1="7" y1="3" x2="19" y2="3" stroke="#323130" strokeWidth="1.6" />
                <line x1="7" y1="8" x2="19" y2="8" stroke="#323130" strokeWidth="1.6" />
                <line x1="7" y1="13" x2="19" y2="13" stroke="#323130" strokeWidth="1.6" />
              </svg>
            </div>
            <span style={{ fontSize: 13, color: P.inkMuted }}>Paragraph</span>
          </div>
        </div>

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
                border: `1px solid #C8C6C4`,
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

      <div
        style={{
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
            width: 950,
            height: 18,
            backgroundColor: P.white,
            borderLeft: `68px solid #E1DFDD`,
            borderRight: `68px solid #E1DFDD`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 24px',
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

      <div
        style={{
          position: 'relative',
          height: 1296,
          display: 'flex',
          justifyContent: 'center',
          paddingTop: 24,
        }}
      >
        <div
          style={{
            position: 'relative',
            width: 950,
            height: 1140,
            backgroundColor: P.white,
            boxShadow: '0 12px 34px rgba(16, 36, 44, 0.14), 0 2px 6px rgba(0, 0, 0, 0.08)',
            border: '1px solid #D6D3D1',
            padding: '44px 74px',
            boxSizing: 'border-box',
            fontFamily: F.wordDoc,
            color: P.ink,
          }}
        >
          <div
            style={{
              position: 'absolute',
              top: 22,
              right: 74,
              fontSize: 19,
              color: '#6B7280',
            }}
          >
            14
          </div>

          <div
            style={{
              fontSize: 27,
              fontWeight: 700,
              marginTop: 8,
              marginBottom: 18,
              letterSpacing: 0.1,
              color: '#111827',
            }}
          >
            2.1 Kajian Pustaka
          </div>

          <p
            style={{
              margin: 0,
              fontSize: 31,
              lineHeight: 1.72,
              textIndent: 52,
              color: '#111827',
            }}
          >
            Motivasi belajar berpengaruh terhadap hasil
            <br />
            belajar siswa{' '}
            <span
              style={{
                position: 'relative',
                display: 'inline-block',
                padding: '2px 8px',
                borderRadius: 8,
                backgroundColor: `rgba(225, 29, 72, ${citationTintOpacity.toFixed(3)})`,
              }}
            >
              <span style={{ fontWeight: circleProgress > 0.2 ? 700 : 400 }}>(Pratama, 2023)</span>
              {circleProgress > 0.01 && (
                <svg
                  viewBox="0 0 260 88"
                  fill="none"
                  style={{
                    position: 'absolute',
                    left: -18,
                    top: -16,
                    width: 'calc(100% + 36px)',
                    height: 'calc(100% + 32px)',
                    overflow: 'visible',
                    pointerEvents: 'none',
                    transform: `scale(${circlePulse.toFixed(4)})`,
                  }}
                >
                  <path
                    d="M 28 16 C 95 2, 210 2, 244 26 C 266 44, 248 74, 198 80 C 122 89, 26 84, 11 56 C -2 32, 18 14, 58 11"
                    stroke={P.redAlert}
                    strokeWidth="5.5"
                    strokeLinecap="round"
                    strokeDasharray={ovalPerimeter}
                    strokeDashoffset={ovalOffset}
                    style={{
                      filter: 'drop-shadow(0 3px 8px rgba(225, 29, 72, 0.35))',
                    }}
                  />
                </svg>
              )}
            </span>
            .
          </p>

          <div
            style={{
              marginTop: 46,
              marginBottom: 32,
              borderTop: '1.5px dashed #D6D3D1',
            }}
          />

          <div
            style={{
              textAlign: 'center',
              fontSize: 31,
              fontWeight: 700,
              marginBottom: 24,
              color: '#111827',
            }}
          >
            Daftar Pustaka
          </div>

          <div
            style={{
              fontSize: 23,
              lineHeight: 1.58,
              paddingLeft: 42,
              textIndent: -42,
              marginBottom: 18,
              color: '#1F2937',
            }}
          >
            Hidayat, D. (2021). Pengaruh lingkungan belajar terhadap prestasi akademik mahasiswa.{' '}
            <em>Jurnal Pendidikan Indonesia</em>, 10(2), 114–125.
          </div>

          <div
            style={{
              fontSize: 23,
              lineHeight: 1.58,
              paddingLeft: 42,
              textIndent: -42,
              marginBottom: 22,
              color: '#1F2937',
            }}
          >
            Nugroho, A., &amp; Santoso, B. (2022). Strategi pembelajaran aktif pada pendidikan
            menengah. Pustaka Akademika.
          </div>

          <div
            style={{
              position: 'relative',
              height: 132,
              borderRadius: 16,
              border:
                bibBoxOpacity > 0.02
                  ? `4px dashed rgba(255, 96, 64, ${(0.95 * bibBoxOpacity).toFixed(2)})`
                  : '4px dashed transparent',
              backgroundColor: `rgba(255, 96, 64, ${(0.11 * bibBoxOpacity).toFixed(3)})`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow:
                bibBoxOpacity > 0.05
                  ? `inset 0 0 24px rgba(225, 29, 72, ${(0.12 * bibBoxOpacity).toFixed(3)})`
                  : undefined,
            }}
          >
            {questionVisible && (
              <div
                style={{
                  fontFamily: F.heading,
                  fontSize: 98,
                  fontWeight: 900,
                  lineHeight: 1,
                  color: P.orange,
                  transform: `scale(${(questionSpring * questionPulse).toFixed(4)})`,
                  textShadow:
                    '0 6px 18px rgba(225, 29, 72, 0.28), 0 2px 0 rgba(255, 255, 255, 0.9)',
                }}
              >
                ?
              </div>
            )}
          </div>
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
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
          <div
            style={{
              width: 96,
              height: 3,
              backgroundColor: '#A19F9D',
              borderRadius: 2,
              position: 'relative',
            }}
          >
            <div
              style={{
                position: 'absolute',
                left: '50%',
                top: -5,
                width: 4,
                height: 13,
                backgroundColor: '#605E5C',
                borderRadius: 2,
              }}
            />
          </div>
          <span>100%</span>
        </div>
      </div>

      <AnimatedCursor
        waypoints={[
          [26, 790, 510],
          [48, 495, 426],
          [88, 495, 426],
          [102, 760, 530],
        ]}
        clicks={[{ frame: B.cursorClick }]}
        size={40}
        color="#111827"
        strokeColor="#FFFFFF"
        accentColor={P.redAlert}
        enableClickSfx={true}
      />
    </div>
  );
};
