import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Line, Rect } from 'react-native-svg';

import { AppText } from '@/components/AppText';
import { Car } from '@/components/brand/Car';
import { Button } from '@/components/Button';
import { DemoNote } from '@/components/DemoNote';
import { Field, FieldGroup, Input } from '@/components/Field';
import { FormScreen } from '@/components/FormScreen';
import { employees } from '@/data/seed';
import { useSession } from '@/store/session';
import { colors, controlHeight } from '@/theme';

const LANE = 56;

/** The road runs edge to edge (p.15) with the car on it (p.18). */
function Lane() {
  return (
    <View style={styles.lane}>
      <Svg width="100%" height={LANE}>
        <Rect width="100%" height={LANE} fill={colors.asphalt} />
        <Line
          x1={8}
          x2="100%"
          y1={LANE / 2}
          y2={LANE / 2}
          stroke={colors.yellow}
          strokeWidth={4}
          strokeDasharray={[18, 15]}
        />
      </Svg>
      <View style={styles.car}>
        <Car color="white" length={72} heading={-90} />
      </View>
    </View>
  );
}

/** Email and password, neither of them checked or stored. */
export default function EmployeeSignIn() {
  const router = useRouter();
  const signIn = useSession((s) => s.signIn);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [shown, setShown] = useState(false);

  return (
    <FormScreen
      ground="yellow"
      title="يعطيك العافية"
      subtitle="سجّل دخولك وشف الطلبات."
      onBack={() => router.dismissTo('/')}
      banner={<Lane />}
      footer={<Button label="ادخل" onPress={() => signIn('employee', employees[0]!.id)} />}>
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
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  lane: { height: LANE, marginBottom: 24 },
  car: { position: 'absolute', top: 0, bottom: 0, start: 72, justifyContent: 'center' },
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
