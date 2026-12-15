import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile as updateFirebaseProfile,
  sendPasswordResetEmail,
  confirmPasswordReset,
} from 'firebase/auth';
import { doc, getDoc, setDoc, deleteDoc } from 'firebase/firestore';
import { auth, db, FIREBASE_CONFIGURED } from '../firebase/config';
import { checkUsernameAvailable } from '../data/users';
import { translate } from '../utils/strings';
import { THEMES } from '../utils/theme';
import { nowStamp, demoTrxId, demoGiftId } from '../utils/format';
import { SEED_TXNS, txnTotals as calcTxnTotals } from '../data/transactions';
import { BADGES, DEFAULT_BADGES } from '../data/badges';
import { DEFAULT_COVER } from '../data/covers';
import { normalizeSocial } from '../utils/socialLinks';

const AppContext = createContext(null);
export const useApp = () => useContext(AppContext);

// Build #9: appTheme (dark/light), coinStyle (sage/pearl/gold) and
// readerSizeIdx (0–3, READER_SIZES) are persisted settings. The old
// fontSize/readingMode keys are kept so old saved state still merges.
const DEFAULT_SETTINGS = {
  fontSize: 'Medium', // Small | Medium | Large (legacy)
  readingMode: 'Light', // Light | Dark | Old Book (legacy)
  notifications: true,
  wifiOnly: true,
  language: 'English',
  twoFactor: false,
  appTheme: 'green', // 'green' | 'white' | 'dark'
  coinStyle: 'sage', // 'sage' | 'pearl' | 'gold'
  readerSizeIdx: 1, // index into READER_SIZES [15, 16.5, 18, 19.5]
};

const DEMO_USER = {
  name: 'Sayed Hasan',
  username: 'sayedhasan',
  email: 'sayed@email.com',
  phone: '',
  photo: null,
  coins: 250,
  bio: 'Story lover — mystery and old Dhaka tales are my favourites.',
  address: 'Dhaka',
  gender: 'male',
  aboutPublic: true,
  socials: [],
  cover: DEFAULT_COVER,
  badges: { ...DEFAULT_BADGES },
  transactions: [...SEED_TXNS],
};

const STATE_KEY = 'golpoverse-state-v1';
const USERNAME_MAP_KEY = 'golpoverse-username-map-v1';
const profileKey = (uid) => `golpoverse-profile-${uid}`;

// Fill in build #9 profile fields for profiles saved before build #9.
function withProfileDefaults(p) {
  return {
    bio: '',
    address: 'Dhaka',
    gender: '',
    aboutPublic: true,
    socials: [],
    cover: DEFAULT_COVER,
    badges: { ...DEFAULT_BADGES },
    transactions: [...SEED_TXNS],
    ...p,
    badges: { ...DEFAULT_BADGES, ...((p && p.badges) || {}) },
  };
}

function firebaseErrorMessage(e) {
  const code = e && e.code ? String(e.code) : '';
  if (code === 'auth/user-not-found' || code === 'auth/wrong-password' || code === 'auth/invalid-credential') return 'Wrong email or password.';
  if (code === 'auth/invalid-email') return 'That email address is not valid.';
  if (code === 'auth/email-already-in-use') return 'An account with this email already exists — log in instead.';
  if (code === 'auth/weak-password') return 'Choose a stronger password — at least 6 characters.';
  if (code === 'auth/too-many-requests') return 'Too many attempts — wait a little and try again.';
  if (code === 'auth/network-request-failed') return 'Check your internet and try again.';
  if (code === 'auth/operation-not-allowed') return 'Email login is not enabled for this app yet.';
  if (code === 'auth/expired-action-code' || code === 'auth/invalid-action-code') return 'This reset link has expired — send a new one.';
  return 'Something went wrong — try again.';
}

