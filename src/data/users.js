// Demo users for gift search / username-availability check.
// In the real app this is a Firestore query on collection "users"
// (username is unique; search is by username).
// Demo-known gift receivers (exact match, case-insensitive, leading
// "@" stripped): sayedhasan, golpo.reader, rahat.
export const GIFT_USERS = ['sayedhasan', 'golpo.reader', 'rahat'];

export const DEMO_USERS = [
  { username: 'sayedhasan', name: 'Sayed Hasan', photo: null, verified: false },
  { username: 'golpo.reader', name: 'Golpo Reader', photo: null, verified: false },
  { username: 'rahat', name: 'Rahat Hasan', photo: null, verified: false },
];

// Usernames already taken in the demo (demo rule, matches the fixed UI
// demo's signup + edit-profile checks).
export const TAKEN_USERNAMES = [
  'sayed', 'golpo', 'admin', 'sayedhasan', 'golpo.reader', 'rahat',
];

export function normalizeGiftQuery(query) {
  return String(query || '').replace(/^@/, '').trim().toLowerCase();
}

export function isKnownGiftUser(query) {
  const q = normalizeGiftQuery(query);
  return q.length > 0 && GIFT_USERS.includes(q);
}

export function searchUsers(query) {
  const q = normalizeGiftQuery(query);
  if (q.length < 2) return [];
  return DEMO_USERS.filter((u) => u.username.toLowerCase().includes(q));
}

export function checkUsernameAvailable(username) {
  // Strict: the RAW value must match — do NOT lowercase before the test,
  // otherwise "SayedHasan" would wrongly pass as available.
  const u = String(username || '').trim();
  if (!u) return { state: 'empty' };
  if (!/^[a-z0-9._]{3,20}$/.test(u)) {
    return { state: 'invalid', message: 'Use 3–20 lowercase letters, numbers, dot or underscore.' };
  }
  const key = u.toLowerCase();
  if (TAKEN_USERNAMES.includes(key)) {
    const base = key.replace(/\./g, '');
    return {
      state: 'taken',
      message: 'This username is already taken.',
      suggestions: [`${key}123`, `${key}.bd`, `${base}.reads`],
    };
  }
  return { state: 'available', message: 'This username is available.' };
}
