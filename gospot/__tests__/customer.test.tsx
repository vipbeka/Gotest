import { act, fireEvent, screen } from 'expo-router/testing-library';

import { places } from '@/data/seed';
import { useOrders } from '@/store/orders';
import { be, choose, find, freshPhone, go, openAs, orders, photograph, place, press } from '../testing/app';

beforeEach(freshPhone);

const see = (text: string | RegExp) => expect(screen.getByText(text)).toBeOnTheScreen();
const seeNo = (text: string | RegExp) => expect(screen.queryByText(text)).toBeNull();

describe('asking for a pickup', () => {
  test('needs a reason, then sends exactly what was chosen and opens tracking', async () => {
    await openAs('customer', 'c1', '/customer/home');
    const before = orders().length;
    await press('اطلب الاستلام');
    await press('تعالوا خذوها');
    see('اختر وش فيها سيارتك أول.');
    expect(orders()).toHaveLength(before);

    await choose('checkbox', 'عطل');
    seeNo('اختر وش فيها سيارتك أول.');
    await choose('radio', 'أبي سطحة');
    see(/180 ر\.س/);
    await choose('radio', /نيسان باترول/);
    await fireEvent(screen.getByLabelText('مكان الاستلام'), 'accessibilityAction', {
      nativeEvent: { actionName: 'increment' },
    });
    see(places[1].address);
    await press('تعالوا خذوها');

    expect(screen).toHavePathname('/customer/tracking');
    see('ندوّر لك موظف');
    expect(orders()[0]).toMatchObject({
      customerId: 'c1',
      status: 'requested',
      vehicle: { id: 'v2' },
      pickup: places[1],
      issueTags: ['عطل'],
      needsFlatbed: true,
      transportFee: 150,
    });
  });

  test('the dot on the map follows a finger, unless the phone takes the finger away', async () => {
    await openAs('customer', 'c1', '/customer/request');
    const finger = (what: string, x: number, y: number) =>
      fireEvent(screen.getByLabelText('مكان الاستلام'), `responder${what}`, {
        nativeEvent: { locationX: x, locationY: y, pageX: x, pageY: y },
      });
    see(places[0].address);

    await finger('Grant', 60, 100);
    await finger('Move', 60, 100);
    seeNo(places[0].address);
    await finger('Terminate', 60, 100);
    see(places[0].address);

    await finger('Grant', 60, 100);
    await finger('Release', 60, 100);
    seeNo(places[0].address);
    await choose('checkbox', 'عطل');
    await press('تعالوا خذوها');
    expect(places.slice(1).map(({ address }) => address)).toContain(orders()[0]!.pickup.address);
  });

  test('ما أدري stands alone', async () => {
    await openAs('customer', 'c1', '/customer/request');
    const chosen = () =>
      screen.getAllByRole('checkbox', { checked: true }).map((chip) => chip.props.accessibilityLabel ?? '');
    await choose('checkbox', 'زيت');
    await choose('checkbox', 'عطل');
    expect(chosen()).toHaveLength(2);
    await choose('checkbox', 'ما أدري');
    expect(chosen()).toHaveLength(1);
    expect(screen.getByRole('checkbox', { name: 'ما أدري' })).toBeChecked();
    await choose('checkbox', 'إطارات');
    expect(screen.getByRole('checkbox', { name: 'ما أدري' })).not.toBeChecked();
  });
});

describe('home', () => {
  test('without an open order, offers only the pickup', async () => {
    await openAs('customer', 'c1', '/customer/home');
    expect(screen.getByRole('button', { name: 'اطلب الاستلام' })).toBeOnTheScreen();
    seeNo('تابع طلبك');
  });

  test('with one, shows where it stands and leads to it', async () => {
    await openAs('customer', 'c3', '/customer/home');
    see('وقفنا عندك');
    seeNo('اطلب الاستلام');
    await press('تابع طلبك');
    expect(screen).toHavePathname('/customer/tracking');
  });
});

