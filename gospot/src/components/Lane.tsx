import { StyleSheet, View } from 'react-native';
import Svg, { Line, Rect } from 'react-native-svg';

import { Car } from '@/components/brand/Car';
import { colors } from '@/theme';

const LANE = 56;

/** The road runs edge to edge (p.15) with the car on it (p.18). */
export function Lane() {
  return (
    <View aria-hidden style={styles.lane}>
      <Svg width="100%" height={LANE}>
        <Rect width="100%" height={LANE} fill={colors.asphalt} />
        <Line
          x1={8}
          x2="100%"
          y1={LANE / 2}
          y2={LANE / 2}
          stroke={colors.yellow}
          strokeWidth={4}
          strokeDasharray={[18, 15]}
        />
      </Svg>
      <View style={styles.car}>
        <Car color="white" length={72} heading={-90} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  lane: { height: LANE, marginBottom: 24 },
  car: { position: 'absolute', top: 0, bottom: 0, start: 72, justifyContent: 'center' },
});
