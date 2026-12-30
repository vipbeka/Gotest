import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, type ReactNode } from 'react';
import {
  Keyboard,
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  type ScrollViewInstance,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/AppText';
import { clearSpace, Logo } from '@/components/brand/Logo';
import { RevealContext } from '@/components/Field';
import { Ground } from '@/components/Ground';
import { useSession } from '@/store/session';
import { radius, space } from '@/theme';

const SYMBOL = 38;

/** The symbol brings its own clear space, so take that off the margin to keep it on the grid. */
const cornerLogo = (
  <View style={{ marginEnd: -clearSpace('symbol', SYMBOL) }}>
    <Logo kind="symbol" width={SYMBOL} />
  </View>
);

/** The white button at the top right. */
export function TopPill({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} hitSlop={8}>
      <Ground name="white" style={styles.pill}>
        <AppText variant="label">{label}</AppText>
      </Ground>
    </Pressable>
  );
}

interface ScreenProps {
  /** Black for the customer, yellow for the employee, as in the two app icons (p.19). */
  ground: 'asphalt' | 'yellow';
  title: string;
  subtitle?: string;
  /** Left out on a role's home. It has nothing behind it, so there the button signs out. */
  onBack?: () => void;
  /** Takes the logo's place at the top left. Null where the map is on screen: the map is the logo. */
  corner?: ReactNode;
  /** Sits between the title and the sheet: the step road or the lane. */
  banner?: ReactNode;
  /** Same place, but takes whatever height is left: a map, a code, a price. */
  hero?: ReactNode;
  /** Sand for forms and lists, white under a map, coral only for the price decision. */
  sheet?: 'sand' | 'white' | 'coral' | 'yellow';
  /** Always in view. Without children above it, it is the sheet. */
  footer?: ReactNode;
  children?: ReactNode;
}

/**
 * Title on the role's colour, content on a sheet, and one action that stays above the keyboard. The
 * title scrolls away with the content, so a small phone with the keyboard up still shows the field.
 */
export function Screen({
  ground,
  title,
  subtitle,
  onBack,
  corner = cornerLogo,
  banner,
  hero,
  sheet = 'sand',
  footer,
  children,
}: ScreenProps) {
  const insets = useSafeAreaInsets();
  const signOut = useSession((s) => s.signOut);
  const scroll = useRef<ScrollViewInstance>(null);
  const sheetY = useRef(0);
  const focusedY = useRef<number | null>(null);

  const reveal = (y: number) => {
    focusedY.current = sheetY.current + y - space.gap;
    scroll.current?.scrollTo({ y: focusedY.current, animated: true });
  };

  // The form only becomes short enough to scroll once the keyboard is up, so scroll again then.
  useEffect(() => {
    const shown = Keyboard.addListener('keyboardDidShow', () => {
      if (focusedY.current !== null) scroll.current?.scrollTo({ y: focusedY.current, animated: true });
    });
    return () => shown.remove();
  }, []);

  // A new title is a new step, so it starts from the top.
  useEffect(() => {
    focusedY.current = null;
    scroll.current?.scrollTo({ y: 0, animated: false });
  }, [title]);

  const bottom = Math.max(insets.bottom, 16);

  return (
    <Ground name={ground} style={[styles.fill, { paddingTop: insets.top }]}>
      <StatusBar style={ground === 'asphalt' ? 'light' : 'dark'} />
      {/* The offset lets the keyboard cover the empty strip that the footer keeps at the bottom. */}
      <KeyboardAvoidingView behavior="padding" keyboardVerticalOffset={-bottom} style={styles.fill}>
        <ScrollView
          ref={scroll}
          style={styles.fill}
          contentContainerStyle={styles.content}
          bounces={false}
          overScrollMode="never"
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          <View style={styles.bar}>
            <TopPill label={onBack ? 'رجوع' : 'خروج'} onPress={onBack ?? signOut} />
            {corner}
          </View>
          <View style={styles.heading}>
            <AppText variant="hero" accessibilityRole="header">
              {title}
            </AppText>
            {subtitle && <AppText soft>{subtitle}</AppText>}
          </View>
          {banner}
          {hero && <View style={styles.grow}>{hero}</View>}
          {children && (
            <Ground
              name={sheet}
              style={[styles.sheet, !hero && styles.grow, !footer && { paddingBottom: bottom + 8 }]}
              onLayout={(e) => (sheetY.current = e.nativeEvent.layout.y)}>
              <RevealContext value={reveal}>{children}</RevealContext>
            </Ground>
          )}
        </ScrollView>
        {footer && (
          <Ground
            name={sheet}
            style={[children ? styles.footer : styles.sheet, styles.actions, { paddingBottom: bottom + 8 }]}>
            {footer}
          </Ground>
        )}
      </KeyboardAvoidingView>
    </Ground>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  grow: { flexGrow: 1 },
  content: { flexGrow: 1 },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    // As tall as the button. The logo's clear space reaches a little past it, above and below.
    height: 46,
    paddingHorizontal: space.page,
  },
  pill: { minHeight: 46, justifyContent: 'center', paddingHorizontal: 20, borderRadius: radius.button },
  heading: { paddingHorizontal: space.page, paddingTop: 16, paddingBottom: 20, gap: 2 },
  sheet: {
    paddingHorizontal: space.page,
    paddingTop: 24,
    paddingBottom: 12,
    gap: 20,
    borderTopStartRadius: radius.sheet,
    borderTopEndRadius: radius.sheet,
  },
  // Overlaps the sheet by a hair, so no line of the ground behind shows between the two.
  footer: { marginTop: -1, paddingHorizontal: space.page, paddingTop: 13 },
  actions: { gap: space.gap },
});
