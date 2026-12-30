import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { sampleCustomer } from '@/data/seed';
import type { CustomerProfile, Role } from '@/types';

interface SessionState {
  /** The whole app branches on this. Null means nobody is signed in. */
  role: Role | null;
  customer: CustomerProfile;

  /** Not saved. False until the stored session has been read. */
  hydrated: boolean;
  /** Not saved. The splash plays once per launch, before any role's screens open. */
  splashDone: boolean;

  signInCustomer: (customer: CustomerProfile) => void;
  signInEmployee: () => void;
  signOut: () => void;
  finishSplash: () => void;
}

export const useSession = create<SessionState>()(
  persist(
    (set) => ({
      role: null,
      customer: sampleCustomer,
      hydrated: false,
      splashDone: false,
      signInCustomer: (customer) => set({ role: 'customer', customer }),
      signInEmployee: () => set({ role: 'employee' }),
      signOut: () => set({ role: null }),
      finishSplash: () => set({ splashDone: true }),
    }),
    {
      name: 'gospot-session',
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: ({ role, customer }) => ({ role, customer }),
      // Runs whether the read worked or failed. After a failed read the app starts at the role gate.
      onRehydrateStorage: () => () => useSession.setState({ hydrated: true }),
    },
  ),
);
