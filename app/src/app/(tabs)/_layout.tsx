import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import type { ComponentProps } from 'react';
import type { ColorValue } from 'react-native';

import { BotonAyuda } from '@/components/guia';
import { C } from '@/lib/tema';

type Icono = ComponentProps<typeof Ionicons>['name'];

function IconoTab({ nombre, color, focused }: { nombre: Icono; color: ColorValue; focused: boolean }) {
  return <Ionicons name={focused ? nombre : (`${nombre}-outline` as Icono)} size={24} color={color as string} />;
}

const icono = (nombre: Icono) =>
  function Icono({ color, focused }: { color: ColorValue; focused: boolean }) {
    return <IconoTab nombre={nombre} color={color} focused={focused} />;
  };

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: C.primario,
        tabBarInactiveTintColor: C.textoSuave,
        headerTitleStyle: { fontWeight: '800', color: C.texto },
        sceneStyle: { backgroundColor: C.fondo },
      }}>
      <Tabs.Screen
        name="index"
        options={{ title: 'MiGlobo', tabBarLabel: 'Inicio', tabBarIcon: icono('home'), headerRight: () => <BotonAyuda /> }}
      />
      <Tabs.Screen name="mapa" options={{ title: '¿Quién está en CUCEI?', tabBarLabel: 'Mapa', tabBarIcon: icono('map') }} />
      <Tabs.Screen name="apartados" options={{ title: 'Apartados', tabBarIcon: icono('bag-handle') }} />
      <Tabs.Screen name="mi-tienda" options={{ title: 'Mi tienda', tabBarIcon: icono('storefront') }} />
    </Tabs>
  );
}
