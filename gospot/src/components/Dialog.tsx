import type { ReactNode } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Ground } from '@/components/Ground';
import { useEdges } from '@/edges';
import { browserDirection } from '@/rtl';
import { radius, space } from '@/theme';

interface DialogProps {
  title: string;
  onClose: () => void;
  children: ReactNode;
}

/** Asks or tells one thing over the screen. Pressing outside it, or Android's back, closes it. */
export function Dialog({ title, onClose, children }: DialogProps) {
  const { bottom } = useEdges();
  return (
    <Modal transparent animationType="fade" statusBarTranslucent navigationBarTranslucent onRequestClose={onClose}>
      <View {...browserDirection} style={styles.screen}>
        <Pressable accessibilityLabel="أغلق" onPress={onClose} style={styles.behind} />
        <Ground name="sand" style={[styles.sheet, { paddingBottom: bottom }]}>
          <AppText variant="title" accessibilityRole="header">
            {title}
          </AppText>
          {children}
        </Ground>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, justifyContent: 'flex-end' },
  behind: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(22, 25, 29, 0.6)' },
  sheet: {
    gap: space.gap,
    paddingTop: 28,
    paddingHorizontal: space.page,
    borderTopStartRadius: radius.sheet,
    borderTopEndRadius: radius.sheet,
  },
});
