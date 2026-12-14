// Social link platforms + normalisation (matches the final demo).
// Full https:// URLs pass through; bare domains get https://; bare
// usernames are prefixed with the platform base. Only an exact duplicate
// is refused — multiple links per platform are allowed.
export const PLATFORMS = [
  { id: 'facebook', label: 'Facebook', base: 'https://facebook.com/', color: '#1877F2', ph: 'facebook.com/username or username' },
  { id: 'instagram', label: 'Instagram', base: 'https://instagram.com/', color: '#E1306C', ph: 'instagram.com/username or username' },
  { id: 'youtube', label: 'YouTube', base: 'https://youtube.com/@', color: '#FF0000', ph: 'youtube.com/@channel or @channel' },
  { id: 'tiktok', label: 'TikTok', base: 'https://tiktok.com/@', color: '#111111', ph: 'tiktok.com/@username or @username' },
  { id: 'x', label: 'X', base: 'https://x.com/', color: '#111111', ph: 'x.com/username or username' },
  { id: 'linkedin', label: 'LinkedIn', base: 'https://linkedin.com/in/', color: '#0A66C2', ph: 'linkedin.com/in/username' },
  { id: 'website', label: 'Website', base: '', color: '#4F7A5C', ph: 'https://your-website.com' },
  { id: 'other', label: 'Other link', base: '', color: '#6B7280', ph: 'https://link' },
];

export function platformById(id) {
  return PLATFORMS.find((p) => p.id === id) || PLATFORMS[PLATFORMS.length - 1];
}

export function normalizeSocial(platformId, input) {
  const raw = String(input || '').trim();
  if (!raw) return null;
  if (/^https?:\/\//i.test(raw)) return raw;
  if (raw.includes('.') && !raw.includes(' ')) return `https://${raw}`;
  const p = platformById(platformId);
  if (!p.base) return null;
  const handle = raw.replace(/^@/, '').replace(/\s+/g, '');
  if (!handle) return null;
  return p.base + handle;
}

export function socialDisplay(url) {
  return String(url).replace(/^https?:\/\/(www\.)?/, '');
}
