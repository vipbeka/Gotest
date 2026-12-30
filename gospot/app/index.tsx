import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/AppText';
import { clearSpace } from '@/components/brand/Logo';
import { NAME_AT, SPLASH_MS, SplashLogo, splashLogoRatio } from '@/components/brand/SplashLogo';
import { Ground } from '@/components/Ground';
import { RoleCard } from '@/components/RoleCard';
import { useSession } from '@/store/session';
import { radius, space, type } from '@/theme';

/** Width of the symbol against the screen, from the kit's splash video. */
const SYMBOL_SHARE = 0.556;
const TAGLINE = type.body.lineHeight;

type Size = { width: number; height: number };

/** The splash and the role gate are one screen, so the logo moves out of the way instead of cutting. */
export default function Gate() {
  const router = useRouter();
  const { splashDone, finishSplash } = useSession();
  const reduceMotion = useReducedMotion();
  const insets = useSafeAreaInsets();
  const [{ width, height }, setScreen] = useState<Size>(useWindowDimensions());
  const [sheetHeight, setSheetHeight] = useState(0);
  const open = useSharedValue(splashDone ? 1 : 0);
  const tagline = useSharedValue(splashDone ? 1 : 0);

  // When the splash ends, someone still signed in goes straight to their own home. The root layout
  // does that. Everyone else sees the gate open.
  useEffect(() => {
    if (splashDone) return;
    tagline.value = withDelay(NAME_AT, withTiming(1, { duration: 400 }));
    const timer = setTimeout(finishSplash, reduceMotion ? 900 : SPLASH_MS);
    return () => clearTimeout(timer);
  }, [splashDone, finishSplash, reduceMotion, tagline]);

  useEffect(() => {
    if (!splashDone) return;
    open.value = withTiming(1, { duration: 600, easing: Easing.bezier(0.65, 0, 0.35, 1) });
  }, [splashDone, open]);

  // Splash: the logo and the line under it sit in the middle of the screen. Gate: they shrink into
  // what the sheet leaves free. Either way the logo keeps its clear space: one dot on every side.
  const symbol = Math.min(width * SYMBOL_SHARE, 240);
  const logo = symbol * splashLogoRatio;
  const dot = clearSpace('symbol', symbol);
  const free = height - sheetHeight - insets.top;
  const scale = Math.max(0.3, Math.min(0.62, (free - TAGLINE) / (logo + 3 * dot)));
  const splashTop = (height - logo - dot - TAGLINE) / 2;
  const gateTop = insets.top + (free - (logo + dot) * scale - TAGLINE) / 2;

  const logoStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: interpolate(open.value, [0, 1], [splashTop, gateTop - (logo * (1 - scale)) / 2]) },
      { scale: interpolate(open.value, [0, 1], [1, scale]) },
    ],
  }));
  const taglineStyle = useAnimatedStyle(() => ({
    opacity: tagline.value,
    transform: [
      {
        translateY: interpolate(
          open.value,
          [0, 1],
          [splashTop + logo + dot, gateTop + (logo + dot) * scale],
        ),
      },
    ],
  }));
  const sheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: (1 - open.value) * (sheetHeight || height) }],
  }));

  return (
    <Ground
      name="asphalt"
      style={styles.screen}
      onLayout={(e) => setScreen(e.nativeEvent.layout)}>
      <StatusBar style="light" />
      <View style={[StyleSheet.absoluteFill, { opacity: sheetHeight ? 1 : 0 }]}>
        <Animated.View style={[styles.stage, logoStyle]}>
          <SplashLogo width={symbol} animate={!splashDone && !reduceMotion} />
        </Animated.View>
        <Animated.View style={[styles.stage, taglineStyle]}>
          <AppText soft>من مكانك، لمكانك</AppText>
        </Animated.View>
        <Animated.View
          aria-hidden={!splashDone}
          onLayout={(e) => setSheetHeight(e.nativeEvent.layout.height)}
          style={[styles.bottom, sheetStyle]}>
          <Ground
            name="sand"
            style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, 16) + 8 }]}>
            <AppText variant="title" accessibilityRole="header">
              عميل ولا موظف؟
            </AppText>
            <View style={styles.cards}>
              <RoleCard role="customer" onPress={() => router.push('/auth/customer')} />
              <RoleCard role="employee" onPress={() => router.push('/auth/employee')} />
            </View>
          </Ground>
        </Animated.View>
      </View>
    </Ground>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: 'hidden' },
  stage: { position: 'absolute', top: 0, start: 0, end: 0, alignItems: 'center' },
  bottom: { position: 'absolute', bottom: 0, start: 0, end: 0 },
  sheet: {
    paddingTop: 24,
    paddingHorizontal: space.page,
    gap: 16,
    borderTopStartRadius: radius.sheet,
    borderTopEndRadius: radius.sheet,
  },
  cards: { gap: space.gap },
});
