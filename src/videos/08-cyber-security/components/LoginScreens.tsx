import React from 'react';
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { BatteryFull, Mail, MessageCircle, Signal, Store, Wifi } from 'lucide-react';
import { BrandLogo } from '../../../lib/motion-craft';
import { CYBER_FONTS as F, CYBER_S1_BEAT as B, PASS_FIELD, SCREEN } from '../timeline';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

export type Account = {
  key: string;
  start: number;
  name: string;
  sub: string;
  userLabel: string;
  userValue: string;
  accent: string;
  button: string;
  tile: string;
  tint: string;
  icon: (size: number) => React.ReactNode;
};

export const ACCOUNTS: Account[] = [
  {
    key: 'ig',
    start: B.instagram,
    name: 'Instagram',
    sub: 'Masuk ke akun usahamu',
    userLabel: 'Username',
    userValue: '@usahamu',
    accent: '#E1306C',
    button: 'linear-gradient(90deg, #833AB4, #E1306C, #F77737)',
    tile: '#FFF0F5',
    tint: 'rgba(225, 48, 108, 0.10)',
    icon: (s) => <BrandLogo brand="instagram" size={s} />,
  },
  {
    key: 'wa',
    start: B.whatsapp,
    name: 'WhatsApp',
    sub: 'Masuk ke akun usahamu',
    userLabel: 'Nama akun',
    userValue: 'Admin Usahamu',
    accent: '#25D366',
    button: '#1FAF55',
    tile: '#25D366',
    tint: 'rgba(37, 211, 102, 0.12)',
    icon: (s) => <MessageCircle size={s} color="#FFFFFF" strokeWidth={2.4} />,
  },
  {
    key: 'mail',
    start: B.email,
    name: 'Email',
    sub: 'Masuk ke kotak masuk usahamu',
    userLabel: 'Alamat email',
    userValue: 'admin@usahamu.com',
    accent: '#1A73E8',
    button: '#1A73E8',
    tile: '#1A73E8',
    tint: 'rgba(26, 115, 232, 0.10)',
    icon: (s) => <Mail size={s} color="#FFFFFF" strokeWidth={2.4} />,
  },
  {
    key: 'pos',
    start: B.kasir,
    name: 'Aplikasi Kasir',
    sub: 'Masuk ke kasir usahamu',
    userLabel: 'Pengguna',
    userValue: 'kasir-utama',
    accent: '#F97316',
    button: '#F97316',
    tile: '#F97316',
    tint: 'rgba(249, 115, 22, 0.12)',
    icon: (s) => <Store size={s} color="#FFFFFF" strokeWidth={2.4} />,
  },
];

const DOTS = 10;
const INK = '#111827';
const MUTED = '#6B7280';
const FIELD_BG = '#F3F4F6';
const FIELD_BORDER = '#E5E7EB';

const Field: React.FC<{ top: number; label: string; children: React.ReactNode; style?: React.CSSProperties }> = ({
  top,
  label,
  children,
  style,
}) => (
  <div style={{ position: 'absolute', left: PASS_FIELD.inset, right: PASS_FIELD.inset, top: top - 38 }}>
    <div style={{ fontFamily: F.body, fontWeight: 600, fontSize: 22, lineHeight: '28px', color: MUTED, marginBottom: 10 }}>{label}</div>
    <div
      style={{
        height: PASS_FIELD.height,
        borderRadius: 20,
        backgroundColor: FIELD_BG,
        border: `2px solid ${FIELD_BORDER}`,
        display: 'flex',
        alignItems: 'center',
        padding: '0 26px',
        ...style,
      }}
    >
      {children}
    </div>
  </div>
);

