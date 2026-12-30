import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Car } from '@/components/brand/Car';
import { Here } from '@/components/brand/Here';
import { RoadNetwork } from '@/components/brand/RoadNetwork';
import { Button } from '@/components/Button';
import { LeftToRight } from '@/components/LeftToRight';
import { OpenOrderCard } from '@/components/OpenOrderCard';
import { RowCard } from '@/components/RowCard';
import { Screen } from '@/components/Screen';
import { employees } from '@/data/seed';
import { firstName, ordersCount, plateOf } from '@/format';
import { customerView } from '@/status';
import { useCustomer, useMyOrders } from '@/store/mine';
import { isOpen } from '@/store/orders';
import { radius } from '@/theme';

const CAR = 42;

/** The customer on the road network, with a car close by. */
function Around() {
  const [{ width, height }, setSize] = useState({ width: 390, height: 240 });
  return (
    <LeftToRight aria-hidden style={styles.around} onLayout={(e) => setSize(e.nativeEvent.layout)}>
      {/* It starts on a line of the grid, where every road is cut straight across. */}
      <RoadNetwork width={width} height={height} left={520 - width / 2} top={300} />
      <View>
        <Here />
      </View>
      <View style={[styles.nearby, { left: width / 2 - 120 - CAR / 2 }]}>
        <Car color="white" length={CAR} heading={90} />
      </View>
    </LeftToRight>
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
        <OpenOrderCard
          key={order.id}
          order={order}
          {...customerView(order, firstName(employees.find(({ id }) => id === order.employeeId)))}
          action="تابع طلبك"
          onPress={() => router.push({ pathname: '/customer/tracking', params: { order: order.id } })}
        />
      ))}
      {!open.length && <Button label="اطلب الاستلام" onPress={ask} />}
      {open.length > 0 && freeCar && (
        <Button kind="quiet" label="اطلب لسيارة ثانية" onPress={ask} />
      )}
      <View style={styles.cards}>
        {customer.vehicles.map((car) => (
          <RowCard
            key={car.id}
            icon="pickup-car"
            title={car.model}
            note={`${car.color}، ${plateOf(car)}`}
            action="غيّرها"
            onPress={() => router.push({ pathname: '/customer/setup', params: { car: car.id } })}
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
  },
  // Half a grid step down from the top, where the network has a road running across.
  nearby: { position: 'absolute', top: 50 - CAR / 2 },
  cards: { gap: 10 },
});
