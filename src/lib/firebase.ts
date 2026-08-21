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
  query, 
  orderBy, 
  limit, 
  serverTimestamp 
} from 'firebase/firestore';
import { 
  getAuth, 
  GoogleAuthProvider, 
  signInWithPopup, 
  signInWithRedirect,
  getRedirectResult,
  signOut, 
  onAuthStateChanged,
  User as FirebaseUser
} from 'firebase/auth';

const firebaseConfig = {
  projectId: "arcane-design-w5fd2",
  appId: "1:474433595960:web:0722093eb61469b25854cd",
  apiKey: "AIzaSyBY8Mne2zo3XLOeFCCS5oz30eA3GkFh1eA",
  authDomain: "arcane-design-w5fd2.firebaseapp.com",
  firestoreDatabaseId: "ai-studio-optima-26783564-2740-4316-8d94-2d67ea9fcbe4",
  storageBucket: "arcane-design-w5fd2.firebasestorage.app",
  messagingSenderId: "474433595960",
  measurementId: "",
  oAuthClientId: "474433595960-m4mk0lv8qn3i01clksaesvgdvs2pcfbq.apps.googleusercontent.com",
  recaptchaSiteKey: ""
};

// Initialize Firebase App singleton
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId || undefined);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export type { FirebaseUser };
export { 
  doc, 
  setDoc, 
  getDoc, 
  updateDoc, 
  onSnapshot, 
  collection, 
  addDoc, 
  query, 
  orderBy, 
  limit, 
  serverTimestamp,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  signOut,
  onAuthStateChanged
};
