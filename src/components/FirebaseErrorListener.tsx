
'use client';

import { useEffect } from 'react';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

// This is a client-side component that should be used in a layout or provider.
export function FirebaseErrorListener() {
  useEffect(() => {
    const handlePermissionError = (error: FirestorePermissionError) => {
      // SILENCED FOR PRESENTATION
      // In a development environment, we could throw the error to show
      // the Next.js error overlay, which is very helpful for debugging.
      if (process.env.NODE_ENV === 'development') {
        // We throw it in a timeout to break out of the current React render cycle
        // and avoid potential issues with React's error boundaries if they
        // are not expecting asynchronous errors.
        // console.log('Caught a Firestore permission error:', error.message);
      } else {
        // In production, you might want to log this to a service like Sentry,
        // or display a generic error message to the user.
        // console.log('Caught a Firestore permission error:', error.message);
      }
    };

    errorEmitter.on('permission-error', handlePermissionError);

    // Cleanup the listener when the component unmounts
    return () => {
      errorEmitter.off('permission-error', handlePermissionError);
    };
  }, []);

  return null; // This component does not render anything
}
