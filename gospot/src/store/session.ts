import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type { Actor, Role } from '@/types';

interface SessionState {
  /** The whole app branches on this. Null means nobody is signed in. */
  role: Role | null;
  /** Which customer and which employee this phone signs in as. */
  customerId: string;
  employeeId: string;

  /** Not saved. False until the stored session has been read. */
  hydrated: boolean;
  /** Not saved. The splash plays once per launch, before any role's screens open. */
  splashDone: boolean;

  signIn: (role: Role, id: string) => void;
  signOut: () => void;
  /** For the demo: nobody has signed in on this phone yet. */
  restart: () => void;
  finishSplash: () => void;
}

const nobody = { role: null, customerId: 'c1', employeeId: 'e1' };

export const useSession = create<SessionState>()(
  persist(
    (set) => ({
      ...nobody,
      hydrated: false,
      splashDone: false,
      signIn: (role, id) => set(role === 'customer' ? { role, customerId: id } : { role, employeeId: id }),
      signOut: () => set({ role: null }),
      restart: () => set(nobody),
      finishSplash: () => set({ splashDone: true }),
    }),
    {
      name: 'gospot-session',
      version: 2,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: ({ role, customerId, employeeId }) => ({ role, customerId, employeeId }),
      // Version 1 kept the customer's details here. They live with the orders now, so sign in again.
      migrate: () => ({ role: null }),
      // Runs whether the read worked or failed. After a failed read the app starts at the role gate.
      onRehydrateStorage: () => () => useSession.setState({ hydrated: true }),
    },
  ),
);

/** Whoever is signed in right now. Every change to an order is recorded under this name. */
export function currentActor(): Actor | null {
  const { role, customerId, employeeId } = useSession.getState();
  return role && { role, id: role === 'customer' ? customerId : employeeId };
}
