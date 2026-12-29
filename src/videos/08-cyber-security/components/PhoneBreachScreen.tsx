import React from 'react';
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { AlertTriangle, ChevronLeft, ExternalLink, Lock, LockOpen, MessageSquareWarning, ShieldOff } from 'lucide-react';
import { CYBER_FONTS as F, CYBER_S2_BEAT as B } from '../timeline';
import { ACCOUNTS, LoginScreens, PhoneStatusBar } from './LoginScreens';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

export const PhoneBreachScreen: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const notifIn = spring({ frame: frame - B.notif, fps, config: { damping: 16, stiffness: 210 } });
  const chatIn = spring({ frame: frame - B.chatOpen, fps, config: { damping: 18, stiffness: 165 } });
  const msgIn = spring({ frame: frame - B.msgIn, fps, config: { damping: 15, stiffness: 185 } });
  const tapPress = interpolate(frame, [B.tap - 2, B.tap, B.tap + 5], [0, 1, 0], clamp);

  const warnT = interpolate(frame, [B.warning - 2, B.warning + 8], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const warnFlash = interpolate(frame, [B.warning - 2, B.warning + 2, B.warning + 12], [0, 0.85, 0], clamp);

  const twoFaFocus = interpolate(frame, [B.twoFa, B.twoFa + 8, B.unlockStart - 6, B.unlockStart], [0, 1, 1, 0.35], clamp);
  const toggleOff = interpolate(frame, [B.twoFaOff - 4, B.twoFaOff + 4], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const warnPulse = frame >= B.warning ? 0.5 + 0.5 * Math.sin((frame - B.warning) / 6) : 0;

  return (
    <div style={{ position: 'absolute', inset: 0, backgroundColor: '#FFFFFF', overflow: 'hidden' }}>
      {warnT < 1 && <LoginScreens frozenFrame={150} />}

      {frame >= B.notif && chatIn < 0.9 && (
        <div
          style={{
            position: 'absolute',
            left: 20,
            right: 20,
            top: 76,
            borderRadius: 24,
            backgroundColor: 'rgba(15, 23, 42, 0.94)',
            padding: '16px 20px',
            display: 'flex',
            alignItems: 'center',
            gap: 14,
            boxShadow: '0 16px 32px rgba(0,0,0,0.3)',
            transform: `translate3d(0, ${(1 - notifIn) * -100}px, 0)`,
            opacity: notifIn * (1 - chatIn),
          }}
        >
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: 14,
              backgroundColor: '#25D366',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <MessageSquareWarning size={26} color="#FFFFFF" />
          </div>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontFamily: F.heading, fontWeight: 700, fontSize: 20, color: '#FFFFFF' }}>
              +62 851-7409-218
            </div>
            <div style={{ fontFamily: F.body, fontWeight: 500, fontSize: 18, color: '#CBD5E1' }}>
              Paket COD usahamu tertahan...
            </div>
          </div>
        </div>
      )}

      {frame >= B.chatOpen && warnT < 1 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundColor: '#EFEAE2',
            transform: `translate3d(0, ${(1 - chatIn) * 260}px, 0)`,
            opacity: chatIn,
          }}
        >
          {/* Chat top bar */}
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: 0,
              height: 180,
              backgroundColor: '#075E54',
              padding: '84px 24px 16px',
              display: 'flex',
              alignItems: 'center',
              gap: 14,
            }}
          >
            <ChevronLeft size={32} color="#FFFFFF" strokeWidth={2.5} />
            <div
              style={{
                width: 62,
                height: 62,
                borderRadius: '50%',
                backgroundColor: '#334155',
                border: '2px solid rgba(255,255,255,0.28)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <MessageSquareWarning size={30} color="#FDE047" />
            </div>
            <div>
              <div style={{ fontFamily: F.heading, fontWeight: 700, fontSize: 25, color: '#FFFFFF' }}>
                +62 851-7409-218
              </div>
              <div style={{ fontFamily: F.body, fontWeight: 600, fontSize: 18, color: '#FDE68A' }}>
                Nomor tidak dikenal
              </div>
            </div>
          </div>

          <div
            style={{
              position: 'absolute',
              top: 204,
              left: '50%',
              transform: 'translateX(-50%)',
              padding: '6px 18px',
              borderRadius: 12,
              backgroundColor: 'rgba(15,23,42,0.1)',
              fontFamily: F.body,
              fontWeight: 600,
              fontSize: 18,
              color: '#475569',
            }}
          >
            Hari ini
          </div>

          {/* Incoming phishing chat bubble */}
          {frame >= B.msgIn && (
            <div
              style={{
                position: 'absolute',
                left: 24,
                right: 54,
                top: 258,
                borderRadius: '24px 24px 24px 8px',
                backgroundColor: '#FFFFFF',
                padding: '22px 24px',
                boxShadow: '0 8px 24px rgba(0,0,0,0.08)',
                transformOrigin: 'left top',
                transform: `scale(${0.86 + 0.14 * msgIn}) translate3d(0, ${(1 - msgIn) * 28}px, 0)`,
                opacity: msgIn,
              }}
            >
              <div
                style={{
                  fontFamily: F.body,
                  fontWeight: 600,
                  fontSize: 24,
                  lineHeight: 1.38,
                  color: '#111827',
                  marginBottom: 18,
                }}
              >
                Paket COD usahamu tertahan. Konfirmasi alamat sekarang lewat tautan ini:
              </div>

              <div
                style={{
                  borderRadius: 18,
                  backgroundColor: tapPress > 0.2 ? '#DBEAFE' : '#EFF6FF',
                  border: `2px solid ${tapPress > 0.2 ? '#2563EB' : '#93C5FD'}`,
                  padding: '16px 18px',
                  transform: `scale(${1 - tapPress * 0.04})`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                }}
              >
                <div style={{ minWidth: 0 }}>
                  <div
                    style={{
                      fontFamily: F.mono,
                      fontWeight: 700,
                      fontSize: 21,
                      color: '#1D4ED8',
                      textDecoration: 'underline',
                    }}
                  >
                    cek-resi-usaha.xyz/login
                  </div>
                  <div style={{ fontFamily: F.body, fontWeight: 600, fontSize: 18, color: '#64748B', marginTop: 4 }}>
                    Ketuk untuk verifikasi paket
                  </div>
                </div>
                <ExternalLink size={26} color="#1D4ED8" strokeWidth={2.5} style={{ flexShrink: 0 }} />
              </div>

              <div
                style={{
                  textAlign: 'right',
                  fontFamily: F.body,
                  fontWeight: 600,
                  fontSize: 17,
                  color: '#94A3B8',
                  marginTop: 10,
                }}
              >
                09.41
              </div>
            </div>
          )}
        </div>
      )}

      {/* Security warning & cascade unlock screen */}
      {warnT > 0 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundColor: '#16080C',
            opacity: warnT,
          }}
        >
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background:
                'radial-gradient(480px 360px at 50% 16%, rgba(239,68,68,0.34), transparent 75%)',
            }}
          />
          <div
            style={{
              position: 'absolute',
              inset: 10,
              borderRadius: 54,
              border: `3px solid rgba(239, 68, 68, ${0.4 + warnPulse * 0.45})`,
              pointerEvents: 'none',
            }}
          />

          {/* Warning header */}
          <div
            style={{
              position: 'absolute',
              left: 32,
              right: 32,
              top: 94,
              display: 'flex',
              alignItems: 'center',
              gap: 18,
            }}
          >
            <div
              style={{
                width: 82,
                height: 82,
                borderRadius: 24,
                backgroundColor: 'rgba(239,68,68,0.22)',
                border: '2px solid #EF4444',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                boxShadow: `0 0 ${16 + warnPulse * 14}px rgba(239,68,68,0.45)`,
              }}
            >
              <AlertTriangle size={44} color="#FCA5A5" strokeWidth={2.5} />
            </div>
            <div>
              <div style={{ fontFamily: F.heading, fontWeight: 800, fontSize: 30, color: '#FFFFFF', letterSpacing: -0.5 }}>
                PERINGATAN!
              </div>
              <div style={{ fontFamily: F.body, fontWeight: 600, fontSize: 21, color: '#FCA5A5', marginTop: 2 }}>
                Satu akun bocor dari tautan
              </div>
            </div>
          </div>

          {/* 2FA OFF card */}
          <div
            style={{
              position: 'absolute',
              left: 32,
              right: 32,
              top: 210,
              height: 112,
              borderRadius: 24,
              padding: '0 22px',
              backgroundColor: `rgba(239, 68, 68, ${0.14 + twoFaFocus * 0.14})`,
              border: `2px solid rgba(251, 146, 60, ${0.35 + twoFaFocus * 0.65})`,
              boxShadow: twoFaFocus > 0.4 ? `0 0 26px rgba(239,68,68,${twoFaFocus * 0.35})` : undefined,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 14,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <ShieldOff size={36} color="#FB923C" strokeWidth={2.4} />
              <div>
                <div style={{ fontFamily: F.heading, fontWeight: 700, fontSize: 23, color: '#FFFFFF' }}>
                  Verifikasi 2 Langkah
                </div>
                <div style={{ fontFamily: F.body, fontWeight: 700, fontSize: 19, color: '#FCA5A5', marginTop: 2 }}>
                  NONAKTIF
                </div>
              </div>
            </div>

            <div
              style={{
                width: 84,
                height: 44,
                borderRadius: 22,
                backgroundColor: toggleOff > 0.5 ? '#DC2626' : '#475569',
                padding: 5,
                display: 'flex',
                alignItems: 'center',
                flexShrink: 0,
              }}
            >
              <div
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: '50%',
                  backgroundColor: '#FFFFFF',
                  transform: `translate3d(${(1 - toggleOff) * 40}px, 0, 0)`,
                }}
              />
            </div>
          </div>

          <div
            style={{
              position: 'absolute',
              left: 36,
              top: 354,
              fontFamily: F.heading,
              fontWeight: 700,
              fontSize: 19,
              letterSpacing: 1.2,
              color: '#FCA5A5',
              opacity: 0.85,
            }}
          >
            AKUN LAIN IKUT TERBUKA
          </div>

          {/* 4 linked accounts from Scene 1 unlocking one-by-one */}
          <div
            style={{
              position: 'absolute',
              left: 32,
              right: 32,
              top: 396,
              display: 'flex',
              flexDirection: 'column',
              gap: 16,
            }}
          >
            {ACCOUNTS.map((acc, idx) => {
              const unlockAt = B.unlockStart + idx * B.unlockGap;
              const u = spring({ frame: frame - unlockAt, fps, config: { damping: 14, stiffness: 200 } });
              const unlocked = frame >= unlockAt;
              return (
                <div
                  key={acc.key}
                  style={{
                    height: 112,
                    borderRadius: 24,
                    padding: '0 22px',
                    backgroundColor: unlocked ? 'rgba(239, 68, 68, 0.20)' : 'rgba(255, 255, 255, 0.06)',
                    border: `2px solid ${unlocked ? '#FB923C' : 'rgba(255, 255, 255, 0.14)'}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    transform: `scale(${1 + Math.sin(u * Math.PI) * 0.035})`,
                    boxShadow: unlocked ? '0 10px 24px rgba(239,68,68,0.22)' : undefined,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                    <div
                      style={{
                        width: 68,
                        height: 68,
                        borderRadius: 18,
                        backgroundColor: acc.tile,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      {acc.icon(40)}
                    </div>
                    <div>
                      <div style={{ fontFamily: F.heading, fontWeight: 700, fontSize: 26, color: '#FFFFFF' }}>
                        {acc.name}
                      </div>
                      <div
                        style={{
                          fontFamily: F.body,
                          fontWeight: 700,
                          fontSize: 19,
                          color: unlocked ? '#FB923C' : '#94A3B8',
                          marginTop: 2,
                        }}
                      >
                        {unlocked ? 'Ikut kebuka' : 'Terkunci'}
                      </div>
                    </div>
                  </div>

                  <div
                    style={{
                      width: 54,
                      height: 54,
                      borderRadius: 16,
                      backgroundColor: unlocked ? 'rgba(251, 146, 60, 0.24)' : 'rgba(255, 255, 255, 0.08)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {unlocked ? (
                      <LockOpen size={28} color="#FB923C" strokeWidth={2.5} />
                    ) : (
                      <Lock size={26} color="#94A3B8" strokeWidth={2.4} />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {warnFlash > 0 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundColor: `rgba(239, 68, 68, ${warnFlash})`,
            pointerEvents: 'none',
          }}
        />
      )}

      <PhoneStatusBar light={frame >= B.chatOpen} />
    </div>
  );
};
