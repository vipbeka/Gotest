import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Icon } from '@/components/brand/Icon';
import type { IconName } from '@/components/brand/icons';
import { Ground } from '@/components/Ground';

const DOT = 112;

/** A list with nothing in it yet: one big dot (p.15), and what will show up here. */
export function Empty({ icon, title, body }: { icon: IconName; title: string; body: string }) {
  return (
    <View style={styles.empty}>
      <Ground name="white" style={styles.dot}>
        <Icon name={icon} size={60} />
      </Ground>
      <View>
        <AppText variant="title">{title}</AppText>
        <AppText>{body}</AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  empty: { flexGrow: 1, justifyContent: 'center', gap: 20, paddingVertical: 24 },
  dot: { width: DOT, height: DOT, borderRadius: DOT / 2, alignItems: 'center', justifyContent: 'center' },
});
