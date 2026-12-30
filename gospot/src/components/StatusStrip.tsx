import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { StepRoad } from '@/components/StepRoad';
import { steps } from '@/status';
import { fonts } from '@/theme';

/** How far along the road each step's name sits, so the car stops right above it. */
const stops = [0, 0.55, 0.87, 1] as const;

/** `at` counts steps from 0 to 3. In between means the car is on its way to the next one. */
export function roadShare(at: number): number {
  const passed = Math.min(Math.floor(at), stops.length - 2);
  const [from, to] = [stops[passed]!, stops[passed + 1]!];
  return from + (to - from) * (at - passed);
}

/** The whole order on one road, with the four steps named under it. */
export function StatusStrip({ at }: { at: number }) {
  return (
    <View accessible accessibilityLabel={`وصلنا مرحلة: ${steps[Math.floor(at)]}`} style={styles.strip}>
      <StepRoad progress={roadShare(at)} />
      <View style={styles.names}>
        {steps.map((step, i) => (
          <AppText
            key={step}
            variant="note"
            soft={i > at}
            // The title above says the same in large type, and bigger letters would collide here.
            maxFontSizeMultiplier={1}
            style={i <= at && styles.reached}>
            {step}
          </AppText>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  strip: { gap: 8 },
  names: { flexDirection: 'row', justifyContent: 'space-between' },
  reached: { fontFamily: fonts.bold },
});
