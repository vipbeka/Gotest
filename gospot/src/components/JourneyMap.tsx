import { useEffect, useState } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  Easing,
  interpolate,
  ReduceMotion,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Path } from 'react-native-svg';

import { AppText } from '@/components/AppText';
import { Car } from '@/components/brand/Car';
import { roadLine } from '@/components/brand/marks';
import { Ground, useGround, useGroundName } from '@/components/Ground';
import { minuteWord } from '@/format';
import { tripAt, useMinutesLeft } from '@/trip';
import { colors } from '@/theme';
import type { Order, OrderStatus } from '@/types';

const AnimatedPath = Animated.createAnimatedComponent(Path);
const AnimatedCircle = Animated.createAnimatedComponent(Circle);

/**
 * The logo is the map (p.20). The car drives along the G: the workshop is at the tip and the customer
 * is the dot. All numbers below are in the symbol's own units, with the dot at 0,0.
 */
const VIEW = { x: -104, y: -104, width: 208, height: 256 };
const WORKSHOP = 128;
const DOT = 31;
const CAR = 48;

/** The two halves of the road: from the open end of the G down to the workshop, then up to the dot. */
const roads = {
  toWorkshop: { d: 'M53.53 -59.45A80 80 0 0 0 -62.45 50L0 128', length: 338.2 },
  toCustomer: { d: 'M0 128L62.45 50A80 80 0 0 0 80 0H54', length: 180 },
} as const;
type Road = keyof typeof roads;

/** The car stays this far from both ends of its half, so all of it is on the road (p.18). */
const drive = { toWorkshop: [8, 326], toCustomer: [8, 144] } as const;

/**
 * On black, the road behind the car is white, as in the book's tracking screen. On yellow it is black
 * and the road ahead is a darker shade of the ground, as in the book's price screen.
 */
const paints = {
  asphalt: { ahead: colors.road, driven: colors.white, car: 'yellow', dot: 'yellow' },
  yellow: { ahead: '#DAA71A', driven: colors.asphalt, car: 'white', dot: 'white' },
} as const;

function usePaint() {
  return paints[useGroundName() === 'yellow' ? 'yellow' : 'asphalt'];
}

const RING = 80;
const BEND = { x: 62.45, y: 50 };
const STRAIGHT = 99.9;
const ARC = 238.3;
/** Angles in radians: where the G opens, and the slope of the two straight parts. */
const OPENING = -0.8378;
const SLOPE = 0.6751;

/** The point `s` units along a half, and the way a car faces there, clockwise from up. */
function pointOn(road: Road, s: number) {
  'worklet';
  if (road === 'toWorkshop') {
    if (s < ARC) {
      const angle = OPENING - s / RING;
      return { x: RING * Math.cos(angle), y: RING * Math.sin(angle), facing: angle };
    }
    const t = (s - ARC) / STRAIGHT;
    return { x: BEND.x * (t - 1), y: BEND.y + (WORKSHOP - BEND.y) * t, facing: Math.PI - SLOPE };
  }
  if (s < STRAIGHT) {
    const t = s / STRAIGHT;
    return { x: BEND.x * t, y: WORKSHOP - (WORKSHOP - BEND.y) * t, facing: SLOPE };
  }
  const angle = SLOPE - (s - STRAIGHT) / RING;
  return { x: RING * Math.cos(angle), y: RING * Math.sin(angle), facing: angle };
}

/** Which half the car is on, and how far along it waits when it is not driving. */
const scenes: Partial<Record<OrderStatus, { road: Road; parked: 0 | 1; collected?: boolean }>> = {
  assigned: { road: 'toCustomer', parked: 0 },
  en_route_pickup: { road: 'toCustomer', parked: 0 },
  picked_up: { road: 'toWorkshop', parked: 0 },
  at_workshop: { road: 'toWorkshop', parked: 1 },
  inspecting: { road: 'toWorkshop', parked: 1 },
  awaiting_approval: { road: 'toWorkshop', parked: 1 },
  approved: { road: 'toWorkshop', parked: 1 },
  repairing: { road: 'toWorkshop', parked: 1 },
  declined: { road: 'toWorkshop', parked: 1 },
  ready: { road: 'toCustomer', parked: 0, collected: true },
  ready_for_return: { road: 'toCustomer', parked: 0, collected: true },
  returning: { road: 'toCustomer', parked: 0, collected: true },
  delivered: { road: 'toCustomer', parked: 1, collected: true },
  closed: { road: 'toCustomer', parked: 1, collected: true },
};

const roadStroke = {
  strokeWidth: roadLine.width,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  fill: 'none',
} as const;

