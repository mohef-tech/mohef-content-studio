import React from 'react';
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import {
  CheckCircle2,
  ClipboardCheck,
  Database,
  KeyRound,
  Lock,
  MessageCircle,
  ShieldCheck,
  Store,
  UserCheck,
} from 'lucide-react';
import { CYBER_FONTS as F, CYBER_PALETTE as P, CYBER_S4_BEAT as B } from '../timeline';
import { PhoneStatusBar } from './LoginScreens';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

type TestStep = {
  key: string;
  title: string;
  detail: string;
  startFrame: number;
  doneFrame: number;
};

const TEST_STEPS: TestStep[] = [
  {
    key: 'flow',
    title: 'Uji Alur & Fungsi',
    detail: 'Cek alur kasir, form, dan simpan data',
    startFrame: B.test1Start,
    doneFrame: B.test1Done,
  },
  {
    key: 'auth',
    title: 'Cek Hak Akses & Login',
    detail: 'Verifikasi sesi dan batas peran akun',
    startFrame: B.test2Start,
    doneFrame: B.test2Done,
  },
  {
    key: 'sec',
    title: 'Uji Keamanan Data',
    detail: 'Validasi input dan koneksi terenkripsi',
    startFrame: B.test3Start,
    doneFrame: B.test3Done,
  },
  {
    key: 'ready',
    title: 'Verifikasi Siap Pakai',
    detail: 'Pastikan sistem stabil sebelum dipakai',
    startFrame: B.test4Start,
    doneFrame: B.test4Done,
  },
];

type CalmModule = {
  key: string;
  title: string;
  sub: string;
  status: string;
  activeFrame: number;
  icon: (color: string, size: number) => React.ReactNode;
};

const CALM_MODULES: CalmModule[] = [
  {
    key: 'chat',
    title: 'Chat Pelanggan',
    sub: 'Pesan masuk & riwayat rapi',
    status: 'Normal',
    activeFrame: B.modChat,
    icon: (color, size) => <MessageCircle size={size} color={color} strokeWidth={2.4} />,
  },
  {
    key: 'data',
    title: 'Data Usaha',
    sub: 'Database aman di sistemmu',
    status: 'Aman',
    activeFrame: B.modData,
    icon: (color, size) => <Database size={size} color={color} strokeWidth={2.4} />,
  },
  {
    key: 'ops',
    title: 'Operasional',
    sub: 'Kasir, stok & laporan berjalan',
    status: 'Lancar',
    activeFrame: B.modOps,
    icon: (color, size) => <ClipboardCheck size={size} color={color} strokeWidth={2.4} />,
  },
];

