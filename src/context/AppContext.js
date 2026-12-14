import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile as updateFirebaseProfile,
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db, FIREBASE_CONFIGURED } from '../firebase/config';
import { checkUsernameAvailable } from '../data/users';
import { translate } from '../utils/strings';

const AppContext = createContext(null);
export const useApp = () => useContext(AppContext);

const DEFAULT_SETTINGS = {
  fontSize: 'Medium', // Small | Medium | Large
  readingMode: 'Light', // Light | Dark | Old Book
  notifications: true,
  wifiOnly: true,
  language: 'English',
  twoFactor: false,
};

const DEMO_USER = {
  name: 'Golpo Reader',
  username: 'golpo.reader',
  email: 'golpo.reader@example.com',
  phone: '',
  photo: null,
  coins: 250,
};

const STATE_KEY = 'golpoverse-state-v1';
const USERNAME_MAP_KEY = 'golpoverse-username-map-v1';
const profileKey = (uid) => `golpoverse-profile-${uid}`;

function firebaseErrorMessage(e) {
  const code = e && e.code ? String(e.code) : '';
  if (code === 'auth/user-not-found' || code === 'auth/wrong-password' || code === 'auth/invalid-credential') return 'Wrong email or password.';
  if (code === 'auth/invalid-email') return 'That email address is not valid.';
  if (code === 'auth/email-already-in-use') return 'An account with this email already exists — log in instead.';
  if (code === 'auth/weak-password') return 'Choose a stronger password — at least 6 characters.';
  if (code === 'auth/too-many-requests') return 'Too many attempts — wait a little and try again.';
  if (code === 'auth/network-request-failed') return 'Check your internet and try again.';
  if (code === 'auth/operation-not-allowed') return 'Email login is not enabled for this app yet.';
  return 'Something went wrong — try again.';
}

export function AppProvider({ children }) {
  const [user, setUser] = useState(null);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [unlocks, setUnlocks] = useState({}); // storyId -> { forever, until }
  const [library, setLibrary] = useState(['city-of-fog', 'moonlight']);
  const [chaptersRead, setChaptersRead] = useState(12);
  const [loaded, setLoaded] = useState(false);
  const [pending2FA, setPending2FA] = useState(false);
  const [pendingAuth, setPendingAuth] = useState(null);

  const t = (key) => translate(settings.language, key);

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
      profile = { name: fbUser.displayName || base, username: base, email, coins: 250, uid };
    } else {
      profile = { ...profile, email: email || profile.email, uid };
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
          if (s.settings) setSettings({ ...DEFAULT_SETTINGS, ...s.settings });
          if (s.unlocks) setUnlocks(s.unlocks);
          if (s.library) setLibrary(s.library);
          if (typeof s.chaptersRead === 'number') setChaptersRead(s.chaptersRead);
          // When Firebase is configured the session comes from
          // onAuthStateChanged — never restore the old local demo user,
          // so testers start logged out and create real accounts.
          if (!FIREBASE_CONFIGURED && s.user && s.rememberMe) setUser(s.user);
        }
      } catch (e) { /* first run */ }
      setLoaded(true);
    })();
  }, []);

  useEffect(() => {
    if (!loaded) return;
    AsyncStorage.setItem(
      STATE_KEY,
      JSON.stringify({ settings, unlocks, library, chaptersRead, user, rememberMe: !!user }),
    ).catch(() => {});
  }, [settings, unlocks, library, chaptersRead, user, loaded]);

  // Keep the per-uid profile (name / username / coins) saved.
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
          if (!email) return { ok: false, message: 'No account with this username — log in with your email.' };
        }
        const cred = await signInWithEmailAndPassword(auth, email, password);
        if (settings.twoFactor) {
          // Demo 2FA gate: the Firebase session is already open; the
          // 6-digit code only unlocks the local profile (demo-grade).
          setPendingAuth({ uid: cred.user.uid, email });
          setPending2FA(true);
          return { needs2FA: true };
        }
        await applyFirebaseUser(cred.user);
        setPending2FA(false);
        return { ok: true };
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
    setUser({ ...DEMO_USER, name, username: DEMO_USER.username, email: id.includes('@') ? id : DEMO_USER.email });
    setPending2FA(false);
    return { ok: true };
  };

  const verify2FA = async (code) => {
    if (String(code).trim().length !== 6) return { ok: false, message: 'Enter the 6-digit code.' };
    if (pendingAuth) {
      const pa = pendingAuth;
      setPendingAuth(null);
      setPending2FA(false);
      if (auth?.currentUser) await applyFirebaseUser(auth.currentUser);
      else setUser({ ...DEMO_USER, email: pa.email });
      return { ok: true };
    }
    setUser(DEMO_USER);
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
        const profile = { name: name.trim(), username: uname, email: mail, coins: 250, uid };
        await saveProfile(uid, profile);
        setUser(profile);
        return { ok: true };
      } catch (e) {
        return { ok: false, message: firebaseErrorMessage(e) };
      }
    }
    // No Firebase — local demo signup.
    setUser({ ...DEMO_USER, name: name.trim(), username: uname, email: mail, coins: 250 });
    return { ok: true };
  };

  const loginWithDemo = () => {
    setUser({ ...DEMO_USER });
    setPending2FA(false);
    setPendingAuth(null);
    return { ok: true };
  };

  const logout = async () => {
    setUser(null);
    setPending2FA(false);
    setPendingAuth(null);
    if (auth) { try { await signOut(auth); } catch (e) {} }
  };

  const updateProfile = async ({ name, username, photo, email }) => {
    if (!user) return;
    const next = {
      ...user,
      name: name ?? user.name,
      username: username ?? user.username,
      photo: photo ?? user.photo,
      email: email ?? user.email,
    };
    setUser(next);
    if (next.uid) await saveProfile(next.uid, next);
    if (auth?.currentUser && name && name !== user.name) {
      try { await updateFirebaseProfile(auth.currentUser, { displayName: name }); } catch (e) {}
    }
  };

  const addCoins = (n) => setUser((u) => (u ? { ...u, coins: u.coins + n } : u));
  const spendCoins = (n) => {
    if (!user || user.coins < n) return false;
    setUser((u) => ({ ...u, coins: u.coins - n }));
    return true;
  };

  const unlockWithCoins = (story) => {
    if (!spendCoins(story.unlockCoins)) return false;
    setUnlocks((prev) => ({ ...prev, [story.id]: { until: Date.now() + story.unlockDays * 86400000 } }));
    return true;
  };
  const buyForever = (story) => {
    setUnlocks((prev) => ({ ...prev, [story.id]: { forever: true } }));
  };
  const addToLibrary = (id) => setLibrary((l) => (l.includes(id) ? l : [...l, id]));

  const updateSettings = (patch) => setSettings((s) => ({ ...s, ...patch }));

  return (
    <AppContext.Provider
      value={{
        loaded, user, settings, unlocks, library, chaptersRead, pending2FA,
        login, verify2FA, signUp, loginWithDemo, logout, updateProfile,
        addCoins, spendCoins, unlockWithCoins, buyForever, addToLibrary,
        updateSettings, setChaptersRead, t,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}