/** The car on its half of the road, with everything behind it already driven. */
function Drive({ order, road, parked, scale }: { order: Order; road: Road; parked: 0 | 1; scale: number }) {
  const progress = useSharedValue(tripAt(order)?.progress ?? parked);
  const paint = usePaint();
  const { d, length } = roads[road];
  const [from, to] = drive[road];

  useEffect(() => {
    const trip = tripAt(order);
    progress.value = trip?.progress ?? parked;
    if (!trip) return;
    progress.value = withTiming(1, {
      duration: trip.msLeft,
      easing: Easing.linear,
      // Where the car is counts as information, so it keeps moving even with motion turned down.
      reduceMotion: ReduceMotion.Never,
    });
  }, [order, parked, progress]);

  const trail = useAnimatedProps(() => ({
    // Once parked at the far end, the whole half is behind it.
    strokeDashoffset: parked ? 0 : length - interpolate(progress.value, [0, 1], [from, to]),
  }));
  const car = useAnimatedStyle(() => {
    const { x, y, facing } = pointOn(road, interpolate(progress.value, [0, 1], [from, to]));
    return {
      transform: [
        { translateX: (x - VIEW.x - CAR / 2) * scale },
        { translateY: (y - VIEW.y - CAR / 2) * scale },
        { rotate: `${facing}rad` },
      ],
    };
  });

  return (
    <>
      <Svg style={StyleSheet.absoluteFill} viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.width} ${VIEW.height}`}>
        <AnimatedPath
          d={d}
          stroke={paint.driven}
          strokeDasharray={[length, length]}
          animatedProps={trail}
          {...roadStroke}
        />
      </Svg>
      <Animated.View style={[styles.car, car]}>
        <Car color={paint.car} length={CAR * scale} />
      </Animated.View>
    </>
  );
}

/** A slow ring that leaves the dot while something is waiting on the customer, or for an employee. */
function Pulse() {
  const { dot } = useGround();
  const wave = useSharedValue(0.6);
  useEffect(() => {
    wave.value = 0;
    wave.value = withRepeat(withTiming(1, { duration: 1800, easing: Easing.out(Easing.quad) }), -1);
  }, [wave]);
  const ring = useAnimatedProps(() => ({
    r: interpolate(wave.value, [0, 1], [DOT, 58]),
    fillOpacity: interpolate(wave.value, [0, 1], [0.5, 0]),
  }));
  return <AnimatedCircle cx={0} cy={0} fill={dot} animatedProps={ring} />;
}

interface JourneyMapProps {
  order: Order;
  style?: StyleProp<ViewStyle>;
}

/** Where the car is, on the G. It fills the space it is given. */
export function JourneyMap({ order, style }: JourneyMapProps) {
  const minutesLeft = useMinutesLeft(order);
  const paint = usePaint();
  const [space, setSpace] = useState({ width: 300, height: 300 });
  const scene = scenes[order.status];
  const waiting = order.status === 'requested' || order.status === 'awaiting_approval';

  const label = 26;
  const fit = Math.min(space.width / VIEW.width, (space.height - label) / VIEW.height, 1.7);
  // A browser reports no size at all for a page that is hidden behind another.
  const scale = Math.max(fit, 0.1);
  const size = { width: VIEW.width * scale, height: VIEW.height * scale };
  const dot = { size: 2 * DOT * scale, at: (-VIEW.x - DOT) * scale };

  return (
    <View
      aria-hidden
      style={[styles.space, style]}
      onLayout={(e) => setSpace(e.nativeEvent.layout)}>
      <View style={[styles.map, size]}>
        <Svg style={StyleSheet.absoluteFill} viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.width} ${VIEW.height}`}>
          {waiting && <Pulse />}
          <Path d={roadLine.d} stroke={paint.ahead} {...roadStroke} />
          {scene?.collected && (
            <Path d={roads.toWorkshop.d} stroke={paint.driven} {...roadStroke} />
          )}
          <Circle cx={0} cy={0} r={DOT} fill={colors[paint.dot]} />
        </Svg>
        {/* A new status is a new drive, so it starts clean instead of sliding over from the last one. */}
        {scene && <Drive key={order.status} order={order} scale={scale} {...scene} />}
        {minutesLeft !== null && (
          <Ground
            name={paint.dot}
            style={[
              styles.dot,
              { left: dot.at, top: dot.at, width: dot.size, height: dot.size, borderRadius: dot.size / 2 },
            ]}>
            {minutesLeft > 2 ? (
              <>
                <AppText
                  variant="title"
                  center
                  maxFontSizeMultiplier={1}
                  style={{ fontSize: 23 * scale, lineHeight: 25 * scale }}>
                  {minutesLeft}
                </AppText>
                <AppText variant="note" center maxFontSizeMultiplier={1} style={styles.unit}>
                  {minuteWord(minutesLeft)}
                </AppText>
              </>
            ) : (
              <AppText variant="label" center maxFontSizeMultiplier={1}>
                {minutesLeft ? 'قريب' : 'وصلنا'}
              </AppText>
            )}
          </Ground>
        )}
        <AppText variant="note" center style={styles.workshop}>
          الورشة
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  space: { flexGrow: 1, minHeight: 236, alignItems: 'center' },
  // Everything on the map is placed from the left, so the box itself reads left to right.
  map: { position: 'absolute', direction: 'ltr' },
  car: { position: 'absolute', left: 0, top: 0 },
  dot: { position: 'absolute', justifyContent: 'center' },
  unit: { lineHeight: 17 },
  workshop: { position: 'absolute', left: 0, right: 0, top: '100%' },
});
