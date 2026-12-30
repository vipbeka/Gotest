import { useEffect, useState } from 'react';

import { workshop } from '@/data/seed';
import { hasArrived } from '@/store/orders';
import type { Order, Place } from '@/types';

const MINUTE = 60_000;

/** Shown minutes pass this much faster than real ones, so the car visibly moves during a demo. */
const SPEED = 6;

/** Nobody drives while the app is closed. A trip already under way sets off again at each launch. */
const launchedAt = Date.now();

/** Straight line across the city, in kilometres. */
export function distance(from: Place, to: Place): number {
  return Math.hypot((from.lat - to.lat) * 111, (from.lng - to.lng) * 101);
}

/** A third longer than the straight line for real streets, at 45 km/h. */
const tripMinutes = (from: Place, to: Place) =>
  Math.max(6, Math.round(((distance(from, to) * 1.3) / 45) * 60));

function route({ status, pickup, returnPoint }: Order): [from: Place, to: Place] | null {
  if (status === 'en_route_pickup') return [workshop, pickup];
  if (status === 'picked_up') return [pickup, workshop];
  if (status === 'returning') return [workshop, returnPoint];
  return null;
}

export interface Trip {
  /** From 0 when it sets off to 1 on arrival. */
  progress: number;
  /** Zero only once the employee is there. When the time runs out first, they are still close. */
  minutesLeft: number;
  /** Real time until arrival, for the moving car. */
  msLeft: number;
}

/** Where the car is right now, or null when it is not on the road. */
export function tripAt(order: Order, now = Date.now()): Trip | null {
  const ends = route(order);
  if (!ends) return null;
  const setOff = Math.max(order.events[order.events.length - 1]!.at, launchedAt);
  const total = (tripMinutes(...ends) * MINUTE) / SPEED;
  if (hasArrived(order)) return { progress: 1, minutesLeft: 0, msLeft: 0 };
  const msLeft = Math.min(total, Math.max(0, total - (now - setOff)));
  return { progress: 1 - msLeft / total, minutesLeft: Math.max(1, Math.ceil((msLeft * SPEED) / MINUTE)), msLeft };
}

/** The current time, kept fresh while the screen is open. Zero leaves it still. */
export function useNow(every: number): number {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    if (!every) return;
    const timer = setInterval(() => setNow(Date.now()), every);
    return () => clearInterval(timer);
  }, [every]);
  return now;
}

/** Minutes until the car arrives, or null while it is parked. */
export function useMinutesLeft(order: Order): number | null {
  const now = useNow(route(order) ? 1000 : 0);
  return tripAt(order, now)?.minutesLeft ?? null;
}
