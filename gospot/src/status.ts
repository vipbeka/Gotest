import { workshop } from '@/data/seed';
import { minutes, money, plateOf } from '@/format';
import { amountDue, hasArrived } from '@/store/orders';
import type { Order, OrderStatus } from '@/types';

export const steps = ['اطلب الاستلام', 'في الطريق', 'ينتظر قرارك', 'خلصت'] as const;

/** Where an order stands along the four steps, from 0 to 3. In between means on the way there. */
export const stage: Record<OrderStatus, number> = {
  requested: 0,
  assigned: 0.4,
  en_route_pickup: 1,
  picked_up: 1.25,
  at_workshop: 1.5,
  inspecting: 1.75,
  awaiting_approval: 2,
  approved: 2.2,
  repairing: 2.4,
  ready: 2.6,
  declined: 2.2,
  ready_for_return: 2.6,
  returning: 2.8,
  delivered: 3,
  closed: 3,
  cancelled: 0,
};

/** The car is still with the customer, and waiting for someone. */
export const beforePickup: OrderStatus[] = ['requested', 'assigned', 'en_route_pickup'];

/** What the customer reads at every status, in the book's voice: short, clear, the main thing first. */
export function customerView(order: Order, employee: string): { title: string; body: string } {
  const repaired = order.approval?.decision === 'approved';
  const arrived = hasArrived(order);
  switch (order.status) {
    case 'requested':
      return { title: 'ندوّر لك موظف', body: 'أول ما ياخذ طلبك أحد نعلّمك.' };
    case 'assigned':
      return { title: 'لقينا لك موظف', body: `${employee} بيطلع لك بعد شوي.` };
    case 'en_route_pickup':
      return arrived
        ? { title: 'وصلنا عندك', body: `${employee} يصوّر السيارة قبل يتحرك.` }
        : { title: 'جايينك', body: `${employee} في الطريق لك.` };
    case 'picked_up':
      return { title: 'سيارتك معنا', body: 'وهي في الطريق للورشة.' };
    case 'at_workshop':
      return { title: 'سيارتك وصلت الورشة', body: 'بنبدأ الفحص بعد شوي.' };
    case 'inspecting':
      return { title: 'نفحصها الحين', body: 'السعر يوصلك أول ما نخلص.' };
    case 'awaiting_approval':
      return { title: 'وقفنا عندك', body: 'ما نبدأ إلا بموافقتك.' };
    case 'approved':
      return { title: 'وصلنا ردك', body: 'بنبدأ الإصلاح الحين.' };
    case 'repairing':
      return { title: 'نصلّحها الحين', body: 'نعلّمك أول ما تخلص.' };
    case 'declined':
      return { title: 'وصلنا ردك', body: 'ما بنصلّحها، وبنجهّزها ترجع لك.' };
    case 'ready':
      return { title: 'خلص الإصلاح', body: 'بتطلع من الورشة بعد شوي.' };
    case 'ready_for_return':
      return { title: 'جاهزة ترجع لك', body: 'بتطلع من الورشة بعد شوي.' };
    case 'returning':
      if (arrived) return { title: 'سيارتك عند الباب', body: 'شيّك عليها، وأعط الموظف الرمز.' };
      return {
        title: 'راجعة لك',
        body: repaired ? 'خلصت الصيانة، وهي في الطريق.' : 'بدون إصلاح مثل ما طلبت، وهي في الطريق.',
      };
    case 'delivered':
    case 'closed':
      return { title: 'سيارتك معك', body: 'خلصنا، ونشوفك على خير.' };
    case 'cancelled':
      return { title: 'ألغينا الطلب', body: 'ما عليك أي مبلغ.' };
  }
}

interface Job {
  title: string;
  body: string;
  /** The one thing to do next, and the status it leads to. Without it, the next move is not theirs. */
  next?: { label: string; to: OrderStatus };
}

