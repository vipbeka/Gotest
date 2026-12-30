import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { DemoNote } from '@/components/DemoNote';
import { Field, FieldGroup, Input } from '@/components/Field';
import { Lane } from '@/components/Lane';
import { Screen } from '@/components/Screen';
import { employees } from '@/data/seed';
import { useSession } from '@/store/session';
import { controlHeight } from '@/theme';

/** Email and password, neither of them checked or stored. */
export default function EmployeeSignIn() {
  const router = useRouter();
  const signIn = useSession((s) => s.signIn);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [shown, setShown] = useState(false);

  return (
    <Screen
      ground="yellow"
      title="يعطيك العافية"
      subtitle="سجّل دخولك وشف الطلبات."
      onBack={() => router.dismissTo('/')}
      banner={<Lane />}
      footer={<Button label="ادخل" sends onPress={() => signIn('employee', employees[0]!.id)} />}>
      <Field
        label="البريد الإلكتروني"
        value={email}
        onChangeText={setEmail}
        placeholder="اكتب بريدك"
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
      />
      <FieldGroup label="كلمة المرور">
        <View>
          <Input
            accessibilityLabel="كلمة المرور"
            value={password}
            onChangeText={setPassword}
            placeholder="اكتب كلمة المرور"
            secureTextEntry={!shown}
            autoCapitalize="none"
            autoCorrect={false}
            style={styles.password}
          />
          <Pressable accessibilityRole="button" onPress={() => setShown(!shown)} style={styles.reveal}>
            <AppText variant="label" style={styles.underline}>
              {shown ? 'أخفها' : 'أظهرها'}
            </AppText>
          </Pressable>
        </View>
      </FieldGroup>
      <DemoNote>أي بريد وأي كلمة مرور تمشي.</DemoNote>
    </Screen>
  );
}

const styles = StyleSheet.create({
  password: { paddingEnd: 96 },
  reveal: {
    position: 'absolute',
    end: 0,
    height: controlHeight,
    paddingHorizontal: 18,
    justifyContent: 'center',
  },
  underline: { textDecorationLine: 'underline' },
});
