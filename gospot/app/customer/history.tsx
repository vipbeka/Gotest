import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Empty } from '@/components/Empty';
import { Ground } from '@/components/Ground';
import { Screen } from '@/components/Screen';
import { date, money, ordersCount } from '@/format';
import { useMyOrders } from '@/store/mine';
import { amountDue, isOpen } from '@/store/orders';
import { radius } from '@/theme';
import type { Order } from '@/types';

function outcome({ status, approval }: Order): string {
  if (status === 'cancelled') return 'ألغيته';
  return approval?.decision === 'approved' ? 'أصلحناها' : 'رجعت بدون إصلاح';
}

function PastOrder({ order }: { order: Order }) {
  const router = useRouter();
  return (
    <Pressable
      accessibilityRole="button"
      // A cancelled order never got a price, so there is nothing more to open.
      disabled={!order.inspection}
      onPress={() => router.push({ pathname: '/customer/inspection', params: { order: order.id } })}
      style={({ pressed }) => pressed && styles.pressed}>
      <Ground name="white" style={styles.card}>
        <View style={styles.line}>
          <AppText variant="note">{date(order.closedAt ?? order.createdAt)}</AppText>
          <AppText variant="note">{outcome(order)}</AppText>
        </View>
        <View style={styles.line}>
          <AppText variant="subtitle" style={styles.shrink}>
            {order.vehicle.model}
          </AppText>
          <AppText variant="subtitle">{money(amountDue(order))}</AppText>
        </View>
        <AppText variant="note">{order.issueTags.join('، ')}</AppText>
      </Ground>
    </Pressable>
  );
}

export default function History() {
  const router = useRouter();
  const past = useMyOrders().filter((order) => !isOpen(order));
  return (
    <Screen
      ground="asphalt"
      title="طلباتك السابقة"
      subtitle={past.length ? ordersCount(past.length) : undefined}
      onBack={() => router.dismissTo('/customer/home')}>
      {past.map((order) => (
        <PastOrder key={order.id} order={order} />
      ))}
      {!past.length && (
        <Empty icon="history" title="ما عندك طلبات سابقة" body="أول طلب يخلص يطلع هنا." />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { gap: 6, padding: 18, borderRadius: radius.card },
  line: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  shrink: { flexShrink: 1 },
  pressed: { opacity: 0.85 },
});
