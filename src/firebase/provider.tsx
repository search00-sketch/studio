'use client';

import {createContext, useContext, type ReactNode} from 'react';
import type {FirebaseApp} from 'firebase/app';
import type {Auth} from 'firebase/auth';
import type {Firestore} from 'firebase/firestore';

export interface FirebaseContextValue {
  app: FirebaseApp | null;
  firestore: Firestore | null;
  auth: Auth | null;
}

export const FirebaseContext = createContext<FirebaseContextValue | null>(null);

export function useFirebase() {
  return useContext(FirebaseContext);
}

export function useFirebaseApp(): FirebaseApp | null {
  const context = useContext(FirebaseContext);
  return context?.app ?? null;
}

export function useFirestore(): Firestore | null {
  const context = useContext(FirebaseContext);
  return context?.firestore ?? null;
}

export function useAuth(): Auth | null {
  const context = useContext(FirebaseContext);
  return context?.auth ?? null;
}

export interface FirebaseProviderProps {
  children: ReactNode;
  app: FirebaseApp;
  firestore: Firestore;
  auth: Auth;
}

export function FirebaseProvider({
  children,
  app,
  firestore,
  auth,
}: FirebaseProviderProps) {
  return (
    <FirebaseContext.Provider value={{app, firestore, auth}}>
      {children}
    </FirebaseContext.Provider>
  );
}
