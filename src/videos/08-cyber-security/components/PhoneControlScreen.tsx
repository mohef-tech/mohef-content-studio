import React from 'react';
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import {
  CheckCircle2,
  ClipboardCheck,
  Database,
  Heart,
  KeyRound,
  Lock,
  MessageCircle,
  Send,
  ShieldCheck,
  Store,
  UserCheck,
} from 'lucide-react';
import { BrandLogo } from '../../../lib/motion-craft';
import { CYBER_FONTS as F, CYBER_PALETTE as P, CYBER_S3_BEAT as B, SCREEN } from '../timeline';
import { PhoneStatusBar } from './LoginScreens';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

type PillarSpec = {
  key: string;
  label: string;
  subOld: string;
  subNew: string;
  moveFrame: number;
  icon: (color: string, size: number) => React.ReactNode;
};

const PILLARS: PillarSpec[] = [
  {
    key: 'chat',
    label: 'Chat Pelanggan',
    subOld: 'Tersebar di DM & WA',
    subNew: 'Terpusat di sistemmu',
    moveFrame: B.moveChat,
    icon: (color, size) => <MessageCircle size={size} color={color} strokeWidth={2.4} />,
  },
  {
    key: 'data',
    label: 'Data Usaha',
    subOld: 'Menempel di platform luar',
    subNew: 'Database milik sendiri',
    moveFrame: B.moveData,
    icon: (color, size) => <Database size={size} color={color} strokeWidth={2.4} />,
  },
  {
    key: 'ops',
    label: 'Operasional',
    subOld: 'Manual & rawan putus',
    subNew: 'Kasir, stok & laporan utuh',
    moveFrame: B.moveOps,
    icon: (color, size) => <ClipboardCheck size={size} color={color} strokeWidth={2.4} />,
  },
];

