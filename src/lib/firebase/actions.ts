'use client';

import { initializeFirebase } from '@/firebase';
import { collection, serverTimestamp, runTransaction, doc, setDoc } from 'firebase/firestore';
import { ref, uploadString, getDownloadURL } from 'firebase/storage';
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
    const { firestore, storage } = initializeFirebase();
    if (!firestore || !storage) {
        throw new Error("Firestore and Storage are not initialized.");
    }

    const counterRef = doc(firestore, 'counters', 'registrations');
    
    try {
        // Step 1: Atomically get the next sequential ID from the counter
        const nextId = await runTransaction(firestore, async (transaction) => {
            const counterDoc = await transaction.get(counterRef);
            const newId = (counterDoc.exists() ? counterDoc.data().currentId : 0) + 1;
            transaction.set(counterRef, { currentId: newId });
            return newId;
        });

        // Step 2: Upload the image to Firebase Storage using the new ID
        const dataUrl = registration.photo;
        const storageRef = ref(storage, `registrations/${nextId}.jpg`);
        await uploadString(storageRef, dataUrl, 'data_url');
        const imageUrl = await getDownloadURL(storageRef);

        // Step 3: Save the complete registration data (with the new image URL) to Firestore
        const newRegistrationRef = doc(firestore, 'registrations', String(nextId));
        const registrationWithTimestamp = {
            ...registration,
            photo: imageUrl, // Save the public URL from Firebase Storage
            registrationId: nextId,
            createdAt: serverTimestamp(),
        };
        
        await setDoc(newRegistrationRef, registrationWithTimestamp);

        return newRegistrationRef;

    } catch(serverError: any) {
        // Create a contextual error for Firestore permission issues
        const permissionError = new FirestorePermissionError({
            path: 'registrations',
            operation: 'create',
            requestResourceData: registration,
        });
        errorEmitter.emit('permission-error', permissionError);
        throw serverError; // Re-throw for the form to catch and display a toast
    }
};
