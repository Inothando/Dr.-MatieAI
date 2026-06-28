
'use client';

import type { FirebaseApp } from 'firebase/app';
import type { Auth } from 'firebase/auth';
import type { Firestore } from 'firebase/firestore';
import * as React from 'react';
import { FirebaseErrorListener } from '@/components/FirebaseErrorListener';


type FirebaseContextValue = {
  app: FirebaseApp | null;
  auth: Auth | null;
  firestore: Firestore | null;
};

const FirebaseContext = React.createContext<FirebaseContextValue | undefined>(
  undefined,
);

export function FirebaseProvider(props: {
  children: React.ReactNode;
  value: FirebaseContextValue;
}) {
  const { value, children } = props;
  return (
    <FirebaseContext.Provider value={value}>
        <FirebaseErrorListener />
        {children}
    </FirebaseContext.Provider>
  );
}

export function useFirebase() {
  const context = React.useContext(FirebaseContext);
  if (context === undefined) {
    throw new Error('useFirebase must be used within a FirebaseProvider');
  }
  return context;
}

export function useFirebaseApp() {
  const context = useFirebase();
  return context.app;
}

export function useFirestore() {
  const context = useFirebase();
  return context.firestore;
}

export function useAuth() {
  const context = useFirebase();
  return context.auth;
}
