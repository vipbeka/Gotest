import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Empty } from '@/components/Empty';
import { Ground } from '@/components/Ground';
import { IssueTags } from '@/components/IssueTags';
import { Lane } from '@/components/Lane';
import { OpenOrderCard } from '@/components/OpenOrderCard';
import { Refusal } from '@/components/Refusal';
import { Screen } from '@/components/Screen';
import { employees } from '@/data/seed';
import { ago, firstName, ordersCount } from '@/format';
import { jobs, screenFor } from '@/status';
import { useMyOrders } from '@/store/mine';
import { isOpen, useOrders } from '@/store/orders';
import { useSession } from '@/store/session';
import { radius, space } from '@/theme';
import { useNow } from '@/trip';
import type { Order } from '@/types';

function NewOrder({ order, blocked }: { order: Order; blocked: boolean }) {
  const router = useRouter();
  const move = useOrders((s) => s.move);
  const [refusal, setRefusal] = useState<string | null>(null);
  const now = useNow(30_000);

  const accept = () => {
    const refused = move(order.id, 'assigned');
    setRefusal(refused);
    if (!refused) router.push({ pathname: '/employee/active', params: { order: order.id } });
  };

  return (
    <Ground name="white" style={styles.card}>
      <View>
        <View style={styles.line}>
          <AppText variant="subtitle" style={styles.shrink}>
            {order.vehicle.model}
          </AppText>
          <AppText variant="note">{ago(order.createdAt, now)}</AppText>
        </View>
        <AppText variant="note">{order.pickup.address}</AppText>
      </View>
      <IssueTags order={order} />
      {blocked && <Refusal reason={refusal} />}
      <Button label="خذ الطلب" blocked={blocked} sends={!blocked} onPress={accept} />
    </Ground>
  );
}

/** The employee's own open order if they have one, then every order that nobody has taken. */
export default function EmployeeQueue() {
  const router = useRouter();
  const employeeId = useSession((s) => s.employeeId);
  const me = employees.find(({ id }) => id === employeeId);
  const mine = useMyOrders().find(isOpen);
  const waiting = useOrders((s) => s.orders).filter(({ status }) => status === 'requested');
  const nothingNew = mine ? 'ما فيه طلبات جديدة الحين.' : 'كل الطلبات لها موظف.';

  return (
    <Screen
      ground="yellow"
      title={`هلا ${firstName(me)}`}
      subtitle={waiting.length ? `${ordersCount(waiting.length)} بدون موظف.` : nothingNew}
      banner={<Lane />}>
      {mine && (
        <OpenOrderCard
          order={mine}
          title={jobs[mine.status].title}
          body={jobs[mine.status].body}
          action="كمّل الطلب"
          onPress={() =>
            router.push({ pathname: `/employee/${screenFor(mine.status)}`, params: { order: mine.id } })
          }
        />
      )}
      {waiting.length > 0 && (
        <View style={styles.group}>
          {mine && (
            <View>
              <AppText variant="subtitle">طلبات جديدة</AppText>
              <AppText variant="note">تقدر تاخذ منها بعد ما تخلّص اللي معك.</AppText>
            </View>
          )}
          {waiting.map((order) => (
            <NewOrder key={order.id} order={order} blocked={!!mine} />
          ))}
        </View>
      )}
      {!waiting.length && !mine && (
        <Empty icon="pickup-car" title="ما فيه طلبات جديدة" body="أول ما يطلب أحد يطلع لك هنا." />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  group: { gap: space.gap },
  card: { gap: 14, padding: 18, borderRadius: radius.card },
  line: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  shrink: { flexShrink: 1 },
});