/** What the employee reads at every status. The order itself says which screen it is on. */
export const jobs: Record<OrderStatus, Job> = {
  requested: { title: 'طلب جديد', body: 'ما أخذه أحد للحين.', next: { label: 'خذ الطلب', to: 'assigned' } },
  assigned: {
    title: 'الطلب لك',
    body: 'العميل ينتظرك.',
    next: { label: 'تحركت للعميل', to: 'en_route_pickup' },
  },
  en_route_pickup: {
    title: 'في الطريق للعميل',
    body: 'صوّر السيارة قبل تتحرك، وخذ منه الرمز.',
    next: { label: 'استلمت السيارة', to: 'picked_up' },
  },
  picked_up: {
    title: 'السيارة معك',
    body: 'ودّها للورشة.',
    next: { label: 'وصلت الورشة', to: 'at_workshop' },
  },
  at_workshop: {
    title: 'السيارة في الورشة',
    body: 'افحصها، وبعدها حدد السعر.',
    next: { label: 'ابدأ الفحص', to: 'inspecting' },
  },
  inspecting: {
    title: 'وش لقيت فيها؟',
    body: 'العميل يشوف كل بند وسعره.',
    next: { label: 'أرسل السعر للعميل', to: 'awaiting_approval' },
  },
  awaiting_approval: { title: 'ننتظر رد العميل', body: 'لا تصلّح شي قبل ما يوافق على السعر.' },
  approved: {
    title: 'العميل وافق',
    body: 'تقدر تبدأ الإصلاح الحين.',
    next: { label: 'بدأت الإصلاح', to: 'repairing' },
  },
  repairing: {
    title: 'تصلّحها الحين',
    body: 'أول ما تخلص علّم العميل.',
    next: { label: 'خلص الإصلاح', to: 'ready' },
  },
  ready: {
    title: 'جاهزة ترجع للعميل',
    body: 'خلص إصلاحها، وباقي توصلها.',
    next: { label: 'تحركت للعميل', to: 'returning' },
  },
  declined: {
    title: 'العميل رفض السعر',
    body: 'لا تصلّح شي، وجهّزها ترجع له.',
    next: { label: 'جهّزتها', to: 'ready_for_return' },
  },
  ready_for_return: {
    title: 'جاهزة ترجع للعميل',
    body: 'بدون إصلاح مثل ما طلب.',
    next: { label: 'تحركت للعميل', to: 'returning' },
  },
  returning: {
    title: 'في الطريق للعميل',
    body: 'صوّرها قبل تسلّمها، وخذ منه الرمز.',
    next: { label: 'سلّمت السيارة', to: 'delivered' },
  },
  delivered: { title: 'سلّمت السيارة', body: 'باقي تقفل الطلب.', next: { label: 'اقفل الطلب', to: 'closed' } },
  closed: { title: 'خلص الطلب', body: 'يعطيك العافية. تقدر تاخذ طلب جديد.' },
  cancelled: { title: 'العميل ألغى الطلب', body: 'تقدر تاخذ طلب جديد.' },
};

export type JobScreenName = 'active' | 'inspection' | 'deliver';

/** Which of the employee's screens an order belongs on. When it moves, the screen follows. */
export function screenFor(status: OrderStatus): JobScreenName {
  if (status === 'inspecting') return 'inspection';
  const goingBack: OrderStatus[] = ['ready', 'ready_for_return', 'returning', 'delivered', 'closed'];
  return goingBack.includes(status) ? 'deliver' : 'active';
}

/** The last two minutes are not worth counting, and at zero they are there. */
const say = (left: number, away: string, close: string, there = close) =>
  left > 2 ? away : left > 0 ? close : there;
const eta = (left: number) => (left > 2 ? minutes(left) : left > 0 ? 'قريب' : undefined);

/** The one fact an employee needs at every status: where to go, what to repair or what is owed. */
export function jobFact(order: Order, minutesLeft: number | null): Fact {
  const { status, pickup, returnPoint, inspection, approval } = order;
  if (minutesLeft !== null) {
    const to = status === 'picked_up' ? workshop : status === 'returning' ? returnPoint : pickup;
    return {
      title: say(minutesLeft, 'توصل بعد', 'قربت توصل', 'وصلت'),
      note: to.address,
      value: eta(minutesLeft),
    };
  }
  switch (status) {
    case 'at_workshop':
      return { title: 'اللي قاله العميل', note: order.issueTags.join('، ') };
    case 'awaiting_approval':
      return { title: 'السعر اللي أرسلته', value: money(inspection!.total) };
    case 'approved':
    case 'repairing':
      return {
        title: 'المطلوب إصلاحه',
        note: inspection!.lineItems.map(({ label }) => label).join('، '),
        value: money(order.repairTotal),
      };
    case 'ready':
    case 'ready_for_return':
      return { title: 'مكان التسليم', note: returnPoint.address };
    case 'declined':
    case 'delivered':
    case 'closed':
      return {
        title: 'اللي على العميل',
        note: approval?.decision === 'approved' ? 'الإصلاح والنقل والفحص' : 'النقل والفحص بس',
        value: money(amountDue(order)),
      };
    case 'cancelled':
      return { title: order.vehicle.model, note: plateOf(order.vehicle) };
    default:
      return { title: 'مكان الاستلام', note: pickup.address };
  }
}

/** One line of the sheet under a map: what it is, more about it, and the number that matters. */
export interface Fact {
  title: string;
  note?: string;
  value?: string;
}

/** Who or what is arriving at the customer, and when. Null while nothing is on the road. */
export function arrival({ status, pickup, returnPoint }: Order, minutesLeft: number | null): Fact | null {
  if (minutesLeft === null) return null;
  const value = eta(minutesLeft);
  if (status === 'picked_up') {
    return { title: say(minutesLeft, 'توصل الورشة بعد', 'سيارتك قريبة من الورشة'), value };
  }
  if (status === 'returning') {
    return {
      title: say(minutesLeft, 'توصلك بعد', 'سيارتك قريبة منك', 'سيارتك عندك'),
      note: returnPoint.address,
      value,
    };
  }
  return {
    title: say(minutesLeft, 'يوصلك بعد', 'الموظف قريب منك', 'الموظف عندك'),
    note: pickup.address,
    value,
  };
}
