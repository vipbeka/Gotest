import { createContext, use, useRef, useState, type ReactNode } from 'react';
import { Platform, StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { AppText } from '@/components/AppText';
import { colors, controlHeight, placeholderColor, radius, type } from '@/theme';

/**
 * Brings whatever took focus into view above the keyboard. The screen scrolls, and every group on the
 * way up adds how far down it sits.
 */
export const RevealContext = createContext<(y: number) => void>(() => {});

/** Inputs that belong together, under their label if they have one. Groups can hold other groups. */
export function FieldGroup({ label, children }: { label?: string; children: ReactNode }) {
  const reveal = use(RevealContext);
  const y = useRef(0);
  return (
    <RevealContext value={(inside) => reveal(y.current + inside)}>
      <View style={styles.group} onLayout={(e) => (y.current = e.nativeEvent.layout.y)}>
        {label && <AppText variant="label">{label}</AppText>}
        {children}
      </View>
    </RevealContext>
  );
}

export function Input({ style, onBlur, ...rest }: Omit<TextInputProps, 'onFocus'>) {
  const reveal = use(RevealContext);
  const [focused, setFocused] = useState(false);
  return (
    <TextInput
      placeholderTextColor={placeholderColor}
      selectionColor={colors.yellow}
      cursorColor={colors.asphalt}
      maxFontSizeMultiplier={1.25}
      {...rest}
      onFocus={() => {
        setFocused(true);
        reveal(0);
      }}
      onBlur={(e) => {
        setFocused(false);
        onBlur?.(e);
      }}
      style={[styles.input, !rest.multiline && styles.oneLine, focused && styles.focused, style]}
    />
  );
}

/** The common case: one label, one input. */
export function Field({ label, ...input }: { label: string } & Omit<TextInputProps, 'onFocus'>) {
  return (
    <FieldGroup label={label}>
      <Input accessibilityLabel={label} {...input} />
    </FieldGroup>
  );
}

// A browser cuts the text of a field to its line, and with it the dots of a final ي. What is typed needs
// a line as tall as the field, since any shorter one is ignored. The grey example needs to be let out.
const inBrowser = Platform.OS === 'web';
if (inBrowser) {
  const rule = document.createElement('style');
  rule.textContent = 'input::placeholder { overflow: visible !important }';
  document.head.append(rule);
}

const styles = StyleSheet.create({
  group: { gap: 8 },
  input: {
    height: controlHeight,
    paddingHorizontal: 18,
    borderRadius: radius.card,
    borderWidth: 2,
    borderColor: colors.sandDark,
    backgroundColor: colors.white,
    color: colors.asphalt,
    fontFamily: type.body.fontFamily,
    fontSize: type.body.fontSize,
    textAlign: 'start',
    // The border shows focus. This drops the second ring a browser adds.
    outlineStyle: 'solid',
    outlineWidth: 0,
  },
  oneLine: inBrowser ? { lineHeight: controlHeight } : {},
  focused: { borderColor: colors.asphalt },
});
