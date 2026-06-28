
'use client';

import type {
  DocumentReference,
  DocumentSnapshot,
  FirestoreError,
  DocumentData,
} from 'firebase/firestore';
import { onSnapshot } from 'firebase/firestore';
import * as React from 'react';

export function useDoc<T = DocumentData>(
  ref: DocumentReference<T> | null,
) {
  const [data, setData] = React.useState<T | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<FirestoreError | null>(null);

  React.useEffect(() => {
    if (!ref) {
      setData(null);
      setLoading(false);
      return;
    }

    const unsubscribe = onSnapshot(
      ref,
      (snapshot: DocumentSnapshot<T>) => {
        if (snapshot.exists()) {
          setData({ ...snapshot.data(), id: snapshot.id });
        } else {
          setData(null);
        }
        setLoading(false);
      },
      (err: FirestoreError) => {
        setError(err);
        setLoading(false);
        console.error(`Error fetching document:`, err);
      },
    );

    return () => unsubscribe();
  }, [ref ? ref.path : '']);

  return { data, loading, error };
}
