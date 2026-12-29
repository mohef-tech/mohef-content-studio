import React from 'react';
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import {
  CheckCircle2,
  ClipboardCheck,
  Database,
  Lock,
  MessageCircle,
  ShieldCheck,
  Store,
} from 'lucide-react';
import { CYBER_FONTS as F, CYBER_PALETTE as P, CYBER_S5_BEAT as B } from '../timeline';
import { PhoneStatusBar } from './LoginScreens';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

const MODULES = [
  {
    key: 'chat',
    title: 'Chat Pelanggan',
    sub: 'Pesan masuk & riwayat rapi',
    status: 'Normal',
    icon: (color: string, size: number) => <MessageCircle size={size} color={color} strokeWidth={2.4} />,
  },
  {
    key: 'data',
    title: 'Data Usaha',
    sub: 'Database aman di sistemmu',
    status: 'Aman',
    icon: (color: string, size: number) => <Database size={size} color={color} strokeWidth={2.4} />,
  },
  {
    key: 'ops',
    title: 'Operasional Kasir',
    sub: 'Kasir, stok & laporan lancar',
    status: 'Lancar',
    icon: (color: string, size: number) => <ClipboardCheck size={size} color={color} strokeWidth={2.4} />,
  },
];

export const PhoneCalmDashboardScreen: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const calmPulse = 0.55 + 0.45 * Math.sin(frame / 14);
  const ctaGlow = interpolate(frame, [B.dashboardHold, B.dashboardHold + 18], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const ctaPop = spring({
    frame: frame - B.dashboardHold,
    fps,
    config: { damping: 16, stiffness: 160 },
  });

  return (
    <div style={{ position: 'absolute', inset: 0, backgroundColor: P.bg, overflow: 'hidden' }}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(500px 420px at 50% 14%, rgba(249,115,22,0.18), transparent 72%), radial-gradient(480px 440px at 50% 78%, rgba(16,185,129,0.18), transparent 75%)',
        }}
      />

      {/* Header Dashboard */}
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
            backgroundColor: 'rgba(16,185,129,0.18)',
            border: '1.5px solid #34D399',
            display: 'flex',
            alignItems: 'center',
            gap: 7,
            fontFamily: F.body,
            fontWeight: 700,
            fontSize: 15,
            color: '#6EE7B7',
          }}
        >
          <span
            style={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              backgroundColor: '#34D399',
              opacity: 0.72 + calmPulse * 0.28,
            }}
          />
          Tenang
        </div>
      </div>

      {/* Ringkasan Kendali Penuh */}
      <div
        style={{
          position: 'absolute',
          left: 28,
          right: 28,
          top: 152,
          borderRadius: 22,
          backgroundColor: P.surface,
          border: '1.5px solid rgba(52,211,153,0.55)',
          padding: '16px 18px',
          boxShadow: '0 12px 28px rgba(16,185,129,0.14)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <ShieldCheck size={24} color="#34D399" strokeWidth={2.5} />
            <span style={{ fontFamily: F.heading, fontWeight: 800, fontSize: 20, color: P.white }}>
              Kendali Penuh di Tanganmu
            </span>
          </div>
          <Lock size={18} color="#6EE7B7" strokeWidth={2.4} />
        </div>

        <div style={{ display: 'flex', gap: 10 }}>
          {[
            { label: 'Server', value: 'Online' },
            { label: 'Backup', value: 'Otomatis' },
            { label: 'Akses', value: 'Terkunci' },
          ].map((item) => (
            <div
              key={item.label}
              style={{
                flex: 1,
                borderRadius: 14,
                backgroundColor: '#0A1324',
                border: `1px solid ${P.border}`,
                padding: '10px 12px',
              }}
            >
              <div style={{ fontFamily: F.body, fontWeight: 600, fontSize: 13, color: P.muted }}>{item.label}</div>
              <div style={{ fontFamily: F.heading, fontWeight: 700, fontSize: 16, color: '#6EE7B7', marginTop: 2 }}>
                {item.value}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Daftar Modul Berjalan Tenang */}
      <div
        style={{
          position: 'absolute',
          left: 28,
          right: 28,
          top: 300,
          display: 'flex',
          flexDirection: 'column',
          gap: 10,
        }}
      >
        <div
          style={{
            fontFamily: F.heading,
            fontWeight: 700,
            fontSize: 15,
            letterSpacing: 0.9,
            color: P.muted,
            paddingLeft: 4,
          }}
        >
          OPERASIONAL BERJALAN TENANG
        </div>

        {MODULES.map((mod) => (
          <div
            key={mod.key}
            style={{
              height: 94,
              borderRadius: 20,
              backgroundColor: P.surfaceHi,
              border: '1.5px solid rgba(52,211,153,0.58)',
              padding: '0 16px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              boxShadow: '0 10px 24px rgba(16,185,129,0.10)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 13 }}>
              <div
                style={{
                  width: 54,
                  height: 54,
                  borderRadius: 15,
                  backgroundColor: 'rgba(16,185,129,0.18)',
                  border: '1.5px solid rgba(52,211,153,0.6)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                {mod.icon('#34D399', 27)}
              </div>
              <div>
                <div style={{ fontFamily: F.heading, fontWeight: 800, fontSize: 21, color: P.white }}>{mod.title}</div>
                <div style={{ fontFamily: F.body, fontWeight: 500, fontSize: 14, color: '#A7F3D0', marginTop: 2 }}>
                  {mod.sub}
                </div>
              </div>
            </div>

            <div
              style={{
                padding: '5px 11px',
                borderRadius: 999,
                backgroundColor: 'rgba(16,185,129,0.2)',
                border: '1px solid rgba(52,211,153,0.5)',
                display: 'flex',
                alignItems: 'center',
                gap: 6,
              }}
            >
              <CheckCircle2 size={14} color="#34D399" strokeWidth={2.5} />
              <span style={{ fontFamily: F.body, fontWeight: 700, fontSize: 14, color: '#6EE7B7' }}>{mod.status}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Kartu Konsultasi Mohef Tech di Dalam Dashboard */}
      <div
        style={{
          position: 'absolute',
          left: 28,
          right: 28,
          bottom: 138,
          borderRadius: 22,
          padding: '18px 20px',
          background:
            ctaGlow > 0.1
              ? 'linear-gradient(135deg, rgba(249,115,22,0.26), rgba(15,26,48,0.96))'
              : 'rgba(15, 26, 48, 0.88)',
          border: `2px solid ${ctaGlow > 0.1 ? '#FB923C' : P.border}`,
          boxShadow: ctaGlow > 0.1 ? '0 16px 34px rgba(249,115,22,0.22)' : undefined,
          transform: `scale(${0.98 + 0.02 * (ctaGlow > 0 ? ctaPop : 0)})`,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
          <div>
            <div style={{ fontFamily: F.heading, fontWeight: 800, fontSize: 22, color: P.white }}>
              {ctaGlow > 0.2 ? 'Konsultasi Dulu Gratis' : 'Sistem Siap Dipakai Usaha'}
            </div>
            <div
              style={{
                fontFamily: F.body,
                fontWeight: 600,
                fontSize: 16,
                color: ctaGlow > 0.2 ? '#FED7AA' : P.muted,
                marginTop: 4,
              }}
            >
              {ctaGlow > 0.2 ? 'Bersama Mohef Tech' : 'Stabil, aman, dan rapi di satu tempat'}
            </div>
          </div>

          <div
            style={{
              padding: '10px 16px',
              borderRadius: 14,
              background: ctaGlow > 0.2 ? 'linear-gradient(135deg, #F97316, #EA580C)' : 'rgba(52,211,153,0.16)',
              border: ctaGlow > 0.2 ? 'none' : '1px solid rgba(52,211,153,0.5)',
              fontFamily: F.heading,
              fontWeight: 800,
              fontSize: 15,
              color: P.white,
              flexShrink: 0,
            }}
          >
            {ctaGlow > 0.2 ? 'Mohef Tech' : 'Aktif'}
          </div>
        </div>
      </div>

      <PhoneStatusBar light={true} />
    </div>
  );
};
