/** Saudi phones often type ٠١٢٣. The app only ever shows, stores and compares 0123. */
export function toWesternDigits(text: string): string {
  return text
    .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[\u06F0-\u06F9]/g, (d) => String(d.charCodeAt(0) - 0x06f0));
}

export function digitsOnly(text: string, max: number): string {
  return toWesternDigits(text).replace(/\D/g, '').slice(0, max);
}

/** Plate letters are read one by one, so they never join: أبج becomes أ ب ج. */
export function spacePlateLetters(text: string): string {
  const letters = text.replace(/[^\u0621-\u063A\u0641-\u064A]/g, '');
  return Array.from(letters).slice(0, 3).join(' ');
}
