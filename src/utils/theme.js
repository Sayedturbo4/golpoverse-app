// Crystal-clear glass design tokens — demo final colours.
// Background is the NightScene SVG (sky #1E4A30 -> #123620 -> #081D10) on
// a solid #0D2B1A base; screens are transparent so it shows through.
// Glass = transparent fill + thin bright rim + soft shadow only, NO blur,
// NO frost, NO white fill, NO shine/glare.
//
// Build #9 adds a Light theme (NightScene hidden, soft off-white bg) and
// coin styles. Screens read the active theme from AppContext
// (`const { theme } = useApp()`); token names match COLORS so the
// replacement is mechanical. COLORS stays as the Dark set for compat.
export const COLORS = {
  bg: '#0D2B1A',
  bgDeep: '#081D10',
  green: '#375534',
  sage: '#6B9071',
  pale: '#AEC3B0',
  cream: '#E3EED4',
  text: '#FFFFFF',
  textMuted: 'rgba(238,245,233,0.78)',
  gold: '#D8B968',
  glass: 'rgba(255,255,255,0.08)',
  glassStrong: 'rgba(255,255,255,0.10)',
  rim: 'rgba(255,255,255,0.42)',
  pillActive: 'rgba(159,227,187,0.2)',
  pillBorder: 'rgba(159,227,187,0.38)',
  danger: '#E8A0A0',
  success: '#9ED6A5',
  card: 'rgba(255,255,255,0.08)',
  tabBar: 'rgba(13,43,26,0.97)',
  toastBg: 'rgba(13,43,26,0.94)',
  toastBorder: 'rgba(159,227,187,0.3)',
};

// Build #11: three themes — White (old Light), Green (old Dark, the
// night scene) and Dark (fully dark, near-black, opposite of White —
// exact colours from the fixed UI demo). Reader page modes stay
// independent (READER_THEMES below).
export const THEMES = {
  green: { ...COLORS },
  white: {
    bg: '#F6F8F1',
    bgDeep: '#E7EFE3',
    green: '#375534',
    sage: '#6B9071',
    pale: '#5A7A63',
    cream: '#E3EED4',
    text: '#36483C',
    textMuted: 'rgba(54,72,60,0.72)',
    gold: '#8A6D2B',
    glass: 'rgba(251,252,248,0.82)',
    glassStrong: 'rgba(251,252,248,0.95)',
    rim: 'rgba(105,135,112,0.25)',
    pillActive: 'rgba(160,195,160,0.28)',
    pillBorder: 'rgba(120,160,125,0.32)',
    danger: '#B04A4A',
    success: '#2E7D4F',
    card: 'rgba(251,252,248,0.9)',
    tabBar: 'rgba(248,250,244,0.97)',
    toastBg: 'rgba(54,72,60,0.94)',
    toastBorder: 'rgba(160,195,160,0.4)',
  },
  dark: {
    bg: '#17181A',
    bgDeep: '#0E0E10',
    green: '#375534',
    sage: '#6B9071',
    pale: '#A1A1AA',
    cream: '#E3EED4',
    text: '#F4F4F5',
    textMuted: '#A1A1AA',
    gold: '#E8C476',
    glass: 'rgba(255,255,255,0.06)',
    glassStrong: 'rgba(255,255,255,0.09)',
    rim: 'rgba(255,255,255,0.12)',
    pillActive: 'rgba(255,255,255,0.13)',
    pillBorder: 'rgba(255,255,255,0.2)',
    danger: '#F2A0A0',
    success: '#7FE0AB',
    card: 'rgba(255,255,255,0.055)',
    tabBar: 'rgba(26,26,29,0.97)',
    toastBg: 'rgba(38,38,42,0.96)',
    toastBorder: 'rgba(255,255,255,0.16)',
  },
};

// Coin styles — demo radial gradients rebuilt as a solid disc + inner
// ring (no expo-linear-gradient in the project). The "G" is deep green in
// every style so it stays readable in Dark mode too.
export const COIN_STYLES = {
  sage: {
    disc: '#94BA95',
    rim: 'rgba(38,76,50,0.8)',
    g: '#173D27',
    ring: 'rgba(23,61,39,0.55)',
  },
  pearl: {
    disc: '#DDD9CA',
    rim: 'rgba(84,104,86,0.65)',
    g: '#33513F',
    ring: 'rgba(51,81,63,0.45)',
  },
  gold: {
    disc: '#CDAE67',
    rim: 'rgba(102,74,20,0.7)',
    g: '#5F430E',
    ring: 'rgba(95,67,14,0.5)',
  },
};

export const FONT_SIZES = { Small: 15, Medium: 18, Large: 21 };

// Reader page themes — final demo values. Keys are the readerMode
// values ('light' | 'dark' | 'oldbook'). Light: soft green-tinted
// white; Dark: soft sage green (not black); Old Book: deeper parchment.
export const READER_THEMES = {
  light: { bg: '#e3e8d5', text: '#2b3a2e', muted: '#5c6e60' },
  dark: { bg: '#466552', text: '#f4f8f1', muted: '#c3d4c5' },
  oldbook: { bg: '#eadbb6', text: '#372a16', muted: '#6e5c38' },
};

// Reader text-size steps (A− / A+), default index 1 (16.5). Persisted.
export const READER_SIZES = [15, 16.5, 18, 19.5];

export const LANGUAGES = ['English', 'Bengali'];
