'use client';
import {
  addDoc,
  collection,
  serverTimestamp,
  type Firestore,
} from 'firebase/firestore';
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
  createdAt?: any;
}

export const saveRegistration = (
  db: Firestore,
  registration: Omit<Registration, 'createdAt'>
) => {
  const registrationsCol = collection(db, 'registrations');
  const registrationWithTimestamp = {
    ...registration,
    createdAt: serverTimestamp(),
  };

  addDoc(registrationsCol, registrationWithTimestamp)
    .catch(async (serverError) => {
      const permissionError = new FirestorePermissionError({
        path: registrationsCol.path,
        operation: 'create',
        requestResourceData: registration,
      });
      errorEmitter.emit('permission-error', permissionError);
    });
};
