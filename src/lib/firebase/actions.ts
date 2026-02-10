'use client';

import { initializeFirebase } from '@/firebase';
import { collection, serverTimestamp, runTransaction, doc, setDoc } from 'firebase/firestore';

export interface Registration {
  registrationId?: number;
  dni: string;
  shift: 'start' | 'end' | 'half';
  photo: string;
  location: {
    latitude: number;
    longitude: number;
  };
  createdAt?: any;
}

export const saveRegistration = async (
  registration: Omit<Registration, 'createdAt' | 'registrationId'>
) => {
    const { firestore } = initializeFirebase();
    if (!firestore) {
        throw new Error("Firestore is not initialized.");
    }

    const counterRef = doc(firestore, 'counters', 'registrations');
    
    // Step 1: Atomically get the next sequential ID from the counter
    const nextId = await runTransaction(firestore, async (transaction) => {
        const counterDoc = await transaction.get(counterRef);
        const newId = (counterDoc.exists() ? counterDoc.data().currentId : 0) + 1;
        transaction.set(counterRef, { currentId: newId });
        return newId;
    });

    // Step 2: Save the complete registration data (with base64 image) to Firestore
    const newRegistrationRef = doc(firestore, 'registrations', String(nextId));
    const registrationWithTimestamp = {
        ...registration, // This includes the base64 photo dataURL
        registrationId: nextId,
        createdAt: serverTimestamp(),
    };
    
    await setDoc(newRegistrationRef, registrationWithTimestamp);

    return newRegistrationRef;
};