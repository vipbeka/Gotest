import { StatusBar } from 'expo-status-bar';
import { Modal, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/AppText';
import { CarPhoto } from '@/components/CarPhoto';
import { Ground } from '@/components/Ground';
import { TopPill } from '@/components/Screen';
import { browserDirection } from '@/rtl';
import { colors, radius, space } from '@/theme';

interface CameraProps {
  /** What to point at now. */
  spot: string;
  /** Which picture this is, when there are several to take. */
  count?: string;
  onShoot: () => void;
  onClose: () => void;
}

/**
 * A drawn viewfinder. It stands in for the phone's camera, so the demo needs no permission and no car in
 * the room.
 */
export function Camera({ spot, count, onShoot, onClose }: CameraProps) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const size = Math.min(width - 2 * space.page, height * 0.48);
  const flash = useSharedValue(0);
  const light = useAnimatedStyle(() => ({ opacity: flash.value }));

  const shoot = () => {
    flash.set(withSequence(withTiming(1, { duration: 40 }), withTiming(0, { duration: 260 })));
    onShoot();
  };

  return (
    <Modal animationType="slide" statusBarTranslucent navigationBarTranslucent onRequestClose={onClose}>
      <View {...browserDirection} style={styles.fill}>
        <Ground
          name="asphalt"
          style={[styles.screen, { paddingTop: insets.top, paddingBottom: Math.max(insets.bottom, 16) + 8 }]}>
          <StatusBar style="light" />
          <View style={styles.bar}>
            <TopPill label="رجوع" onPress={onClose} />
          </View>
          <View accessibilityLiveRegion="polite">
            <AppText variant="hero" accessibilityRole="header">
              {spot}
            </AppText>
            {count && <AppText soft>{count}</AppText>}
          </View>
          <View style={styles.middle}>
            <View aria-hidden style={[styles.finder, { width: size, height: size }]}>
              <CarPhoto spot={spot} size={size} />
              <Animated.View style={[StyleSheet.absoluteFill, styles.flash, light]} />
            </View>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="صوّر"
            onPress={shoot}
            style={({ pressed }) => [styles.shutter, pressed && styles.pressed]}>
            <View style={styles.release} />
          </Pressable>
        </Ground>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  screen: { flex: 1, paddingHorizontal: space.page, gap: 16 },
  bar: { flexDirection: 'row', height: 46 },
  middle: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  finder: { borderRadius: radius.sheet, overflow: 'hidden', borderWidth: 3, borderColor: colors.white },
  flash: { backgroundColor: colors.white, pointerEvents: 'none' },
  shutter: {
    alignSelf: 'center',
    width: 84,
    height: 84,
    padding: 7,
    borderRadius: 42,
    borderWidth: 4,
    borderColor: colors.white,
  },
  release: { flex: 1, borderRadius: 42, backgroundColor: colors.yellow },
  pressed: { opacity: 0.8 },
});
