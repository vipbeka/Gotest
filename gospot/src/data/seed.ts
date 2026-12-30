import type { CustomerProfile } from '@/types';

/** Fills whatever the presenter leaves blank at sign-in, so no screen ever shows an empty name or car. */
export const sampleCustomer: CustomerProfile = {
  name: 'سعود العتيبي',
  phone: '0512345678',
  vehicle: {
    model: 'تويوتا كامري',
    year: '2022',
    color: 'أبيض',
    plate: 'أ ب ج 1234',
  },
};

export const vehicleColors = ['أبيض', 'أسود', 'فضي', 'رمادي', 'أحمر', 'أزرق'] as const;
