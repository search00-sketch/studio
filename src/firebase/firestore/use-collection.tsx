'use client';
import {useState, useEffect, useMemo} from 'react';
import type {
  CollectionReference,
  Query,
  DocumentData,
  FirestoreError,
} from 'firebase/firestore';
import {onSnapshot} from 'firebase/firestore';

import {useFirestore} from '@/firebase/provider';
import {errorEmitter} from '@/firebase/error-emitter';
import {FirestorePermissionError} from '@/firebase/errors';

export function useCollection<T = DocumentData>(
  query: Query<T> | null | undefined
) {
  const [data, setData] = useState<T[] | undefined>(undefined);
  const [error, setError] = useState<FirestoreError | undefined>(undefined);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (query === null) {
      setData(undefined);
      setLoading(false);
      return;
    }
    if (query === undefined) {
      setData(undefined);
      setLoading(true);
      return;
    }

    const unsubscribe = onSnapshot(
      query,
      snapshot => {
        const data: T[] = snapshot.docs.map(doc => ({
          ...(doc.data() as T),
          id: doc.id,
        }));
        setData(data);
        setLoading(false);
        setError(undefined);
      },
      error => {
        const permissionError = new FirestorePermissionError({
          path: (query as CollectionReference).path,
          operation: 'list',
        });
        errorEmitter.emit('permission-error', permissionError);
        setError(error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [query]);

  return {data, error, loading};
}
