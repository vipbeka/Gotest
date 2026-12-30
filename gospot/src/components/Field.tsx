import { createContext, use, useRef, useState, type ReactNode } from 'react';
import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { AppText } from '@/components/AppText';
import { colors, controlHeight, placeholderColor, radius, type } from '@/theme';

/** Set by the form around the fields: brings the field at this height into view above the keyboard. */
export const RevealContext = createContext<(y: number) => void>(() => {});

/** Set by each group for the inputs inside it. An input calls it when it takes focus. */
export const FocusContext = createContext<() => void>(() => {});

/** A label with whatever inputs belong to it. */
export function FieldGroup({ label, children }: { label: string; children: ReactNode }) {
  const reveal = use(RevealContext);
  const y = useRef(0);
  return (
    <FocusContext value={() => reveal(y.current)}>
      <View style={styles.group} onLayout={(e) => (y.current = e.nativeEvent.layout.y)}>
        <AppText variant="label">{label}</AppText>
        {children}
      </View>
    </FocusContext>
  );
}

export function Input({ style, onBlur, ...rest }: Omit<TextInputProps, 'onFocus'>) {
  const revealGroup = use(FocusContext);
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
        revealGroup();
      }}
      onBlur={(e) => {
        setFocused(false);
        onBlur?.(e);
      }}
      style={[styles.input, focused && styles.focused, style]}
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
  focused: { borderColor: colors.asphalt },
});
