import { Pressable, StyleSheet } from 'react-native';

import { AppText } from '@/components/AppText';
import { Ground, raised, useGroundName } from '@/components/Ground';
import { controlHeight, radius, type GroundName } from '@/theme';

interface ButtonProps {
  label: string;
  onPress: () => void;
  /** `primary` is the one main action: yellow, or black on yellow and coral. `quiet` is the rest. */
  kind?: 'primary' | 'quiet';
  /** Looks switched off. Pressing it still calls `onPress`, which answers with the reason. */
  blocked?: boolean;
}

function groundFor(kind: 'primary' | 'quiet', on: GroundName): GroundName {
  if (kind === 'primary') return on === 'yellow' || on === 'coral' ? 'asphalt' : 'yellow';
  return raised(on);
}

export function Button({ label, onPress, kind = 'primary', blocked }: ButtonProps) {
  const on = useGroundName();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: blocked }}
      onPress={onPress}
      style={({ pressed }) => [pressed && styles.pressed, blocked && styles.blocked]}>
      <Ground name={groundFor(kind, on)} style={styles.button}>
        <AppText variant="button" center>
          {label}
        </AppText>
      </Ground>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: controlHeight,
    borderRadius: radius.button,
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  pressed: { opacity: 0.85 },
  blocked: { opacity: 0.4 },
});
