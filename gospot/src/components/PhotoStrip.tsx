import { ScrollView, StyleSheet, View } from 'react-native';
import Svg, { Rect } from 'react-native-svg';

import { AppText } from '@/components/AppText';
import { CarArt } from '@/components/brand/Car';
import { carSpots } from '@/data/seed';
import { colors, space } from '@/theme';
import type { Photo } from '@/types';

const SIDE = 112;
/** How much of the car fits in one picture, and where each one points, in the car's own units. */
const FRAME = 70;
const aims = [
  [0, -34],
  [16, -24],
  [16, 26],
  [0, 36],
  [-16, 26],
  [-16, -24],
] as const;

/** Stands in for a real photo: the kit's car on its road, seen from where the employee stood. */
function CarPhoto({ spot }: { spot: string }) {
  const [x, y] = aims[carSpots.findIndex((name) => name === spot)] ?? aims[0];
  return (
    <Svg width={SIDE} height={SIDE} viewBox={`${x - FRAME / 2} ${y - FRAME / 2} ${FRAME} ${FRAME}`}>
      <Rect x={-60} y={-80} width={120} height={160} fill={colors.sandDark} />
      <Rect x={-34} y={-80} width={68} height={160} fill={colors.road} />
      <CarArt color="white" />
    </Svg>
  );
}

/** The photos of one stage, in the order they were taken. */
export function PhotoStrip({ title, photos }: { title: string; photos: Photo[] }) {
  return (
    <View style={styles.group}>
      <AppText variant="subtitle">{title}</AppText>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.strip}
        contentContainerStyle={styles.content}>
        {photos.map(({ spot, at }) => (
          <View key={at} accessible accessibilityRole="image" accessibilityLabel={spot} style={styles.photo}>
            <View style={styles.frame}>
              <CarPhoto spot={spot} />
            </View>
            <AppText variant="note" center>
              {spot}
            </AppText>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  group: { gap: 10 },
  // Runs to both edges of the screen, so it is clear there is more to see.
  strip: { marginHorizontal: -space.page },
  content: { gap: 10, paddingHorizontal: space.page },
  photo: { width: SIDE, gap: 6 },
  frame: {
    height: SIDE,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: colors.sandDark,
    overflow: 'hidden',
  },
});
