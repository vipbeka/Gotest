import { act, fireEvent, screen } from 'expo-router/testing-library';

import { carSpots, places } from '@/data/seed';
import { moves, useOrders } from '@/store/orders';
import { jobs } from '@/status';
import type { OrderStatus } from '@/types';
import { be, choose, find, freshPhone, go, openAs, orders, photograph, place, press } from '../testing/app';

beforeEach(freshPhone);

const see = (text: string | RegExp) => expect(screen.getByText(text)).toBeOnTheScreen();
const seeNo = (text: string | RegExp) => expect(screen.queryByText(text)).toBeNull();
const type = (label: string, text: string) => fireEvent.changeText(screen.getByLabelText(label), text);

const photographAs = (employee: string, id: string) => {
  be('employee', employee);
  photograph(id);
};

/** The customer answers on their own phone. */
const answer = (id: string, decision: 'approved' | 'declined') =>
  act(async () => {
    be('customer', find(id).customerId);
    expect(useOrders.getState().move(id, decision)).toBeNull();
    be('employee', find(id).employeeId!);
  });

test('the button at every status is a move the employee may make, and is missing when there is none', () => {
  for (const status of Object.keys(moves) as OrderStatus[]) {
    const theirs = Object.entries(moves[status]).flatMap(([to, role]) => (role === 'employee' ? [to] : []));
    expect({ status, next: jobs[status].next?.to }).toEqual({ status, next: theirs[0] });
    expect(theirs.length).toBeLessThan(2);
  }
});

describe('the queue', () => {
  test('shows only orders that nobody has taken, and accepting one opens it', async () => {
    await openAs('employee', 'e1', '/employee/queue');
    see('فورد تورس');
    see('سطحة');
    see('قبل 6 دقائق');
    seeNo('هيونداي توسان');
    seeNo('مازدا 6');
    await press('خذ الطلب');
    expect(screen).toHavePathname('/employee/active');
    expect(find('1045')).toMatchObject({ status: 'assigned', employeeId: 'e1' });
    see('الطلب لك');
  });

  test('refuses a second order out loud and leaves it for someone else', async () => {
    await openAs('employee', 'e2', '/employee/queue');
    see('تقدر تاخذ منها بعد ما تخلّص اللي معك.');
    expect(screen.getByRole('button', { name: 'خذ الطلب' })).toBeDisabled();
    await press('خذ الطلب');
    expect(screen.getByRole('alert')).toHaveTextContent('معك طلب مفتوح. خلّصه أول، وبعدها خذ غيره.');
    expect(screen).toHavePathname('/employee/queue');
    expect(find('1045')).toMatchObject({ status: 'requested', employeeId: null });
  });

  test('opens again once the first order is closed', async () => {
    await openAs('employee', 'e2', '/employee/queue');
    await act(async () => place('1044', 'closed'));
    expect(screen.getByRole('button', { name: 'خذ الطلب' })).toBeEnabled();
    await press('خذ الطلب');
    expect(find('1045').employeeId).toBe('e2');
  });

  test('says so when there is nothing to take', async () => {
    await act(async () => place('1045', 'cancelled'));
    await openAs('employee', 'e1', '/employee/queue');
    see('كل الطلبات لها موظف.');
    see('ما فيه طلبات جديدة');
  });
});

/** Photographs the car, then types the code the customer reads out, all through the screens. */
const handOver = async (code: string, codeName: string, done: string) => {
  await press('وصلت للعميل');
  see('0 من 6');
  await press('افتح الكاميرا');
  for (const spot of carSpots) {
    see(spot);
    await press('صوّر');
  }
  see('6 من 6');
  await press(codeName);
  await type(codeName, code);
  await press(done);
};

