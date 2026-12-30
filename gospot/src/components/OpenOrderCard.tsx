import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Ground } from '@/components/Ground';
import { roadShare } from '@/components/StatusStrip';
import { StepRoad } from '@/components/StepRoad';
import { plateOf } from '@/format';
import { stage } from '@/status';
import { radius } from '@/theme';
import type { Order } from '@/types';

interface OpenOrderCardProps {
  order: Order;
  title: string;
  body: string;
  action: string;
  onPress: () => void;
}

/** The order under way, at the top of either role's home. */
export function OpenOrderCard({ order, title, body, action, onPress }: OpenOrderCardProps) {
  return (
    <Ground name="asphalt" style={styles.card}>
      <View>
        <AppText variant="note" soft>
          {order.vehicle.model}، {plateOf(order.vehicle)}
        </AppText>
        <AppText variant="title">{title}</AppText>
        <AppText soft>{body}</AppText>
      </View>
      <StepRoad progress={roadShare(stage[order.status])} />
      <Button label={action} onPress={onPress} />
    </Ground>
  );
}

const styles = StyleSheet.create({
  card: { gap: 16, padding: 20, borderRadius: radius.card },
});
