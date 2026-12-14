// Demo users for gift search / username-availability check.
// In the real app this is a Firestore query on collection "users"
// (username is unique; search is by username or display name).
export const DEMO_USERS = [
  { username: 'riya.reads', name: 'Riya Rahman', photo: null, verified: true },
  { username: 'golpo.reader', name: 'Golpo Reader', photo: null, verified: false },
  { username: 'saba.reads', name: 'Saba Rahman', photo: null, verified: true },
  { username: 'rahim.reads', name: 'Rahim Uddin', photo: null, verified: false },
  { username: 'tania.reads', name: 'Tania Akter', photo: null, verified: false },
  { username: 'ariful.reads', name: 'Ariful Islam', photo: null, verified: true },
];

// Usernames already taken in the demo (includes the demo account itself).
export const TAKEN_USERNAMES = [
  'riya.reads', 'golpo.reader', 'saba.reads', 'rahim.reads',
  'tania.reads', 'ariful.reads', 'golpoverse', 'admin', 'sayed',
];

export function searchUsers(query) {
  const q = query.trim().toLowerCase();
  if (q.length < 2) return [];
  return DEMO_USERS.filter(
    (u) => u.username.toLowerCase().includes(q) || u.name.toLowerCase().includes(q),
  );
}

export function checkUsernameAvailable(username) {
  // Strict: the RAW value must match — do NOT lowercase before the test,
  // otherwise "SayedHasan" would wrongly pass as available.
  const u = username.trim();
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
