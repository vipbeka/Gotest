import { Redirect, useLocalSearchParams } from 'expo-router';
import type { ComponentType } from 'react';

import { useMyOrders } from '@/store/mine';
import { isOpen } from '@/store/orders';
import { useSession } from '@/store/session';
import { screenFor, type JobScreenName } from '@/status';
import type { Order } from '@/types';

/**
 * Gives a screen the order it is about: the one its address names, or else the one still open. It
 * looks only through the person's own orders, and sends them home when there is none to show.
 */
export function withOrder(OrderScreen: ComponentType<{ order: Order }>) {
  return function WithOrder() {
    const { order: asked } = useLocalSearchParams<{ order?: string }>();
    const role = useSession((s) => s.role);
    const mine = useMyOrders();
    const order = mine.find(({ id }) => id === asked) ?? mine.find(isOpen);
    if (order) return <OrderScreen order={order} />;
    if (!role) return null;
    return <Redirect href={role === 'customer' ? '/customer/home' : '/employee/queue'} />;
  };
}

/** The same for an employee, and it moves them along when the order's status belongs on another screen. */
export function withJob(name: JobScreenName, JobScreen: ComponentType<{ order: Order }>) {
  return withOrder(function WithJob({ order }) {
    const right = screenFor(order.status);
    if (right === name) return <JobScreen order={order} />;
    return <Redirect href={{ pathname: `/employee/${right}`, params: { order: order.id } }} />;
  });
}
