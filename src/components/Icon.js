// Vector icons — the demo uses inline SVGs only, never emoji.
// All icons are stroke-based (stroke currentColor, 1.9 width) on a 24x24
// grid, matching the demo's open-book / house / crown / magnifier / gear /
// logout paths. GoldCoin is the demo's "G" on a gold disc.
import React from 'react';
import { View, Text } from 'react-native';
import Svg, { Path, Circle, Line, Rect } from 'react-native-svg';
import { COIN_STYLES } from '../utils/theme';
import { PLATFORMS } from '../utils/socialLinks';

function S({ size = 23, color = '#FFFFFF', style, children }) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      style={style}
    >
      {children}
    </Svg>
  );
}

// Demo open-book logo (23x23, stroke currentColor, width 1.9).
export function BookIcon({ size = 23, color = '#FFFFFF', style }) {
  return (
    <S size={size} color={color} style={style}>
      <Path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
      <Path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
    </S>
  );
}

// Demo house tab: M4 11.5L12 4l8 7.5 + M6 10v9.5h12V10.
export function HomeIcon({ size = 23, color = '#FFFFFF', style }) {
  return (
    <S size={size} color={color} style={style}>
      <Path d="M4 11.5 12 4l8 7.5" />
      <Path d="M6 10v9.5h12V10" />
    </S>
  );
}

export function CrownIcon({ size = 23, color = '#FFFFFF', style }) {
  return (
    <S size={size} color={color} style={style}>
      <Path d="M3.5 8.5 7.5 5l4.5 4 4.5-4 4 3.5L20 18H4L3.5 8.5z" />
      <Path d="M6 21h12" />
    </S>
  );
}

// Demo magnifier: circle cx=11 cy=11 r=7 + line to 20,20.
export function SearchIcon({ size = 23, color = '#FFFFFF', style }) {
  return (
    <S size={size} color={color} style={style}>
      <Circle cx="11" cy="11" r="7" />
      <Line x1="16.2" y1="16.2" x2="20.5" y2="20.5" />
    </S>
  );
}

// Demo gear: circle r=3.2 + 8 spokes.
export function SettingsIcon({ size = 23, color = '#FFFFFF', style }) {
  return (
    <S size={size} color={color} style={style}>
      <Circle cx="12" cy="12" r="3.2" />
      <Line x1="18.2" y1="12" x2="21.5" y2="12" />
      <Line x1="16.38" y1="16.38" x2="18.72" y2="18.72" />
      <Line x1="12" y1="18.2" x2="12" y2="21.5" />
      <Line x1="7.62" y1="16.38" x2="5.28" y2="18.72" />
      <Line x1="5.8" y1="12" x2="2.5" y2="12" />
      <Line x1="7.62" y1="7.62" x2="5.28" y2="5.28" />
      <Line x1="12" y1="5.8" x2="12" y2="2.5" />
      <Line x1="16.38" y1="7.62" x2="18.72" y2="5.28" />
    </S>
  );
}

// Demo logout arrow.
export function LogoutIcon({ size = 23, color = '#FFFFFF', style }) {
  return (
    <S size={size} color={color} style={style}>
      <Path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <Path d="M16 17l5-5-5-5" />
      <Path d="M21 12H9" />
    </S>
  );
}

export function LockIcon({ size = 23, color = '#FFFFFF', style }) {
  return (
    <S size={size} color={color} style={style}>
      <Rect x="5" y="11" width="14" height="9" rx="2" />
      <Path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </S>
  );
}

export function DownloadIcon({ size = 23, color = '#FFFFFF', style }) {
  return (
    <S size={size} color={color} style={style}>
      <Path d="M12 3v12" />
      <Path d="M6 11l6 6 6-6" />
      <Path d="M4 21h16" />
    </S>
  );
}

export function BellIcon({ size = 23, color = '#FFFFFF', style }) {
  return (
    <S size={size} color={color} style={style}>
      <Path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
      <Path d="M13.7 21a2 2 0 0 1-3.4 0" />
    </S>
  );
}

