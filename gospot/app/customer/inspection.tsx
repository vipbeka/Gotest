import { Redirect, useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { JourneyMap } from '@/components/JourneyMap';
import { PhotoThumbs } from '@/components/PhotoStrip';
import { Receipt, Total } from '@/components/Receipt';
import { Screen } from '@/components/Screen';
import { withOrder } from '@/components/withOrder';
import { date, money, plateOf, time } from '@/format';
import { useOrders } from '@/store/orders';
import { colors, space } from '@/theme';
import type { Order } from '@/types';

const answers = {
  approved: 'وافقت على السعر',
  declined: 'رجّعناها بدون إصلاح',
} as const;

/** The price, and the one place where the customer decides. It is also the only coral in the app. */
function Price({ order }: { order: Order }) {
  const router = useRouter();
  const move = useOrders((s) => s.move);
  const { inspection, approval, vehicle } = order;
  if (!inspection) return <Redirect href="/customer/home" />;

  // The first sentence is the finding. The rest explains it.
  const [finding, ...rest] = inspection.summary.split(/(?<=\.)\s+/);
  const photos = order.photos.filter(({ stage }) => stage === 'inspection');
  const ifDeclined = money(inspection.transportFee + inspection.inspectionFee);

  return (
    <Screen
      ground="asphalt"
      title={approval ? answers[approval.decision] : 'وقفنا عندك.'}
      subtitle={approval ? `${date(approval.at)}، ${time(approval.at)}` : `${vehicle.model}، ${plateOf(vehicle)}`}
      onBack={() => router.back()}
      corner={approval ? undefined : null}
      hero={
        <View style={styles.price}>
          <View style={styles.found}>
            <View style={styles.words}>
              <AppText variant="subtitle">{finding!.replace(/\.$/, '')}</AppText>
              {rest.length > 0 && <AppText soft>{rest.join(' ')}</AppText>}
              {photos.length > 0 && <PhotoThumbs photos={photos} />}
            </View>
            {!approval && <JourneyMap order={order} style={styles.map} />}
          </View>
          <Receipt order={order} />
          {approval && (
            <View style={styles.sum}>
              <Total order={order} />
            </View>
          )}
        </View>
      }
      sheet="coral"
      footer={
        !approval && (
          <>
            {/* In the panel, so the sum is in view on any phone before anyone answers. */}
            <Total order={order} />
            <AppText>لو رفضت، تدفع النقل والفحص بس: {ifDeclined}.</AppText>
            <Button label="أصلحوها" sends onPress={() => move(order.id, 'approved')} />
            <Button kind="quiet" label="لا، رجعوها" sends onPress={() => move(order.id, 'declined')} />
          </>
        )
      }
    />
  );
}

export default withOrder(Price);

const styles = StyleSheet.create({
  price: { flexGrow: 1, gap: 16, paddingHorizontal: space.page, paddingBottom: 24 },
  found: { flexDirection: 'row', gap: 16 },
  words: { flex: 1, gap: 4 },
  map: { flexGrow: 0, width: 116, minHeight: 170 },
  sum: { paddingTop: 14, borderTopWidth: 2, borderColor: colors.white },
});
