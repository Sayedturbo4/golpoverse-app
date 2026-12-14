// Crystal-clear glass design tokens — demo final colours.
// Background is the NightScene SVG (sky #1E4A30 -> #123620 -> #081D10) on
// a solid #0D2B1A base; screens are transparent so it shows through.
// Glass = transparent fill + thin bright rim + soft shadow only, NO blur,
// NO frost, NO white fill, NO shine/glare.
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
  pillActive: 'rgba(188,230,172,0.40)',
  danger: '#E8A0A0',
  success: '#9ED6A5',
};

export const FONT_SIZES = { Small: 15, Medium: 18, Large: 21 };

export const READER_THEMES = {
  Light: { bg: '#EDE8D8', text: '#1E2A20', muted: '#5A6B5A' },
  Dark: { bg: '#12211A', text: '#F2F2EA', muted: '#AEC3B0' },
  'Old Book': { bg: '#E8DCC0', text: '#3A2E1A', muted: '#7A6A4A' },
};

export const LANGUAGES = ['English', 'Bengali', 'Hindi', 'Urdu', 'Spanish', 'Arabic', 'French'];