const PlatformControlBar: React.FC<{ highlight: number }> = ({ highlight }) => {
  const pulse = highlight > 0.2 ? 0.5 + 0.5 * Math.sin(highlight * 6) : 0;
  return (
    <div
      style={{
        position: 'absolute',
        left: 28,
        right: 28,
        top: 86,
        borderRadius: 24,
        backgroundColor: '#130B10',
        border: `2px solid rgba(239, 68, 68, ${0.55 + highlight * 0.4})`,
        padding: '16px 20px',
        boxShadow: `0 14px 32px rgba(0,0,0,0.28), 0 0 ${highlight * 24}px rgba(239,68,68,${0.25 + pulse * 0.2})`,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
        <span
          style={{
            fontFamily: F.heading,
            fontWeight: 700,
            fontSize: 18,
            letterSpacing: 0.8,
            color: '#FCA5A5',
          }}
        >
          KENDALI AKUN & DATA
        </span>
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: '4px 12px',
            borderRadius: 999,
            backgroundColor: 'rgba(239,68,68,0.22)',
            fontFamily: F.body,
            fontWeight: 700,
            fontSize: 16,
            color: '#FCA5A5',
          }}
        >
          <Lock size={15} color="#FCA5A5" strokeWidth={2.5} />
          Numpang
        </span>
      </div>

      <div style={{ display: 'flex', gap: 10 }}>
        <div
          style={{
            flex: 1,
            borderRadius: 16,
            padding: '12px 14px',
            backgroundColor: 'rgba(255,255,255,0.04)',
            border: '1.5px solid rgba(255,255,255,0.10)',
            opacity: 0.55,
          }}
        >
          <div style={{ fontFamily: F.body, fontWeight: 600, fontSize: 16, color: '#94A3B8' }}>Pemilik Usaha</div>
          <div style={{ fontFamily: F.heading, fontWeight: 700, fontSize: 18, color: '#CBD5E1', marginTop: 2 }}>
            Akses Terbatas
          </div>
        </div>

        <div
          style={{
            flex: 1.25,
            borderRadius: 16,
            padding: '12px 14px',
            background: 'linear-gradient(135deg, rgba(239,68,68,0.34), rgba(249,115,22,0.24))',
            border: '2px solid #FB923C',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
            transform: `scale(${1 + highlight * 0.025})`,
          }}
        >
          <div>
            <div style={{ fontFamily: F.body, fontWeight: 700, fontSize: 16, color: '#FED7AA' }}>Platform Luar</div>
            <div style={{ fontFamily: F.heading, fontWeight: 800, fontSize: 19, color: '#FFFFFF', marginTop: 2 }}>
              Pegang Kunci
            </div>
          </div>
          <div
            style={{
              width: 42,
              height: 42,
              borderRadius: 12,
              backgroundColor: '#EF4444',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <KeyRound size={22} color="#FFFFFF" strokeWidth={2.5} />
          </div>
        </div>
      </div>
    </div>
  );
};

const InstagramPlatformCard: React.FC = () => (
  <div
    style={{
      position: 'absolute',
      inset: 0,
      backgroundColor: '#FFFFFF',
      padding: '248px 28px 36px',
    }}
  >
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 22 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <div
          style={{
            width: 64,
            height: 64,
            borderRadius: 18,
            backgroundColor: '#FFF0F5',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <BrandLogo brand="instagram" size={42} />
        </div>
        <div>
          <div style={{ fontFamily: F.heading, fontWeight: 800, fontSize: 28, color: '#111827' }}>@usahamu</div>
          <div style={{ fontFamily: F.body, fontWeight: 600, fontSize: 18, color: '#E1306C' }}>
            Instagram Bisnis
          </div>
        </div>
      </div>
      <div
        style={{
          padding: '8px 14px',
          borderRadius: 12,
          backgroundColor: '#FEF2F2',
          border: '1.5px solid #FECACA',
          fontFamily: F.body,
          fontWeight: 700,
          fontSize: 17,
          color: '#DC2626',
        }}
      >
        Akun Sewaan
      </div>
    </div>

    <div
      style={{
        borderRadius: 24,
        backgroundColor: '#F8FAFC',
        border: '2px solid #E2E8F0',
        padding: 20,
        marginBottom: 20,
      }}
    >
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10, marginBottom: 16 }}>
        {['#FDE68A', '#FED7AA', '#FBCFE8'].map((bg, i) => (
          <div
            key={i}
            style={{
              height: 112,
              borderRadius: 14,
              backgroundColor: bg,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Store size={32} color="#334155" strokeWidth={2.2} />
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: '#475569' }}>
        <div style={{ display: 'flex', gap: 16 }}>
          <Heart size={24} color="#E1306C" strokeWidth={2.4} />
          <MessageCircle size={24} color="#334155" strokeWidth={2.4} />
          <Send size={24} color="#334155" strokeWidth={2.4} />
        </div>
        <span style={{ fontFamily: F.body, fontWeight: 600, fontSize: 18, color: '#64748B' }}>
          DM & katalog di IG
        </span>
      </div>
    </div>
  </div>
);

const WhatsAppPlatformCard: React.FC<{ enterT: number }> = ({ enterT }) => (
  <div
    style={{
      position: 'absolute',
      inset: 0,
      backgroundColor: '#EFEAE2',
      padding: '248px 28px 36px',
      transform: `translate3d(${(1 - enterT) * SCREEN.w}px, 0, 0)`,
    }}
  >
    <div
      style={{
        borderRadius: 24,
        backgroundColor: '#075E54',
        padding: '18px 20px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 18,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <div
          style={{
            width: 58,
            height: 58,
            borderRadius: 16,
            backgroundColor: '#25D366',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <MessageCircle size={32} color="#FFFFFF" strokeWidth={2.5} />
        </div>
        <div>
          <div style={{ fontFamily: F.heading, fontWeight: 800, fontSize: 27, color: '#FFFFFF' }}>WhatsApp Usaha</div>
          <div style={{ fontFamily: F.body, fontWeight: 600, fontSize: 18, color: '#A7F3D0' }}>
            Order & chat pelanggan
          </div>
        </div>
      </div>
      <div
        style={{
          padding: '6px 12px',
          borderRadius: 10,
          backgroundColor: 'rgba(239,68,68,0.28)',
          border: '1.5px solid #FCA5A5',
          fontFamily: F.body,
          fontWeight: 700,
          fontSize: 16,
          color: '#FECACA',
        }}
      >
        Terikat App
      </div>
    </div>

    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {[
        { sender: 'Pelanggan A', msg: 'Kak, pesananku kemarin jadi dikirim?' },
        { sender: 'Pelanggan B', msg: 'Minta rekap nota bulan ini ya.' },
      ].map((c) => (
        <div
          key={c.sender}
          style={{
            borderRadius: 20,
            backgroundColor: '#FFFFFF',
            padding: '16px 20px',
            boxShadow: '0 6px 16px rgba(0,0,0,0.06)',
          }}
        >
          <div style={{ fontFamily: F.heading, fontWeight: 700, fontSize: 20, color: '#111827' }}>{c.sender}</div>
          <div style={{ fontFamily: F.body, fontWeight: 500, fontSize: 19, color: '#475569', marginTop: 4 }}>
            {c.msg}
          </div>
        </div>
      ))}
    </div>
  </div>
);

export const PhoneControlScreen: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const waEnter = spring({ frame: frame - B.waStart, fps, config: { damping: 18, stiffness: 170 } });
  const highlight = interpolate(frame, [B.controlHighlight, B.controlHighlight + 14], [0, 1], clamp);

  const transT = interpolate(frame, [B.transitionStart, B.transitionEnd], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });

  const keyMoveT = interpolate(frame, [B.keyTransferStart, B.keyTransferEnd], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });

  const dashSlideX = (1 - transT) * SCREEN.w;
  const oldSlideX = -transT * SCREEN.w;

  return (
    <div style={{ position: 'absolute', inset: 0, backgroundColor: P.bg, overflow: 'hidden' }}>
      {/* Lapisan Lama: Instagram & WhatsApp bergeser keluar utuh */}
      {transT < 1 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            transform: `translate3d(${oldSlideX}px, 0, 0)`,
          }}
        >
          <InstagramPlatformCard />
          {frame >= B.waStart && <WhatsAppPlatformCard enterT={waEnter} />}

          {/* Tiga pilar usaha masih terkunci di bawah kendali platform */}
          <div
            style={{
              position: 'absolute',
              left: 28,
              right: 28,
              top: 632,
              display: 'flex',
              flexDirection: 'column',
              gap: 14,
            }}
          >
            <div
              style={{
                fontFamily: F.heading,
                fontWeight: 700,
                fontSize: 18,
                letterSpacing: 1,
                color: '#64748B',
                paddingLeft: 4,
              }}
            >
              ASET USAHAMU DI PLATFORM LUAR
            </div>

            {PILLARS.map((p) => {
              const moved = frame >= p.moveFrame;
              const fadeOut = moved ? interpolate(frame, [p.moveFrame, p.moveFrame + 6], [1, 0], clamp) : 1;
              return (
                <div
                  key={p.key}
                  style={{
                    height: 112,
                    borderRadius: 22,
                    backgroundColor: '#FFFFFF',
                    border: `2px solid ${highlight > 0.3 ? '#FCA5A5' : '#E2E8F0'}`,
                    padding: '0 20px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    boxShadow: '0 8px 20px rgba(15, 23, 42, 0.06)',
                    opacity: fadeOut,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                    <div
                      style={{
                        width: 62,
                        height: 62,
                        borderRadius: 18,
                        backgroundColor: '#FEF2F2',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      {p.icon('#EF4444', 32)}
                    </div>
                    <div>
                      <div style={{ fontFamily: F.heading, fontWeight: 700, fontSize: 24, color: '#111827' }}>
                        {p.label}
                      </div>
                      <div style={{ fontFamily: F.body, fontWeight: 600, fontSize: 18, color: '#DC2626', marginTop: 2 }}>
                        {p.subOld}
                      </div>
                    </div>
                  </div>
                  <div
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: 14,
                      backgroundColor: '#FEE2E2',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Lock size={22} color="#DC2626" strokeWidth={2.5} />
                  </div>
                </div>
              );
            })}
          </div>

          <PlatformControlBar highlight={highlight} />
        </div>
      )}

      {/* Lapisan Baru: Dashboard Sistem Usaha Sendiri masuk penuh */}
      {transT > 0 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundColor: P.bg,
            transform: `translate3d(${dashSlideX}px, 0, 0)`,
            boxShadow: '-24px 0 50px rgba(0,0,0,0.45)',
          }}
        >
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background:
                'radial-gradient(500px 420px at 50% 14%, rgba(249,115,22,0.22), transparent 72%), radial-gradient(460px 420px at 50% 84%, rgba(16,185,129,0.16), transparent 75%)',
            }}
          />

          {/* Header Dashboard */}
          <div
            style={{
              position: 'absolute',
              left: 28,
              right: 28,
              top: 86,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <div
                style={{
                  width: 62,
                  height: 62,
                  borderRadius: 18,
                  background: 'linear-gradient(135deg, #F97316, #EA580C)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 10px 24px rgba(249,115,22,0.35)',
                }}
              >
                <Store size={32} color="#FFFFFF" strokeWidth={2.4} />
              </div>
              <div>
                <div style={{ fontFamily: F.heading, fontWeight: 800, fontSize: 27, color: P.white }}>
                  Sistem Usaha Sendiri
                </div>
                <div style={{ fontFamily: F.mono, fontWeight: 700, fontSize: 18, color: P.orangeBright, marginTop: 2 }}>
                  sistem.usahamu.id
                </div>
              </div>
            </div>

            <div
              style={{
                padding: '8px 14px',
                borderRadius: 999,
                backgroundColor: 'rgba(16,185,129,0.18)',
                border: '1.5px solid #34D399',
                fontFamily: F.body,
                fontWeight: 700,
                fontSize: 16,
                color: '#6EE7B7',
              }}
            >
              Aktif
            </div>
          </div>

          {/* Kartu Kendali Berpindah ke Pemilik Usaha */}
          <div
            style={{
              position: 'absolute',
              left: 28,
              right: 28,
              top: 178,
              borderRadius: 24,
              backgroundColor: P.surface,
              border: `2px solid ${keyMoveT > 0.8 ? '#34D399' : P.border}`,
              padding: '18px 20px',
              boxShadow: keyMoveT > 0.8 ? '0 14px 32px rgba(16,185,129,0.18)' : '0 12px 28px rgba(0,0,0,0.3)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
              <span
                style={{
                  fontFamily: F.heading,
                  fontWeight: 700,
                  fontSize: 18,
                  letterSpacing: 0.8,
                  color: keyMoveT > 0.8 ? '#6EE7B7' : P.muted,
                }}
              >
                KENDALI PENUH
              </span>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  fontFamily: F.body,
                  fontWeight: 700,
                  fontSize: 17,
                  color: keyMoveT > 0.8 ? '#34D399' : P.orangeBright,
                }}
              >
                <ShieldCheck size={18} color={keyMoveT > 0.8 ? '#34D399' : P.orangeBright} strokeWidth={2.5} />
                {keyMoveT > 0.8 ? 'Di Tangan Pemilik' : 'Memindahkan Kunci...'}
              </span>
            </div>

            {/* Jalur perpindahan kunci: Platform -> Pemilik Usaha */}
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
              <div style={{ opacity: interpolate(keyMoveT, [0, 0.7], [1, 0.35], clamp) }}>
                <div style={{ fontFamily: F.body, fontWeight: 600, fontSize: 15, color: '#94A3B8' }}>Platform Luar</div>
                <div style={{ fontFamily: F.heading, fontWeight: 700, fontSize: 18, color: '#64748B' }}>Lepas</div>
              </div>

              <div style={{ textAlign: 'right', opacity: interpolate(keyMoveT, [0.3, 1], [0.45, 1], clamp) }}>
                <div style={{ fontFamily: F.body, fontWeight: 700, fontSize: 15, color: '#6EE7B7' }}>Pemilik Usaha</div>
                <div style={{ fontFamily: F.heading, fontWeight: 800, fontSize: 19, color: '#FFFFFF' }}>
                  Kendali 100%
                </div>
              </div>

              {/* Jalur garis transfer kunci */}
              <div
                style={{
                  position: 'absolute',
                  left: 142,
                  right: 162,
                  top: '50%',
                  height: 3,
                  marginTop: -1.5,
                  borderRadius: 2,
                  background: `linear-gradient(90deg, rgba(249,115,22,0.45), ${keyMoveT > 0.75 ? 'rgba(16,185,129,0.75)' : 'rgba(148,163,184,0.35)'})`,
                }}
              />

              {/* Kunci bergerak dari kiri (Platform) ke kanan (Pemilik Usaha) */}
              <div
                style={{
                  position: 'absolute',
                  top: 12,
                  left: interpolate(keyMoveT, [0, 1], [134, 272]),
                  width: 52,
                  height: 52,
                  borderRadius: 15,
                  background: keyMoveT > 0.75 ? 'linear-gradient(135deg, #10B981, #059669)' : 'linear-gradient(135deg, #F97316, #EA580C)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: keyMoveT > 0.75 ? '0 0 22px rgba(16,185,129,0.55)' : '0 0 18px rgba(249,115,22,0.5)',
                }}
              >
                <KeyRound size={26} color="#FFFFFF" strokeWidth={2.5} />
              </div>
            </div>
          </div>

          {/* 3 Modul Dashboard yang terisi satu-satu mengikuti VO */}
          <div
            style={{
              position: 'absolute',
              left: 28,
              right: 28,
              top: 344,
              display: 'flex',
              flexDirection: 'column',
              gap: 16,
            }}
          >
            <div
              style={{
                fontFamily: F.heading,
                fontWeight: 700,
                fontSize: 18,
                letterSpacing: 1,
                color: P.muted,
                paddingLeft: 4,
              }}
            >
              SEMUA MASUK DASHBOARD SENDIRI
            </div>

            {PILLARS.map((p) => {
              const arrive = spring({
                frame: frame - p.moveFrame,
                fps,
                config: { damping: 14, stiffness: 170 },
              });
              const active = frame >= p.moveFrame;
              const slideInX = (1 - arrive) * -280;
              const scaleIn = 0.84 + 0.16 * arrive;

              return (
                <div
                  key={p.key}
                  style={{
                    height: 146,
                    borderRadius: 24,
                    backgroundColor: active ? P.surfaceHi : 'rgba(15, 26, 48, 0.55)',
                    border: `2px solid ${active ? '#34D399' : P.border}`,
                    padding: '0 22px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    boxShadow: active ? '0 14px 30px rgba(16,185,129,0.16)' : undefined,
                  }}
                >
                  {active ? (
                    <>
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 18,
                          transform: `translate3d(${slideInX}px, 0, 0) scale(${scaleIn})`,
                          opacity: Math.min(1, arrive * 1.4),
                        }}
                      >
                        <div
                          style={{
                            width: 76,
                            height: 76,
                            borderRadius: 22,
                            backgroundColor: 'rgba(16, 185, 129, 0.18)',
                            border: '2px solid rgba(52, 211, 153, 0.65)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                          }}
                        >
                          {p.icon('#34D399', 38)}
                        </div>
                        <div>
                          <div style={{ fontFamily: F.heading, fontWeight: 800, fontSize: 27, color: P.white }}>
                            {p.label}
                          </div>
                          <div style={{ fontFamily: F.body, fontWeight: 600, fontSize: 19, color: '#6EE7B7', marginTop: 4 }}>
                            {p.subNew}
                          </div>
                        </div>
                      </div>

                      <div
                        style={{
                          width: 48,
                          height: 48,
                          borderRadius: 15,
                          backgroundColor: 'rgba(16, 185, 129, 0.2)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          transform: `scale(${arrive})`,
                        }}
                      >
                        <CheckCircle2 size={28} color="#34D399" strokeWidth={2.5} />
                      </div>
                    </>
                  ) : (
                    <div
                      style={{
                        width: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        opacity: 0.45,
                      }}
                    >
                      <span style={{ fontFamily: F.body, fontWeight: 600, fontSize: 21, color: P.muted }}>
                        Menunggu {p.label.toLowerCase()}...
                      </span>
                      <div
                        style={{
                          width: 40,
                          height: 40,
                          borderRadius: 12,
                          border: `2px dashed ${P.border}`,
                        }}
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Ringkasan Pemilik di bagian bawah layar HP */}
          <div
            style={{
              position: 'absolute',
              left: 28,
              right: 28,
              bottom: 54,
              height: 92,
              borderRadius: 22,
              backgroundColor: 'rgba(16,185,129,0.14)',
              border: '1.5px solid rgba(52,211,153,0.45)',
              padding: '0 22px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <UserCheck size={30} color="#34D399" strokeWidth={2.4} />
              <div>
                <div style={{ fontFamily: F.heading, fontWeight: 700, fontSize: 22, color: P.white }}>
                  Akun & Data Milikmu
                </div>
                <div style={{ fontFamily: F.body, fontWeight: 500, fontSize: 17, color: '#A7F3D0' }}>
                  Tidak bergantung platform orang lain
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <PhoneStatusBar light={transT > 0.5 || frame >= B.waStart} />
    </div>
  );
};