test('cancelling asks first, and is only offered while it is allowed', async () => {
  await openAs('customer', 'c2', '/customer/tracking?order=1044');
  await press('ألغوا الطلب');
  await press('لا، كمّلوا');
  expect(find('1044').status).toBe('en_route_pickup');
  await press('ألغوا الطلب');
  await press('إيه، ألغوه');
  expect(find('1044').status).toBe('cancelled');
  see('ألغينا الطلب');
  seeNo('ألغوا الطلب');

  await act(async () => place('1044', 'picked_up'));
  seeNo('ألغوا الطلب');
});

describe('the price', () => {
  beforeEach(() => openAs('customer', 'c3', '/customer/inspection?order=1042'));

  test('states what a refusal costs before anyone decides', () => {
    see('الفحمات الأمامية منتهية');
    expect(screen.getByRole('image', { name: 'فحمات' })).toBeOnTheScreen();
    see('260 ر.س');
    see('لو رفضت، تدفع النقل والفحص بس: 80 ر.س.');
    expect(find('1042').approval).toBeUndefined();
  });

  test('a yes is recorded, shown with its date, and cannot be given twice', async () => {
    await press('أصلحوها');
    expect(find('1042')).toMatchObject({ status: 'approved', repairTotal: 180, approval: { decision: 'approved' } });
    see('وافقت على السعر');
    seeNo('أصلحوها');
    seeNo('لا، رجعوها');
  });

  test('a no leaves only transport and inspection to pay', async () => {
    await press('لا، رجعوها');
    expect(find('1042')).toMatchObject({ status: 'declined', repairTotal: 0, approval: { decision: 'declined' } });
    see('اللي عليك');
    see('80 ر.س');
    seeNo('260 ر.س');
  });
});

test('each handover shows its own code, and none once it is used', async () => {
  await openAs('customer', 'c2', '/customer/handover?order=1044');
  see('5281');
  seeNo('4826');
  see('أعطه الموظف بعد ما تشيّك عليها.');
  await act(async () => place('1044', 'repairing'));
  seeNo('5281');
  seeNo('4826');
  await act(async () => place('1044', 'returning'));
  see('4826');
  seeNo('5281');
});

test('the photos appear as they are taken, and the first one means the employee is here', async () => {
  await openAs('customer', 'c2', '/customer/tracking?order=1044');
  see('جايينك');
  await act(async () => {
    be('employee', 'e2');
    photograph('1044', ['المقدمة']);
    be('customer', 'c2');
  });
  see('وصلنا عندك');
  see('الموظف عندك');
  await press('رمز الاستلام');
  expect(screen.getByRole('image', { name: 'المقدمة' })).toBeOnTheScreen();
});

test('history lists past orders with their totals and dates', async () => {
  await openAs('customer', 'c1', '/customer/history');
  see('380 ر.س');
  see('80 ر.س');
  see('رجعت بدون إصلاح');
  expect(screen.getAllByText(/^\d{1,2} [\u0621-\u064A]+ \d{4}$/)).toHaveLength(2);
  await press(/أصلحناها/);
  see('وافقت على السعر');
});

test('an order that belongs to someone else never opens', async () => {
  await openAs('customer', 'c1', '/customer/home');
  for (const page of ['tracking', 'inspection', 'handover']) {
    await go(`/customer/${page}?order=1042`);
    expect(screen).toHavePathname('/customer/home');
  }
});

test('the car can be edited later', async () => {
  await openAs('customer', 'c1', '/customer/home');
  await press(/نيسان باترول/);
  await fireEvent.changeText(screen.getByLabelText('نوع السيارة'), 'لكزس');
  await press('احفظ');
  expect(screen).toHavePathname('/customer/home');
  see('لكزس');
  expect(useOrders.getState().customers[0]!.vehicles[1]).toMatchObject({ id: 'v2', model: 'لكزس', year: '2019' });
});
