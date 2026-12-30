import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Icon } from '@/components/brand/Icon';
import type { IconName } from '@/components/brand/icons';
import { Ground, useGroundName } from '@/components/Ground';
import { radius } from '@/theme';

interface RowCardProps {
  icon: IconName;
  title: string;
  note: string;
  /** The word at the far end that says what pressing does. */
  action: string;
  /** Draws that word as a black button instead of a link. */
  button?: boolean;
  onPress: () => void;
}

/** One thing and what can be done with it: a car, a person, a list to open. */
export function RowCard({ icon, title, note, action, button, onPress }: RowCardProps) {
  const on = useGroundName();
  const card = on === 'sand' ? 'white' : 'sand';
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => pressed && styles.pressed}>
      <Ground name={card} style={styles.card}>
        <Ground name={on === 'sand' ? 'sand' : 'white'} style={styles.icon}>
          <Icon name={icon} />
        </Ground>
        <View style={styles.text}>
          <AppText variant="label">{title}</AppText>
          <AppText variant="note">{note}</AppText>
        </View>
        {button ? (
          <Ground name="asphalt" style={styles.button}>
            <AppText variant="label">{action}</AppText>
          </Ground>
        ) : (
          <AppText variant="label" style={styles.link}>
            {action}
          </AppText>
        )}
      </Ground>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14, borderRadius: radius.card },
  icon: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  text: { flex: 1, gap: 2 },
  link: { textDecorationLine: 'underline' },
  button: { minHeight: 46, justifyContent: 'center', paddingHorizontal: 20, borderRadius: radius.button },
  pressed: { opacity: 0.85 },
});
