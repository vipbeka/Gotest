import { Pressable, StyleSheet } from 'react-native';
import Svg, { Circle, G, Line, Rect } from 'react-native-svg';

import { AppText } from '@/components/AppText';
import { CarArt } from '@/components/brand/Car';
import { Ground } from '@/components/Ground';
import { colors, radius } from '@/theme';
import type { Role } from '@/types';

const HEIGHT = 132;
/** Both drawings share a centre line, so the road in one card points at the dot in the other. */
const MID = { x: 74, y: HEIGHT / 2 };

/** The customer is the dot. Rings as on the book's home screen. */
function DotArt() {
  return (
    <>
      <Circle cx={MID.x} cy={MID.y} r={82} fill={colors.yellow} fillOpacity={0.12} />
      <Circle cx={MID.x} cy={MID.y} r={52} fill={colors.yellow} fillOpacity={0.22} />
      <Circle cx={MID.x} cy={MID.y} r={27} fill={colors.yellow} />
    </>
  );
}

/** The employee is the road. It runs edge to edge (p.15), straight up to the dot in the card above. */
function RoadArt() {
  return (
    <>
      <Rect x={MID.x - 32} width={64} height={HEIGHT} fill={colors.asphalt} />
      <Line
        x1={MID.x}
        x2={MID.x}
        y1={8}
        y2={HEIGHT}
        stroke={colors.yellow}
        strokeWidth={4}
        strokeDasharray={[18, 15]}
      />
      <G x={MID.x} y={MID.y} scale={0.85}>
        <CarArt color="white" />
      </G>
    </>
  );
}

const cards = {
  customer: { ground: 'asphalt', title: 'عميل', body: 'أبيكم تستلمون سيارتي', Art: DotArt },
  employee: { ground: 'yellow', title: 'موظف', body: 'أستلم السيارات وأرجّعها', Art: RoadArt },
} as const;

/** Black for the customer, yellow for the employee, so nobody opens the wrong side (p.19). */
export function RoleCard({ role, onPress }: { role: Role; onPress: () => void }) {
  const { ground, title, body, Art } = cards[role];
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => pressed && styles.pressed}>
      <Ground name={ground} style={styles.card}>
        <Svg width="100%" height={HEIGHT} style={StyleSheet.absoluteFill}>
          <Art />
        </Svg>
        <AppText variant="title">{title}</AppText>
        <AppText soft>{body}</AppText>
      </Ground>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    height: HEIGHT,
    justifyContent: 'center',
    paddingStart: 20,
    // Keeps the text off the road.
    paddingEnd: MID.x + 44,
    borderRadius: radius.card,
    overflow: 'hidden',
  },
  pressed: { opacity: 0.85 },
});
