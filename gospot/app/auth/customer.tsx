import { Stack, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { BackHandler, StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { CodeInput } from '@/components/CodeInput';
import { DemoNote } from '@/components/DemoNote';
import { Field, FieldGroup } from '@/components/Field';
import { blankProfile, complete, ProfileFields, profileOf } from '@/components/ProfileFields';
import { Screen } from '@/components/Screen';
import { StepRoad } from '@/components/StepRoad';
import { useOrders } from '@/store/orders';
import { useSession } from '@/store/session';
import { digitsOnly } from '@/text';
import { space } from '@/theme';

const steps = [
  { title: 'وش رقم جوالك؟', subtitle: 'نكلمك عليه وقت الاستلام.', action: 'أرسلوا الرمز' },
  { title: 'اكتب الرمز', subtitle: '4 أرقام، ونكمّل.', action: 'كمّل' },
  { title: 'عرّفنا على سيارتك', subtitle: 'عشان نعرفها أول ما نوصل.', action: 'ابدأ' },
] as const;

/** One screen, three steps: phone, code, then name and car. Nothing is checked, so nothing blocks. */
export default function CustomerSignIn() {
  const router = useRouter();
  const signIn = useSession((s) => s.signIn);
  const { customers, saveCustomer } = useOrders();
  const [step, setStep] = useState<0 | 1 | 2>(0);
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [profile, setProfile] = useState(blankProfile);

  // A number the demo knows signs in as that customer, any other as the first one. Their details show
  // in grey as the example, and fill any field left empty.
  const known = customers.find((customer) => customer.phone === phone) ?? customers[0]!;
  const car = known.vehicles[0]!;
  const example = profileOf(known, car);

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
    const details = complete(profile, example);
    saveCustomer(known.id, {
      name: details.name,
      phone: phone || known.phone,
      vehicle: { id: car.id, ...details.car },
    });
    signIn('customer', known.id);
  };

  const { title, subtitle, action } = steps[step];

  return (
    <Screen
      ground="asphalt"
      title={title}
      subtitle={subtitle}
      onBack={back}
      banner={
        <View
          accessible
          accessibilityLabel={`الخطوة ${step + 1} من ${steps.length}`}
          style={styles.banner}>
          <StepRoad progress={(step + 1) / steps.length} />
        </View>
      }
      footer={<Button label={action} sends onPress={next} />}>
      {/* A swipe back would drop the whole screen, so it only works on the first step. */}
      <Stack.Screen options={{ gestureEnabled: step === 0 }} />

      {step === 0 && (
        <>
          <Field
            label="رقم الجوال"
            value={phone}
            onChangeText={(text) => setPhone(digitsOnly(text, 10))}
            placeholder={known.phone}
            keyboardType="phone-pad"
          />
          <DemoNote>أي رقم يمشي، وما توصلك رسالة.</DemoNote>
        </>
      )}

      {step === 1 && (
        <>
          <FieldGroup label="رمز الدخول">
            <CodeInput label="رمز الدخول" value={code} onChange={setCode} autoFocus />
          </FieldGroup>
          <DemoNote>أي 4 أرقام تمشي.</DemoNote>
        </>
      )}

      {step === 2 && (
        <>
          <DemoNote>اكتب أي شي، والفاضي نعبّيه لك.</DemoNote>
          <ProfileFields
            value={profile}
            example={example}
            onChange={(patch) => setProfile((old) => ({ ...old, ...patch }))}
          />
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  banner: { paddingHorizontal: space.page, paddingBottom: 24 },
});
