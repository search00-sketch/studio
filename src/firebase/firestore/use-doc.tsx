'use client';
import {useState, useEffect} from 'react';
import type {
  DocumentReference,
  DocumentData,
  FirestoreError,
} from 'firebase/firestore';
import {onSnapshot} from 'firebase/firestore';
import {errorEmitter} from '@/firebase/error-emitter';
import {FirestorePermissionError} from '@/firebase/errors';

export function useDoc<T = DocumentData>(
  ref: DocumentReference<T> | null | undefined
) {
  const [data, setData] = useState<T | undefined>(undefined);
  const [error, setError] = useState<FirestoreError | undefined>(undefined);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (ref === null) {
      setData(undefined);
      setLoading(false);
      return;
    }
    if (ref === undefined) {
      setData(undefined);
      setLoading(true);
      return;
    }

    const unsubscribe = onSnapshot(
      ref,
      snapshot => {
        setData(snapshot.exists() ? (snapshot.data() as T) : undefined);
        setLoading(false);
      },
      error => {
        const permissionError = new FirestorePermissionError({
          path: ref.path,
          operation: 'get',
        });
        errorEmitter.emit('permission-error', permissionError);
        setError(error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [ref]);

  return {data, error, loading};
}
