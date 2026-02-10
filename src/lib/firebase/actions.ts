'use client';

import { initializeFirebase } from '@/firebase';
import { collection, serverTimestamp, runTransaction, doc } from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';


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
    
    try {
        const newDocRef = await runTransaction(firestore, async (transaction) => {
            const counterDoc = await transaction.get(counterRef);
            
            let nextId = 1;
            if (counterDoc.exists()) {
                nextId = counterDoc.data().currentId + 1;
            }

            const newRegistrationRef = doc(firestore, 'registrations', String(nextId));

            const registrationWithTimestamp = {
                ...registration,
                registrationId: nextId,
                createdAt: serverTimestamp(),
            };

            transaction.set(newRegistrationRef, registrationWithTimestamp);
            transaction.set(counterRef, { currentId: nextId });
            
            return newRegistrationRef;
        });

        return newDocRef;

    } catch(serverError: any) {
        const permissionError = new FirestorePermissionError({
            path: 'registrations', // The path is dynamic, so we use the collection name.
            operation: 'create',
            requestResourceData: registration,
        });
        errorEmitter.emit('permission-error', permissionError);
        throw serverError; // Re-throw for the form to catch
    }
};
