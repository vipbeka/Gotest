import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { AppText } from '@/components/AppText';
import { Car } from '@/components/brand/Car';
import { Ground, raised, useGroundName } from '@/components/Ground';
import { Road } from '@/components/Lane';
import { controlHeight, radius, type GroundName } from '@/theme';

/** Nothing leaves the phone, so this wait stands in for the trip to a server. */
export const SEND_MS = 700;

/**
 * The one press that is on its way. No other button answers until it is through, so a price can never
 * be approved and declined in the same breath.
 */
let underway: ReturnType<typeof setTimeout> | undefined;

interface ButtonProps {
  label: string;
  onPress: () => void;
  /** `primary` is the one main action: yellow, or black on yellow and coral. `quiet` is the rest. */
  kind?: 'primary' | 'quiet';
  /** Looks switched off. Pressing it still calls `onPress`, which answers with the reason. */
  blocked?: boolean;
  /** For whatever a real app would send to its server: it shows the wait first, then calls `onPress`. */
  sends?: boolean;
}

function groundFor(kind: 'primary' | 'quiet', on: GroundName): GroundName {
  if (kind === 'primary') return on === 'yellow' || on === 'coral' ? 'asphalt' : 'yellow';
  return raised(on);
}

/** The wait. The road joins one screen to the next (p.15), so the button turns into it. */
function Sending() {
  const way = useSharedValue(0);
  useEffect(() => {
    way.value = withTiming(1, { duration: SEND_MS, easing: Easing.inOut(Easing.quad) });
  }, [way]);
  const driven = useAnimatedStyle(() => ({ width: `${way.value * 100}%` }));
  return (
    <Road height={controlHeight} style={styles.road}>
      <Animated.View style={[styles.driven, driven]}>
        <Car color="white" length={64} heading={-90} />
      </Animated.View>
    </Road>
  );
}

export function Button({ label, onPress, kind = 'primary', blocked, sends }: ButtonProps) {
  const on = useGroundName();
  const [sending, setSending] = useState(false);
  const mine = useRef<typeof underway>(undefined);

  // Leaving the screen calls it off.
  useEffect(
    () => () => {
      if (mine.current !== underway) return;
      clearTimeout(underway);
      underway = undefined;
    },
    [],
  );

  const press = () => {
    if (underway) return;
    if (!sends) {
      onPress();
      return;
    }
    setSending(true);
    underway = mine.current = setTimeout(() => {
      underway = undefined;
      setSending(false);
      onPress();
    }, SEND_MS);
  };

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      aria-disabled={blocked}
      aria-busy={sending}
      onPress={press}
      style={({ pressed }) => [pressed && styles.pressed, blocked && styles.blocked]}>
      {sending ? (
        <Sending />
      ) : (
        <Ground name={groundFor(kind, on)} style={styles.button}>
          <AppText variant="button" center>
            {label}
          </AppText>
        </Ground>
      )}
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
  road: { borderRadius: radius.button },
  // The car is at the front of it, with room to sit on the road before it has gone anywhere.
  driven: { minWidth: 72, alignItems: 'flex-end', paddingEnd: 8 },
  pressed: { opacity: 0.85 },
  blocked: { opacity: 0.4 },
});
