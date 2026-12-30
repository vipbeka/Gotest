import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import type { Fact } from '@/status';

export function FactRow({ title, note, value }: Fact) {
  return (
    <View accessible style={styles.row}>
      <View style={styles.words}>
        <AppText variant="subtitle">{title}</AppText>
        {note && <AppText variant="note">{note}</AppText>}
      </View>
      {value && (
        <AppText variant="title" style={styles.value}>
          {value}
        </AppText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  words: { flexShrink: 1 },
  value: { flexShrink: 0 },
});