const AccountScreen: React.FC<{ acc: Account; next?: Account; isLast: boolean; frameOverride?: number }> = ({
  acc,
  next,
  isLast,
  frameOverride,
}) => {
  const rawFrame = useCurrentFrame();
  const frame = frameOverride ?? rawFrame;
  const { fps } = useVideoConfig();
  if (frame < acc.start) return null;

  const inT = acc.start === 0 ? 1 : spring({ frame: frame - acc.start, fps, config: { damping: 18, stiffness: 170 } });
  const outT = next
    ? interpolate(frame, [next.start - 1, next.start + 9], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) })
    : 0;
  if (outT >= 1) return null;

  const x = (1 - inT) * SCREEN.w * 0.4 - outT * SCREEN.w * 0.35;

  const focusT = isLast ? interpolate(frame, [B.tap, B.tap + 6], [0, 1], clamp) : 0;
  const emph = (i: number) =>
    isLast ? interpolate(frame, [B.emphasize + i * 1.4, B.emphasize + i * 1.4 + 6], [0, 1], clamp) : 0;
  const pulse = isLast && frame > B.emphasize + 20 ? 1 + Math.sin((frame - B.emphasize) / 5) * 0.06 : 1;
  const caretOn = focusT > 0 && Math.floor(frame / 8) % 2 === 0;

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        backgroundColor: '#FFFFFF',
        transform: `translate3d(${x}px, 0, 0)`,
        opacity: Math.min(1, inT * 1.4) * (1 - outT * 0.6),
        boxShadow: '-20px 0 40px rgba(0,0,0,0.12)',
      }}
    >
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 0,
          height: 460,
          background: `radial-gradient(420px 300px at 50% 20%, ${acc.tint}, transparent 75%)`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: 110,
          width: 140,
          height: 140,
          marginLeft: -70,
          borderRadius: 38,
          backgroundColor: acc.tile,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: `0 16px 34px ${acc.tint}`,
        }}
      >
        {acc.icon(84)}
      </div>
      <div
        style={{
          position: 'absolute',
          top: 280,
          left: 0,
          right: 0,
          textAlign: 'center',
          fontFamily: F.heading,
          fontWeight: 800,
          fontSize: 46,
          color: INK,
          letterSpacing: -0.5,
        }}
      >
        {acc.name}
      </div>
      <div
        style={{
          position: 'absolute',
          top: 352,
          left: 0,
          right: 0,
          textAlign: 'center',
          fontFamily: F.body,
          fontWeight: 500,
          fontSize: 24,
          color: MUTED,
        }}
      >
        {acc.sub}
      </div>

      <Field top={490} label={acc.userLabel}>
        <span style={{ fontFamily: F.body, fontWeight: 600, fontSize: 28, color: INK }}>{acc.userValue}</span>
      </Field>

      <Field
        top={PASS_FIELD.top}
        label="Password"
        style={{
          justifyContent: 'flex-start',
          gap: 16,
          backgroundColor: focusT > 0 ? '#FFFFFF' : FIELD_BG,
          border: `${2 + focusT}px solid ${focusT > 0 ? acc.accent : FIELD_BORDER}`,
          boxShadow: focusT > 0 ? `0 0 0 ${focusT * 6}px rgba(249,115,22,0.22)` : undefined,
        }}
      >
        {Array.from({ length: DOTS }).map((_, i) => {
          const e = emph(i);
          return (
            <div
              key={i}
              style={{
                width: 20,
                height: 20,
                borderRadius: '50%',
                backgroundColor: e > 0.5 ? '#EA580C' : INK,
                transform: `scale(${(1 + interpolate(e, [0, 0.5, 1], [0, 0.55, 0.25])) * pulse})`,
                boxShadow: e > 0.5 ? '0 0 12px rgba(234,88,12,0.6)' : undefined,
              }}
            />
          );
        })}
        {caretOn && <div style={{ width: 3, height: 40, backgroundColor: acc.accent, marginLeft: 4 }} />}
      </Field>

      <div
        style={{
          position: 'absolute',
          right: PASS_FIELD.inset,
          top: PASS_FIELD.top + PASS_FIELD.height + 18,
          fontFamily: F.body,
          fontWeight: 600,
          fontSize: 22,
          color: acc.accent,
        }}
      >
        Lupa password?
      </div>

      <div
        style={{
          position: 'absolute',
          left: PASS_FIELD.inset,
          right: PASS_FIELD.inset,
          top: 820,
          height: 92,
          borderRadius: 20,
          background: acc.button,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: F.heading,
          fontWeight: 700,
          fontSize: 30,
          color: '#FFFFFF',
        }}
      >
        Masuk
      </div>
    </div>
  );
};

export const PhoneStatusBar: React.FC<{ light?: boolean }> = ({ light = false }) => {
  const ink = light ? '#FFFFFF' : INK;
  return (
    <>
      <div
        style={{
          position: 'absolute',
          top: 18,
          left: 40,
          right: 40,
          height: 40,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontFamily: F.body,
          fontWeight: 700,
          fontSize: 24,
          color: ink,
        }}
      >
        <span>09.41</span>
        <span style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <Signal size={24} color={ink} strokeWidth={2.6} />
          <Wifi size={24} color={ink} strokeWidth={2.6} />
          <BatteryFull size={30} color={ink} strokeWidth={2.2} />
        </span>
      </div>
      <div
        style={{
          position: 'absolute',
          top: 16,
          left: '50%',
          width: 150,
          height: 42,
          marginLeft: -75,
          borderRadius: 21,
          backgroundColor: '#0A0A0A',
        }}
      />
    </>
  );
};

export const LoginScreens: React.FC<{ frozenFrame?: number }> = ({ frozenFrame }) => {
  const rawFrame = useCurrentFrame();
  const frame = frozenFrame ?? rawFrame;
  const { fps } = useVideoConfig();
  const lit = interpolate(frame, [B.emphasize, B.emphasize + 8], [0, 1], clamp);

  return (
    <div style={{ position: 'absolute', inset: 0, backgroundColor: '#FFFFFF', overflow: 'hidden' }}>
      {ACCOUNTS.map((a, i) => (
        <AccountScreen key={a.key} acc={a} next={ACCOUNTS[i + 1]} isLast={i === ACCOUNTS.length - 1} frameOverride={frozenFrame} />
      ))}

      {/* Jejak akun yang sudah memakai password yang sama */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 970,
          display: 'flex',
          justifyContent: 'center',
          gap: 18,
        }}
      >
        {ACCOUNTS.map((a) => {
          const t = spring({ frame: frame - a.start - 6, fps, config: { damping: 14, stiffness: 200 } });
          return (
            <div
              key={a.key}
              style={{
                width: 64,
                height: 64,
                borderRadius: 18,
                backgroundColor: a.tile,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                opacity: t,
                transform: `scale(${t})`,
                boxShadow: `0 0 0 ${lit * 4}px #F97316, 0 6px 14px rgba(0,0,0,0.12)`,
              }}
            >
              {a.icon(38)}
            </div>
          );
        })}
      </div>

      <PhoneStatusBar />
    </div>
  );
};
