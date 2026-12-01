import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Text, View } from 'react-native';

import { ConsejoFlotante, GuiaInicial } from '@/components/guia';
import { useNotificaciones } from '@/lib/notificaciones';
import { SesionProvider, useSesion } from '@/lib/sesion';
import { faltanLlaves } from '@/lib/supabase';
import { C } from '@/lib/tema';
import { TutorialProvider } from '@/lib/tutorial';

SplashScreen.preventAutoHideAsync();

function Rutas() {
  const { cargando } = useSesion();
  useNotificaciones();

  useEffect(() => {
    if (!cargando) SplashScreen.hideAsync();
  }, [cargando]);

  return (
    <Stack
      screenOptions={{
        headerTintColor: C.primario,
        headerTitleStyle: { fontWeight: '700', color: C.texto },
        headerBackButtonDisplayMode: 'minimal',
        contentStyle: { backgroundColor: C.fondo },
      }}>
      <Stack.Screen name="(tabs)" options={{ headerShown: false, title: 'MiGlobo' }} />
      <Stack.Screen name="login" options={{ presentation: 'modal', title: 'Entrar' }} />
      <Stack.Screen name="tienda/[id]" options={{ title: 'Tienda' }} />
      <Stack.Screen name="tienda/editar" options={{ presentation: 'modal', title: 'Mi tienda' }} />
      <Stack.Screen name="producto/[id]" options={{ title: 'Producto' }} />
      <Stack.Screen name="producto/editar" options={{ presentation: 'modal', title: 'Producto' }} />
      <Stack.Screen name="qr" options={{ presentation: 'modal', title: 'Mi código QR' }} />
      <Stack.Screen
        name="bienvenida"
        options={{ presentation: 'fullScreenModal', headerShown: false, gestureEnabled: false, title: 'Bienvenida' }}
      />
    </Stack>
  );
}

export default function Layout() {
  if (faltanLlaves) {
    SplashScreen.hideAsync();
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 8 }}>
        <Text style={{ fontSize: 20, fontWeight: '800' }}>Falta configurar Supabase</Text>
        <Text style={{ textAlign: 'center', color: C.textoSuave }}>
          Copia app/.env.example como app/.env.local, llena la URL y la llave del proyecto y vuelve a correr npx
          expo start.
        </Text>
      </View>
    );
  }
  return (
    <SesionProvider>
      <TutorialProvider>
        <StatusBar style="dark" />
        <View style={{ flex: 1 }}>
          <Rutas />
          <ConsejoFlotante />
        </View>
        <GuiaInicial />
      </TutorialProvider>
    </SesionProvider>
  );
}
