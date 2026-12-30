import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { Car } from '@/components/brand/Car';
import { colors } from '@/theme';

const LANE = 28;
const CAR = 36;

/**
 * Progress as the book draws it: the road joins the steps, the part already driven turns white,
 * and it ends at the yellow dot, which is the customer.
 */
export function StepRoad({ progress }: { progress: number }) {
  const driven = useSharedValue(progress);

  useEffect(() => {
    driven.value = withTiming(progress, { duration: 600, easing: Easing.bezier(0.65, 0, 0.35, 1) });
  }, [driven, progress]);

  const drivenStyle = useAnimatedStyle(() => ({ width: `${driven.value * 100}%` }));

  return (
    <View style={styles.row}>
      <View style={styles.road}>
        <Animated.View style={[styles.driven, drivenStyle]}>
          <Car color="yellow" length={CAR} heading={-90} />
        </Animated.View>
      </View>
      <View style={styles.dot} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  road: { flex: 1, height: LANE, borderRadius: LANE / 2, backgroundColor: colors.road },
  driven: {
    height: LANE,
    // Room for the car before it has gone anywhere.
    minWidth: CAR + 8,
    borderRadius: LANE / 2,
    backgroundColor: colors.white,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingEnd: 4,
  },
  // Same proportion as the logo: the dot is a little wider than the road.
  dot: {
    width: LANE * 1.2,
    height: LANE * 1.2,
    borderRadius: LANE * 0.6,
    backgroundColor: colors.yellow,
  },
});