export const PhoneVerifiedScreen: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const collapseT = interpolate(frame, [B.collapseStart, B.collapseEnd], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
  const phase2Opacity = interpolate(frame, [B.collapseStart + 10, B.collapseEnd + 6], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const keyMoveT = interpolate(frame, [B.keyMoveStart, B.keyMoveEnd], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
  const readyPop = spring({
    frame: frame - B.ready,
    fps,
    config: { damping: 14, stiffness: 170 },
  });

  const isReady = frame >= B.ready;
  const isOwned = keyMoveT > 0.85;
  const calmPulse = 0.55 + 0.45 * Math.sin(frame / 12);

  const passedCount = TEST_STEPS.filter((s) => frame >= s.doneFrame).length;
  const barProgress = interpolate(
    frame,
    [B.test1Start, B.test4Done],
    [0.06, 1],
    { ...clamp, easing: Easing.out(Easing.quad) }
  );

  return (
    <div style={{ position: 'absolute', inset: 0, backgroundColor: P.bg, overflow: 'hidden' }}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(500px 420px at 50% 14%, rgba(249,115,22,0.20), transparent 72%), radial-gradient(480px 440px at 50% 78%, rgba(16,185,129,0.16), transparent 75%)',
        }}
      />

      {/* Header Dashboard Sistem Usaha Sendiri */}
      <div
        style={{
          position: 'absolute',
          left: 28,
          right: 28,
          top: 72,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 13 }}>
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: 16,
              background: 'linear-gradient(135deg, #F97316, #EA580C)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 10px 22px rgba(249,115,22,0.32)',
            }}
          >
            <Store size={29} color="#FFFFFF" strokeWidth={2.4} />
          </div>
          <div>
            <div style={{ fontFamily: F.heading, fontWeight: 800, fontSize: 25, color: P.white }}>
              Sistem Usaha Sendiri
            </div>
            <div style={{ fontFamily: F.mono, fontWeight: 700, fontSize: 16, color: P.orangeBright, marginTop: 2 }}>
              sistem.usahamu.id
            </div>
          </div>
        </div>

        <div
          style={{
            padding: '7px 14px',
            borderRadius: 999,
            backgroundColor: isReady ? 'rgba(16,185,129,0.18)' : 'rgba(249,115,22,0.18)',
            border: `1.5px solid ${isReady ? '#34D399' : '#FB923C'}`,
            display: 'flex',
            alignItems: 'center',
            gap: 7,
            fontFamily: F.body,
            fontWeight: 700,
            fontSize: 15,
            color: isReady ? '#6EE7B7' : '#FED7AA',
          }}
        >
          <span
            style={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              backgroundColor: isReady ? '#34D399' : '#FB923C',
              opacity: isReady ? 0.75 + calmPulse * 0.25 : 0.6 + 0.4 * Math.sin(frame / 5),
            }}
          />
          {isOwned ? 'Tenang' : isReady ? 'Siap Pakai' : 'Uji Sistem'}
        </div>
      </div>

      {/* Tahap 1: Checklist Tahapan Pengujian & Keamanan -> mengecil jadi pita terverifikasi */}
      {collapseT < 1 && (
        <div
          style={{
            position: 'absolute',
            left: 28,
            right: 28,
            top: 152,
            borderRadius: 24,
            backgroundColor: P.surface,
            border: `2px solid ${isReady ? '#34D399' : P.border}`,
            padding: '18px 20px',
            opacity: 1 - collapseT,
            transform: `translate3d(0, ${-collapseT * 24}px, 0) scale(${1 - collapseT * 0.04})`,
            transformOrigin: 'top center',
            boxShadow: isReady ? '0 16px 36px rgba(16,185,129,0.18)' : '0 14px 30px rgba(0,0,0,0.32)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
            <span
              style={{
                fontFamily: F.heading,
                fontWeight: 700,
                fontSize: 17,
                letterSpacing: 0.7,
                color: isReady ? '#6EE7B7' : P.muted,
              }}
            >
              TAHAPAN PENGUJIAN & KEAMANAN
            </span>
            <span
              style={{
                fontFamily: F.body,
                fontWeight: 700,
                fontSize: 15,
                color: isReady ? '#34D399' : P.orangeBright,
              }}
            >
              {passedCount === TEST_STEPS.length ? 'Lolos Semua' : 'Memeriksa...'}
            </span>
          </div>

          <div
            style={{
              height: 7,
              borderRadius: 999,
              backgroundColor: '#0A1324',
              overflow: 'hidden',
              marginBottom: 16,
            }}
          >
            <div
              style={{
                width: `${barProgress * 100}%`,
                height: '100%',
                borderRadius: 999,
                background: isReady
                  ? 'linear-gradient(90deg, #10B981, #34D399)'
                  : 'linear-gradient(90deg, #F97316, #FB923C)',
              }}
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {TEST_STEPS.map((step) => {
              const running = frame >= step.startFrame && frame < step.doneFrame;
              const done = frame >= step.doneFrame;
              const pop = spring({
                frame: frame - step.doneFrame,
                fps,
                config: { damping: 14, stiffness: 180 },
              });
              const scanX = running
                ? interpolate(frame, [step.startFrame, step.doneFrame], [-100, 100], clamp)
                : 0;

              return (
                <div
                  key={step.key}
                  style={{
                    position: 'relative',
                    overflow: 'hidden',
                    borderRadius: 18,
                    padding: '14px 16px',
                    backgroundColor: done
                      ? 'rgba(16,185,129,0.12)'
                      : running
                        ? 'rgba(249,115,22,0.12)'
                        : '#0A1324',
                    border: `1.5px solid ${done ? '#34D399' : running ? '#FB923C' : P.border}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 12,
                    transform: done ? `scale(${1 + (1 - pop) * 0.03})` : undefined,
                  }}
                >
                  {running && (
                    <div
                      style={{
                        position: 'absolute',
                        inset: 0,
                        background:
                          'linear-gradient(90deg, transparent 0%, rgba(251,146,60,0.16) 50%, transparent 100%)',
                        transform: `translateX(${scanX}%)`,
                        pointerEvents: 'none',
                      }}
                    />
                  )}

                  <div>
                    <div
                      style={{
                        fontFamily: F.heading,
                        fontWeight: 700,
                        fontSize: 22,
                        color: done || running ? P.white : P.muted,
                      }}
                    >
                      {step.title}
                    </div>
                    <div
                      style={{
                        fontFamily: F.body,
                        fontWeight: 500,
                        fontSize: 16,
                        color: done ? '#A7F3D0' : running ? '#FED7AA' : P.subtle,
                        marginTop: 2,
                      }}
                    >
                      {step.detail}
                    </div>
                  </div>

                  {done ? (
                    <div
                      style={{
                        width: 42,
                        height: 42,
                        borderRadius: 13,
                        backgroundColor: 'rgba(16,185,129,0.22)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                        transform: `scale(${pop})`,
                      }}
                    >
                      <CheckCircle2 size={25} color="#34D399" strokeWidth={2.6} />
                    </div>
                  ) : running ? (
                    <div
                      style={{
                        padding: '6px 12px',
                        borderRadius: 999,
                        backgroundColor: 'rgba(249,115,22,0.22)',
                        fontFamily: F.body,
                        fontWeight: 700,
                        fontSize: 14,
                        color: '#FED7AA',
                        flexShrink: 0,
                      }}
                    >
                      Uji...
                    </div>
                  ) : (
                    <div
                      style={{
                        width: 34,
                        height: 34,
                        borderRadius: 11,
                        border: `2px dashed ${P.border}`,
                        flexShrink: 0,
                      }}
                    />
                  )}
                </div>
              );
            })}
          </div>

          {/* Banner Status Siap Pakai */}
          {isReady && (
            <div
              style={{
                marginTop: 14,
                borderRadius: 18,
                padding: '14px 18px',
                background: 'linear-gradient(135deg, rgba(16,185,129,0.24), rgba(5,150,105,0.16))',
                border: '2px solid #34D399',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                transform: `scale(${0.92 + 0.08 * readyPop})`,
                opacity: Math.min(1, readyPop * 1.4),
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <ShieldCheck size={30} color="#34D399" strokeWidth={2.5} />
                <div>
                  <div style={{ fontFamily: F.heading, fontWeight: 800, fontSize: 21, color: P.white }}>
                    Status: Siap Pakai
                  </div>
                  <div style={{ fontFamily: F.body, fontWeight: 600, fontSize: 15, color: '#A7F3D0' }}>
                    Lolos testing & keamanan Mohef Tech
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Tahap 2: Pita Terverifikasi + Kunci Kendali Berpindah + Dashboard Tenang */}
      {phase2Opacity > 0 && (
        <div
          style={{
            position: 'absolute',
            left: 28,
            right: 28,
            top: 150,
            opacity: phase2Opacity,
            transform: `translate3d(0, ${(1 - phase2Opacity) * 20}px, 0)`,
          }}
        >
          {/* Pita ringkas hasil lolos pengujian */}
          <div
            style={{
              height: 58,
              borderRadius: 18,
              backgroundColor: 'rgba(16,185,129,0.14)',
              border: '1.5px solid rgba(52,211,153,0.65)',
              padding: '0 16px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 14,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <ShieldCheck size={22} color="#34D399" strokeWidth={2.5} />
              <span style={{ fontFamily: F.heading, fontWeight: 700, fontSize: 18, color: P.white }}>
                Lolos Testing & Keamanan
              </span>
            </div>
            <span style={{ fontFamily: F.body, fontWeight: 700, fontSize: 15, color: '#6EE7B7' }}>
              Siap Pakai
            </span>
          </div>

          {/* Kartu Perpindahan Kunci Kendali Akun & Data ke Pemilik Usaha */}
          <div
            style={{
              borderRadius: 24,
              backgroundColor: P.surface,
              border: `2px solid ${isOwned ? '#34D399' : P.border}`,
              padding: '16px 18px',
              marginBottom: 16,
              boxShadow: isOwned ? '0 14px 32px rgba(16,185,129,0.18)' : '0 12px 26px rgba(0,0,0,0.28)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
              <span
                style={{
                  fontFamily: F.heading,
                  fontWeight: 700,
                  fontSize: 17,
                  letterSpacing: 0.7,
                  color: isOwned ? '#6EE7B7' : P.muted,
                }}
              >
                KENDALI AKUN & DATA
              </span>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  fontFamily: F.body,
                  fontWeight: 700,
                  fontSize: 16,
                  color: isOwned ? '#34D399' : P.orangeBright,
                }}
              >
                {isOwned ? <UserCheck size={18} color="#34D399" strokeWidth={2.5} /> : <Lock size={16} color={P.orangeBright} strokeWidth={2.5} />}
                {isOwned ? 'Di Tanganmu' : 'Serah Terima...'}
              </span>
            </div>

            <div
              style={{
                position: 'relative',
                height: 76,
                borderRadius: 18,
                backgroundColor: '#0A1324',
                border: `1.5px solid ${P.border}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '0 16px',
              }}
            >
              <div style={{ opacity: interpolate(keyMoveT, [0, 0.75], [1, 0.35], clamp) }}>
                <div style={{ fontFamily: F.body, fontWeight: 600, fontSize: 14, color: '#94A3B8' }}>Tahap Uji</div>
                <div style={{ fontFamily: F.heading, fontWeight: 700, fontSize: 17, color: '#64748B' }}>Mohef Tech</div>
              </div>

              <div style={{ textAlign: 'right', opacity: interpolate(keyMoveT, [0.35, 1], [0.45, 1], clamp) }}>
                <div style={{ fontFamily: F.body, fontWeight: 700, fontSize: 14, color: '#6EE7B7' }}>Pemilik Usaha</div>
                <div style={{ fontFamily: F.heading, fontWeight: 800, fontSize: 19, color: P.white }}>
                  Kendali Penuh
                </div>
              </div>

              <div
                style={{
                  position: 'absolute',
                  left: 138,
                  right: 160,
                  top: '50%',
                  height: 3,
                  marginTop: -1.5,
                  borderRadius: 2,
                  background: `linear-gradient(90deg, rgba(249,115,22,0.45), ${keyMoveT > 0.7 ? 'rgba(16,185,129,0.8)' : 'rgba(148,163,184,0.35)'})`,
                }}
              />

              <div
                style={{
                  position: 'absolute',
                  top: 12,
                  left: interpolate(keyMoveT, [0, 1], [130, 272]),
                  width: 52,
                  height: 52,
                  borderRadius: 15,
                  background:
                    keyMoveT > 0.7
                      ? 'linear-gradient(135deg, #10B981, #059669)'
                      : 'linear-gradient(135deg, #F97316, #EA580C)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow:
                    keyMoveT > 0.7 ? '0 0 22px rgba(16,185,129,0.55)' : '0 0 18px rgba(249,115,22,0.45)',
                }}
              >
                <KeyRound size={25} color="#FFFFFF" strokeWidth={2.5} />
              </div>
            </div>
          </div>

          {/* 3 Modul Dashboard Berjalan Normal & Tenang di Satu Tempat */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div
              style={{
                fontFamily: F.heading,
                fontWeight: 700,
                fontSize: 16,
                letterSpacing: 0.9,
                color: P.muted,
                paddingLeft: 4,
              }}
            >
              DASHBOARD BERJALAN TENANG
            </div>

            {CALM_MODULES.map((mod) => {
              const active = frame >= mod.activeFrame;
              const pop = spring({
                frame: frame - mod.activeFrame,
                fps,
                config: { damping: 15, stiffness: 170 },
              });

              return (
                <div
                  key={mod.key}
                  style={{
                    height: 112,
                    borderRadius: 22,
                    backgroundColor: active ? P.surfaceHi : 'rgba(15, 26, 48, 0.55)',
                    border: `2px solid ${active ? 'rgba(52,211,153,0.72)' : P.border}`,
                    padding: '0 18px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    boxShadow: active ? '0 12px 26px rgba(16,185,129,0.14)' : undefined,
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 15,
                      opacity: active ? 1 : 0.45,
                      transform: active ? `translate3d(${(1 - pop) * -18}px, 0, 0)` : undefined,
                    }}
                  >
                    <div
                      style={{
                        width: 64,
                        height: 64,
                        borderRadius: 18,
                        backgroundColor: active ? 'rgba(16,185,129,0.18)' : 'rgba(255,255,255,0.05)',
                        border: `1.5px solid ${active ? 'rgba(52,211,153,0.65)' : P.border}`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      {mod.icon(active ? '#34D399' : P.muted, 32)}
                    </div>
                    <div>
                      <div style={{ fontFamily: F.heading, fontWeight: 800, fontSize: 23, color: P.white }}>
                        {mod.title}
                      </div>
                      <div
                        style={{
                          fontFamily: F.body,
                          fontWeight: 500,
                          fontSize: 16,
                          color: active ? '#A7F3D0' : P.muted,
                          marginTop: 2,
                        }}
                      >
                        {mod.sub}
                      </div>
                    </div>
                  </div>

                  <div
                    style={{
                      padding: '6px 13px',
                      borderRadius: 999,
                      backgroundColor: active ? 'rgba(16,185,129,0.2)' : 'rgba(255,255,255,0.06)',
                      border: `1px solid ${active ? 'rgba(52,211,153,0.55)' : P.border}`,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 7,
                      opacity: active ? pop : 0.4,
                    }}
                  >
                    <span
                      style={{
                        width: 8,
                        height: 8,
                        borderRadius: '50%',
                        backgroundColor: active ? '#34D399' : P.muted,
                        opacity: active ? 0.7 + calmPulse * 0.3 : 0.5,
                      }}
                    />
                    <span
                      style={{
                        fontFamily: F.body,
                        fontWeight: 700,
                        fontSize: 15,
                        color: active ? '#6EE7B7' : P.muted,
                      }}
                    >
                      {mod.status}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Bar bawah pengisi layar HP */}
      <div
        style={{
          position: 'absolute',
          left: 28,
          right: 28,
          bottom: 46,
          height: 82,
          borderRadius: 20,
          backgroundColor: 'rgba(15, 26, 48, 0.85)',
          border: `1.5px solid ${isOwned ? 'rgba(52,211,153,0.45)' : P.border}`,
          padding: '0 20px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <ShieldCheck size={26} color={isReady ? '#34D399' : P.orangeBright} strokeWidth={2.4} />
          <div>
            <div style={{ fontFamily: F.heading, fontWeight: 700, fontSize: 19, color: P.white }}>
              {isOwned ? 'Usaha Jalan Lebih Tenang' : 'Standar Uji Mohef Tech'}
            </div>
            <div style={{ fontFamily: F.body, fontWeight: 500, fontSize: 15, color: isOwned ? '#A7F3D0' : P.muted }}>
              {isOwned ? 'Chat, data, dan operasional rapi di satu tempat' : 'Pengujian alur & keamanan sebelum serah terima'}
            </div>
          </div>
        </div>
      </div>

      <PhoneStatusBar light={true} />
    </div>
  );
};
