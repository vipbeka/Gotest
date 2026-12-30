import { fireEvent, screen } from 'expo-router/testing-library';

import { SEND_MS } from '@/components/Button';
import { carSpots, freshDemo } from '@/data/seed';
import { useSession } from '@/store/session';
import {
  choose,
  find,
  freshPhone,
  go,
  openApp,
  openAs,
  orders,
  pass,
  place,
  press,
  signInCustomer,
  signInEmployee,
} from '../testing/app';

beforeEach(freshPhone);

const see = (text: string | RegExp) => expect(screen.getByText(text)).toBeOnTheScreen();
const me = () => {
  const { role, customerId, employeeId } = useSession.getState();
  return { role, id: role === 'customer' ? customerId : employeeId };
};

describe('the demo switch', () => {
  test('one order goes all the way round on one phone, through both roles', async () => {
    await openApp();
    await signInCustomer();
    await press('اطلب الاستلام');
    await choose('checkbox', 'زيت');
    await press('تعالوا خذوها');
    see('ندوّر لك موظف');

    /** Photographs the car, reads the code off the customer's own screen and types it. */
    const handOver = async (code: string, done: string) => {
      await press('وصلت للعميل');
      await press('افتح الكاميرا');
      for (let i = 0; i < carSpots.length; i++) await press('صوّر');
      await press('بدّل للعميل');
      await press('تابع طلبك');
      await press(code);
      const digits = screen.getByLabelText(/^الرمز \d/).props.accessibilityLabel.replace(/\D/g, '');
      await press('بدّل للموظف');
      await press('كمّل الطلب');
      await press(code);
      await fireEvent.changeText(screen.getByLabelText(code), digits);
      await press(done);
    };

    await press('بدّل للموظف');
    see('طلبين بدون موظف.');
    await fireEvent.press(screen.getAllByRole('button', { name: 'خذ الطلب' })[0]!);
    await pass(SEND_MS);
    await press('تحركت للعميل');
    await handOver('رمز الاستلام', 'استلمت السيارة');
    await press('وصلت الورشة');
    await press('ابدأ الفحص');
    await choose('checkbox', 'زيت وفلتر');
    await press('أرسل السعر للعميل');

    await press('بدّل للعميل');
    see('وقفنا عندك');
    await press('تابع طلبك');
    await press('شف السعر');
    await press('أصلحوها');
    see('وافقت على السعر');

    await press('بدّل للموظف');
    await press('كمّل الطلب');
    await press('بدأت الإصلاح');
    await press('خلص الإصلاح');
    await press('تحركت للعميل');
    await handOver('رمز التسليم', 'سلّمت السيارة');
    await press('اقفل الطلب');

    await press('بدّل للعميل');
    await press(/طلباتك السابقة/);
    see('تويوتا كامري');
    expect(find('1046')).toMatchObject({
      status: 'closed',
      customerId: 'c1',
      employeeId: 'e1',
      approval: { decision: 'approved', at: expect.any(Number) },
    });
    expect(find('1046').photos).toHaveLength(12);
  });

  test('goes to whoever is on the other end of the order on screen, and starts at their home', async () => {
    const app = await openAs('customer', 'c2', '/customer/tracking?order=1044');
    await press('بدّل للموظف');
    expect(me()).toEqual({ role: 'employee', id: 'e2' });
    expect(screen).toHavePathname('/employee/queue');
    expect(app.getRouterState()?.routes[0]?.state?.routes.map(({ name }) => name)).toEqual(['employee']);

    await press('بدّل للعميل');
    expect(me()).toEqual({ role: 'customer', id: 'c2' });
    expect(screen).toHavePathname('/customer/home');

    // Their other order is the one on screen now, though the first one moved later.
    await go('/customer/tracking?order=1045');
    await press('بدّل للموظف');
    expect(me()).toEqual({ role: 'employee', id: 'e1' });
  });

  test('with no order on screen, goes by the open one that moved last', async () => {
    await openAs('customer', 'c2', '/customer/home');
    await press('بدّل للموظف');
    expect(me()).toEqual({ role: 'employee', id: 'e2' });
  });

  test('an employee with a job goes to its customer, whoever that is', async () => {
    await openAs('employee', 'e3', '/employee/queue');
    await press('بدّل للعميل');
    expect(me()).toEqual({ role: 'customer', id: 'c3' });
  });

  test('an order nobody has taken goes to an employee who is free', async () => {
    place('1031', 'returning', { employeeId: 'e1' });
    place('1044', 'closed');
    await openAs('customer', 'c2', '/customer/home');
    await press('بدّل للموظف');
    expect(me()).toEqual({ role: 'employee', id: 'e2' });
    expect(screen.getByRole('button', { name: 'خذ الطلب' })).toBeEnabled();
  });

  test('a long press puts the whole demo back, once it is confirmed', async () => {
    place('1044', 'closed');
    await openAs('employee', 'e2', '/employee/queue');
    await press('خذ الطلب');
    const hold = () => fireEvent(screen.getByRole('button', { name: 'بدّل للعميل' }), 'longPress');
    await hold();
    await press('لا، خلّها');
    expect(find('1045').status).toBe('assigned');
    await hold();
    await press('إيه، من البداية');
    expect(screen).toHavePathname('/');
    see('عميل ولا موظف؟');
    expect(orders().map(({ id, status }) => [id, status])).toEqual(
      freshDemo().orders.map(({ id, status }) => [id, status]),
    );
    expect(useSession.getState()).toMatchObject({ customerId: 'c1', employeeId: 'e1' });
  });

  test('is not there before signing in, nor in a finished build', async () => {
    const dev = globalThis as { __DEV__?: boolean };
    await openApp();
    expect(screen.queryByRole('button', { name: /^بدّل/ })).toBeNull();
    dev.__DEV__ = false;
    try {
      await signInEmployee();
      expect(screen).toHavePathname('/employee/queue');
      expect(screen.queryByRole('button', { name: /^بدّل/ })).toBeNull();
    } finally {
      dev.__DEV__ = true;
    }
  });
});

