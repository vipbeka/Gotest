import { useRouter } from 'expo-router';
import { StyleSheet, useWindowDimensions, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Ground } from '@/components/Ground';
import { PhotoStrip } from '@/components/PhotoStrip';
import { Screen } from '@/components/Screen';
import { withOrder } from '@/components/withOrder';
import type { Order, OrderStatus } from '@/types';

const beforePickup: OrderStatus[] = ['requested', 'assigned', 'en_route_pickup'];

/** The code as the one big dot on the screen (p.15). */
function BigCode({ code }: { code: string }) {
  const { width } = useWindowDimensions();
  const size = Math.min(280, width * 0.72);
  return (
    <View style={styles.stage}>
      <Ground name="yellow" style={[styles.dot, { width: size, height: size, borderRadius: size / 2 }]}>
        <AppText
          center
          maxFontSizeMultiplier={1}
          accessibilityLabel={`الرمز ${[...code].join(' ')}`}
          style={styles.code}>
          {code}
        </AppText>
      </Ground>
    </View>
  );
}

/** The code the customer gives the employee, once at pickup and once at delivery, and the photos. */
function Handover({ order }: { order: Order }) {
  const router = useRouter();
  const pickup = beforePickup.includes(order.status);
  const delivery = order.status === 'returning';
  const taken = (stage: 'pickup' | 'delivery') => order.photos.filter((photo) => photo.stage === stage);
  const [before, after] = [taken('pickup'), taken('delivery')];

  return (
    <Screen
      ground="asphalt"
      title={pickup ? 'رمز الاستلام' : delivery ? 'رمز التسليم' : 'صور السيارة'}
      subtitle={
        pickup || delivery
          ? 'أعطه الموظف بعد ما تشيّك عليها.'
          : `${order.vehicle.model}، ${order.vehicle.plate}`
      }
      onBack={() => router.back()}
      hero={
        (pickup || delivery) && <BigCode code={pickup ? order.pickupCode : order.deliveryCode} />
      }
      sheet="white">
      {delivery && !after.length && (
        <AppText>الموظف يصوّرها قبل يسلّمها لك، والصور تطلع هنا.</AppText>
      )}
      {after.length > 0 && <PhotoStrip title="وقت التسليم" photos={after} />}
      {before.length > 0 ? (
        <PhotoStrip title="وقت الاستلام" photos={before} />
      ) : (
        <AppText>الموظف يصوّرها قبل يتحرك، والصور تطلع هنا.</AppText>
      )}
    </Screen>
  );
}

export default withOrder(Handover);

const styles = StyleSheet.create({
  stage: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 20 },
  dot: { justifyContent: 'center' },
  code: { fontFamily: 'Rubik_800ExtraBold', fontSize: 80, lineHeight: 96, letterSpacing: 4 },
});
