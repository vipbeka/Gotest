import { Pressable, StyleSheet } from 'react-native';

import { AppText } from '@/components/AppText';
import { Ground } from '@/components/Ground';
import { radius } from '@/theme';

interface SegmentedProps<T extends string> {
  options: readonly [T, T];
  selected: T;
  onSelect: (option: T) => void;
}

/** Two answers in one track, as the book asks تمشي ولا أبي سطحة. */
export function Segmented<T extends string>({ options, selected, onSelect }: SegmentedProps<T>) {
  return (
    <Ground name="white" style={styles.track} accessibilityRole="radiogroup">
      {options.map((option) => {
        const checked = option === selected;
        return (
          <Pressable
            key={option}
            accessibilityRole="radio"
            accessibilityState={{ checked }}
            onPress={() => onSelect(option)}>
            <Ground name={checked ? 'yellow' : 'white'} style={styles.option}>
              <AppText variant="label" center>
                {option}
              </AppText>
            </Ground>
          </Pressable>
        );
      })}
    </Ground>
  );
}

const styles = StyleSheet.create({
  track: { flexDirection: 'row', padding: 5, borderRadius: radius.button },
  option: { minHeight: 44, minWidth: 96, justifyContent: 'center', paddingHorizontal: 16, borderRadius: radius.button },
});
