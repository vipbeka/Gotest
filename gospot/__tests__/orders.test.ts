import AsyncStorage from '@react-native-async-storage/async-storage';

import { customers, employees, freshDemo, places } from '@/data/seed';
import { amountDue, isOpen, moves, useOrders, type MoveDetails } from '@/store/orders';
import type { Order, OrderStatus, Role } from '@/types';
import { be, freshPhone } from '../testing/app';

// Time stands still unless a test moves it, so recorded moments can be compared exactly.
jest.useFakeTimers();
beforeEach(freshPhone);

const all = Object.keys(moves) as OrderStatus[];
const orders = () => useOrders.getState().orders;
const find = (id: string) => orders().find((order) => order.id === id)!;
const move = (id: string, to: OrderStatus, details?: MoveDetails) => useOrders.getState().move(id, to, details);
const inspection = {
  summary: 'الفحمات الأمامية منتهية.',
  lineItems: [
    { label: 'فحمات أمامية', amount: 140 },
    { label: 'تركيب', amount: 40 },
  ],
  transportFee: 50,
  inspectionFee: 30,
};

/** Puts an order straight into a status, as if it had been walked there. */
const place = (id: string, status: OrderStatus, patch: Partial<Order> = {}) =>
  useOrders.setState({ orders: orders().map((o) => (o.id === id ? { ...o, status, ...patch } : o)) });

const ask = () => {
  be('customer', 'c1');
  const refusal = useOrders.getState().request({
    vehicle: customers[0]!.vehicles[0]!,
    pickup: places[0],
    needsFlatbed: false,
    issueTags: ['عطل'],
  });
  expect(refusal).toBeNull();
  return orders()[0]!.id;
};

describe('state machine', () => {
  test('allows exactly the moves in the brief', () => {
    const allowed = all.flatMap((from) => Object.keys(moves[from]).map((to) => `${from} > ${to}`));
    expect(allowed.sort()).toEqual(
      [
        'requested > assigned',
        'assigned > en_route_pickup',
        'en_route_pickup > picked_up',
        'picked_up > at_workshop',
        'at_workshop > inspecting',
        'inspecting > awaiting_approval',
        'awaiting_approval > approved',
        'approved > repairing',
        'repairing > ready',
        'ready > returning',
        'returning > delivered',
        'delivered > closed',
        'awaiting_approval > declined',
        'declined > ready_for_return',
        'ready_for_return > returning',
        'requested > cancelled',
        'assigned > cancelled',
        'en_route_pickup > cancelled',
      ].sort(),
    );
  });

  test('refuses every other move, and every move by the wrong role, and changes nothing', () => {
    let refused = 0;
    for (const from of all) {
      for (const to of all) {
        for (const role of ['customer', 'employee'] as Role[]) {
          if (moves[from][to] === role) continue;
          place('1042', from);
          be(role, role === 'customer' ? 'c3' : 'e3');
          const before = find('1042');
          expect(move('1042', to, { inspection })).toEqual(expect.any(String));
          expect(find('1042')).toBe(before);
          refused++;
        }
      }
    }
    expect(refused).toBe(16 * 16 * 2 - 18);
  });

  test('walks a full order, recording each step with its time and who did it', () => {
    const id = ask();
    const walk: [Role, OrderStatus][] = [
      ['employee', 'assigned'],
      ['employee', 'en_route_pickup'],
      ['employee', 'picked_up'],
      ['employee', 'at_workshop'],
      ['employee', 'inspecting'],
      ['employee', 'awaiting_approval'],
      ['customer', 'approved'],
      ['employee', 'repairing'],
      ['employee', 'ready'],
      ['employee', 'returning'],
      ['employee', 'delivered'],
      ['employee', 'closed'],
    ];
    const start = Date.now();
    for (const [role, to] of walk) {
      jest.setSystemTime(Date.now() + 60_000);
      be(role, role === 'customer' ? 'c1' : 'e1');
      expect(move(id, to, { inspection })).toBeNull();
      expect(find(id).status).toBe(to);
    }

    const order = find(id);
    expect(order.events).toEqual([
      { status: 'requested', at: start, actor: { role: 'customer', id: 'c1' } },
      ...walk.map(([role, status], i) => ({
        status,
        at: start + (i + 1) * 60_000,
        actor: { role, id: role === 'customer' ? 'c1' : 'e1' },
      })),
    ]);
    expect(order.closedAt).toBe(order.events.at(-1)!.at);
    expect(order.inspection!.total).toBe(260);
    expect(amountDue(order)).toBe(260);
  });
});

