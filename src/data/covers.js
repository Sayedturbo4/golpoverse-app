// Profile cover presets. The demo uses photo covers; RN has no
// expo-linear-gradient and binaries can't be snapshot-pushed, so each
// preset is a pair of solid colours rendered as a two-band cover until
// the user uploads real photos via GitHub web.
export const COVER_PRESETS = [
  { id: 'night', nameKey: 'coverNight', colors: ['#1E4A30', '#0D2B1A'] },
  { id: 'moon', nameKey: 'coverMoon', colors: ['#2A4A6B', '#101E33'] },
  { id: 'city', nameKey: 'coverCity', colors: ['#6B4A2A', '#2E1D0F'] },
  { id: 'river', nameKey: 'coverRiver', colors: ['#C97B4A', '#4A2E5A'] },
];

export const DEFAULT_COVER = 'night';

// Returns [topColor, bottomColor] for a preset id, or null for an
// uploaded image URI (render with Image instead).
export function coverColors(cover) {
  if (!cover) return COVER_PRESETS[0].colors;
  const preset = COVER_PRESETS.find((c) => c.id === cover);
  if (preset) return preset.colors;
  return null;
}
