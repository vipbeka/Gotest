import { StyleSheet, View } from 'react-native';
import Svg, { Circle, G, Path } from 'react-native-svg';

import { CarArt } from '@/components/brand/Car';
import { carSpots } from '@/data/seed';
import { colors } from '@/theme';

/** Where to stand, clockwise from the front, in the order of `carSpots` and in the car's own units. */
const dots = [
  [0, -69.4],
  [38.7, -30.7],
  [38.7, 30.7],
  [0, 69.4],
  [-38.7, 30.7],
  [-38.7, -30.7],
] as const;

const PATH = 'M0 -69.4A38.7 38.7 0 0 1 38.7 -30.7V30.7A38.7 38.7 0 0 1 -38.7 30.7V-30.7A38.7 38.7 0 0 1 0 -69.4Z';

/** The kit's photo screen: the car from above, and a dot for every side that fills in once it is taken. */
export function Walkaround({ left }: { left: readonly string[] }) {
  return (
    <View aria-hidden style={styles.space}>
      <Svg width="100%" height="100%" style={StyleSheet.absoluteFill} viewBox="-50 -79 100 158">
        <Path
          d={PATH}
          fill="none"
          stroke={colors.asphalt}
          strokeWidth={1.35}
          strokeLinecap="round"
          strokeDasharray={[1.5, 3.7]}
        />
        <CarArt color="white" lights={colors.asphalt} />
        {carSpots.map((spot, i) => {
          const [x, y] = dots[i]!;
          return (
            <G key={spot} x={x} y={y}>
              {left.includes(spot) ? (
                <Circle r={6.8} fill={colors.yellow} stroke={colors.asphalt} strokeWidth={1.3} />
              ) : (
                <>
                  <Circle r={7.45} fill={colors.asphalt} />
                  <Path
                    d="M-3 0L-0.7 2.4L3.2 -2.5"
                    fill="none"
                    stroke={colors.yellow}
                    strokeWidth={1.7}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </>
              )}
            </G>
          );
        })}
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  space: { flexGrow: 1, minHeight: 300 },
});
