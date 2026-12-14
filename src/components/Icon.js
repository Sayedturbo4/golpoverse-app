// Vector icons — the demo uses inline SVGs only, never emoji.
// All icons are stroke-based (stroke currentColor, 1.9 width) on a 24x24
// grid, matching the demo's open-book / house / crown / magnifier / gear /
// logout paths. GoldCoin is the demo's "G" on a gold disc.
import React from 'react';
import { View, Text } from 'react-native';
import Svg, { Path, Circle, Line, Rect } from 'react-native-svg';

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
