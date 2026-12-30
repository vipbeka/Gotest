import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Icon } from '@/components/brand/Icon';
import type { IconName } from '@/components/brand/icons';
import { Ground, raised, useGroundName } from '@/components/Ground';
import { issues } from '@/data/seed';
import type { Order } from '@/types';

/** What the customer said is wrong with the car, and whether it needs a flatbed. */
export function IssueTags({ order }: { order: Order }) {
  const on = useGroundName();
  const tags: { label: string; icon: IconName }[] = issues.filter(({ label }) => order.issueTags.includes(label));
  if (order.needsFlatbed) tags.push({ label: 'سطحة', icon: 'flatbed' });
  return (
    <View style={styles.row}>
      {tags.map(({ label, icon }) => (
        <Ground key={label} name={raised(on)} style={styles.tag}>
          <Icon name={icon} size={22} />
          <AppText variant="note">{label}</AppText>
        </Ground>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 36,
    paddingHorizontal: 12,
    borderRadius: 12,
  },
});
