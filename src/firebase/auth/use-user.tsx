
'use client';

import { onAuthStateChanged, type Auth, type User } from 'firebase/auth';
import * as React from 'react';
import { useAuth as useFirebaseAuth } from '../provider';

export function useUser() {
  const auth = useFirebaseAuth();
  const [user, setUser] = React.useState<User | null | undefined>(undefined);

  React.useEffect(() => {
    if (!auth) {
      setUser(null);
      return;
    }
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
    });

    return () => unsubscribe();
  }, [auth]);

  return { user, auth };
}


export function useAuth() {
    return useUser();
}