export function WifiIcon({ size = 23, color = '#FFFFFF', style }) {
  return (
    <S size={size} color={color} style={style}>
      <Path d="M5 12.55a11 11 0 0 1 14.08 0" />
      <Path d="M1.42 9a16 16 0 0 1 21.16 0" />
      <Path d="M8.53 16.11a6 6 0 0 1 6.95 0" />
      <Line x1="12" y1="20" x2="12.01" y2="20" />
    </S>
  );
}

export function CameraIcon({ size = 23, color = '#FFFFFF', style }) {
  return (
    <S size={size} color={color} style={style}>
      <Path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
      <Circle cx="12" cy="13" r="4" />
    </S>
  );
}

export function CodeIcon({ size = 23, color = '#FFFFFF', style }) {
  return (
    <S size={size} color={color} style={style}>
      <Path d="M16 18l6-6-6-6" />
      <Path d="M8 6l-6 6 6 6" />
    </S>
  );
}

// Fake-QR placeholder for the 2FA setup box (drawn, not an emoji glyph).
export function QrIcon({ size = 64, color = '#FFFFFF', style }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.6} style={style}>
      <Rect x="3" y="3" width="6.5" height="6.5" rx="1" />
      <Rect x="5" y="5" width="2.5" height="2.5" fill={color} stroke="none" />
      <Rect x="14.5" y="3" width="6.5" height="6.5" rx="1" />
      <Rect x="16.5" y="5" width="2.5" height="2.5" fill={color} stroke="none" />
      <Rect x="3" y="14.5" width="6.5" height="6.5" rx="1" />
      <Rect x="5" y="16.5" width="2.5" height="2.5" fill={color} stroke="none" />
      <Rect x="11" y="4" width="2" height="2" fill={color} stroke="none" />
      <Rect x="11" y="11" width="2.5" height="2.5" fill={color} stroke="none" />
      <Rect x="15" y="11" width="2" height="2" fill={color} stroke="none" />
      <Rect x="18.5" y="11" width="2.5" height="2.5" fill={color} stroke="none" />
      <Rect x="11" y="15" width="2" height="2" fill={color} stroke="none" />
      <Rect x="11" y="19" width="2" height="2" fill={color} stroke="none" />
      <Rect x="15" y="15" width="2" height="2" fill={color} stroke="none" />
      <Rect x="18.5" y="15" width="2" height="2" fill={color} stroke="none" />
      <Rect x="15" y="19" width="2.5" height="2.5" fill={color} stroke="none" />
      <Rect x="19" y="19" width="2" height="2" fill={color} stroke="none" />
    </Svg>
  );
}

// Demo coin: the letter "G" on a gold disc (#D8BE7E).
export function GoldCoin({ size = 18, style }) {
  return (
    <View
      style={[
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: '#D8BE7E',
          alignItems: 'center',
          justifyContent: 'center',
        },
        style,
      ]}
    >
      <Text style={{ color: '#0D2B1A', fontWeight: '900', fontSize: size * 0.62, lineHeight: size * 0.72 }}>G</Text>
    </View>
  );
}

// ---- build #9 additions ------------------------------------------------
// Style-aware coin: solid disc + rim + inner ring + deep "G".
// RN has no expo-linear-gradient, so the demo's gradient becomes a solid
// disc in the active style colour — the G stays deep and readable in
// both themes (the demo's dark-mode pack-coin fix).
export function Coin({ size = 18, styleKey = 'sage', style }) {
  const s = COIN_STYLES[styleKey] || COIN_STYLES.sage;
  return (
    <View
      style={[
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: s.disc,
          borderWidth: Math.max(1, size * 0.06),
          borderColor: s.rim,
          alignItems: 'center',
          justifyContent: 'center',
        },
        style,
      ]}
    >
      <View
        style={{
          position: 'absolute',
          width: size * 0.78,
          height: size * 0.78,
          borderRadius: size * 0.39,
          borderWidth: 1,
          borderColor: s.ring,
        }}
      />
      <Text style={{ color: s.g, fontWeight: '900', fontSize: size * 0.6, lineHeight: size * 0.72 }}>G</Text>
    </View>
  );
}

