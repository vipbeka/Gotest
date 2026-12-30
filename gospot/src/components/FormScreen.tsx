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
import { radius, space } from '@/theme';

const SYMBOL = 38;

interface FormScreenProps {
  /** Black for the customer, yellow for the employee, as in the two app icons (p.19). */
  ground: 'asphalt' | 'yellow';
  title: string;
  subtitle: string;
  onBack: () => void;
  /** Sits between the title and the form: the step road or the lane. */
  banner?: ReactNode;
  footer: ReactNode;
  children: ReactNode;
}

/**
 * Title on the role's colour, form on sand, and one action that stays above the keyboard. The title
 * scrolls away with the form, so a small phone with the keyboard up still shows the field in use.
 */
export function FormScreen({ ground, title, subtitle, onBack, banner, footer, children }: FormScreenProps) {
  const insets = useSafeAreaInsets();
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

  // A new title is a new form, so it starts from the top.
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
            <Pressable accessibilityRole="button" onPress={onBack} hitSlop={8}>
              <Ground name="white" style={styles.back}>
                <AppText variant="label">رجوع</AppText>
              </Ground>
            </Pressable>
            <Logo kind="symbol" width={SYMBOL} />
          </View>
          <View style={styles.heading}>
            <AppText variant="hero" accessibilityRole="header">
              {title}
            </AppText>
            <AppText soft>{subtitle}</AppText>
          </View>
          {banner}
          <Ground
            name="sand"
            style={styles.sheet}
            onLayout={(e) => (sheetY.current = e.nativeEvent.layout.y)}>
            <RevealContext value={reveal}>{children}</RevealContext>
          </Ground>
        </ScrollView>
        <Ground name="sand" style={[styles.footer, { paddingBottom: bottom + 8 }]}>
          {footer}
        </Ground>
      </KeyboardAvoidingView>
    </Ground>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  content: { flexGrow: 1 },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingStart: space.page,
    // The logo brings its own clear space, so take that off the margin to keep it on the grid.
    paddingEnd: space.page - clearSpace('symbol', SYMBOL),
  },
  back: { minHeight: 46, justifyContent: 'center', paddingHorizontal: 20, borderRadius: radius.button },
  heading: { paddingHorizontal: space.page, paddingTop: 12, paddingBottom: 20, gap: 2 },
  sheet: {
    flexGrow: 1,
    paddingHorizontal: space.page,
    paddingTop: 24,
    paddingBottom: 12,
    gap: 20,
    borderTopStartRadius: radius.sheet,
    borderTopEndRadius: radius.sheet,
  },
  // Overlaps the form by a hair, so no line of the dark ground shows between two sand surfaces.
  footer: { marginTop: -1, paddingHorizontal: space.page, paddingTop: 13 },
});
