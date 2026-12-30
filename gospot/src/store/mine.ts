import { useOrders } from '@/store/orders';
import { useSession } from '@/store/session';
import type { Customer, Order } from '@/types';

/** The orders of whoever is signed in, newest first. No screen reads anybody else's. */
export function useMyOrders(): Order[] {
  const { role, customerId, employeeId } = useSession();
  const orders = useOrders((s) => s.orders);
  return orders.filter((order) =>
    role === 'customer' ? order.customerId === customerId : order.employeeId === employeeId,
  );
}

export function useCustomer(): Customer {
  const customerId = useSession((s) => s.customerId);
  return useOrders((s) => s.customers.find(({ id }) => id === customerId)!);
}