const tap = (name: string) => fireEvent.press(screen.getByRole('button', { name }));

describe('the wait while something is sent', () => {
  beforeEach(async () => {
    await openAs('customer', 'c3', '/customer/inspection?order=1042');
  });

  test('shows on the button, and nothing happens before it is over', async () => {
    await tap('أصلحوها');
    expect(screen.getByRole('button', { name: 'أصلحوها' })).toBeBusy();
    await pass(SEND_MS - 50);
    expect(find('1042').status).toBe('awaiting_approval');
    await pass(50);
    expect(find('1042').status).toBe('approved');
  });

  test('takes one answer only, and it is the first', async () => {
    await tap('لا، رجعوها');
    await tap('أصلحوها');
    await tap('لا، رجعوها');
    expect(screen.getByRole('button', { name: 'لا، رجعوها' })).toBeBusy();
    expect(screen.getByRole('button', { name: 'أصلحوها' })).not.toBeBusy();
    await pass(2 * SEND_MS);
    expect(find('1042').status).toBe('declined');
    expect(find('1042').events.filter(({ status }) => status === 'declined')).toHaveLength(1);
  });

  test('is called off by leaving, and the next button answers at once', async () => {
    await tap('أصلحوها');
    await tap('رجوع');
    expect(screen).toHavePathname('/customer/home');
    await tap('تابع طلبك');
    expect(screen).toHavePathname('/customer/tracking');
    await pass(2 * SEND_MS);
    expect(find('1042').status).toBe('awaiting_approval');
  });
});

// Nothing goes out in these, so nobody waits to hear why.
test.each([
  ['a second order', 'employee', 'e2', '/employee/queue', 'خذ الطلب', /^معك طلب مفتوح/],
  ['a request without a reason', 'customer', 'c1', '/customer/request', 'تعالوا خذوها', /^اختر وش فيها/],
  ['a price without a line', 'employee', 'e3', '/employee/inspection', 'أرسل السعر للعميل', /^أضف بند واحد/],
] as const)('%s is refused at once, without the wait', async (_, role, id, url, button, reason) => {
  if (id === 'e3') place('1042', 'inspecting', { inspection: undefined });
  await openAs(role, id, url);
  await tap(button);
  see(reason);
});
