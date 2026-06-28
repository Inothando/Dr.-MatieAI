
'use client';

import { useMemo } from 'react';
import { collection, query, where, orderBy } from 'firebase/firestore';
import { useAuth, useFirestore, useCollection } from '@/firebase';

interface Appointment {
  id: string;
  userId: string;
  providerName: string;
  preferredDate: string;
  preferredTime: string;
  videoCallId: string;
  // Add other appointment fields as necessary
}

export function useAppointments() {
  const { user } = useAuth();
  const firestore = useFirestore();

  const appointmentsQuery = useMemo(() => {
    if (!user || !firestore) return null;
    
    // Create a query to get appointments for the current user, ordered by creation date
    return query(
      collection(firestore, 'appointments'),
      where('userId', '==', user.uid),
      orderBy('createdAt', 'desc')
    );
  }, [user, firestore]);

  const { data: appointments, loading, error } = useCollection<Appointment>(appointmentsQuery);

  return { appointments, loading, error };
}
