import AsyncStorage from '@react-native-async-storage/async-storage';
import { router, type Href } from 'expo-router';
import { act, fireEvent, renderRouter, screen } from 'expo-router/testing-library';

import { SEND_MS } from '@/components/Button';
import { carSpots } from '@/data/seed';
import { useOrders } from '@/store/orders';
import { useSession } from '@/store/session';
import type { Order, OrderStatus, Role } from '@/types';

const newSession = useSession.getInitialState();
const newOrders = useOrders.getInitialState();

/** A phone that has never opened the app, with both stores already read. */
export async function freshPhone() {
  await AsyncStorage.clear();
  useSession.setState({ ...newSession, hydrated: true }, true);
  useOrders.setState({ ...newOrders, hydrated: true }, true);
}

export const be = (role: Role, id: string) => useSession.getState().signIn(role, id);

export const orders = () => useOrders.getState().orders;
export const find = (id: string) => orders().find((order) => order.id === id)!;

/** Puts an order straight into a status, as if it had been walked there. */
export const place = (id: string, status: OrderStatus, patch: Partial<Order> = {}) =>
  useOrders.setState({ orders: orders().map((o) => (o.id === id ? { ...o, status, ...patch } : o)) });

/** Photographs these sides of the car, straight in the store. All six unless told otherwise. */
export const photograph = (id: string, spots: readonly string[] = carSpots) =>
  spots.forEach((spot) => expect(useOrders.getState().takePhoto(id, spot)).toBeNull());

/** Lets this much time go by for the app. */
export const pass = (ms: number) => act(async () => jest.advanceTimersByTime(ms));

/** Presses a button, and sits out the wait in case it sends something. */
export async function press(name: string | RegExp) {
  await fireEvent.press(screen.getByRole('button', { name }));
  await pass(SEND_MS);
}
export const choose = (role: 'radio' | 'checkbox', name: string | RegExp) =>
  fireEvent.press(screen.getByRole(role, { name }));
export const passSplash = () => pass(3000);

/** Opens the whole app at an address and waits for the splash to finish. */
export async function openApp(initialUrl = '/') {
  const app = await renderRouter('./app', { initialUrl });
  await passSplash();
  return app;
}

/** Opens the app past the splash, straight at a screen, as someone who is already signed in. */
export async function openAs(role: Role, id: string, url: string) {
  be(role, id);
  useSession.setState({ splashDone: true });
  return renderRouter('./app', { initialUrl: url });
}

export const go = (href: string) => act(async () => router.navigate(href as Href));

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
