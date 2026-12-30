import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Ground } from '@/components/Ground';
import { useEdges } from '@/edges';
import { space } from '@/theme';

interface MessageProps {
  title: string;
  body: string;
  action: string;
  onAction: () => void;
}

/** A full screen that says one thing and offers one way on. */
export function Message({ title, body, action, onAction }: MessageProps) {
  const { top, bottom } = useEdges();
  return (
    <Ground name="sand" style={[styles.screen, { paddingTop: top, paddingBottom: bottom }]}>
      <View style={styles.text}>
        <AppText variant="hero" accessibilityRole="header">
          {title}
        </AppText>
        <AppText>{body}</AppText>
      </View>
      <Button label={action} onPress={onAction} />
    </Ground>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, paddingHorizontal: space.page },
  text: { flex: 1, justifyContent: 'center', gap: 8 },
});
