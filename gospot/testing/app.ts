import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, fireEvent, renderRouter, screen } from 'expo-router/testing-library';

import { useOrders } from '@/store/orders';
import { useSession } from '@/store/session';
import type { Role } from '@/types';

const session = useSession.getInitialState();
const orders = useOrders.getInitialState();

/** A phone that has never opened the app, with both stores already read. */
export async function freshPhone() {
  await AsyncStorage.clear();
  useSession.setState({ ...session, hydrated: true }, true);
  useOrders.setState({ ...orders, hydrated: true }, true);
}

export const be = (role: Role, id: string) => useSession.getState().signIn(role, id);

export const press = (name: string | RegExp) => fireEvent.press(screen.getByRole('button', { name }));
export const passSplash = () => act(async () => jest.advanceTimersByTime(3000));

/** Opens the whole app at an address and waits for the splash to finish. */
export async function openApp(initialUrl = '/') {
  const app = await renderRouter('./app', { initialUrl });
  await passSplash();
  return app;
}

export async function signInCustomer() {
  await press(/عميل/);
  await press('أرسلوا الرمز');
  await press('كمّل');
  await press('ابدأ');
}

export async function signInEmployee() {
  await press(/موظف/);
  await press('ادخل');
}
