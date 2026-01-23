'use client';

import {useEffect, useState, type ReactNode} from 'react';

import {
  initializeFirebase,
  type Firebase,
  FirebaseProvider,
} from '@/firebase';

export function FirebaseClientProvider({children}: {children: ReactNode}) {
  const [firebase, setFirebase] = useState<Firebase | null>(null);

  useEffect(() => {
    const app = initializeFirebase();
    setFirebase(app);
  }, []);

  if (!firebase) {
    // You can show a loading skeleton here if you want.
    return null;
  }

  return <FirebaseProvider {...firebase}>{children}</FirebaseProvider>;
}