describe('one open order per employee', () => {
  test('a second order is refused with a clear message until the first is closed', () => {
    const id = ask();
    be('employee', 'e1');
    expect(move(id, 'assigned')).toBeNull();
    expect(move('1045', 'assigned')).toBe('معك طلب مفتوح. خلّصه أول، وبعدها خذ غيره.');
    expect(find('1045').employeeId).toBeNull();

    // Waiting for the customer, or handed over but not closed, still counts as holding it.
    for (const status of all.filter((s) => s !== 'requested' && s !== 'closed' && s !== 'cancelled')) {
      place(id, status);
      expect(move('1045', 'assigned')).toEqual(expect.any(String));
    }
    place(id, 'closed');
    expect(move('1045', 'assigned')).toBeNull();
  });

  test('an order the customer cancels frees the employee', () => {
    const id = ask();
    be('employee', 'e1');
    move(id, 'assigned');
    be('customer', 'c1');
    expect(move(id, 'cancelled')).toBeNull();
    expect(amountDue(find(id))).toBe(0);
    be('employee', 'e1');
    expect(move('1045', 'assigned')).toBeNull();
  });

  test('someone else’s order cannot be moved', () => {
    be('employee', 'e1');
    expect(move('1044', 'picked_up')).toBe('هالطلب مو لك.');
    be('customer', 'c1');
    expect(move('1042', 'approved')).toBe('هالطلب مو لك.');
  });
});

describe('the price', () => {
  test('nothing is repaired before the customer approves', () => {
    be('employee', 'e3');
    expect(move('1042', 'repairing')).toEqual(expect.any(String));
    be('customer', 'c3');
    move('1042', 'declined');
    be('employee', 'e3');
    expect(move('1042', 'repairing')).toEqual(expect.any(String));
    expect(find('1042').status).toBe('declined');
  });

  test.each([
    ['approved', 260],
    ['declined', 80],
  ] as const)('%s is recorded with its time, and costs %i', (decision, due) => {
    be('customer', 'c3');
    const at = Date.now();
    expect(move('1042', decision)).toBeNull();
    expect(find('1042').approval).toEqual({ decision, at });
    expect(amountDue(find('1042'))).toBe(due);
  });

  test('a price needs at least one item', () => {
    place('1042', 'inspecting');
    be('employee', 'e3');
    expect(move('1042', 'awaiting_approval', { inspection: { ...inspection, lineItems: [] } })).toBe(
      'أضف بند واحد على الأقل.',
    );
  });
});

describe('asking for a pickup', () => {
  test('gives two different codes and the right fees', () => {
    const order = find(ask());
    expect(order.pickupCode).toMatch(/^[1-9]\d{3}$/);
    expect(order.deliveryCode).toMatch(/^[1-9]\d{3}$/);
    expect(order.pickupCode).not.toBe(order.deliveryCode);
    expect(order).toMatchObject({ id: '1046', status: 'requested', employeeId: null, transportFee: 50 });
  });

  test('needs a reason, and one car cannot be in two orders', () => {
    ask();
    const { request } = useOrders.getState();
    const [camry, patrol] = customers[0]!.vehicles;
    const base = { pickup: places[0], needsFlatbed: true };
    expect(request({ ...base, vehicle: patrol!, issueTags: [] })).toBe('اختر وش فيها سيارتك أول.');
    expect(request({ ...base, vehicle: camry!, issueTags: ['زيت'] })).toBe('هالسيارة لها طلب مفتوح.');
    expect(request({ ...base, vehicle: patrol!, issueTags: ['زيت'] })).toBeNull();
    expect(orders()[0]!.transportFee).toBe(150);
  });
});

describe('sample data', () => {
  const demo = freshDemo();

  test('covers the customers, cars and stages the brief asks for', () => {
    expect(demo.customers).toHaveLength(3);
    expect(demo.customers.flatMap((c) => c.vehicles)).toHaveLength(5);
    const statuses = demo.orders.map((o) => o.status);
    expect(statuses).toEqual(expect.arrayContaining(['requested', 'en_route_pickup', 'awaiting_approval', 'closed']));
  });

  test('follows the same rules as the app', () => {
    for (const { events, status, employeeId, customerId } of demo.orders) {
      expect(events.at(-1)!.status).toBe(status);
      events.slice(1).forEach((event, i) => {
        expect(moves[events[i]!.status][event.status]).toBe(event.actor.role);
        expect(event.at).toBeGreaterThan(events[i]!.at);
        expect(event.actor.id).toBe(event.actor.role === 'customer' ? customerId : employeeId);
      });
    }
    for (const { id } of employees) {
      expect(demo.orders.filter((o) => o.employeeId === id && isOpen(o)).length).toBeLessThanOrEqual(1);
    }
  });

  test('leaves the person who signs in free, on both sides', () => {
    expect(demo.orders.filter((o) => isOpen(o) && (o.employeeId === 'e1' || o.customerId === 'c1'))).toEqual([]);
  });
});

test('orders survive a reload, and restart puts the first minute back', async () => {
  const id = ask();
  await useOrders.persist.rehydrate();
  expect(find(id).status).toBe('requested');
  expect(await AsyncStorage.getItem('gospot-orders')).toContain(`"id":"${id}"`);
  useOrders.getState().restart();
  expect(orders()).toHaveLength(freshDemo().orders.length);
});

test('editing a car updates its open orders and leaves past ones alone', () => {
  const id = ask();
  const vehicle = { ...customers[0]!.vehicles[0]!, plate: 'ر س ط 5005' };
  useOrders.getState().saveCustomer('c1', { name: 'سعود', phone: '0500000000', vehicle });
  expect(find(id).vehicle.plate).toBe('ر س ط 5005');
  expect(find('1031').vehicle.plate).toBe('د ر س 7391');
  expect(useOrders.getState().customers[0]).toMatchObject({ name: 'سعود', phone: '0500000000' });
});
