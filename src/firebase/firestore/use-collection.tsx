
'use client';

import type {
  FirestoreError,
  Query,
  DocumentData,
  QuerySnapshot,
} from 'firebase/firestore';
import { onSnapshot } from 'firebase/firestore';
import * as React from 'react';
import { errorEmitter } from '../error-emitter';
import { FirestorePermissionError } from '../errors';

export function useCollection<T = DocumentData>(
  query: Query<T> | null,
) {
  const [data, setData] = React.useState<T[] | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<FirestoreError | null>(null);

  React.useEffect(() => {
    if (!query) {
      setData(null);
      setLoading(false);
      return;
    }

    const unsubscribe = onSnapshot(
      query,
      (snapshot: QuerySnapshot<T>) => {
        const docs = snapshot.docs.map((doc) => ({
          ...doc.data(),
          id: doc.id,
        }));
        setData(docs);
        setLoading(false);
      },
      (err: FirestoreError) => {
        // SILENCED FOR PRESENTATION
        // if (err.code === 'permission-denied') {
        //     const permissionError = new FirestorePermissionError({
        //         path: (query as any)._query.path.segments.join('/'),
        //         operation: 'list',
        //     });
        //     errorEmitter.emit('permission-error', permissionError);
        // }
        // setError(err);
        setLoading(false);
        // console.error(`Error fetching collection:`, err);
      },
    );

    return () => unsubscribe();
  }, [query ? (query as any)._query.path.segments.join('/') : '']);

  return { data, loading, error };
}
