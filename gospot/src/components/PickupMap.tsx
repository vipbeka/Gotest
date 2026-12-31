import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View, type GestureResponderEvent } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { Here, HERE_SIZE } from '@/components/brand/Here';
import { RoadNetwork } from '@/components/brand/RoadNetwork';
import { LeftToRight } from '@/components/LeftToRight';
import { places } from '@/data/seed';
import { colors } from '@/theme';
import { distance } from '@/trip';
import type { Place } from '@/types';

/** The part of Riyadh the map covers. */
const CITY = { north: 24.85, south: 24.58, west: 46.59, east: 46.84 };

/** How close a touch has to be to pick the dot up instead of moving it to the finger. */
const REACH = 60;

interface PickupMapProps {
  place: Place;
  onMove: (place: Place) => void;
  height: number;
  /** How much of the map is covered: by the button at the top, and by the sheet at the bottom. */
  covered: { top: number; bottom: number };
}

/** Where to collect the car. Drag the dot, or press anywhere, and it takes the nearest street's name. */
export function PickupMap({ place, onMove, height, covered }: PickupMapProps) {
  const [width, setWidth] = useState(390);

  // The dot stays inside this box, clear of the edges, the button and the sheet.
  const box = { left: 44, top: covered.top + 34, right: width - 44, bottom: height - covered.bottom - 34 };
  const at = {
    x: box.left + ((place.lng - CITY.west) / (CITY.east - CITY.west)) * (box.right - box.left),
    y: box.top + ((CITY.north - place.lat) / (CITY.north - CITY.south)) * (box.bottom - box.top),
  };

  const x = useSharedValue(at.x);
  const y = useSharedValue(at.y);
  const held = useSharedValue(0);
  /** Finger to dot, and what was chosen before, while dragging. */
  const grip = useRef<{ x: number; y: number; before: { place: Place; at: typeof at } } | null>(null);

  // While a finger holds the dot, the finger decides where it is.
  useEffect(() => {
    if (grip.current) return;
    x.set(withTiming(at.x));
    y.set(withTiming(at.y));
  }, [at.x, at.y, x, y]);

  const spot = (e: GestureResponderEvent) => {
    const { pageX, pageY } = e.nativeEvent;
    const to = {
      x: Math.min(box.right, Math.max(box.left, pageX + grip.current!.x)),
      y: Math.min(box.bottom, Math.max(box.top, pageY + grip.current!.y)),
    };
    const lng = CITY.west + ((to.x - box.left) / (box.right - box.left)) * (CITY.east - CITY.west);
    const lat = CITY.north - ((to.y - box.top) / (box.bottom - box.top)) * (CITY.north - CITY.south);
    const from = { address: '', lat, lng };
    const [nearest] = [...places].sort((a, b) => distance(from, a) - distance(from, b));
    return { to, place: { address: nearest!.address, lat, lng } };
  };

  const grab = (e: GestureResponderEvent) => {
    const { locationX, locationY, pageX, pageY } = e.nativeEvent;
    const near = Math.hypot(locationX - at.x, locationY - at.y) < REACH;
    grip.current = {
      x: (near ? at.x : locationX) - pageX,
      y: (near ? at.y : locationY) - pageY,
      before: { place, at },
    };
    held.set(withTiming(1, { duration: 150 }));
    const { to } = spot(e);
    x.set(withTiming(to.x, { duration: 150 }));
    y.set(withTiming(to.y, { duration: 150 }));
  };

  const drag = (e: GestureResponderEvent) => {
    const { to, place: under } = spot(e);
    x.set(to.x);
    y.set(to.y);
    // Only a new street is news to the rest of the screen, not every step of the finger.
    if (under.address !== place.address) onMove(under);
  };

  const drop = (e: GestureResponderEvent) => {
    onMove(spot(e).place);
    grip.current = null;
    held.set(withTiming(0, { duration: 150 }));
  };

  /** The phone took the finger away, as when its notifications are pulled down. Nothing was chosen. */
  const undo = () => {
    const { before } = grip.current!;
    grip.current = null;
    held.set(withTiming(0, { duration: 150 }));
    x.set(withTiming(before.at.x));
    y.set(withTiming(before.at.y));
    onMove(before.place);
  };

  const step = (by: 1 | -1) => {
    const now = places.findIndex(({ address }) => address === place.address);
    onMove(places[(now + by + places.length) % places.length]!);
  };

  const pin = useAnimatedStyle(() => ({
    transform: [
      { translateX: x.get() - HERE_SIZE / 2 },
      { translateY: y.get() - HERE_SIZE / 2 },
      { scale: 0.8 + held.get() * 0.1 },
    ],
  }));

  return (
    <LeftToRight
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel="مكان الاستلام"
      accessibilityValue={{ text: place.address }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(e) => step(e.nativeEvent.actionName === 'increment' ? 1 : -1)}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      onStartShouldSetResponder={() => true}
      onMoveShouldSetResponder={() => true}
      onResponderTerminationRequest={() => false}
      onResponderGrant={grab}
      onResponderMove={drag}
      onResponderRelease={drop}
      onResponderTerminate={undo}
      style={[styles.map, { height }]}>
      <View style={[StyleSheet.absoluteFill, styles.still]}>
        <RoadNetwork width={width} height={height} left={400 - width / 2} top={200} />
        <Animated.View style={[styles.pin, pin]}>
          <Here />
        </Animated.View>
      </View>
    </LeftToRight>
  );
}

const styles = StyleSheet.create({
  map: { overflow: 'hidden', backgroundColor: colors.asphalt },
  // Touches land on the map itself, so their position is always measured from its corner.
  still: { pointerEvents: 'none' },
  pin: { position: 'absolute', left: 0, top: 0 },
});
