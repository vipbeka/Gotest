import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { colors, fonts } from '@/theme';

/** Says plainly that this sign-in is not real. */
export function DemoNote({ children }: { children: string }) {
  return (
    <View style={styles.box}>
      <AppText variant="note">
        <AppText variant="note" style={styles.lead}>
          نسخة تجريبية.
        </AppText>{' '}
        {children}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 16,
    backgroundColor: colors.sandDark,
  },
  lead: { fontFamily: fonts.extraBold },
});