export function MenuIcon({ size = 23, color = '#FFFFFF', style }) {
  return (
    <S size={size} color={color} style={style}>
      <Line x1="3" y1="6" x2="21" y2="6" />
      <Line x1="3" y1="12" x2="21" y2="12" />
      <Line x1="3" y1="18" x2="15" y2="18" />
    </S>
  );
}

export function SunIcon({ size = 23, color = '#FFFFFF', style }) {
  return (
    <S size={size} color={color} style={style}>
      <Circle cx="12" cy="12" r="4" />
      <Line x1="12" y1="2" x2="12" y2="4.5" />
      <Line x1="12" y1="19.5" x2="12" y2="22" />
      <Line x1="2" y1="12" x2="4.5" y2="12" />
      <Line x1="19.5" y1="12" x2="22" y2="12" />
      <Line x1="4.9" y1="4.9" x2="6.7" y2="6.7" />
      <Line x1="17.3" y1="17.3" x2="19.1" y2="19.1" />
      <Line x1="4.9" y1="19.1" x2="6.7" y2="17.3" />
      <Line x1="17.3" y1="6.7" x2="19.1" y2="4.9" />
    </S>
  );
}

export function MoonIcon({ size = 23, color = '#FFFFFF', style }) {
  return (
    <S size={size} color={color} style={style}>
      <Path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
    </S>
  );
}

// Demo leaf icon (Green theme mark).
export function LeafIcon({ size = 23, color = '#FFFFFF', style }) {
  return (
    <S size={size} color={color} style={style}>
      <Path d="M5.5 18.5C5.5 10 11 4.5 19.5 4.5c0 8.5-5.5 14-14 14z" />
      <Path d="M5.5 18.5C8 13 12 9 16.5 7" />
    </S>
  );
}

export function HistoryIcon({ size = 23, color = '#FFFFFF', style }) {
  return (
    <S size={size} color={color} style={style}>
      <Path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
      <Path d="M3 3v5h5" />
      <Path d="M12 7v5l3.5 2" />
    </S>
  );
}

export function WalletIcon({ size = 23, color = '#FFFFFF', style }) {
  return (
    <S size={size} color={color} style={style}>
      <Path d="M20 7H5a2 2 0 0 1 0-4h13v4" />
      <Path d="M3 5v14a2 2 0 0 0 2 2h16a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1H5" />
      <Circle cx="16.5" cy="15.5" r="0.5" fill={color} />
    </S>
  );
}

export function ImageIcon({ size = 23, color = '#FFFFFF', style }) {
  return (
    <S size={size} color={color} style={style}>
      <Rect x="3" y="3" width="18" height="18" rx="2" />
      <Circle cx="8.5" cy="8.5" r="1.5" />
      <Path d="M21 15l-5-5L5 21" />
    </S>
  );
}

export function ChevronRightIcon({ size = 23, color = '#FFFFFF', style }) {
  return (
    <S size={size} color={color} style={style}>
      <Path d="M9 6l6 6-6 6" />
    </S>
  );
}

export function PencilIcon({ size = 23, color = '#FFFFFF', style }) {
  return (
    <S size={size} color={color} style={style}>
      <Path d="M17 3a2.8 2.8 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" />
    </S>
  );
}

export function AwardIcon({ size = 23, color = '#FFFFFF', style }) {
  return (
    <S size={size} color={color} style={style}>
      <Circle cx="12" cy="8" r="6" />
      <Path d="M15.5 13l1.5 8-5-3-5 3 1.5-8" />
    </S>
  );
}

export function UploadIcon({ size = 23, color = '#FFFFFF', style }) {
  return (
    <S size={size} color={color} style={style}>
      <Path d="M12 16V4" />
      <Path d="M6 10l6-6 6 6" />
      <Path d="M4 20h16" />
    </S>
  );
}

