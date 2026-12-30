import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Line } from 'react-native-svg';

import { Car } from '@/components/brand/Car';
import { colors } from '@/theme';

const LANE = 56;

interface RoadProps {
  height: number;
  style?: StyleProp<ViewStyle>;
  /** Whatever drives on it. */
  children: ReactNode;
}

/** A stretch of road with its broken line, as wide as the space it is given. */
export function Road({ height, style, children }: RoadProps) {
  return (
    <View aria-hidden style={[styles.road, { height }, style]}>
      <Svg width="100%" height={height} style={StyleSheet.absoluteFill}>
        <Line
          x1={8}
          x2="100%"
          y1={height / 2}
          y2={height / 2}
          stroke={colors.yellow}
          strokeWidth={4}
          strokeDasharray={[18, 15]}
        />
      </Svg>
      {children}
    </View>
  );
}

/** The road runs edge to edge (p.15) with the car on it (p.18). */
export function Lane() {
  return (
    <Road height={LANE} style={styles.lane}>
      <View style={styles.car}>
        <Car color="white" length={72} heading={-90} />
      </View>
    </Road>
  );
}

const styles = StyleSheet.create({
  road: { justifyContent: 'center', backgroundColor: colors.asphalt, overflow: 'hidden' },
  lane: { marginBottom: 24 },
  car: { marginStart: 72, alignItems: 'flex-start' },
});
