
import { initializeApp } from "firebase/app";

import { Capacitor } from '@capacitor/core';
import { GoogleAuth } from '@codetrix-studio/capacitor-google-auth';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithCredential, // Imported here
  signOut,
  onAuthStateChanged,
  User,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  sendPasswordResetEmail
} from "firebase/auth";
import { getFirestore, doc, setDoc, getDoc, onSnapshot } from "firebase/firestore";
import { getFunctions } from "firebase/functions";
import { getAnalytics } from "firebase/analytics";

const firebaseConfig = {
  apiKey: "AIzaSyCRuKgj5PqYL_gd-SfAdjurUie19y9sbfE",
  authDomain: "app-divineverse.firebaseapp.com",
  projectId: "app-divineverse",
  storageBucket: "app-divineverse.firebasestorage.app",
  messagingSenderId: "539093496752",
  appId: "1:539093496752:web:46d891a528df0e5bb7dc75",
  measurementId: "G-ZTS540PC88"
};

const app = initializeApp(firebaseConfig);
export const analytics = typeof window !== "undefined" ? getAnalytics(app) : null;
export const auth = getAuth(app);
export const db = getFirestore(app);
export const functions = getFunctions(app);

// Initialize the plugin early if on mobile
if (Capacitor.isNativePlatform()) {
  GoogleAuth.initialize({
    clientId: '539093496752-46d891a528df0e5bb7dc75.apps.googleusercontent.com', // WEB Client ID
    scopes: ['profile', 'email'],
    grantOfflineAccess: true,
  });
}

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export const signInWithGoogle = async () => {
  try {
    if (Capacitor.isNativePlatform()) {
      // Mobile: Uses Native Google Sign-In (Modal)
      // This opens a native bottom sheet/dialog over the app, feeling like a modal
      const googleUser = await GoogleAuth.signIn();
      const idToken = googleUser.authentication.idToken;
      const credential = GoogleAuthProvider.credential(idToken);
      const result = await signInWithCredential(auth, credential);
      return result.user;
    } else {
      // Web: Uses Popup
      const result = await signInWithPopup(auth, googleProvider);
      return result.user;
    }
  } catch (error) {
    console.error("Firebase Login Error:", error);
    throw error;
  }
};

export const signInWithEmail = async (email: string, pass: string) => {
  const result = await signInWithEmailAndPassword(auth, email, pass);
  return result.user;
};

export const signUpWithEmail = async (email: string, pass: string, name: string) => {
  const result = await createUserWithEmailAndPassword(auth, email, pass);
  await updateProfile(result.user, { displayName: name });
  return result.user;
};

export const resetPassword = async (email: string) => {
  await sendPasswordResetEmail(auth, email);
};

export const logout = () => signOut(auth);

export { onAuthStateChanged };
export type { User };
