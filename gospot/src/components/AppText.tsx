import { StyleSheet, Text, type TextProps } from 'react-native';

import { useGround } from '@/components/Ground';
import { type, type TypeName } from '@/theme';

interface AppTextProps extends TextProps {
  variant?: TypeName;
  /** The quieter ink the book uses for the line under a title. */
  soft?: boolean;
  /** Only for labels inside buttons and boxes. Everything else is right aligned. */
  center?: boolean;
}

export function AppText({ variant = 'body', soft, center, style, ...rest }: AppTextProps) {
  const ground = useGround();
  // The dots of a final ي hang below the book's tight title lines, and iOS cuts off whatever leaves
  // the box. This gives them room to draw and takes the same room back from the layout.
  const room = Math.ceil(type[variant].fontSize / 4);
  return (
    <Text
      maxFontSizeMultiplier={1.25}
      {...rest}
      style={[
        styles.base,
        type[variant],
        { color: soft ? ground.softInk : ground.ink, paddingBottom: room, marginBottom: -room },
        center && styles.center,
        style,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  base: { includeFontPadding: false },
  center: { textAlign: 'center' },
});
