export type Role = 'customer' | 'employee';

export interface Vehicle {
  /** Make and model, e.g. تويوتا كامري */
  model: string;
  year: string;
  color: string;
  /** Three letters then up to four digits, e.g. أ ب ج 1234 */
  plate: string;
}

export interface CustomerProfile {
  name: string;
  phone: string;
  vehicle: Vehicle;
}
