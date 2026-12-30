import { browserDirection } from '@/rtl';

import { Rubik_400Regular } from '@expo-google-fonts/rubik/400Regular';
import { Rubik_500Medium } from '@expo-google-fonts/rubik/500Medium';
import { Rubik_700Bold } from '@expo-google-fonts/rubik/700Bold';
import { Rubik_800ExtraBold } from '@expo-google-fonts/rubik/800ExtraBold';
import { useFonts } from 'expo-font';
import { Stack, type ErrorBoundaryProps } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { View } from 'react-native';

import { DemoSwitch } from '@/components/DemoSwitch';
import { Message } from '@/components/Message';
import { useOrders } from '@/store/orders';
import { useSession } from '@/store/session';
import { colors } from '@/theme';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Rubik_400Regular,
    Rubik_500Medium,
    Rubik_700Bold,
    Rubik_800ExtraBold,
  });
  const { role, hydrated, splashDone } = useSession();
  const ordersHydrated = useOrders((s) => s.hydrated);
  const ready = fontsLoaded && hydrated && ordersHydrated;

  useEffect(() => {
    if (fontError) throw fontError;
  }, [fontError]);

  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);

  if (!ready) return null;

  // The one part of the app that is open: the gate, or the folder of the role that is signed in.
  // Everything else is blocked and leads back here, so a customer can never reach an employee screen,
  // and any screen added to a role's folder is covered already.
  const open = splashDone && role ? role : 'index';
  const signedOut = splashDone && !role;

  return (
    <View style={{ flex: 1, backgroundColor: colors.asphalt }} {...browserDirection}>
      <Stack
        screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.asphalt } }}>
        <Stack.Protected guard={open === 'index'} redirectTo={open}>
          <Stack.Screen name="index" options={{ animation: 'fade' }} />
        </Stack.Protected>
        <Stack.Protected guard={signedOut} redirectTo={open}>
          <Stack.Screen name="auth/customer" />
          <Stack.Screen name="auth/employee" />
        </Stack.Protected>
        <Stack.Protected guard={open === 'customer'} redirectTo={open}>
          <Stack.Screen name="customer" options={{ animation: 'fade' }} />
        </Stack.Protected>
        <Stack.Protected guard={open === 'employee'} redirectTo={open}>
          <Stack.Screen name="employee" options={{ animation: 'fade' }} />
        </Stack.Protected>
      </Stack>
      {__DEV__ && <DemoSwitch />}
    </View>
  );
}

export function ErrorBoundary({ retry }: ErrorBoundaryProps) {
  return (
    <Message
      title="صار عندنا خلل"
      body="مو منك، منّا."
      action="جرّب مرة ثانية"
      onAction={retry}
    />
  );
}
