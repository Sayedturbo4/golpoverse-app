# Golpoverse — Expo React Native (real native app, NOT a WebView wrapper)

**Name:** Golpoverse · **Tagline:** গল্পের জগৎ, এক জায়গায়
**Package:** `com.golpoverse.app` · **Version:** 1.0.0 · **Expo ~55 / React 19 / RN 0.83**

English UI, Bengali + English story content. No ads, no subscription.
Coins unlock a book for a limited time (50 Coins • 7 days, per-book
`unlockCoins` — settable later); dollars buy a book forever ($2.99);
Chapter 1 is always free. 1 Coin = $0.01, 17 coin packs (see
`src/data/coinPacks.js`).

## Design (matches the approved demo)
Flat dark-green background, crystal-clear glass (transparent fill, thin
bright rim, soft shadow — no blur, no frost, no white, no shine/glare),
simple minimal clean layout, bottom nav Home / Library / Premium only,
sliding sage-glass pill indicator, directional slide transitions.

## Screens
- **Auth** — Login first (username/phone/email + password, Remember me,
  Forgot password), Sign up tab (name, unique username with AUTO
  availability check — no Check button, email/phone, password).
- **Home** — logo + wallet pill (250 Coins + Buy) + avatar, Settings /
  Log out links, search pill that morphs into a glass sheet (trending +
  live results), Continue Reading, Featured, Trending, New.
- **Library** — 27 stories, filters List / By Month / Genre / Author /
  Rating / Title, month groups, 3-column cover grid + list view.
- **Story Detail** — Chapter 1 free, chapters list, coin / $ unlock.
- **Reader** — Light / Dark / Old Book themes that REALLY work and
  persist (AsyncStorage), font size Small / Medium / Large, sun-icon
  settings in sync with Settings.
- **Premium** — wallet card, all 17 coin packs with a glass Buy button
  beside every pack, Gift toggle ON/OFF (ON: auto-search username with
  profile-picture preview, tap to select, gift does NOT add to own
  balance; OFF: purchase adds to own account; "No user found — check
  the spelling."), Premium Books grid.
- **Profile** — photo upload (expo-image-picker), Change photo, edit
  name + username (auto-check, synced with Settings), stats, My Library,
  Downloads (offline), Notifications / Wi-Fi-only toggles, Settings,
  Log out (confirm), Developer link (Admin Panel website).
- **Settings** — grouped Account / Security / Reading & notifications /
  Language / About / Session. Working: email change (6-digit code flow),
  password change (current-password check + strength meter), 2FA (QR +
  setup key + backup codes, code required at login when on), username
  change synced with Profile, notification toggles, default font size /
  reading mode, Wi-Fi-only download, Language (English default, Bengali,
  Hindi, Urdu, Spanish, Arabic, French), About 1.0.0 / Privacy / Terms /
  Developer link.

## Backend — Firebase (already set up by the owner)
Project **Golpoverse**, Android app `com.golpoverse.app`,
Auth Email/Password enabled, Firestore Database created (nam5,
production mode). Storage is NOT enabled (Blaze billing required) —
skipped for now; covers use in-app colours.
Firestore collections: `users`, `stories`, `chapters`, `purchases`,
`gifts`, `notifications`.

### Put the real config here (do NOT share keys in chat)
1. Firebase Console → Project settings → Your apps → Android
   (`com.golpoverse.app`) → download **google-services.json**
2. Put `google-services.json` in the project root (next to `app.json`).
3. Fill the placeholders in `src/firebase/config.js` from the same
   settings page (apiKey / senderId / appId).
Until then the app runs in demo mode with local sample data.

## Phone-only: GitHub + EAS Build (no computer needed)
1. GitHub app → create public repo **golpoverse-app** → upload this
   whole folder (all files, NOT the zip as-is).
2. expo.dev → sign in → link the GitHub repo (or run `eas build`
   from the Expo website) → **Build → Preview → APK**.
3. Download the APK on your phone → allow install from unknown
   sources (first time only) → install → test.
4. Production (Play Store): EAS Build → **Production → AAB**,
   then upload the AAB in Play Console ($25 developer account,
   12 testers × 14 days closed test, then production).

## Install & run (computer)
```bash
npm install
npx expo start
# press a for Android emulator, or scan the QR with Expo Go (dev build
# needed for the full native build; Expo Go is for preview only)
npx eas build -p android --profile preview   # APK
npx eas build -p android --profile production # AAB
```

## Real vs simulated (be honest)
- **Real:** all screens, navigation, tab switching, search, library
  filters, reader themes + font size (persisted), login/signup/logout,
  username auto-check, profile edit + photo picker, gift search +
  toggle, coin-pack list, Settings flows (email code / password /
  2FA) in demo mode, local coin balance + unlocks.
- **Simulated until wired:** Google Play Billing (demo sheet, TRX
  `DEMO-…`; real TRX `GPA.…` comes from Play only), Firebase data
  (sample stories/users until `google-services.json` + config are
  added and Firestore is populated), 2FA TOTP verification and
  email-code sending (demo code `123456`), notifications (toggles
  stored; push needs FCM setup later), Admin Panel (separate website,
  Firebase free hosting — not in this repo).
- **Assets:** `assets/icon.png`, `splash.png`, `adaptive-icon.png`,
  `favicon.png` are placeholders — replace with the real Golpoverse
  logo (cute 3D mascot + book material, 512×512) before Play Store.
