import { digitsOnly, spacePlateLetters, toWesternDigits } from '@/text';

test('numbers typed on an Arabic or a Persian keyboard become 0123', () => {
  expect(toWesternDigits('٠١٢٣٤٥٦٧٨٩')).toBe('0123456789');
  expect(toWesternDigits('۰۱۲۳۴۵۶۷۸۹')).toBe('0123456789');
  expect(toWesternDigits('شقة ١٢')).toBe('شقة 12');
});

test('a number field keeps digits only, up to its length', () => {
  expect(digitsOnly('٠٥٥ ١٢٣-٤٥٦٧', 10)).toBe('0551234567');
  expect(digitsOnly('+966 55 123 4567 89', 10)).toBe('9665512345');
  expect(digitsOnly('لا شي', 4)).toBe('');
});

test('plate letters stand apart, and there are never more than three', () => {
  expect(spacePlateLetters('أبج')).toBe('أ ب ج');
  expect(spacePlateLetters('أ ب ج')).toBe('أ ب ج');
  expect(spacePlateLetters('د-ر س ص 12 x')).toBe('د ر س');
  expect(spacePlateLetters('123')).toBe('');
});
