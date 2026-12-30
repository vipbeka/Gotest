import { useRouter } from 'expo-router';

import { Button } from '@/components/Button';
import { FactRow } from '@/components/FactRow';
import { IssueTags } from '@/components/IssueTags';
import { JourneyMap } from '@/components/JourneyMap';
import { PersonCard } from '@/components/PersonCard';
import { Screen } from '@/components/Screen';
import { plateOf } from '@/format';
import { beforePickup, jobFact, jobs } from '@/status';
import { isOpen, useOrders } from '@/store/orders';
import { useMinutesLeft } from '@/trip';
import type { Order } from '@/types';

/** The employee's order on the map, with the next thing to do and nothing else to press. */
export function JobScreen({ order }: { order: Order }) {
  const router = useRouter();
  const move = useOrders((s) => s.move);
  const customer = useOrders((s) => s.customers.find(({ id }) => id === order.customerId)!);
  const fact = jobFact(order, useMinutesLeft(order));
  const { title, body, next } = jobs[order.status];
  const { model, color } = order.vehicle;
  const queue = () => router.dismissTo('/employee/queue');

  return (
    <Screen
      ground="yellow"
      title={title}
      subtitle={body}
      onBack={queue}
      corner={null}
      hero={<JourneyMap order={order} />}
      sheet="white"
      footer={
        next ? (
          <Button label={next.label} onPress={() => move(order.id, next.to)} />
        ) : (
          !isOpen(order) && <Button label="ارجع للطلبات" onPress={queue} />
        )
      }>
      <FactRow {...fact} />
      {isOpen(order) && (
        <PersonCard person={customer} note={`${model} ${color}، ${plateOf(order.vehicle)}`} />
      )}
      {beforePickup.includes(order.status) && <IssueTags order={order} />}
    </Screen>
  );
}
