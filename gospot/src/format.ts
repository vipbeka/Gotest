import type { Moment, Person, Vehicle } from '@/types';

const MINUTE = 60_000;

/** Arabic nouns change with the count: دقيقة، دقيقتين، 3 دقائق، 12 دقيقة. */
function count(n: number, [one, two, few, many]: [string, string, string, string]): string {
  if (n === 1) return one;
  if (n === 2) return two;
  return `${n} ${n % 100 >= 3 && n % 100 <= 10 ? few : many}`;
}

export const minutes = (n: number) => count(n, ['دقيقة', 'دقيقتين', 'دقائق', 'دقيقة']);
/** The word alone, for under a large number: 3 دقائق، 12 دقيقة. */
export const minuteWord = (n: number) => minutes(n).replace(/^\d+ /, '');
export const photosCount = (n: number) => count(n, ['صورة وحدة', 'صورتين', 'صور', 'صورة']);
export const ordersCount = (n: number) => count(n, ['طلب واحد', 'طلبين', 'طلبات', 'طلب']);

/** The first name, or nothing while nobody has the order yet. */
export const firstName = (person?: Person) => person?.name.split(' ')[0] ?? '';

/** People read a plate as one thing, so it never breaks across two lines. */
export const plateOf = ({ plate }: Vehicle) => plate.replace(/ /g, '\u00A0');

export const money = (amount: number) => `${String(amount).replace(/\B(?=(\d{3})+$)/g, ',')} ر.س`;

const months = [
  'يناير',
  'فبراير',
  'مارس',
  'أبريل',
  'مايو',
  'يونيو',
  'يوليو',
  'أغسطس',
  'سبتمبر',
  'أكتوبر',
  'نوفمبر',
  'ديسمبر',
] as const;

/** 7 ديسمبر 2026 */
export function date(at: Moment): string {
  const day = new Date(at);
  return `${day.getDate()} ${months[day.getMonth()]} ${day.getFullYear()}`;
}

/** 3:05 م */
export function time(at: Moment): string {
  const moment = new Date(at);
  const hour = moment.getHours();
  return `${hour % 12 || 12}:${String(moment.getMinutes()).padStart(2, '0')} ${hour < 12 ? 'ص' : 'م'}`;
}

/** How long ago, in the largest unit that fits. */
export function ago(at: Moment, now = Date.now()): string {
  const passed = Math.floor((now - at) / MINUTE);
  if (passed < 1) return 'الحين';
  if (passed < 60) return `قبل ${minutes(passed)}`;
  const hours = Math.floor(passed / 60);
  if (hours < 24) return `قبل ${count(hours, ['ساعة', 'ساعتين', 'ساعات', 'ساعة'])}`;
  return `قبل ${count(Math.floor(hours / 24), ['يوم', 'يومين', 'أيام', 'يوم'])}`;
}
