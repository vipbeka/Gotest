import { useRouter } from 'expo-router';
import { useState } from 'react';

import { Button } from '@/components/Button';
import { FactRow } from '@/components/FactRow';
import { CodeStep, PhotoStep } from '@/components/HandoverSteps';
import { IssueTags } from '@/components/IssueTags';
import { JourneyMap } from '@/components/JourneyMap';
import { PersonCard } from '@/components/PersonCard';
import { Screen } from '@/components/Screen';
import { plateOf } from '@/format';
import { beforePickup, jobFact, jobs } from '@/status';
import { handovers, hasArrived, isOpen, useOrders } from '@/store/orders';
import { useMinutesLeft } from '@/trip';
import type { Order } from '@/types';

/** The order on the map, with the next thing to do and nothing else to press. */
function JobMap({ order, onArrive }: { order: Order; onArrive?: () => void }) {
  const router = useRouter();
  const move = useOrders((s) => s.move);
  const customer = useOrders((s) => s.customers.find(({ id }) => id === order.customerId)!);
  const fact = jobFact(order, useMinutesLeft(order));
  const { title, body, next } = jobs[order.status];
  const { model, color } = order.vehicle;
  const queue = () => router.dismissTo('/employee/queue');

  const action = () => {
    if (onArrive) return <Button label={hasArrived(order) ? 'كمّل' : 'وصلت للعميل'} onPress={onArrive} />;
    if (next) return <Button label={next.label} sends onPress={() => move(order.id, next.to)} />;
    return !isOpen(order) && <Button label="ارجع للطلبات" onPress={queue} />;
  };

  return (
    <Screen
      ground="yellow"
      title={title}
      subtitle={body}
      onBack={queue}
      corner={null}
      hero={<JourneyMap order={order} />}
      sheet="white"
      footer={action()}>
      <FactRow {...fact} />
      {isOpen(order) && (
        <PersonCard person={customer} note={`${model} ${color}، ${plateOf(order.vehicle)}`} />
      )}
      {beforePickup.includes(order.status) && <IssueTags order={order} />}
    </Screen>
  );
}

/** The map, and at each handover the two steps that come after it: the photos, then the code. */
export function JobScreen({ order }: { order: Order }) {
  const [step, setStep] = useState<'map' | 'photos' | 'code'>(() => (hasArrived(order) ? 'photos' : 'map'));
  const stage = handovers[order.status]?.stage;
  if (!stage) return <JobMap order={order} />;
  if (step === 'map') return <JobMap order={order} onArrive={() => setStep('photos')} />;
  if (step === 'code') return <CodeStep order={order} stage={stage} onBack={() => setStep('photos')} />;
  return (
    <PhotoStep order={order} stage={stage} onBack={() => setStep('map')} onDone={() => setStep('code')} />
  );
}
