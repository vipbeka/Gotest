import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Car } from '@/components/brand/Car';
import { Here } from '@/components/brand/Here';
import { RoadNetwork } from '@/components/brand/RoadNetwork';
import { Button } from '@/components/Button';
import { Ground } from '@/components/Ground';
import { RowCard } from '@/components/RowCard';
import { Screen } from '@/components/Screen';
import { StepRoad } from '@/components/StepRoad';
import { roadShare } from '@/components/StatusStrip';
import { employees } from '@/data/seed';
import { firstName, ordersCount } from '@/format';
import { customerView } from '@/status';
import { useCustomer, useMyOrders } from '@/store/mine';
import { isOpen } from '@/store/orders';
import { radius } from '@/theme';
import type { Order } from '@/types';

const CAR = 42;

/** The customer on the road network, with a car close by. */
function Around() {
  const [{ width, height }, setSize] = useState({ width: 390, height: 240 });
  return (
    <View aria-hidden style={styles.around} onLayout={(e) => setSize(e.nativeEvent.layout)}>
      {/* It starts on a line of the grid, where every road is cut straight across. */}
      <RoadNetwork width={width} height={height} left={520 - width / 2} top={300} />
      <View>
        <Here />
      </View>
      <View style={[styles.nearby, { left: width / 2 - 120 - CAR / 2 }]}>
        <Car color="white" length={CAR} heading={90} />
      </View>
    </View>
  );
}

function OpenOrder({ order }: { order: Order }) {
  const router = useRouter();
  const employee = employees.find(({ id }) => id === order.employeeId);
  const { title, body, at } = customerView(order, firstName(employee));
  return (
    <Ground name="asphalt" style={styles.order}>
      <View>
        <AppText variant="note" soft>
          {order.vehicle.model}، {order.vehicle.plate}
        </AppText>
        <AppText variant="title">{title}</AppText>
        <AppText soft>{body}</AppText>
      </View>
      <StepRoad progress={roadShare(at)} />
      <Button
        label="تابع طلبك"
        onPress={() => router.push({ pathname: '/customer/tracking', params: { order: order.id } })}
      />
    </Ground>
  );
}

/** The open order if there is one, or the one thing to do when there is not. */
export default function CustomerHome() {
  const router = useRouter();
  const customer = useCustomer();
  const orders = useMyOrders();
  const open = orders.filter(isOpen);
  const past = orders.length - open.length;
  const freeCar = customer.vehicles.some(({ id }) => !open.some((order) => order.vehicle.id === id));
  const ask = () => router.push('/customer/request');

  return (
    <Screen
      ground="asphalt"
      title={`هلا ${firstName(customer)}`}
      subtitle={open.length ? 'هذا آخر خبر عن سيارتك.' : 'وش تحتاج سيارتك؟ نجيك لمكانك.'}
      hero={!open.length && <Around />}>
      {open.map((order) => (
        <OpenOrder key={order.id} order={order} />
      ))}
      {!open.length && <Button label="اطلب الاستلام" onPress={ask} />}
      {open.length > 0 && freeCar && (
        <Button kind="quiet" label="اطلب لسيارة ثانية" onPress={ask} />
      )}
      <View style={styles.cards}>
        {customer.vehicles.map(({ id, model, color, plate }) => (
          <RowCard
            key={id}
            icon="pickup-car"
            title={model}
            note={`${color}، ${plate}`}
            action="غيّرها"
            onPress={() => router.push({ pathname: '/customer/setup', params: { car: id } })}
          />
        ))}
        <RowCard
          icon="history"
          title="طلباتك السابقة"
          note={past ? ordersCount(past) : 'ما فيه شي للحين'}
          action="افتحها"
          onPress={() => router.push('/customer/history')}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  // The sheet's round corners sit over the network, so it runs on underneath them.
  around: {
    flexGrow: 1,
    minHeight: 230,
    marginBottom: -radius.sheet,
    paddingBottom: radius.sheet,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    direction: 'ltr',
  },
  // Half a grid step down from the top, where the network has a road running across.
  nearby: { position: 'absolute', top: 50 - CAR / 2 },
  order: { gap: 16, padding: 20, borderRadius: radius.card },
  cards: { gap: 10 },
});
