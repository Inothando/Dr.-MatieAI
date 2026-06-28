
// This file is deprecated. Please use imports from "@/firebase" instead.
import { initializeFirebase } from "@/firebase";

const { app, db, auth, googleProvider, signInWithPopup } = {
  ...initializeFirebase(),
  db: initializeFirebase().firestore, // alias for backward compatibility
};

export { app, db, auth, googleProvider, signInWithPopup };