export function PinIcon({ size = 23, color = '#FFFFFF', style }) {
  return (
    <S size={size} color={color} style={style}>
      <Path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0z" />
      <Circle cx="12" cy="10" r="3" />
    </S>
  );
}

export function PersonIcon({ size = 23, color = '#FFFFFF', style }) {
  return (
    <S size={size} color={color} style={style}>
      <Path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <Circle cx="12" cy="7" r="4" />
    </S>
  );
}

export function ExternalLinkIcon({ size = 23, color = '#FFFFFF', style }) {
  return (
    <S size={size} color={color} style={style}>
      <Path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
      <Path d="M15 3h6v6" />
      <Path d="M10 14L21 3" />
    </S>
  );
}

export function PlusIcon({ size = 23, color = '#FFFFFF', style }) {
  return (
    <S size={size} color={color} style={style}>
      <Line x1="12" y1="5" x2="12" y2="19" />
      <Line x1="5" y1="12" x2="19" y2="12" />
    </S>
  );
}

export function EyeIcon({ size = 23, color = '#FFFFFF', style }) {
  return (
    <S size={size} color={color} style={style}>
      <Path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <Circle cx="12" cy="12" r="3" />
    </S>
  );
}

export function GiftIcon({ size = 23, color = '#FFFFFF', style }) {
  return (
    <S size={size} color={color} style={style}>
      <Rect x="3" y="8" width="18" height="4" />
      <Path d="M12 8v13" />
      <Path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7" />
      <Path d="M7.5 8a2.5 2.5 0 0 1 0-5C11 3 12 8 12 8s1-5 4.5-5a2.5 2.5 0 0 1 0 5" />
    </S>
  );
}

export function MailIcon({ size = 23, color = '#FFFFFF', style }) {
  return (
    <S size={size} color={color} style={style}>
      <Rect x="2" y="4" width="20" height="16" rx="2" />
      <Path d="M22 6l-10 7L2 6" />
    </S>
  );
}

export function CheckIcon({ size = 23, color = '#FFFFFF', style }) {
  return (
    <S size={size} color={color} style={style}>
      <Path d="M20 6L9 17l-5-5" />
    </S>
  );
}

export function ShieldIcon({ size = 23, color = '#FFFFFF', style }) {
  return (
    <S size={size} color={color} style={style}>
      <Path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </S>
  );
}

export function GlobeIcon({ size = 23, color = '#FFFFFF', style }) {
  return (
    <S size={size} color={color} style={style}>
      <Circle cx="12" cy="12" r="10" />
      <Line x1="2" y1="12" x2="22" y2="12" />
      <Path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
    </S>
  );
}

export function LinkIcon({ size = 23, color = '#FFFFFF', style }) {
  return (
    <S size={size} color={color} style={style}>
      <Path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7" />
      <Path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7" />
    </S>
  );
}

// ---- social brand icons (filled, brand colour) -------------------------
function Filled({ size = 23, color = '#1877F2', style, children }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill={color} style={style}>
      {children}
    </Svg>
  );
}

export function FacebookIcon({ size = 23, style }) {
  return (
    <Filled size={size} color="#1877F2" style={style}>
      <Path d="M13.5 21v-7h2.4l.4-3h-2.8V9.1c0-.9.3-1.5 1.6-1.5h1.3V4.9c-.3 0-1.1-.1-2.1-.1-2.1 0-3.6 1.3-3.6 3.7V11H8v3h2.7v7h2.8z" />
    </Filled>
  );
}

export function InstagramIcon({ size = 23, style }) {
  return (
    <S size={size} color="#E1306C" style={style}>
      <Rect x="2.5" y="2.5" width="19" height="19" rx="5" />
      <Circle cx="12" cy="12" r="4.2" />
      <Circle cx="17.4" cy="6.6" r="0.6" fill="#E1306C" stroke="none" />
    </S>
  );
}

