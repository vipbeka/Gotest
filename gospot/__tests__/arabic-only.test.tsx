import { act, renderRouter, screen } from 'expo-router/testing-library';

import { ErrorBoundary } from '../app/_layout';
import { carSpots } from '@/data/seed';
import { moves } from '@/store/orders';
import { screenFor } from '@/status';
import type { OrderStatus } from '@/types';
import { find, freshPhone, openApp, openAs, place, press } from '../testing/app';

beforeEach(freshPhone);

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

test('the gate and the whole customer path', async () => {
  await openApp();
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
  await openApp();
  await press(/موظف/);
  expectArabicOnly();
  await press('أظهرها');
  expectArabicOnly();
  await press('ادخل');
  expect(screen).toHavePathname('/employee/queue');
  expectArabicOnly();
});

const statuses = Object.keys(moves) as OrderStatus[];

test.each(['tracking', 'handover', 'inspection'])('customer/%s at every status', async (page) => {
  await openAs('customer', 'c3', `/customer/${page}?order=1042`);
  const { inspection } = find('1042');
  for (const status of statuses) {
    await act(async () => place('1042', status, { inspection }));
    expect(screen).toHavePathname(`/customer/${page}`);
    expectArabicOnly();
  }
});

test('every employee screen at every status', async () => {
  await openAs('employee', 'e3', '/employee/active?order=1042');
  const { inspection } = find('1042');
  for (const status of statuses) {
    await act(async () => place('1042', status, { inspection }));
    if (status !== 'requested') expect(screen).toHavePathname(`/employee/${screenFor(status)}`);
    expectArabicOnly();
  }
});

test('the photo step, the camera and the code step', async () => {
  await openAs('employee', 'e2', '/employee/active');
  await press('وصلت للعميل');
  expectArabicOnly();
  await press('افتح الكاميرا');
  for (const spot of carSpots) {
    expect(screen.getByText(spot)).toBeOnTheScreen();
    expectArabicOnly();
    await press('صوّر');
  }
  expectArabicOnly();
  await press('رمز الاستلام');
  await press('استلمت السيارة');
  expectArabicOnly();
});

test('employee/queue, busy and free', async () => {
  await openAs('employee', 'e3', '/employee/queue');
  expectArabicOnly();
  await act(async () => place('1042', 'closed'));
  expectArabicOnly();
  await act(async () => place('1045', 'cancelled'));
  expectArabicOnly();
});

test.each(['home', 'request', 'setup', 'history'])('customer/%s', async (page) => {
  await openAs('customer', 'c1', `/customer/${page}`);
  expect(screen).toHavePathname(`/customer/${page}`);
  expectArabicOnly();
});

test('an address that does not exist', async () => {
  await openApp('/nowhere');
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
