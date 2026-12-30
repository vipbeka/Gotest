import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';

import { Button } from '@/components/Button';
import { complete, ProfileFields, profileOf } from '@/components/ProfileFields';
import { Screen } from '@/components/Screen';
import { useCustomer } from '@/store/mine';
import { useOrders } from '@/store/orders';

/** Edits the name and the car given while signing in. */
export default function CustomerSetup() {
  const router = useRouter();
  const { car: asked } = useLocalSearchParams<{ car?: string }>();
  const customer = useCustomer();
  const saveCustomer = useOrders((s) => s.saveCustomer);
  const car = customer.vehicles.find(({ id }) => id === asked) ?? customer.vehicles[0]!;
  const saved = profileOf(customer, car);
  const [profile, setProfile] = useState(saved);
  const home = () => router.dismissTo('/customer/home');

  const save = () => {
    const details = complete(profile, saved);
    saveCustomer(customer.id, {
      name: details.name,
      phone: customer.phone,
      vehicle: { id: car.id, ...details.car },
    });
    home();
  };

  return (
    <Screen
      ground="asphalt"
      title="بياناتك وسيارتك"
      subtitle="غيّر اللي تبي، والباقي يبقى مثل ما هو."
      onBack={home}
      footer={<Button label="احفظ" sends onPress={save} />}>
      <ProfileFields
        value={profile}
        example={saved}
        onChange={(patch) => setProfile((old) => ({ ...old, ...patch }))}
      />
    </Screen>
  );
}
