import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Dialog } from '@/components/Dialog';
import { JourneyMap } from '@/components/JourneyMap';
import { PersonCard } from '@/components/PersonCard';
import { Screen } from '@/components/Screen';
import { StatusStrip } from '@/components/StatusStrip';
import { withOrder } from '@/components/withOrder';
import { employees } from '@/data/seed';
import { firstName } from '@/format';
import { arrival, customerView } from '@/status';
import { isOpen, moves, useOrders } from '@/store/orders';
import { space } from '@/theme';
import { useMinutesLeft } from '@/trip';
import type { Order } from '@/types';

/** The few things a customer can do next. Most of the time the answer is nothing, so nothing shows. */
function useNextSteps(order: Order) {
  const router = useRouter();
  const open = (screen: 'inspection' | 'handover') => () =>
    router.push({ pathname: `/customer/${screen}`, params: { order: order.id } });

  switch (order.status) {
    case 'assigned':
    case 'en_route_pickup':
      return <Button label="رمز الاستلام" onPress={open('handover')} />;
    case 'awaiting_approval':
      return <Button label="شف السعر" onPress={open('inspection')} />;
    case 'returning':
      return <Button label="رمز التسليم" onPress={open('handover')} />;
    case 'delivered':
    case 'closed':
    case 'cancelled':
      return <Button label="الرئيسية" onPress={() => router.dismissTo('/customer/home')} />;
    default: {
      const price = order.inspection && order.approval;
      if (!price && !order.photos.length) return null;
      return (
        <View style={styles.pair}>
          {price && (
            <View style={styles.half}>
              <Button kind="quiet" label="السعر" onPress={open('inspection')} />
            </View>
          )}
          {order.photos.length > 0 && (
            <View style={styles.half}>
              <Button kind="quiet" label="صور السيارة" onPress={open('handover')} />
            </View>
          )}
        </View>
      );
    }
  }
}

function Tracking({ order }: { order: Order }) {
  const router = useRouter();
  const move = useOrders((s) => s.move);
  const [cancelling, setCancelling] = useState(false);
  const employee = employees.find(({ id }) => id === order.employeeId);
  const view = customerView(order, firstName(employee));
  const arriving = arrival(order, useMinutesLeft(order));
  const canCancel = moves[order.status].cancelled === 'customer';
  const nextSteps = useNextSteps(order);

  return (
    <Screen
      ground="asphalt"
      title={view.title}
      subtitle={view.body}
      onBack={() => router.dismissTo('/customer/home')}
      corner={
        canCancel ? (
          <Pressable accessibilityRole="button" onPress={() => setCancelling(true)} style={styles.cancel}>
            <AppText variant="label" style={styles.underline}>
              ألغوا الطلب
            </AppText>
          </Pressable>
        ) : null
      }
      banner={
        order.status !== 'cancelled' && (
          <View style={styles.strip}>
            <StatusStrip at={view.at} />
          </View>
        )
      }
      hero={<JourneyMap order={order} />}
      sheet="white"
      footer={nextSteps}>
      {arriving && (
        <View accessible style={styles.arrival}>
          <View style={styles.where}>
            <AppText variant="subtitle">{arriving.title}</AppText>
            {arriving.address && <AppText variant="note">{arriving.address}</AppText>}
          </View>
          <AppText variant="title" style={styles.when}>
            {arriving.when}
          </AppText>
        </View>
      )}
      {!arriving && (
        <View>
          <AppText variant="subtitle">{order.vehicle.model}</AppText>
          <AppText variant="note">
            {order.vehicle.plate}، من {order.pickup.address}
          </AppText>
        </View>
      )}
      {employee && isOpen(order) && <PersonCard person={employee} note="الموظف اللي معه طلبك" />}
      {cancelling && canCancel && (
        <Dialog title="تلغي الطلب؟" onClose={() => setCancelling(false)}>
          <AppText>ما عليك أي مبلغ.</AppText>
          <Button label="لا، كمّلوا" onPress={() => setCancelling(false)} />
          <Button kind="quiet" label="إيه، ألغوه" onPress={() => move(order.id, 'cancelled')} />
        </Dialog>
      )}
    </Screen>
  );
}

export default withOrder(Tracking);

const styles = StyleSheet.create({
  strip: { paddingHorizontal: space.page, paddingBottom: 16 },
  arrival: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  where: { flexShrink: 1 },
  when: { flexShrink: 0 },
  pair: { flexDirection: 'row', gap: space.gap },
  half: { flex: 1 },
  cancel: { height: 46, justifyContent: 'center' },
  underline: { textDecorationLine: 'underline' },
});
