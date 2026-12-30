import { StyleSheet } from 'react-native';

import { AppText } from '@/components/AppText';
import { Ground } from '@/components/Ground';

/** Why something did not go through, right above the button that was pressed. */
export function Refusal({ reason }: { reason: string | null }) {
  if (!reason) return null;
  return (
    <Ground
      name="asphalt"
      style={styles.box}
      accessible
      accessibilityRole="alert"
      accessibilityLiveRegion="assertive">
      <AppText variant="label">{reason}</AppText>
    </Ground>
  );
}

const styles = StyleSheet.create({
  box: { paddingVertical: 14, paddingHorizontal: 18, borderRadius: 16 },
});
