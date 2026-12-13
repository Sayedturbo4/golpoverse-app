// Crystal-clear glass design tokens — flat dark green background, NO blur,
// NO frost, NO white fill, NO shine/glare. Glass = transparent fill +
// thin bright rim + soft shadow only, so the background shows through.
export const COLORS = {
  bg: '#0F2A1D',
  bgDeep: '#0B2016',
  green: '#375534',
  sage: '#6B9071',
  pale: '#AEC3B0',
  cream: '#E3EED4',
  text: '#FFFFFF',
  textMuted: '#C9D8C9',
  gold: '#D9B36A',
  glass: 'rgba(255,255,255,0.06)',
  glassStrong: 'rgba(255,255,255,0.10)',
  rim: 'rgba(255,255,255,0.35)',
  pillActive: 'rgba(174,195,176,0.28)',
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