export function YouTubeIcon({ size = 23, style }) {
  return (
    <Filled size={size} color="#FF0000" style={style}>
      <Path d="M22 8.2c-.2-1.4-1.3-2.4-2.7-2.6C17.9 5.3 12 5.3 12 5.3s-5.9 0-7.3.3C3.3 5.8 2.2 6.8 2 8.2 1.7 9.6 1.7 12 1.7 12s0 2.4.3 3.8c.2 1.4 1.3 2.4 2.7 2.6 1.4.3 7.3.3 7.3.3s5.9 0 7.3-.3c1.4-.2 2.5-1.2 2.7-2.6.3-1.4.3-3.8.3-3.8s0-2.4-.3-3.8zM9.8 15V9l5.2 3-5.2 3z" />
    </Filled>
  );
}

export function TikTokIcon({ size = 23, style }) {
  return (
    <Filled size={size} color="#111111" style={style}>
      <Path d="M16.6 3c.4 2.1 1.8 3.6 3.9 3.9v3c-1.5 0-2.9-.5-3.9-1.3v6.1c0 3.4-2.6 5.8-5.8 5.8A5.6 5.6 0 0 1 5 14.9c0-3.2 2.6-5.7 5.9-5.6v3.1c-1.5-.3-2.9.7-2.9 2.4 0 1.4 1.1 2.6 2.6 2.6 1.6 0 2.7-1.2 2.7-2.8V3h3.3z" />
    </Filled>
  );
}

export function XIcon({ size = 23, style }) {
  return (
    <Filled size={size} color="#111111" style={style}>
      <Path d="M17.7 3H21l-7.3 8.3L22.2 21h-6.7l-5.2-6.2L4.3 21H1l7.8-8.9L1.8 3h6.9l4.7 5.7L17.7 3zm-1.2 16h1.9L7.1 4.9H5L16.5 19z" />
    </Filled>
  );
}

export function LinkedInIcon({ size = 23, style }) {
  return (
    <View
      style={[
        { width: size, height: size, borderRadius: size * 0.18, backgroundColor: '#0A66C2', alignItems: 'center', justifyContent: 'center' },
        style,
      ]}
    >
      <Text style={{ color: '#FFFFFF', fontWeight: '900', fontSize: size * 0.52, lineHeight: size * 0.62 }}>in</Text>
    </View>
  );
}

// One brand icon per platform id (website/other fall back to globe/link).
export function SocialIcon({ platform, size = 22, style }) {
  switch (platform) {
    case 'facebook': return <FacebookIcon size={size} style={style} />;
    case 'instagram': return <InstagramIcon size={size} style={style} />;
    case 'youtube': return <YouTubeIcon size={size} style={style} />;
    case 'tiktok': return <TikTokIcon size={size} style={style} />;
    case 'x': return <XIcon size={size} style={style} />;
    case 'linkedin': return <LinkedInIcon size={size} style={style} />;
    case 'website': return <GlobeIcon size={size} color={(PLATFORMS.find((p) => p.id === 'website') || {}).color || '#4F7A5C'} style={style} />;
    default: return <LinkIcon size={size} color="#6B7280" style={style} />;
  }
}

// ---- badge chip: coloured circle with the badge glyph ------------------
export function BadgeIcon({ kind, size = 18, style }) {
  const defs = {
    check: { bg: '#3B82F6', glyph: <CheckIcon size={size * 0.6} color="#FFFFFF" /> },
    crown: { bg: '#D8BE7E', glyph: <CrownIcon size={size * 0.62} color="#0D2B1A" /> },
    book: { bg: '#EC4899', glyph: <BookIcon size={size * 0.62} color="#FFFFFF" /> },
    sun: { bg: '#F97316', glyph: <SunIcon size={size * 0.62} color="#FFFFFF" /> },
  };
  const d = defs[kind] || defs.check;
  return (
    <View
      style={[
        { width: size, height: size, borderRadius: size / 2, backgroundColor: d.bg, alignItems: 'center', justifyContent: 'center' },
        style,
      ]}
    >
      {d.glyph}
    </View>
  );
}

