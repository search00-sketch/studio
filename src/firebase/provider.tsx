'use client';

import {createContext, useContext, type ReactNode} from 'react';
import type {FirebaseApp} from 'firebase/app';
import type {Auth} from 'firebase/auth';
import type {Firestore} from 'firebase/firestore';
import type {FirebaseStorage} from 'firebase/storage';

export interface FirebaseContextValue {
  app: FirebaseApp | null;
  firestore: Firestore | null;
  auth: Auth | null;
  storage: FirebaseStorage | null;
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

export function useStorage(): FirebaseStorage | null {
  const context = useContext(FirebaseContext);
  return context?.storage ?? null;
}

export interface FirebaseProviderProps {
  children: ReactNode;
  app: FirebaseApp;
  firestore: Firestore;
  auth: Auth;
  storage: FirebaseStorage;
}

export function FirebaseProvider({
  children,
  app,
  firestore,
  auth,
  storage,
}: FirebaseProviderProps) {
  return (
    <FirebaseContext.Provider value={{app, firestore, auth, storage}}>
      {children}
    </FirebaseContext.Provider>
  );
}
