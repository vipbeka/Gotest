import AsyncStorage from '@react-native-async-storage/async-storage';
import { router, type Href } from 'expo-router';
import {
  act,
  fireEvent,
  renderRouter,
  screen,
  type RenderRouterResult,
} from 'expo-router/testing-library';

import { sampleCustomer } from '@/data/seed';
import { useSession } from '@/store/session';

const fresh = useSession.getInitialState();
let app: RenderRouterResult;

beforeEach(async () => {
  await AsyncStorage.clear();
  useSession.setState({ ...fresh, hydrated: true }, true);
});

const press = (name: string | RegExp) => fireEvent.press(screen.getByRole('button', { name }));
const open = (href: string) => act(async () => router.navigate(href as Href));
const passSplash = () => act(async () => jest.advanceTimersByTime(3000));

async function start(initialUrl = '/') {
  app = await renderRouter('./app', { initialUrl });
  await passSplash();
}

async function signInCustomer() {
  await press(/عميل/);
  await press('أرسلوا الرمز');
  await press('كمّل');
  await press('ابدأ');
}

async function signInEmployee() {
  await press(/موظف/);
  await press('ادخل');
}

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

  test('empty fields take the example, typed ones are kept', async () => {
    await start();
    await press(/عميل/);
    await fireEvent.changeText(screen.getByLabelText('رقم الجوال'), '٠٥٥١٢٣٤٥٦٧');
    await press('أرسلوا الرمز');
    await press('كمّل');
    await fireEvent.changeText(screen.getByLabelText('اسمك'), 'نورة القحطاني');
    await fireEvent.changeText(screen.getByLabelText('حروف اللوحة'), 'درس');
    await press('ابدأ');

    expect(useSession.getState().customer).toEqual({
      name: 'نورة القحطاني',
      phone: '0551234567',
      vehicle: { ...sampleCustomer.vehicle, plate: 'د ر س 1234' },
    });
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
