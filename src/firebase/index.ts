
import { initializeApp, getApps, getApp, type FirebaseApp } from "firebase/app";
import { getFirestore, type Firestore } from "firebase/firestore";
import { getAuth, GoogleAuthProvider, signInWithPopup, signInWithRedirect, getRedirectResult, type Auth } from "firebase/auth";
import { initializeAppCheck, ReCaptchaV3Provider } from "firebase/app-check";

import { useAuth, useUser } from './auth/use-user';
import { useCollection } from "./firestore/use-collection";
import { useDoc } from "./firestore/use-doc";
import { FirebaseProvider, useFirebase, useFirebaseApp, useFirestore } from "./provider";
import { FirebaseClientProvider } from "./client-provider";

const firebaseConfig = {
  apiKey: "AIzaSyBp4gyQe7qwrGgP_GexgsnKk7dWaHimprQ",
  authDomain: "dr-matieai-landing.firebaseapp.com",
  projectId: "dr-matieai-landing",
  storageBucket: "dr-matieai-landing.appspot.com",
  messagingSenderId: "409371858408",
  appId: "1:409371858408:web:c01a141bc9c06b6016405d"
};

type FirebaseInstances = {
  app: FirebaseApp;
  auth: Auth;
  firestore: Firestore;
  googleProvider: GoogleAuthProvider;
};

let firebaseInstances: FirebaseInstances | null = null;

export function initializeFirebase(): FirebaseInstances {
  if (firebaseInstances) {
    return firebaseInstances;
  }

  const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
  
  if (typeof window !== 'undefined' && process.env.NODE_ENV === 'production') {
    initializeAppCheck(app, {
      provider: new ReCaptchaV3Provider('6Lfl1QgsAAAAAGaiQavNfNvzlZgFAI6e8SeM5owH'),
      isTokenAutoRefreshEnabled: true,
    });
  }

  const auth = getAuth(app);
  const firestore = getFirestore(app);
  const googleProvider = new GoogleAuthProvider();
  
  firebaseInstances = { app, auth, firestore, googleProvider };
  
  return firebaseInstances;
}

export {
    FirebaseProvider,
    FirebaseClientProvider,
    useAuth,
    useUser,
    useCollection,
    useDoc,
    useFirebase,
    useFirebaseApp,
    useFirestore,
    signInWithPopup,
    signInWithRedirect,
    getRedirectResult,
};