describe('handing over', () => {
  test('the dots count, the camera follows the car round, and leaving keeps what was taken', async () => {
    await openAs('employee', 'e2', '/employee/active');
    await press('وصلت للعميل');
    see('باقي المقدمة');
    await press('افتح الكاميرا');
    for (let i = 1; i <= 4; i++) {
      see(`صورة ${i} من 6`);
      await press('صوّر');
    }
    // Two pills say رجوع now: the camera's own is the last one.
    await fireEvent.press(screen.getAllByRole('button', { name: 'رجوع' }).at(-1)!);
    see('باقي الجهة اليسرى');
    see('4 من 6');
    await press('رجوع');
    see('وصلت');
    await press('كمّل');
    see('4 من 6');
    expect(find('1044').photos).toHaveLength(4);
  });

  test('a wrong code blocks the step and says so', async () => {
    photographAs('e2', '1044');
    await openAs('employee', 'e2', '/employee/active');
    await press('رمز الاستلام');
    await type('رمز الاستلام', '528');
    await fireEvent.press(screen.getByRole('button', { name: 'استلمت السيارة' })); // at once, with no wait
    expect(screen.getByRole('alert')).toHaveTextContent('اكتب الرمز كامل، 4 أرقام.');
    await type('رمز الاستلام', '4826'); // the delivery code, too early
    await press('استلمت السيارة');
    expect(screen.getByRole('alert')).toHaveTextContent('الرمز غلط. خذه من العميل مرة ثانية.');
    expect(screen.getByLabelText('رمز الاستلام').props.value).toBe('');
    expect(find('1044').status).toBe('en_route_pickup');
    await type('رمز الاستلام', '٥٢٨١');
    expect(screen.queryByRole('alert')).toBeNull();
    await press('استلمت السيارة');
    see('السيارة معك');
    expect(find('1044').status).toBe('picked_up');
  });
});

describe('a whole job', () => {
  const start = async () => {
    await openAs('employee', 'e1', '/employee/queue');
    await press('خذ الطلب');
    await press('تحركت للعميل');
    await handOver('3907', 'رمز الاستلام', 'استلمت السيارة');
    await press('وصلت الورشة');
    await press('ابدأ الفحص');
    expect(screen).toHavePathname('/employee/inspection');
    await choose('checkbox', 'فحمات');
    await press('أرسل السعر للعميل');
    expect(screen).toHavePathname('/employee/active');
    see('ننتظر رد العميل');
    // Nothing to press until the customer answers, besides back, the call and the demo switch.
    expect(screen.getAllByRole('button')).toHaveLength(3);
  };
  const finish = async () => {
    await press('تحركت للعميل');
    await handOver('6152', 'رمز التسليم', 'سلّمت السيارة');
    await press('اقفل الطلب');
    see('خلص الطلب');
    expect(screen).toHavePathname('/employee/deliver');
    await press('ارجع للطلبات');
    expect(screen).toHavePathname('/employee/queue');
  };

  test('approved: repaired, returned and closed', async () => {
    await start();
    await answer('1045', 'approved');
    see('العميل وافق');
    await press('بدأت الإصلاح');
    await press('خلص الإصلاح');
    await finish();
    expect(find('1045').events.map(({ status }) => status)).toEqual([
      'requested', 'assigned', 'en_route_pickup', 'picked_up', 'at_workshop', 'inspecting', 'awaiting_approval',
      'approved', 'repairing', 'ready', 'returning', 'delivered', 'closed',
    ]);
  });

  test('declined: returned without a repair, for the trip and the check only', async () => {
    await start();
    await answer('1045', 'declined');
    see('العميل رفض السعر');
    see('180 ر.س');
    seeNo('بدأت الإصلاح');
    await press('جهّزتها');
    await finish();
    expect(find('1045').events.map(({ status }) => status)).not.toContain('repairing');
    expect(find('1045').repairTotal).toBe(0);
  });
});

