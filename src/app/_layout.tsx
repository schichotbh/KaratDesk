import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Archivo_400Regular, Archivo_500Medium, Archivo_600SemiBold, Archivo_700Bold, Archivo_800ExtraBold, useFonts } from '@expo-google-fonts/archivo';
import { PurchaseProvider } from '@/state/purchase';
import { color } from '@/theme/tokens';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded] = useFonts({ Archivo_400Regular, Archivo_500Medium, Archivo_600SemiBold, Archivo_700Bold, Archivo_800ExtraBold });
  useEffect(() => { if (loaded) SplashScreen.hideAsync(); }, [loaded]);
  if (!loaded) return null;
  return (
    <PurchaseProvider>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: color.paper } }}>
        <Stack.Screen name="index" options={{ title: 'Ankauf · KaratDesk' }} />
        <Stack.Screen name="angebot" options={{ title: 'Ihr Angebot', presentation: 'fullScreenModal' }} />
        <Stack.Screen name="abschluss" options={{ title: 'Abschluss · KaratDesk', gestureEnabled: false }} />
        <Stack.Screen name="beleg" options={{ title: 'Beleg · KaratDesk', gestureEnabled: false }} />
      </Stack>
    </PurchaseProvider>
  );
}
