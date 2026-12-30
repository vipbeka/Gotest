import { StyleSheet, View } from 'react-native';

import { Chips } from '@/components/Chips';
import { Field, FieldGroup, Input } from '@/components/Field';
import { vehicleColors } from '@/data/seed';
import { digitsOnly, spacePlateLetters } from '@/text';
import { space } from '@/theme';
import type { Customer, Vehicle } from '@/types';

/** What the customer types about themselves and their car. The plate is two fields, as people read it. */
export interface Profile {
  name: string;
  model: string;
  year: string;
  color: string;
  letters: string;
  numbers: string;
}

export const blankProfile: Profile = { name: '', model: '', year: '', color: '', letters: '', numbers: '' };

export const profileOf = ({ name }: Customer, { model, year, color, plate }: Vehicle): Profile => ({
  name,
  model,
  year,
  color,
  letters: plate.slice(0, 5),
  numbers: plate.slice(6),
});

/** What to save. A field left empty keeps what the example shows in it. */
export function complete(typed: Profile, example: Profile) {
  const pick = (key: keyof Profile) => typed[key].trim() || example[key];
  const letters = spacePlateLetters(typed.letters) || example.letters;
  return {
    name: pick('name'),
    car: {
      model: pick('model'),
      year: pick('year'),
      color: pick('color'),
      plate: `${letters} ${pick('numbers')}`,
    },
  };
}

interface ProfileFieldsProps {
  value: Profile;
  example: Profile;
  onChange: (patch: Partial<Profile>) => void;
}

/** Name and car, shared by the last step of signing in and by the page that edits them later. */
export function ProfileFields({ value, example, onChange }: ProfileFieldsProps) {
  return (
    <>
      <Field
        label="اسمك"
        value={value.name}
        onChangeText={(name) => onChange({ name })}
        placeholder={example.name}
      />
      <Field
        label="نوع السيارة"
        value={value.model}
        onChangeText={(model) => onChange({ model })}
        placeholder={example.model}
      />
      <Field
        label="الموديل"
        value={value.year}
        onChangeText={(text) => onChange({ year: digitsOnly(text, 4) })}
        placeholder={example.year}
        keyboardType="number-pad"
      />
      <FieldGroup label="اللون">
        <Chips
          options={vehicleColors}
          selected={[value.color]}
          onPress={(color) => onChange({ color })}
        />
      </FieldGroup>
      <FieldGroup label="رقم اللوحة">
        <View style={styles.plate}>
          <Input
            accessibilityLabel="حروف اللوحة"
            value={value.letters}
            onChangeText={(letters) => onChange({ letters })}
            onBlur={() => onChange({ letters: spacePlateLetters(value.letters) })}
            placeholder={example.letters}
            maxLength={5}
            style={styles.platePart}
          />
          <Input
            accessibilityLabel="أرقام اللوحة"
            value={value.numbers}
            onChangeText={(text) => onChange({ numbers: digitsOnly(text, 4) })}
            placeholder={example.numbers}
            keyboardType="number-pad"
            style={styles.platePart}
          />
        </View>
      </FieldGroup>
    </>
  );
}

const styles = StyleSheet.create({
  plate: { flexDirection: 'row', gap: space.gap },
  platePart: { flex: 1, minWidth: 0, textAlign: 'center' },
});
