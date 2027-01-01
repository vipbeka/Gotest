import { Platform, StyleSheet, View, type ViewProps } from 'react-native';

/** Phones take a direction as a style, and the browser preview only as an attribute. */
const browser = Platform.OS === 'web' ? ({ dir: 'ltr' } as const) : {};

/** A box laid out from the left inside the right-to-left app: the maps, and the digits of a code. */
export function LeftToRight({ style, ...rest }: ViewProps) {
  return <View {...rest} {...browser} style={[styles.box, style]} />;
}

const styles = StyleSheet.create({
  box: Platform.OS === 'web' ? {} : { direction: 'ltr' },
});
