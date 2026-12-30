import { Stack, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { BackHandler, StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { Chips } from '@/components/Chips';
import { CodeInput } from '@/components/CodeInput';
import { DemoNote } from '@/components/DemoNote';
import { Field, FieldGroup, Input } from '@/components/Field';
import { FormScreen } from '@/components/FormScreen';
import { StepRoad } from '@/components/StepRoad';
import { vehicleColors } from '@/data/seed';
import { useOrders } from '@/store/orders';
import { useSession } from '@/store/session';
import { digitsOnly, spacePlateLetters } from '@/text';
import { space } from '@/theme';

const steps = [
  { title: 'وش رقم جوالك؟', subtitle: 'نكلمك عليه وقت الاستلام.', action: 'أرسلوا الرمز' },
  { title: 'اكتب الرمز', subtitle: '4 أرقام، ونكمّل.', action: 'كمّل' },
  { title: 'عرّفنا على سيارتك', subtitle: 'عشان نعرفها أول ما نوصل.', action: 'ابدأ' },
] as const;

const blank = {
  phone: '',
  code: '',
  name: '',
  model: '',
  year: '',
  color: '',
  letters: '',
  numbers: '',
};

/** One screen, three steps: phone, code, then name and car. Nothing is checked, so nothing blocks. */
export default function CustomerSignIn() {
  const router = useRouter();
  const signIn = useSession((s) => s.signIn);
  const { customers, saveCustomer } = useOrders();
  const [step, setStep] = useState<0 | 1 | 2>(0);
  const [form, setForm] = useState(blank);
  const set = (patch: Partial<typeof blank>) => setForm((old) => ({ ...old, ...patch }));

  // A number the demo knows signs in as that customer, any other as the first one. Their details show
  // in grey as the example, and fill any field left empty.
  const known = customers.find(({ phone }) => phone === form.phone) ?? customers[0]!;
  const car = known.vehicles[0]!;
  const [knownLetters, knownNumbers] = [car.plate.slice(0, 5), car.plate.slice(6)];

  const back = () => {
    if (step === 0) router.dismissTo('/');
    else setStep(step === 2 ? 1 : 0);
  };

  // Android's own back button walks the steps too, and only leaves from the first one.
  useEffect(() => {
    if (step === 0) return;
    const press = BackHandler.addEventListener('hardwareBackPress', () => {
      setStep(step === 2 ? 1 : 0);
      return true;
    });
    return () => press.remove();
  }, [step]);

  const next = () => {
    if (step < 2) {
      setStep(step === 0 ? 1 : 2);
      return;
    }
    const letters = spacePlateLetters(form.letters) || knownLetters;
    const numbers = form.numbers || knownNumbers;
    saveCustomer(known.id, {
      name: form.name.trim() || known.name,
      phone: form.phone || known.phone,
      vehicle: {
        id: car.id,
        model: form.model.trim() || car.model,
        year: form.year || car.year,
        color: form.color || car.color,
        plate: `${letters} ${numbers}`,
      },
    });
    signIn('customer', known.id);
  };

  const { title, subtitle, action } = steps[step];

  return (
    <FormScreen
      ground="asphalt"
      title={title}
      subtitle={subtitle}
      onBack={back}
      banner={
        <View style={styles.banner}>
          <StepRoad step={step + 1} of={steps.length} />
        </View>
      }
      footer={<Button label={action} onPress={next} />}>
      {/* A swipe back would drop the whole screen, so it only works on the first step. */}
      <Stack.Screen options={{ gestureEnabled: step === 0 }} />

      {step === 0 && (
        <>
          <Field
            label="رقم الجوال"
            value={form.phone}
            onChangeText={(text) => set({ phone: digitsOnly(text, 10) })}
            placeholder={known.phone}
            keyboardType="phone-pad"
          />
          <DemoNote>أي رقم يمشي، وما توصلك رسالة.</DemoNote>
        </>
      )}

      {step === 1 && (
        <>
          <FieldGroup label="رمز الدخول">
            <CodeInput
              label="رمز الدخول"
              value={form.code}
              onChange={(code) => set({ code })}
              autoFocus
            />
          </FieldGroup>
          <DemoNote>أي 4 أرقام تمشي.</DemoNote>
        </>
      )}

      {step === 2 && (
        <>
          <DemoNote>اكتب أي شي، والفاضي نعبّيه لك.</DemoNote>
          <Field
            label="اسمك"
            value={form.name}
            onChangeText={(name) => set({ name })}
            placeholder={known.name}
          />
          <Field
            label="نوع السيارة"
            value={form.model}
            onChangeText={(model) => set({ model })}
            placeholder={car.model}
          />
          <Field
            label="الموديل"
            value={form.year}
            onChangeText={(text) => set({ year: digitsOnly(text, 4) })}
            placeholder={car.year}
            keyboardType="number-pad"
          />
          <FieldGroup label="اللون">
            <Chips
              options={vehicleColors}
              selected={form.color}
              onSelect={(color) => set({ color })}
            />
          </FieldGroup>
          <FieldGroup label="رقم اللوحة">
            <View style={styles.plate}>
              <Input
                accessibilityLabel="حروف اللوحة"
                value={form.letters}
                onChangeText={(letters) => set({ letters })}
                onBlur={() => set({ letters: spacePlateLetters(form.letters) })}
                placeholder={knownLetters}
                maxLength={5}
                style={styles.platePart}
              />
              <Input
                accessibilityLabel="أرقام اللوحة"
                value={form.numbers}
                onChangeText={(text) => set({ numbers: digitsOnly(text, 4) })}
                placeholder={knownNumbers}
                keyboardType="number-pad"
                style={styles.platePart}
              />
            </View>
          </FieldGroup>
        </>
      )}
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  banner: { paddingHorizontal: space.page, paddingBottom: 24 },
  plate: { flexDirection: 'row', gap: space.gap },
  platePart: { flex: 1, minWidth: 0, textAlign: 'center' },
});