describe('the inspection', () => {
  beforeEach(async () => {
    place('1042', 'inspecting', { inspection: undefined });
    await openAs('employee', 'e3', '/employee/inspection');
  });

  test('needs a line, a price on every line and a finding', async () => {
    await press('أرسل السعر للعميل');
    see('أضف بند واحد على الأقل.');
    await press('أضف بند ثاني');
    await type('البند 1', 'مساحات');
    seeNo('أضف بند واحد على الأقل.');
    await press('أرسل السعر للعميل');
    see('كل بند يحتاج اسم وسعر.');
    await type('سعر البند 1', '٦٠');
    await press('أرسل السعر للعميل');
    see('اكتب وش لقيت، عشان العميل يفهم السعر.');
    expect(find('1042').status).toBe('inspecting');
    await type('وش لقيت؟', 'المساحات منتهية.');
    await press('أرسل السعر للعميل');
    expect(find('1042')).toMatchObject({
      status: 'awaiting_approval',
      inspection: { summary: 'المساحات منتهية.', lineItems: [{ label: 'مساحات', amount: 60 }], total: 140 },
    });
  });

  test('a common repair fills in its price and finding, and takes both away again', async () => {
    await choose('checkbox', 'فحمات');
    await choose('checkbox', 'بطارية');
    see('610 ر.س');
    expect(screen.getByLabelText('وش لقيت؟').props.value).toMatch(/الفحمات.*البطارية/);
    await choose('checkbox', 'فحمات');
    see('430 ر.س');
    expect(screen.getByLabelText('وش لقيت؟').props.value).toBe('البطارية ضعيفة. ما تمسك الشحن، ولازم تتبدل.');
    await press('احذف البند 1');
    see('80 ر.س');
  });

  test('a photo of what was found goes to the customer with the price', async () => {
    await choose('checkbox', 'فحمات');
    await press('صوّر فحمات');
    await press('صوّر');
    expect(screen.queryByRole('button', { name: 'صوّر فحمات' })).toBeNull();
    await press('أرسل السعر للعميل');
    expect(find('1042').photos.filter(({ stage }) => stage === 'inspection').at(-1)).toMatchObject({ spot: 'فحمات' });
  });

  test('changed fees reach the customer, and a line left blank does not', async () => {
    await choose('checkbox', 'فحمات');
    await press('أضف بند ثاني');
    await type('النقل', '70');
    await type('الفحص', '');
    await press('أرسل السعر للعميل');
    expect(find('1042')).toMatchObject({
      transportFee: 70,
      inspectionFee: 0,
      inspection: { lineItems: [{ label: 'فحمات', amount: 180 }], total: 250 },
    });
  });
});

test('an address for the wrong step leads to the right one, and never to someone else’s order', async () => {
  await openAs('employee', 'e3', '/employee/deliver?order=1042');
  expect(screen).toHavePathname('/employee/active');
  await act(async () => be('employee', 'e1'));
  for (const page of ['active', 'inspection', 'deliver']) {
    await go(`/employee/${page}?order=1042`);
    expect(screen).toHavePathname('/employee/queue');
  }
});

test('an order the customer cancels tells the employee and frees them', async () => {
  await openAs('employee', 'e2', '/employee/active');
  await act(async () => place('1044', 'cancelled'));
  // The order is no longer open, so only its own address still shows it.
  await go('/employee/active?order=1044');
  see('العميل ألغى الطلب');
  await press('ارجع للطلبات');
  expect(screen.getByRole('button', { name: 'خذ الطلب' })).toBeEnabled();
});

test('a new request from a customer shows up in the queue', async () => {
  await openAs('employee', 'e1', '/employee/queue');
  await act(async () => {
    be('customer', 'c1');
    const { customers, request } = useOrders.getState();
    request({ vehicle: customers[0]!.vehicles[0]!, pickup: places[2], needsFlatbed: false, issueTags: ['زيت'] });
    be('employee', 'e1');
  });
  see('طلبين بدون موظف.');
  expect(orders()).toHaveLength(6);
  see('تويوتا كامري');
});
