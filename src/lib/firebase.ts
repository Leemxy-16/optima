/**
 * Firebase bootstrap.
 *
 * Config comes from .env (see .env.example) rather than being hardcoded.
 * A caveat worth stating plainly: Vite inlines VITE_ variables into the
 * client bundle, so moving these out of source control stops them being
 * committed but does NOT make them secret — the values still ship to every
 * browser. That is fine for Firebase web config, which identifies the project
 * rather than authorising it. Real protection comes from two places:
 *
 *   1. firestore.rules — who may read/write which document.
 *   2. API key restrictions in the Google Cloud console (HTTP referrers).
 *
 * Auth persistence is pinned to browserLocalPersistence so a signed-in
 * student stays signed in across tabs and restarts, and signing in on a new
 * device restores the same account from the same Firestore document.
 */

import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getFirestore,
  doc,
  setDoc,
  getDoc,
  updateDoc,
  onSnapshot,
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  query,
  orderBy,
  limit,
  serverTimestamp,
} from 'firebase/firestore';
import {
  getAuth,
  setPersistence,
  browserLocalPersistence,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  signOut,
  onAuthStateChanged,
  RecaptchaVerifier,
  signInWithPhoneNumber,
  linkWithCredential,
  PhoneAuthProvider,
  type ConfirmationResult,
  type User as FirebaseUser,
} from 'firebase/auth';

const env = import.meta.env;

/** Vars without which the SDK cannot initialise at all. */
const REQUIRED_KEYS = [
  'VITE_FIREBASE_API_KEY',
  'VITE_FIREBASE_AUTH_DOMAIN',
  'VITE_FIREBASE_PROJECT_ID',
  'VITE_FIREBASE_APP_ID',
] as const;

const missing = REQUIRED_KEYS.filter((key) => !env[key]);

if (missing.length) {
  // Fail loudly and actionably: a blank screen with a cryptic SDK error is a
  // much worse first-run experience than being told which file to create.
  throw new Error(
    `[Optima] Missing Firebase environment variables: ${missing.join(', ')}.\n` +
      'Copy .env.example to .env and fill in your Firebase web config:\n' +
      '  cp .env.example .env\n' +
      'Then restart the dev server (Vite only reads .env at startup).'
  );
}

export const firebaseConfig = {
  apiKey: env.VITE_FIREBASE_API_KEY as string,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN as string,
  projectId: env.VITE_FIREBASE_PROJECT_ID as string,
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET ?? '',
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID ?? '',
  appId: env.VITE_FIREBASE_APP_ID as string,
  measurementId: env.VITE_FIREBASE_MEASUREMENT_ID ?? '',
};

/** Non-SDK extras Optima reads from the same .env file. */
export const firebaseExtras = {
  firestoreDatabaseId: env.VITE_FIREBASE_FIRESTORE_DATABASE_ID ?? '',
  oAuthClientId: env.VITE_GOOGLE_OAUTH_CLIENT_ID ?? '',
  recaptchaSiteKey: env.VITE_RECAPTCHA_SITE_KEY ?? '',
};

// Initialize Firebase App singleton
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

export const db = getFirestore(app, firebaseExtras.firestoreDatabaseId || undefined);
export const auth = getAuth(app);

// Survive tab closes and browser restarts. Without this the default is still
// local on web, but pinning it makes the cross-device contract explicit and
// keeps behaviour stable if the SDK default ever changes.
setPersistence(auth, browserLocalPersistence).catch((err) => {
  console.warn('[Optima] Could not set auth persistence:', err);
});

export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export type { FirebaseUser, ConfirmationResult };
export {
  doc,
  setDoc,
  getDoc,
  updateDoc,
  onSnapshot,
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  query,
  orderBy,
  limit,
  serverTimestamp,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  signOut,
  onAuthStateChanged,
  RecaptchaVerifier,
  signInWithPhoneNumber,
  linkWithCredential,
  PhoneAuthProvider,
};
