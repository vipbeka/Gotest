import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { useGround } from '@/components/Ground';
import { money } from '@/format';
import { amountDue } from '@/store/orders';
import { fonts } from '@/theme';
import type { Order } from '@/types';

/** What it comes to: the full price, or only what is still owed after a refusal. */
export function Total({ order }: { order: Order }) {
  const declined = order.approval?.decision === 'declined';
  return (
    <View accessible style={styles.total}>
      <AppText variant="subtitle">{declined ? 'اللي عليك' : 'المجموع'}</AppText>
      <AppText variant="hero">{money(declined ? amountDue(order) : order.inspection!.total)}</AppText>
    </View>
  );
}

/** The price line by line. Once declined, the repair is crossed out. */
export function Receipt({ order }: { order: Order }) {
  const ground = useGround();
  const { lineItems, transportFee, inspectionFee } = order.inspection!;
  const declined = order.approval?.decision === 'declined';
  const rows = [
    ...lineItems.map((item) => ({ ...item, dropped: declined })),
    { label: 'النقل', amount: transportFee, dropped: false },
    { label: 'الفحص', amount: inspectionFee, dropped: false },
  ];
  return (
    <View>
      {rows.map(({ label, amount, dropped }, i) => (
        <View
          key={i}
          accessible
          accessibilityLabel={`${label}، ${money(amount)}${dropped ? '، ما ينحسب' : ''}`}
          style={[styles.row, i > 0 && { borderTopWidth: 2, borderColor: ground.line }]}>
          <AppText style={[styles.label, dropped && styles.dropped]}>{label}</AppText>
          <AppText style={[styles.amount, dropped && styles.dropped]}>{money(amount)}</AppText>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 16, paddingVertical: 9 },
  label: { flexShrink: 1 },
  amount: { flexShrink: 0, fontFamily: fonts.bold },
  dropped: { textDecorationLine: 'line-through', fontFamily: fonts.regular },
  total: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
});
