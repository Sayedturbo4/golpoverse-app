// Firebase configuration — Golpoverse project (package com.golpoverse.app).
// ---------------------------------------------------------------------------
// Values below come from google-services.json (project root) — the same file
// the Android build uses. DO NOT paste these values into chat.
// Auth: Email/Password is enabled in the console, so real accounts can sign
// up and log in. Firestore collections: users, usernames, stories, chapters,
// purchases, gifts, notifications.
// NOTE: Firestore is in production mode (deny-all by default). Email login /
// signup works without any rule change. Cross-device USERNAME login needs
// the rules for the 'usernames' collection (see README in the repo root).
import { initializeApp, getApps, getApp } from 'firebase/app';
import { initializeAuth, getAuth, getReactNativePersistence } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const FIREBASE_CONFIG = {
  apiKey: 'AIzaSyBhRzdq6r32_Pvy4IdKaLtWQRh-SMnwB8g',
  authDomain: 'golpoverse-b5e7f.firebaseapp.com',
  projectId: 'golpoverse-b5e7f',
  storageBucket: 'golpoverse-b5e7f.firebasestorage.app',
  messagingSenderId: '221087243337',
  appId: '1:221087243337:android:98f260c06bdd385aa47398',
};

export const FIREBASE_CONFIGURED = true;

let app = null;
let auth = null;
let db = null;

app = getApps().length ? getApp() : initializeApp(FIREBASE_CONFIG);
try {
  auth = initializeAuth(app, { persistence: getReactNativePersistence(AsyncStorage) });
} catch (e) {
  auth = getAuth(app);
}
db = getFirestore(app);

export { app, auth, db };
export const COLLECTIONS = {
  users: 'users',
  usernames: 'usernames',
  stories: 'stories',
  chapters: 'chapters',
  purchases: 'purchases',
  gifts: 'gifts',
  notifications: 'notifications',
};