export function AppProvider({ children }) {
  const [user, setUser] = useState(null);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [unlocks, setUnlocks] = useState({}); // storyId -> { forever, until }
  const [library, setLibrary] = useState([1, 2, 3]);
  const [chaptersRead, setChaptersRead] = useState(12);
  // Chapters actually opened — "Chapters read" counts only FIRST opens,
  // never Prev / re-reads (video bug e). Default profile starts at 12.
  const [readChapters, setReadChapters] = useState([]); // "storyId:chapter"
  const [loaded, setLoaded] = useState(false);
  const [pending2FA, setPending2FA] = useState(false);
  const [pendingAuth, setPendingAuth] = useState(null);
  // Build #9 state
  const [readerMode, setReaderMode] = useState('dark'); // 'light' | 'dark' | 'oldbook'
  const [toast, setToast] = useState(null); // { msg, key } — auto-dismissed
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [pendingResetCode, setPendingResetCode] = useState(null);
  const toastTimer = useRef(null);

  const t = (key) => translate(settings.language, key);
  const theme = THEMES[settings.appTheme] || THEMES.green;

  // ---- toast (single dark-glass pill, auto-dismiss 2.6s) --------------
  const showToast = (msg) => {
    if (!msg) return;
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToast({ msg, key: Date.now() });
    toastTimer.current = setTimeout(() => setToast(null), 2600);
  };
  useEffect(() => () => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
  }, []);

  const openDrawer = () => setDrawerOpen(true);
  const closeDrawer = () => setDrawerOpen(false);

  // ---- local helpers -------------------------------------------------
  const loadUsernameMap = async () => {
    try {
      const raw = await AsyncStorage.getItem(USERNAME_MAP_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (e) { return {}; }
  };
  const saveUsernameMap = async (map) => {
    try { await AsyncStorage.setItem(USERNAME_MAP_KEY, JSON.stringify(map)); } catch (e) {}
  };
  const saveProfile = async (uid, profile) => {
    try { await AsyncStorage.setItem(profileKey(uid), JSON.stringify(profile)); } catch (e) {}
  };

  // Username -> email. Firestore first (works across devices once the
  // 'usernames' rules allow it), then the on-device map saved at signup.
  const resolveEmailForUsername = async (username) => {
    const u = username.toLowerCase();
    if (db) {
      try {
        const snap = await getDoc(doc(db, 'usernames', u));
        if (snap.exists() && snap.data().email) return snap.data().email;
      } catch (e) { /* Firestore rules may deny — fall through to local map */ }
    }
    const map = await loadUsernameMap();
    return map[u] || null;
  };

  // Mask an email the way the demo does: first letter + dots + domain.
  // The full address is never shown on the reset screens.
  const maskEmail = (email) => {
    const parts = String(email || '').split('@');
    return `${(parts[0] || '').charAt(0)}•••••@${parts[1] || ''}`;
  };

  // Profiles saved on this device (per-uid), for display-name lookups.
  const loadSavedProfiles = async () => {
    try {
      const keys = await AsyncStorage.getAllKeys();
      const pairs = await AsyncStorage.multiGet(keys.filter((k) => k.startsWith('golpoverse-profile-')));
      const out = [];
      for (const [, raw] of pairs) {
        try { const pr = JSON.parse(raw || '{}'); if (pr && pr.username) out.push(pr); } catch (e) {}
      }
      return out;
    } catch (e) { return []; }
  };

  // Find a saved profile whose DISPLAY name matches (case-insensitive).
  // Used for the login hint: typing "Sayed" is the display name of
  // @sayedr, not a username. Only profiles saved on this device count —
  // demo/sample names are never hinted; they are not real accounts.
  const findByDisplayName = async (text) => {
    const needle = String(text || '').trim().replace(/\s+/g, ' ').toLowerCase();
    if (!needle) return null;
    const profiles = await loadSavedProfiles();
    for (const pr of profiles) {
      if (String(pr.name || '').trim().toLowerCase() === needle) {
        return { username: String(pr.username).toLowerCase(), name: pr.name, email: pr.email || '' };
      }
    }
    return null;
  };

  // Resolve a forgot-password identifier (username or email) to the
  // account email. Returns { ok, email, username, name } — name only
  // when a profile is saved on this device. A username that does not
  // resolve is an error: never pretend an email was sent.
  const resolveResetAccount = async (identifier) => {
    const id = String(identifier || '').trim();
    if (!id) return { ok: false, message: t('enterId') };
    if (id.includes('@')) {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(id)) return { ok: false, message: t('emailInvalid') };
      return { ok: true, email: id, username: '', name: '' };
    }
    const uname = id.replace(/^@/, '').toLowerCase();
    const email = await resolveEmailForUsername(uname);
    if (!email) return { ok: false, message: t('noAccountUser') };
    let name = '';
    const profiles = await loadSavedProfiles();
    for (const pr of profiles) {
      if (String(pr.email || '').toLowerCase() === email.toLowerCase()) { name = pr.name || ''; break; }
    }
    return { ok: true, email, username: uname, name };
  };

  // Remote availability check (Firestore usernames registry). Returns
  // 'taken' | 'available' | 'unknown' (unknown = rules/network blocked it;
  // callers fall back to the local check then).
  const checkUsernameRemote = async (username) => {
    const u = String(username || '').trim().toLowerCase();
    if (!u || !db) return { state: 'unknown' };
    try {
      const snap = await getDoc(doc(db, 'usernames', u));
      return { state: snap.exists() ? 'taken' : 'available' };
    } catch (e) {
      return { state: 'unknown' };
    }
  };

  const applyFirebaseUser = async (fbUser) => {
    const uid = fbUser.uid;
    const email = fbUser.email || '';
    let profile = null;
    try {
      const raw = await AsyncStorage.getItem(profileKey(uid));
      if (raw) profile = JSON.parse(raw);
    } catch (e) { /* no saved profile yet */ }
    if (!profile) {
      const base = (email.split('@')[0] || 'golpo.reader').toLowerCase().replace(/[^a-z0-9._]/g, '') || 'golpo.reader';
      profile = withProfileDefaults({ name: fbUser.displayName || base, username: base, email, coins: 250, uid });
    } else {
      profile = withProfileDefaults({ ...profile, email: email || profile.email, uid });
    }
    setUser(profile);
    return profile;
  };

  // ---- restore -------------------------------------------------------
  useEffect(() => {
    (async () => {
      try {
        const saved = await AsyncStorage.getItem(STATE_KEY);
        if (saved) {
          const s = JSON.parse(saved);
          // Build #10: the exact demo has no working 2FA toggle, so a stale
          // twoFactor flag saved by build #9 must not gate login with no
          // way to turn it off. Force it off on load.
          if (s.settings) {
            const migrated = { ...DEFAULT_SETTINGS, ...s.settings, twoFactor: false };
            // Build #11: old saved themes migrate — 'light' -> 'white',
            // 'dark' (night green) -> 'green'; the new 'dark' is fully dark.
            if (migrated.appTheme === 'light') migrated.appTheme = 'white';
            else if (migrated.appTheme === 'dark') migrated.appTheme = 'green';
            setSettings(migrated);
          }
          if (s.unlocks) setUnlocks(s.unlocks);
          if (s.library) setLibrary(s.library);
          if (typeof s.chaptersRead === 'number') setChaptersRead(s.chaptersRead);
          if (Array.isArray(s.readChapters)) setReadChapters(s.readChapters);
          if (s.readerMode) setReaderMode(s.readerMode);
          else if (s.settings && (s.settings.appTheme === 'white' || s.settings.appTheme === 'light')) setReaderMode('light');
          // When Firebase is configured the session comes from
          // onAuthStateChanged — never restore the old local demo user,
          // so testers start logged out and create real accounts.
          if (!FIREBASE_CONFIGURED && s.user && s.rememberMe) setUser(withProfileDefaults(s.user));
        }
      } catch (e) { /* first run */ }
      setLoaded(true);
    })();
  }, []);

  useEffect(() => {
    if (!loaded) return;
    AsyncStorage.setItem(
      STATE_KEY,
      JSON.stringify({ settings, unlocks, library, chaptersRead, readChapters, user, readerMode, rememberMe: !!user }),
    ).catch(() => {});
  }, [settings, unlocks, library, chaptersRead, readChapters, user, readerMode, loaded]);

  // Keep the per-uid profile (name / username / coins / badges / socials…)
  // saved.
  useEffect(() => {
    if (!loaded || !user?.uid) return;
    AsyncStorage.setItem(profileKey(user.uid), JSON.stringify(user)).catch(() => {});
  }, [user, loaded]);

  // Firebase session: restore on launch, clear on sign-out.
  useEffect(() => {
    if (!FIREBASE_CONFIGURED || !auth) return undefined;
    const unsub = onAuthStateChanged(auth, (fbUser) => {
      if (fbUser) { applyFirebaseUser(fbUser); }
      else { setUser((u) => (u && u.uid ? null : u)); }
    });
    return unsub;
  }, []);

  // ---- theme / coin style / reader size ------------------------------
  // Theme and reader mode are stored independently (video bug t): a
  // theme switch must NOT force the reader mode.
  const setAppTheme = (name) => {
    const next = name === 'white' || name === 'green' || name === 'dark' ? name : 'green';
    setSettings((s) => ({ ...s, appTheme: next }));
  };
  // Header quick-switch cycles White -> Green -> Dark -> White (demo).
  const toggleTheme = () => setAppTheme(settings.appTheme === 'white' ? 'green' : settings.appTheme === 'green' ? 'dark' : 'white');
  const setCoinStyle = (style) => setSettings((s) => ({ ...s, coinStyle: style }));
  const setReaderSizeIdx = (idx) => {
    const n = Math.max(0, Math.min(3, Number(idx) || 0));
    setSettings((s) => ({ ...s, readerSizeIdx: n }));
  };

  // ---- auth ----------------------------------------------------------
  const login = async ({ identifier, password }) => {
    const id = (identifier || '').trim();
    if (!id || !password) return { ok: false, message: 'Enter your username, phone or email and password.' };
    if (password.length < 6) return { ok: false, message: 'Password must be at least 6 characters.' };
    if (FIREBASE_CONFIGURED && auth) {
      try {
        let email = id;
        if (!id.includes('@')) {
          email = await resolveEmailForUsername(id);
          if (!email) {
            // Maybe they typed their display name ("Sayed") instead of
            // their username (@sayedr) — hint, do not proceed.
            const found = await findByDisplayName(id);
            if (found) return { ok: false, displayHint: found.username };
            return { ok: false, message: t('loginNoAccount') };
          }
        }
        const cred = await signInWithEmailAndPassword(auth, email, password);
        if (settings.twoFactor) {
          // Demo 2FA gate: the Firebase session is already open; the
          // 6-digit code only unlocks the local profile (demo-grade).
          setPendingAuth({ uid: cred.user.uid, email });
          setPending2FA(true);
          return { needs2FA: true };
        }
        const profile = await applyFirebaseUser(cred.user);
        setPending2FA(false);
        return { ok: true, name: profile?.name };
      } catch (e) {
        return { ok: false, message: firebaseErrorMessage(e) };
      }
    }
    // No Firebase configured — local demo login (old behaviour).
    if (settings.twoFactor) {
      setPending2FA(true);
      return { needs2FA: true };
    }
    const name = id.includes('@') ? 'Golpo Reader' : id;
    setUser(withProfileDefaults({ ...DEMO_USER, name, username: DEMO_USER.username, email: id.includes('@') ? id : DEMO_USER.email }));
    setPending2FA(false);
    return { ok: true, name };
  };

  const verify2FA = async (code) => {
    if (String(code).trim().length !== 6) return { ok: false, message: 'Enter the 6-digit code.' };
    if (pendingAuth) {
      const pa = pendingAuth;
      setPendingAuth(null);
      setPending2FA(false);
      if (auth?.currentUser) await applyFirebaseUser(auth.currentUser);
      else setUser(withProfileDefaults({ ...DEMO_USER, email: pa.email }));
      return { ok: true };
    }
    setUser(withProfileDefaults(DEMO_USER));
    setPending2FA(false);
    return { ok: true };
  };

  const signUp = async ({ name, username, email, password }) => {
    const check = checkUsernameAvailable(username);
    if (check.state !== 'available') return { ok: false, message: check.message };
    const uname = username.trim().toLowerCase();
    const mail = (email || '').trim();
    if (!name.trim() || !mail || !password) return { ok: false, message: 'Fill in name, email and password.' };
    if (!mail.includes('@')) return { ok: false, message: 'Enter a valid email address.' };
    if (password.length < 6) return { ok: false, message: 'Password must be at least 6 characters.' };
    if (FIREBASE_CONFIGURED && auth) {
      try {
        const cred = await createUserWithEmailAndPassword(auth, mail, password);
        const uid = cred.user.uid;
        try { await updateFirebaseProfile(cred.user, { displayName: name.trim() }); } catch (e) {}
        // Username registry for cross-device username login. Best-effort:
        // if Firestore rules deny it, the account is still created.
        if (db) {
          try { await setDoc(doc(db, 'usernames', uname), { email: mail, uid }); } catch (e) {}
        }
        const map = await loadUsernameMap();
        map[uname] = mail;
        await saveUsernameMap(map);
        const profile = withProfileDefaults({ name: name.trim(), username: uname, email: mail, coins: 250, uid });
        await saveProfile(uid, profile);
        setUser(profile);
        return { ok: true };
      } catch (e) {
        return { ok: false, message: firebaseErrorMessage(e) };
      }
    }
    // No Firebase — local demo signup.
    setUser(withProfileDefaults({ ...DEMO_USER, name: name.trim(), username: uname, email: mail, coins: 250 }));
    return { ok: true };
  };

  // Sign in right after a password reset (step 3): the step-1 email +
  // the new password, straight to Home. Used by the forgot-password
  // flow after confirmPasswordReset succeeds.
  const signInAfterReset = async (email, password) => {
    if (!FIREBASE_CONFIGURED || !auth) {
      setUser(withProfileDefaults({ ...DEMO_USER, email }));
      return { ok: true, demo: true };
    }
    try {
      const cred = await signInWithEmailAndPassword(auth, email, password);
      await applyFirebaseUser(cred.user);
      return { ok: true };
    } catch (e) {
      return { ok: false, message: firebaseErrorMessage(e) };
    }
  };

  const logout = async () => {
    setUser(null);
    setPending2FA(false);
    setPendingAuth(null);
    setDrawerOpen(false);
    if (auth) { try { await signOut(auth); } catch (e) {} }
  };

  // ---- forgot password (real Firebase reset email + oobCode) ---------
  // NOTE: for the in-app step 3 (set password here), Firebase Console →
  // Authentication → Templates → Password reset → Action URL must be
  // set to `golpoverse://reset`. Otherwise the email link opens the
  // Firebase-hosted page, which also works — the user then logs in here.
  const sendPasswordReset = async (email) => {
    const mail = String(email || '').trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)) return { ok: false, message: 'Enter a valid email address.' };
    if (FIREBASE_CONFIGURED && auth) {
      try {
        await sendPasswordResetEmail(auth, mail);
        return { ok: true };
      } catch (e) {
        if (e && e.code === 'auth/user-not-found') return { ok: false, message: t('noAccountEmail') };
        return { ok: false, message: firebaseErrorMessage(e) };
      }
    }
    return { ok: true, demo: true };
  };

  const confirmNewPassword = async (code, pw) => {
    if (!code) return { ok: false, message: t('resetLinkOpenFirst') };
    if (!pw || pw.length < 6) return { ok: false, message: 'Password must be at least 6 characters.' };
    if (FIREBASE_CONFIGURED && auth) {
      try {
        await confirmPasswordReset(auth, code, pw);
        setPendingResetCode(null);
        return { ok: true };
      } catch (e) {
        return { ok: false, message: firebaseErrorMessage(e) };
      }
    }
    setPendingResetCode(null);
    return { ok: true, demo: true };
  };

  // ---- profile -------------------------------------------------------
  const updateProfile = async (patch) => {
    if (!user) return;
    const oldUsername = String(user.username || '').toLowerCase();
    const newUsername = patch.username !== undefined ? String(patch.username).trim().toLowerCase() : oldUsername;
    const usernameChanged = !!newUsername && newUsername !== oldUsername;
    const next = withProfileDefaults({
      ...user,
      name: patch.name ?? user.name,
      username: patch.username ?? user.username,
      photo: patch.photo ?? user.photo,
      email: patch.email ?? user.email,
      bio: patch.bio ?? user.bio,
      address: patch.address ?? user.address,
      gender: patch.gender ?? user.gender,
      aboutPublic: patch.aboutPublic ?? user.aboutPublic,
      socials: patch.socials ?? user.socials,
      cover: patch.cover ?? user.cover,
    });
    setUser(next);
    if (next.uid) await saveProfile(next.uid, next);
    if (usernameChanged && user.email) {
      // Keep username login working after a rename (e.g. sayedr ->
      // sayed): move the on-device username->email map entry and the
      // Firestore registry entry (best-effort, like signup) to the
      // new username, so logging in with it works afterwards.
      const map = await loadUsernameMap();
      delete map[oldUsername];
      map[newUsername] = user.email;
      await saveUsernameMap(map);
      if (db) {
        try { await setDoc(doc(db, 'usernames', newUsername), { email: user.email, uid: next.uid || user.uid }); } catch (e) {}
        try { await deleteDoc(doc(db, 'usernames', oldUsername)); } catch (e) {}
      }
    }
    if (auth?.currentUser && patch.name && patch.name !== user.name) {
      try { await updateFirebaseProfile(auth.currentUser, { displayName: patch.name }); } catch (e) {}
    }
  };

  const setCover = (cover) => updateProfile({ cover });
  const setAboutPublic = (v) => updateProfile({ aboutPublic: !!v });

  // Social links: multiple per platform, only exact duplicates refused.
  const addSocialLink = (platform, input, label) => {
    const url = normalizeSocial(platform, input);
    if (!url) return { ok: false, reason: 'invalid' };
    const socials = user?.socials || [];
    if (socials.some((s) => s.url === url)) return { ok: false, reason: 'duplicate' };
    updateProfile({ socials: [...socials, { platform, url, label: String(label || '').trim() }] });
    return { ok: true, url };
  };
  const removeSocialLink = (index) => {
    const socials = user?.socials || [];
    updateProfile({ socials: socials.filter((_, i) => i !== index) });
  };

  // ---- coins / transactions ------------------------------------------
  const addCoins = (n) => setUser((u) => (u ? { ...u, coins: u.coins + n } : u));
  const spendCoins = (n) => {
    if (!user || user.coins < n) return false;
    setUser((u) => ({ ...u, coins: u.coins - n }));
    return true;
  };

  const addTxn = (tx) => {
    const entry = { id: `tx-${Date.now()}-${Math.floor(Math.random() * 1000)}`, date: nowStamp(), ...tx };
    setUser((u) => (u ? { ...u, transactions: [entry, ...(u.transactions || [])].slice(0, 200) } : u));
    return entry;
  };
  const txnTotals = () => calcTxnTotals(user?.transactions || []);

  // Coin purchase (demo billing): adds the coins and writes the purchase
  // record. The GPA-style id is a demo id until real Play Billing lands.
  const recordPurchase = (pack) => {
    addCoins(pack.coins);
    addTxn({ kind: 'purchase', label: `${pack.coins.toLocaleString()} ${t('coinsWord')} · ${t('packBought')}`, coins: pack.coins, meta: `$${Number(pack.price).toFixed(2)} · Google Play · TRX ${demoTrxId()}` });
  };
  const recordGiftOut = (pack, giftTo) => {
    addTxn({ kind: 'gift-out', label: `${t('giftTo')} @${giftTo.username}`, coins: -pack.coins, meta: demoGiftId() });
  };
  const recordUnlock = (story) => {
    addTxn({ kind: 'spent', label: story.t, coins: -story.c, meta: t('unlockSpend') });
  };

  const unlockWithCoins = (story) => {
    if (!spendCoins(story.c)) return false;
    setUnlocks((prev) => ({ ...prev, [story.id]: { until: Date.now() + 7 * 86400000 } }));
    recordUnlock(story);
    return true;
  };
  const buyForever = (story) => {
    // Buying forever is a dollar purchase — no Coin History entry (demo).
    setUnlocks((prev) => ({ ...prev, [story.id]: { forever: true } }));
  };
  const addToLibrary = (id) => setLibrary((l) => (l.includes(id) ? l : [...l, id]));

  // Count a chapter read only the FIRST time it is opened — never on
  // Prev / re-reads (video bug e). Callers guard with readChapters.
  const markChapterRead = (storyId, chapter) => {
    const key = `${storyId}:${chapter}`;
    setReadChapters((prev) => (prev.includes(key) ? prev : [...prev, key]));
    setChaptersRead((c) => c + 1);
  };

  // ---- badges --------------------------------------------------------
  const buyBadge = (id) => {
    const badge = BADGES.find((b) => b.id === id);
    if (!badge || !user) return { ok: false };
    const cur = (user.badges || {})[id] || { owned: false, equipped: false };
    if (cur.owned) {
      equipBadge(id);
      return { ok: true, alreadyOwned: true };
    }
    if (user.coins < badge.price) return { ok: false, reason: 'notEnough' };
    spendCoins(badge.price);
    setUser((u) => ({
      ...u,
      badges: { ...(u.badges || {}), [id]: { owned: true, equipped: true } },
    }));
    addTxn({ kind: 'spent', label: `${t(badge.nameKey)} · ${t('badgeSpend')}`, coins: -badge.price, meta: `Badge · ${badge.price} Coins` });
    return { ok: true };
  };
  const equipBadge = (id) => {
    setUser((u) => {
      const cur = (u?.badges || {})[id];
      if (!cur || !cur.owned) return u;
      return { ...u, badges: { ...(u.badges || {}), [id]: { ...cur, equipped: !cur.equipped } } };
    });
  };

  const updateSettings = (patch) => setSettings((s) => ({ ...s, ...patch }));

  return (
    <AppContext.Provider
      value={{
        loaded, user, settings, unlocks, library, chaptersRead, readChapters, markChapterRead, pending2FA,
        theme, readerMode, setReaderMode, toggleTheme, setAppTheme,
        setCoinStyle, setReaderSizeIdx,
        toast, showToast, drawerOpen, openDrawer, closeDrawer,
        pendingResetCode, setPendingResetCode,
        sendPasswordReset, confirmNewPassword, signInAfterReset, checkUsernameRemote,
        resolveResetAccount, maskEmail,
        login, verify2FA, signUp, logout, updateProfile,
        setCover, setAboutPublic, addSocialLink, removeSocialLink,
        addCoins, spendCoins, unlockWithCoins, buyForever, addToLibrary,
        addTxn, txnTotals, recordPurchase, recordGiftOut,
        buyBadge, equipBadge,
        updateSettings, setChaptersRead, t,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}
