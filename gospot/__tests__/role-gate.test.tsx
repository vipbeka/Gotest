import AsyncStorage from '@react-native-async-storage/async-storage';
import { router, type Href } from 'expo-router';
import { act, fireEvent, renderRouter, screen, type RenderRouterResult } from 'expo-router/testing-library';

import { customers } from '@/data/seed';
import { useOrders } from '@/store/orders';
import { useSession } from '@/store/session';
import { freshPhone, openApp, passSplash, press, signInCustomer, signInEmployee } from '../testing/app';

let app: RenderRouterResult;

beforeEach(freshPhone);

const open = (href: string) => act(async () => router.navigate(href as Href));
const start = async (url?: string) => {
  app = await openApp(url);
};

/** Every screen a back press or a swipe could still reach. The router keeps them under one root. */
const history = () => app.getRouterState()?.routes[0]?.state?.routes.map((route) => route.name);

describe('signed out', () => {
  test.each(['/customer/home', '/employee/queue'])('%s opens the gate instead', async (url) => {
    await start(url);
    expect(screen).toHavePathname('/');
    expect(screen.getByText('عميل ولا موظف؟')).toBeOnTheScreen();
  });

  test('a sign-in address waits for the splash, then the gate still works', async () => {
    await start('/auth/employee');
    expect(screen).toHavePathname('/');
    await signInEmployee();
    expect(screen).toHavePathname('/employee/queue');
  });
});

describe('customer', () => {
  test('signs in and never sees an employee screen', async () => {
    await start();
    await signInCustomer();
    expect(screen).toHavePathname('/customer/home');
    expect(history()).toEqual(['customer']);

    for (const url of ['/employee/queue', '/auth/employee', '/auth/customer', '/']) {
      await open(url);
      expect(screen).toHavePathname('/customer/home');
    }
  });

  test('a new number signs in as the first customer, keeping what was typed', async () => {
    await start();
    await press(/عميل/);
    await fireEvent.changeText(screen.getByLabelText('رقم الجوال'), '٠٥٩٨٧٦٥٤٣٢');
    await press('أرسلوا الرمز');
    await press('كمّل');
    await fireEvent.changeText(screen.getByLabelText('اسمك'), 'ريم الشمري');
    await fireEvent.changeText(screen.getByLabelText('حروف اللوحة'), 'رسط');
    await press('ابدأ');

    const [camry, patrol] = customers[0]!.vehicles;
    expect(useSession.getState().customerId).toBe('c1');
    expect(useOrders.getState().customers[0]).toEqual({
      id: 'c1',
      name: 'ريم الشمري',
      phone: '0598765432',
      vehicles: [{ ...camry, plate: 'ر س ط 1234' }, patrol],
    });
  });

  test('a number the demo knows signs in as that customer', async () => {
    await start();
    await press(/عميل/);
    await fireEvent.changeText(screen.getByLabelText('رقم الجوال'), '0567891234');
    await press('أرسلوا الرمز');
    await press('كمّل');
    expect(screen.getByPlaceholderText('فهد الدوسري')).toBeOnTheScreen();
    await press('ابدأ');
    expect(useSession.getState().customerId).toBe('c3');
    expect(useOrders.getState().customers).toEqual(customers);
  });

  test('a code pasted with its message, or typed in Arabic numerals, shows as four digits', async () => {
    await start();
    await press(/عميل/);
    await press('أرسلوا الرمز');
    const code = screen.getByLabelText('رمز الدخول');
    await fireEvent.changeText(code, 'رمزك ٤٨٢٦');
    expect(code).toHaveDisplayValue('4826');
  });

  test('back walks the three steps before it leaves', async () => {
    await start();
    await press(/عميل/);
    await press('أرسلوا الرمز');
    await press('كمّل');
    expect(screen.getByText('عرّفنا على سيارتك')).toBeOnTheScreen();
    await press('رجوع');
    expect(screen.getByText('اكتب الرمز')).toBeOnTheScreen();
    await press('رجوع');
    expect(screen.getByText('وش رقم جوالك؟')).toBeOnTheScreen();
    await press('رجوع');
    expect(screen).toHavePathname('/');
  });
});

describe('employee', () => {
  test('signs in and never sees a customer screen', async () => {
    await start();
    await signInEmployee();
    expect(screen).toHavePathname('/employee/queue');
    expect(history()).toEqual(['employee']);

    for (const url of ['/customer/home', '/auth/customer', '/auth/employee', '/']) {
      await open(url);
      expect(screen).toHavePathname('/employee/queue');
    }
  });
});

test('signing out returns to the gate and leaves nothing behind', async () => {
  await start();
  await signInEmployee();
  await press('خروج');
  expect(screen).toHavePathname('/');
  expect(history()).toEqual(['index']);
});

test('a saved session plays the splash, then opens its own home', async () => {
  useSession.setState({ role: 'employee' });
  await renderRouter('./app');
  expect(screen).toHavePathname('/');
  await passSplash();
  expect(screen).toHavePathname('/employee/queue');
});

test('a phone that still holds the first version’s session asks to sign in again', async () => {
  const old = { state: { role: 'customer', customer: { name: 'سعود' } }, version: 1 };
  await AsyncStorage.setItem('gospot-session', JSON.stringify(old));
  await useSession.persist.rehydrate();
  expect(useSession.getState()).toMatchObject({ role: null, customerId: 'c1', employeeId: 'e1', hydrated: true });
  await start();
  expect(screen.getByText('عميل ولا موظف؟')).toBeOnTheScreen();
});
