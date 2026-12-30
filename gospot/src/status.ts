import { minutes } from '@/format';
import type { Order } from '@/types';

export const steps = ['اطلب الاستلام', 'في الطريق', 'ينتظر قرارك', 'خلصت'] as const;

interface View {
  title: string;
  body: string;
  /** Where the order stands along the four steps, from 0 to 3. In between means on the way there. */
  at: number;
}

/** What the customer reads at every status, in the book's voice: short, clear, the main thing first. */
export function customerView(order: Order, employee: string): View {
  const repaired = order.approval?.decision === 'approved';
  switch (order.status) {
    case 'requested':
      return { title: 'ندوّر لك موظف', body: 'أول ما ياخذ طلبك أحد نعلّمك.', at: 0 };
    case 'assigned':
      return { title: 'لقينا لك موظف', body: `${employee} بيطلع لك بعد شوي.`, at: 0.4 };
    case 'en_route_pickup':
      return { title: 'جايينك', body: `${employee} في الطريق لك.`, at: 1 };
    case 'picked_up':
      return { title: 'سيارتك معنا', body: 'وهي في الطريق للورشة.', at: 1.25 };
    case 'at_workshop':
      return { title: 'سيارتك وصلت الورشة', body: 'بنبدأ الفحص بعد شوي.', at: 1.5 };
    case 'inspecting':
      return { title: 'نفحصها الحين', body: 'السعر يوصلك أول ما نخلص.', at: 1.75 };
    case 'awaiting_approval':
      return { title: 'وقفنا عندك', body: 'ما نبدأ إلا بموافقتك.', at: 2 };
    case 'approved':
      return { title: 'وصلنا ردك', body: 'بنبدأ الإصلاح الحين.', at: 2.2 };
    case 'repairing':
      return { title: 'نصلّحها الحين', body: 'نعلّمك أول ما تخلص.', at: 2.4 };
    case 'declined':
      return { title: 'وصلنا ردك', body: 'ما بنصلّحها، وبنجهّزها ترجع لك.', at: 2.2 };
    case 'ready':
      return { title: 'خلص الإصلاح', body: 'بتطلع من الورشة بعد شوي.', at: 2.6 };
    case 'ready_for_return':
      return { title: 'جاهزة ترجع لك', body: 'بتطلع من الورشة بعد شوي.', at: 2.6 };
    case 'returning':
      return {
        title: 'راجعة لك',
        body: repaired ? 'خلصت الصيانة، وهي في الطريق.' : 'بدون إصلاح مثل ما طلبت، وهي في الطريق.',
        at: 2.8,
      };
    case 'delivered':
    case 'closed':
      return { title: 'سيارتك عند الباب', body: 'خلصنا، ونشوفك على خير.', at: 3 };
    case 'cancelled':
      return { title: 'ألغينا الطلب', body: 'ما عليك أي مبلغ.', at: 0 };
  }
}

/** Who or what is arriving, and when. Null while nothing is on the road. */
export function arrival({ status, pickup, returnPoint }: Order, minutesLeft: number | null) {
  if (minutesLeft === null) return null;
  const near = minutesLeft <= 2;
  const when = near ? 'قريب' : minutes(minutesLeft);
  if (status === 'picked_up') {
    return { title: near ? 'سيارتك قريبة من الورشة' : 'توصل الورشة بعد', when, address: null };
  }
  if (status === 'returning') {
    return { title: near ? 'سيارتك قريبة منك' : 'توصلك بعد', when, address: returnPoint.address };
  }
  return { title: near ? 'الموظف قريب منك' : 'يوصلك بعد', when, address: pickup.address };
}
