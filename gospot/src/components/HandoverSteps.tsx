import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Camera } from '@/components/Camera';
import { CodeInput } from '@/components/CodeInput';
import { FieldGroup } from '@/components/Field';
import { Refusal } from '@/components/Refusal';
import { Screen } from '@/components/Screen';
import { Walkaround } from '@/components/Walkaround';
import { carSpots } from '@/data/seed';
import { jobs } from '@/status';
import { sidesLeft, useOrders } from '@/store/orders';
import type { Order } from '@/types';

const words = {
  pickup: { photos: 'صوّرها قبل تتحرك', code: 'رمز الاستلام' },
  delivery: { photos: 'صوّرها قبل تسلّمها', code: 'رمز التسليم' },
} as const;

/** What to say is left while the next photo is still to be taken, in the order of `carSpots`. */
const nextSide = ['المقدمة', 'الجهة اليمنى', 'الجهة اليمنى', 'الخلف', 'الجهة اليسرى', 'الجهة اليسرى'] as const;

interface StepProps {
  order: Order;
  stage: 'pickup' | 'delivery';
  onBack: () => void;
}

/** Six photos, one from every side, before the car changes hands. */
export function PhotoStep({ order, stage, onBack, onDone }: StepProps & { onDone: () => void }) {
  const takePhoto = useOrders((s) => s.takePhoto);
  const [shooting, setShooting] = useState(false);
  const left = sidesLeft(order);
  const taken = carSpots.length - left.length;
  const [next] = left;

  return (
    <Screen
      ground="yellow"
      title={words[stage].photos}
      subtitle="لف حولها، والنقط تعلّم لك."
      onBack={onBack}
      hero={<Walkaround left={left} />}
      sheet="yellow"
      footer={
        <>
          <View accessible style={styles.count}>
            <AppText variant="subtitle">
              {next ? `باقي ${nextSide[carSpots.indexOf(next)]}` : 'خلصت الصور'}
            </AppText>
            <AppText variant="subtitle">
              {taken} من {carSpots.length}
            </AppText>
          </View>
          <Button
            label={next ? 'افتح الكاميرا' : words[stage].code}
            onPress={next ? () => setShooting(true) : onDone}
          />
          {shooting && next && (
            <Camera
              spot={next}
              count={`صورة ${taken + 1} من ${carSpots.length}`}
              onShoot={() => takePhoto(order.id, next)}
              onClose={() => setShooting(false)}
            />
          )}
        </>
      }
    />
  );
}

/** The four digits the customer reads out. The store compares them, and nothing moves until they match. */
export function CodeStep({ order, stage, onBack }: StepProps) {
  const move = useOrders((s) => s.move);
  const [code, setCode] = useState('');
  const [refusal, setRefusal] = useState<string | null>(null);
  const { label, to } = jobs[order.status].next!;

  const handOver = () => {
    const refused = move(order.id, to, { code });
    setRefusal(refused);
    if (refused) setCode('');
  };

  return (
    <Screen
      ground="yellow"
      title={words[stage].code}
      subtitle="خذه من العميل بعد ما يشيّك على السيارة."
      onBack={onBack}
      footer={
        <>
          <Refusal reason={refusal} />
          <Button label={label} sends={code.length === 4} onPress={handOver} />
        </>
      }>
      <FieldGroup label="اكتب الرمز">
        <CodeInput
          label={words[stage].code}
          value={code}
          onChange={(text) => {
            setCode(text);
            setRefusal(null);
          }}
          autoFocus
        />
      </FieldGroup>
    </Screen>
  );
}

const styles = StyleSheet.create({
  count: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
});
