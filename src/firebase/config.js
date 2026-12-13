// Firebase configuration — Golpoverse project (package com.golpoverse.app).
// ---------------------------------------------------------------------------
// DO NOT paste real API keys into chat. Setup:
//   1. In Firebase Console (console.firebase.google.com) open project
//      "Golpoverse", go to Project settings > Your apps > Android app
//      (com.golpoverse.app) and download google-services.json.
//   2. Put google-services.json in the project root (next to app.json).
//      Expo / EAS picks it up automatically for Android builds.
//   3. Fill the values below from that same settings page, OR leave the
//      placeholders and use google-services.json only — the JS SDK below
//      is used for Firestore/Auth in development; the native config file
//      is what the real Android build uses.
// Auth: Email/Password is enabled in the console.
// Firestore collections: users, stories, chapters, purchases, gifts,
// notifications. Storage is NOT enabled (Blaze billing required) —
// covers use in-app colours and profile photos are stored small in
// Firestore until Storage is enabled later.
import { initializeApp, getApps } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

export const FIREBASE_CONFIG = {
  apiKey: 'REPLACE-WITH-YOUR-API-KEY',
  authDomain: 'golpoverse.firebaseapp.com',
  projectId: 'golpoverse',
  storageBucket: 'golpoverse.appspot.com',
  messagingSenderId: 'REPLACE-WITH-YOUR-SENDER-ID',
  appId: 'REPLACE-WITH-YOUR-APP-ID',
};

export const FIREBASE_CONFIGURED =
  FIREBASE_CONFIG.apiKey !== 'REPLACE-WITH-YOUR-API-KEY';

let app = null;
let auth = null;
let db = null;

if (FIREBASE_CONFIGURED) {
  app = getApps().length ? getApps()[0] : initializeApp(FIREBASE_CONFIG);
  auth = getAuth(app);
  db = getFirestore(app);
}

export { app, auth, db };
export const COLLECTIONS = {
  users: 'users',
  stories: 'stories',
  chapters: 'chapters',
  purchases: 'purchases',
  gifts: 'gifts',
  notifications: 'notifications',
};
