import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Ground, useGroundName } from '@/components/Ground';

interface ChipsProps<T extends string> {
  options: readonly T[];
  selected: readonly string[];
  onPress: (option: T) => void;
  /** Several can be chosen at once. */
  multiple?: boolean;
}

/** Short answers to choose from. Yellow marks the choice. */
export function Chips<T extends string>({ options, selected, onPress, multiple }: ChipsProps<T>) {
  const on = useGroundName();
  return (
    <View style={styles.row} accessibilityRole={multiple ? undefined : 'radiogroup'}>
      {options.map((option) => {
        const checked = selected.includes(option);
        return (
          <Pressable
            key={option}
            accessibilityRole={multiple ? 'checkbox' : 'radio'}
            accessibilityState={{ checked }}
            onPress={() => onPress(option)}
            style={styles.cell}>
            <Ground name={checked ? 'yellow' : on === 'sand' ? 'white' : 'sand'} style={styles.chip}>
              <AppText variant="label" center>
                {option}
              </AppText>
            </Ground>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  // Three to a row, as in the book's home screen.
  cell: { flexGrow: 1, flexBasis: '30%' },
  chip: { minHeight: 50, borderRadius: 16, justifyContent: 'center', paddingHorizontal: 8 },
});
