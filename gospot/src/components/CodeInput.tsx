import { use, useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { RevealContext } from '@/components/Field';
import { Ground } from '@/components/Ground';
import { LeftToRight } from '@/components/LeftToRight';
import { digitsOnly } from '@/text';
import { colors, radius } from '@/theme';

interface CodeInputProps {
  label: string;
  value: string;
  onChange: (code: string) => void;
  autoFocus?: boolean;
}

const LENGTH = 4;

/** Four boxes over one real input, so paste, delete and screen readers behave normally. */
export function CodeInput({ label, value, onChange, autoFocus }: CodeInputProps) {
  const reveal = use(RevealContext);
  const [focused, setFocused] = useState(false);
  const active = Math.min(value.length, LENGTH - 1);
  return (
    <View>
      {/* Numbers run left to right even here. Without this a 4826 would show as 6284. */}
      <LeftToRight style={styles.boxes} aria-hidden>
        {Array.from({ length: LENGTH }, (_, i) => (
          <Ground
            key={i}
            name="white"
            style={[styles.box, focused && i === active && styles.activeBox]}>
            <AppText variant="hero" center>
              {value[i] ?? ''}
            </AppText>
          </Ground>
        ))}
      </LeftToRight>
      <TextInput
        accessibilityLabel={label}
        value={value}
        onChangeText={(text) => onChange(digitsOnly(text, LENGTH))}
        onFocus={() => {
          setFocused(true);
          reveal(0);
        }}
        onBlur={() => setFocused(false)}
        autoFocus={autoFocus}
        keyboardType="number-pad"
        caretHidden
        style={styles.input}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  boxes: { flexDirection: 'row', gap: 12 },
  box: {
    flex: 1,
    height: 72,
    justifyContent: 'center',
    borderRadius: radius.card,
    borderWidth: 2,
    borderColor: colors.sandDark,
  },
  activeBox: { borderColor: colors.asphalt },
  // Invisible by colour, not by opacity: iOS ignores touches on a view that is fully transparent.
  input: {
    ...StyleSheet.absoluteFill,
    color: 'transparent',
    backgroundColor: 'transparent',
    outlineStyle: 'solid',
    outlineWidth: 0,
  },
});
