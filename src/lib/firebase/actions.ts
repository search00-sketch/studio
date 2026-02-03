'use client';
import {
  addDoc,
  collection,
  serverTimestamp,
  type Firestore,
} from 'firebase/firestore';
import {
  ref,
  uploadString,
  getDownloadURL,
  type FirebaseStorage,
} from 'firebase/storage';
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
  storage: FirebaseStorage,
  registration: Omit<Registration, 'createdAt'>
) => {
  const { photo, ...restOfRegistration } = registration;
  const imagePath = `registrations/${registration.dni}-${Date.now()}.jpg`;
  const storageRef = ref(storage, imagePath);
  const registrationsCol = collection(db, 'registrations');

  uploadString(storageRef, photo, 'data_url')
    .then(snapshot => getDownloadURL(snapshot.ref))
    .then(downloadURL => {
      const registrationWithTimestamp = {
        ...restOfRegistration,
        photo: downloadURL,
        createdAt: serverTimestamp(),
      };
      return addDoc(registrationsCol, registrationWithTimestamp);
    })
    .catch(async (serverError) => {
      const isStorageError = serverError.code && serverError.code.includes('storage');
      const errorPath = isStorageError ? imagePath : registrationsCol.path;

      const permissionError = new FirestorePermissionError({
        path: errorPath,
        operation: 'create',
        requestResourceData: registration,
      });
      errorEmitter.emit('permission-error', permissionError);
    });
};
