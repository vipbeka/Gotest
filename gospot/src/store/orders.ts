import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { fees, freshDemo } from '@/data/seed';
import { currentActor } from '@/store/session';
import type {
  Actor,
  Customer,
  Inspection,
  IssueTag,
  Order,
  OrderStatus,
  Place,
  Role,
  Vehicle,
} from '@/types';

/**
 * Every way an order can move, and who may move it there. This table is the only state machine in the
 * app. Screens ask for a move, and show the reason when it is refused.
 */
export const moves: Record<OrderStatus, Partial<Record<OrderStatus, Role>>> = {
  requested: { assigned: 'employee', cancelled: 'customer' },
  assigned: { en_route_pickup: 'employee', cancelled: 'customer' },
  en_route_pickup: { picked_up: 'employee', cancelled: 'customer' },
  picked_up: { at_workshop: 'employee' },
  at_workshop: { inspecting: 'employee' },
  inspecting: { awaiting_approval: 'employee' },
  awaiting_approval: { approved: 'customer', declined: 'customer' },
  approved: { repairing: 'employee' },
  repairing: { ready: 'employee' },
  ready: { returning: 'employee' },
  declined: { ready_for_return: 'employee' },
  ready_for_return: { returning: 'employee' },
  returning: { delivered: 'employee' },
  delivered: { closed: 'employee' },
  closed: {},
  cancelled: {},
};

/** Null when it went through, or the sentence to show when it did not. */
export type Refusal = string | null;

export interface PickupRequest {
  vehicle: Vehicle;
  pickup: Place;
  needsFlatbed: boolean;
  issueTags: IssueTag[];
}

/** What some moves need to be told. */
export interface MoveDetails {
  /** For `awaiting_approval`. The total is worked out here, never typed in. */
  inspection?: Omit<Inspection, 'total'>;
}

interface OrdersState {
  customers: Customer[];
  orders: Order[];
  /** Not saved. False until the stored orders have been read. */
  hydrated: boolean;

  request: (input: PickupRequest) => Refusal;
  move: (orderId: string, to: OrderStatus, details?: MoveDetails) => Refusal;
  saveCustomer: (id: string, details: { name: string; phone: string; vehicle: Vehicle }) => void;
  /** Puts the demo back to its first minute. */
  restart: () => void;
}

export const isOpen = (order: Order) => order.status !== 'closed' && order.status !== 'cancelled';

/** The trip and the check are always owed. The repair only counts once the customer has approved it. */
export const amountDue = (order: Order) =>
  order.status === 'cancelled' ? 0 : order.transportFee + order.inspectionFee + order.repairTotal;

const sum = (items: { amount: number }[]) => items.reduce((total, item) => total + item.amount, 0);

const newCode = () => String(1000 + Math.floor(Math.random() * 9000));

const NOT_NOW = 'هالخطوة مو متاحة الحين.';

function refuse(orders: Order[], order: Order, to: OrderStatus, me: Actor, details: MoveDetails): Refusal {
  if (moves[order.status][to] !== me.role) return NOT_NOW;

  if (to === 'assigned') {
    const busy = orders.some((other) => other.employeeId === me.id && isOpen(other));
    return busy ? 'معك طلب مفتوح. خلّصه أول، وبعدها خذ غيره.' : null;
  }
  if (me.id !== (me.role === 'customer' ? order.customerId : order.employeeId)) return 'هالطلب مو لك.';

  if (to === 'awaiting_approval') {
    const { summary, lineItems } = details.inspection ?? { summary: '', lineItems: [] };
    if (!lineItems.length) return 'أضف بند واحد على الأقل.';
    if (lineItems.some(({ label, amount }) => !label.trim() || amount <= 0)) return 'كل بند يحتاج اسم وسعر.';
    if (!summary.trim()) return 'اكتب وش لقيت، عشان العميل يفهم السعر.';
  }
  return null;
}

/** What else changes when an order reaches a status. */
function consequences(order: Order, to: OrderStatus, me: Actor, at: number, details: MoveDetails): Partial<Order> {
  switch (to) {
    case 'assigned':
      return { employeeId: me.id };
    case 'awaiting_approval': {
      const found = details.inspection!;
      const { transportFee, inspectionFee } = found;
      const total = sum(found.lineItems) + transportFee + inspectionFee;
      return { inspection: { ...found, total }, transportFee, inspectionFee };
    }
    case 'approved':
      return { approval: { decision: to, at }, repairTotal: sum(order.inspection!.lineItems) };
    case 'declined':
      return { approval: { decision: to, at } };
    case 'closed':
    case 'cancelled':
      return { closedAt: at };
    default:
      return {};
  }
}

export const useOrders = create<OrdersState>()(
  persist(
    (set, get) => ({
      ...freshDemo(),
      hydrated: false,

      request: ({ vehicle, pickup, needsFlatbed, issueTags }) => {
        const me = currentActor();
        const { orders } = get();
        if (me?.role !== 'customer') return NOT_NOW;
        if (!issueTags.length) return 'اختر وش فيها سيارتك أول.';
        if (orders.some((order) => order.vehicle.id === vehicle.id && isOpen(order))) {
          return 'هالسيارة لها طلب مفتوح.';
        }

        const at = Date.now();
        const pickupCode = newCode();
        let deliveryCode = newCode();
        while (deliveryCode === pickupCode) deliveryCode = newCode();

        const order: Order = {
          id: String(Math.max(...orders.map(({ id }) => Number(id))) + 1),
          customerId: me.id,
          employeeId: null,
          vehicle,
          pickup,
          returnPoint: pickup,
          needsFlatbed,
          issueTags,
          status: 'requested',
          events: [{ status: 'requested', at, actor: me }],
          photos: [],
          pickupCode,
          deliveryCode,
          transportFee: needsFlatbed ? fees.flatbed : fees.transport,
          inspectionFee: fees.inspection,
          repairTotal: 0,
          createdAt: at,
          closedAt: null,
        };
        set({ orders: [order, ...orders] });
        return null;
      },

      move: (orderId, to, details = {}) => {
        const me = currentActor();
        const { orders } = get();
        const order = orders.find(({ id }) => id === orderId);
        if (!order || !me) return NOT_NOW;

        const refusal = refuse(orders, order, to, me, details);
        if (refusal) return refusal;

        const at = Date.now();
        const moved: Order = {
          ...order,
          ...consequences(order, to, me, at, details),
          status: to,
          events: [...order.events, { status: to, at, actor: me }],
        };
        set({ orders: orders.map((other) => (other === order ? moved : other)) });
        return null;
      },

      saveCustomer: (id, { name, phone, vehicle }) =>
        set(({ customers, orders }) => ({
          customers: customers.map((customer) =>
            customer.id === id
              ? {
                  ...customer,
                  name,
                  phone,
                  vehicles: customer.vehicles.map((car) => (car.id === vehicle.id ? vehicle : car)),
                }
              : customer,
          ),
          // An open order shows the car as described now. A past one keeps what was true then.
          orders: orders.map((order) =>
            isOpen(order) && order.vehicle.id === vehicle.id ? { ...order, vehicle } : order,
          ),
        })),

      restart: () => set(freshDemo()),
    }),
    {
      name: 'gospot-orders',
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: ({ customers, orders }) => ({ customers, orders }),
      onRehydrateStorage: () => () => useOrders.setState({ hydrated: true }),
    },
  ),
);
