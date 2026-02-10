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

    // 1. Upload image to iimg.live
    let imageUrl = '';
    try {
        const imageResponse = await fetch(registration.photo);
        const blob = await imageResponse.blob();

        const formData = new FormData();
        formData.append('image', blob, 'registration.jpg');

        const uploadResponse = await fetch('https://api.iimg.live/upload', {
            method: 'POST',
            headers: {
                'Authorization': 'Bearer pk_public_3db6884c9c2c6f089fdfb904',
            },
            body: formData,
        });

        const result = await uploadResponse.json();

        if (!uploadResponse.ok) {
            console.error('Image upload failed API response:', result);
            throw new Error(result.error?.message || `Error al subir la imagen: ${uploadResponse.statusText}`);
        }

        if (!result.success || !result.data?.url) {
            console.error('Image URL not found in API response:', result);
            throw new Error('No se pudo obtener la URL de la imagen después de subirla.');
        }

        imageUrl = result.data.url;

    } catch (uploadError: any) {
        console.error('Image upload process failed:', uploadError);
        // Propagate a user-friendly message. The specific error is logged above.
        throw new Error(uploadError.message || 'No se pudo subir la imagen. Verifique su conexión o intente más tarde.');
    }

    // 2. Save registration data with image URL to Firestore
    const counterRef = doc(firestore, 'counters', 'registrations');
    
    try {
        const registrationToSave = {
            ...registration,
            photo: imageUrl, // Replace base64 with the URL
        };

        const newDocRef = await runTransaction(firestore, async (transaction) => {
            const counterDoc = await transaction.get(counterRef);
            
            let nextId = 1;
            if (counterDoc.exists()) {
                nextId = counterDoc.data().currentId + 1;
            }

            const newRegistrationRef = doc(firestore, 'registrations', String(nextId));

            const registrationWithTimestamp = {
                ...registrationToSave,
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
            requestResourceData: {
                ...registration,
                photo: imageUrl, // Log the image URL
            },
        });
        errorEmitter.emit('permission-error', permissionError);
        throw serverError; // Re-throw for the form to catch
    }
};
