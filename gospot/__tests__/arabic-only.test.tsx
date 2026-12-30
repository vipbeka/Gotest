import { act, fireEvent, renderRouter, screen } from 'expo-router/testing-library';

import { ErrorBoundary } from '../app/_layout';
import { useSession } from '@/store/session';

beforeEach(() => useSession.setState({ ...useSession.getInitialState(), hydrated: true }, true));

type Node = ReturnType<typeof screen.toJSON> | string;

/** Everything a person can read or hear on the screen: text, placeholders and screen reader labels. */
function words(node: Node | Node[]): string[] {
  if (node === null) return [];
  if (typeof node === 'string') return [node];
  if (Array.isArray(node)) return node.flatMap(words);
  const { placeholder, accessibilityLabel } = node.props;
  const spoken = [placeholder, accessibilityLabel].filter((x): x is string => typeof x === 'string');
  return [...spoken, ...words((node.children ?? []) as Node[])];
}

function expectArabicOnly() {
  const all = words(screen.toJSON());
  expect(all.length).toBeGreaterThan(2);
  expect(all.filter((text) => /[A-Za-z]/.test(text))).toEqual([]);
  // Western numerals only, in both the Arabic and the Persian ranges.
  expect(all.filter((text) => /[\u0660-\u0669\u06F0-\u06F9]/.test(text))).toEqual([]);
}

const press = (name: string | RegExp) => fireEvent.press(screen.getByRole('button', { name }));

async function start(initialUrl = '/') {
  await renderRouter('./app', { initialUrl });
  await act(async () => jest.advanceTimersByTime(3000));
}

test('the gate and the whole customer path', async () => {
  await start();
  expectArabicOnly();
  await press(/عميل/);
  for (const action of ['أرسلوا الرمز', 'كمّل', 'ابدأ']) {
    expectArabicOnly();
    await press(action);
  }
  expect(screen).toHavePathname('/customer/home');
  expectArabicOnly();
});

test('the whole employee path', async () => {
  await start();
  await press(/موظف/);
  expectArabicOnly();
  await press('أظهرها');
  expectArabicOnly();
  await press('ادخل');
  expect(screen).toHavePathname('/employee/queue');
  expectArabicOnly();
});

test('an address that does not exist', async () => {
  await start('/nowhere');
  expect(screen.getByText('ما لقينا هالصفحة')).toBeOnTheScreen();
  expectArabicOnly();
});

test('a crash', async () => {
  const retry = jest.fn(async () => {});
  await renderRouter({ index: () => <ErrorBoundary error={new Error('Boom')} retry={retry} /> });
  expectArabicOnly();
  await press('جرّب مرة ثانية');
  expect(retry).toHaveBeenCalled();
});
