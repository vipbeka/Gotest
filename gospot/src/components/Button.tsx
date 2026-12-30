import { Pressable, StyleSheet } from 'react-native';

import { AppText } from '@/components/AppText';
import { Ground, useGroundName } from '@/components/Ground';
import { controlHeight, radius, type GroundName } from '@/theme';

interface ButtonProps {
  label: string;
  onPress: () => void;
  /** `primary` is the one main action: yellow, or black on yellow and coral. `quiet` is the rest. */
  kind?: 'primary' | 'quiet';
}

function groundFor(kind: 'primary' | 'quiet', on: GroundName): GroundName {
  if (kind === 'primary') return on === 'yellow' || on === 'coral' ? 'asphalt' : 'yellow';
  return on === 'sand' ? 'white' : 'sand';
}

export function Button({ label, onPress, kind = 'primary' }: ButtonProps) {
  const on = useGroundName();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => pressed && styles.pressed}>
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
});
