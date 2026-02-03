'use client';

import { initializeFirebase } from '@/firebase';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';


export interface Registration {
  dni: string;
  shift: 'start' | 'end';
  photo: string;
  location: {
    latitude: number;
    longitude: number;
  };
  createdAt?: string;
}

export const saveRegistration = async (
  registration: Omit<Registration, 'createdAt'>
) => {
    const { firestore } = initializeFirebase();
    if (!firestore) {
        throw new Error("Firestore is not initialized.");
    }

    const registrationWithTimestamp = {
        ...registration,
        createdAt: serverTimestamp(),
    };
    
    const registrationsCollection = collection(firestore, 'registrations');

    try {
        const docRef = await addDoc(registrationsCollection, registrationWithTimestamp);
        return docRef;
    } catch(serverError: any) {
        const permissionError = new FirestorePermissionError({
            path: registrationsCollection.path,
            operation: 'create',
            requestResourceData: registrationWithTimestamp,
        });
        errorEmitter.emit('permission-error', permissionError);
        throw serverError;
    }
};
