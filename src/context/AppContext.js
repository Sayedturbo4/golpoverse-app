import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { checkUsernameAvailable } from '../data/users';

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

export function AppProvider({ children }) {
  const [user, setUser] = useState(null);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [unlocks, setUnlocks] = useState({}); // storyId -> { forever, until }
  const [library, setLibrary] = useState(['city-of-fog', 'moonlight']);
  const [chaptersRead, setChaptersRead] = useState(12);
  const [loaded, setLoaded] = useState(false);
  const [pending2FA, setPending2FA] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const saved = await AsyncStorage.getItem('golpoverse-state-v1');
        if (saved) {
          const s = JSON.parse(saved);
          if (s.settings) setSettings({ ...DEFAULT_SETTINGS, ...s.settings });
          if (s.unlocks) setUnlocks(s.unlocks);
          if (s.library) setLibrary(s.library);
          if (typeof s.chaptersRead === 'number') setChaptersRead(s.chaptersRead);
          if (s.user && s.rememberMe) setUser(s.user);
        }
      } catch (e) { /* first run */ }
      setLoaded(true);
    })();
  }, []);

  useEffect(() => {
    if (!loaded) return;
    AsyncStorage.setItem(
      'golpoverse-state-v1',
      JSON.stringify({ settings, unlocks, library, chaptersRead, user, rememberMe: !!user }),
    ).catch(() => {});
  }, [settings, unlocks, library, chaptersRead, user, loaded]);

  const login = ({ identifier, password, rememberMe = true }) => {
    // Demo auth: any identifier + password "demo1234" works; real auth is
    // Firebase Auth (Email/Password) — see src/firebase/config.js.
    // If 2FA is on, the login screen asks for the 6-digit code first.
    if (settings.twoFactor) {
      setPending2FA(true);
      return { needs2FA: true };
    }
    const name = identifier.includes('@') ? 'Golpo Reader' : identifier;
    setUser({ ...DEMO_USER, name, username: DEMO_USER.username, email: identifier.includes('@') ? identifier : DEMO_USER.email });
    setPending2FA(false);
    return { ok: true };
  };

  const verify2FA = (code) => {
    if (String(code).trim().length === 6) {
      setUser(DEMO_USER);
      setPending2FA(false);
      return { ok: true };
    }
    return { ok: false, message: 'Enter the 6-digit code.' };
  };

  const signUp = ({ name, username, email, password }) => {
    const check = checkUsernameAvailable(username);
    if (check.state !== 'available') return { ok: false, message: check.message };
    setUser({ ...DEMO_USER, name, username: username.toLowerCase(), email, coins: 250 });
    return { ok: true };
  };

  const logout = () => { setUser(null); setPending2FA(false); };

  const updateProfile = ({ name, username, photo }) => {
    setUser((u) => (u ? { ...u, name: name ?? u.name, username: username ?? u.username, photo: photo ?? u.photo } : u));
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
        login, verify2FA, signUp, logout, updateProfile,
        addCoins, spendCoins, unlockWithCoins, buyForever, addToLibrary,
        updateSettings, setChaptersRead,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}
