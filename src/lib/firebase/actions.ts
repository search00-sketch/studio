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

    try {
        // 1. Upload image to iimg.live
        const dataUrl = registration.photo;
        const blob = await (await fetch(dataUrl)).blob();

        const formData = new FormData();
        formData.append('image', blob, 'registration.jpg');

        const uploadResponse = await fetch('https://api.iimg.live/upload', {
            method: 'POST',
            headers: {
                // Note: The 'Authorization' header format is based on your latest curl command.
                // The API key is sent directly.
                'Authorization': 'pk_public_3db6884c9c2c6f089fdfb904',
            },
            body: formData,
        });

        if (!uploadResponse.ok) {
            const errorText = await uploadResponse.text();
            throw new Error(`Failed to upload image: ${uploadResponse.statusText} - ${errorText}`);
        }

        const uploadResult = await uploadResponse.json();
        const imageUrl = uploadResult.url;


        // 2. Save registration data with image URL to Firestore
        const counterRef = doc(firestore, 'counters', 'registrations');
        
        const newDocRef = await runTransaction(firestore, async (transaction) => {
            const counterDoc = await transaction.get(counterRef);
            
            let nextId = 1;
            if (counterDoc.exists()) {
                nextId = counterDoc.data().currentId + 1;
            }

            const newRegistrationRef = doc(firestore, 'registrations', String(nextId));

            const registrationWithTimestamp = {
                ...registration,
                photo: imageUrl, // Save the URL instead of the base64 data
                registrationId: nextId,
                createdAt: serverTimestamp(),
            };

            transaction.set(newRegistrationRef, registrationWithTimestamp);
            transaction.set(counterRef, { currentId: nextId });
            
            return newRegistrationRef;
        });

        return newDocRef;

    } catch(serverError: any) {
        // This will catch both the image upload error and the Firestore error.
        const isUploadError = serverError.message.includes('Failed to upload image');
        if (!isUploadError) {
            const permissionError = new FirestorePermissionError({
                path: 'registrations',
                operation: 'create',
                requestResourceData: registration,
            });
            errorEmitter.emit('permission-error', permissionError);
        }
        throw serverError; // Re-throw for the form to catch and display a toast
    }
};
