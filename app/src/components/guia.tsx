import { Ionicons } from '@expo/vector-icons';
import { router, usePathname, useRootNavigationState } from 'expo-router';
import { useEffect, useState } from 'react';
import { Animated, Platform, Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useSesion } from '@/lib/sesion';
import { ANCHO_MAX, C, R } from '@/lib/tema';
import { useTutorial } from '@/lib/tutorial';

const PESTANAS = ['/', '/mapa', '/apartados', '/mi-tienda'];

// Abre la bienvenida la primera vez (o cuando alguien pide "Ver tutorial otra vez").
export function GuiaInicial() {
  const { listo, bienvenidaVista } = useTutorial();
  const navegacion = useRootNavigationState();
  const ruta = usePathname();

  useEffect(() => {
    if (!listo || bienvenidaVista || !navegacion?.key || ruta === '/bienvenida') return;
    router.push('/bienvenida');
  }, [listo, bienvenidaVista, navegacion?.key, ruta]);

  return null;
}

// Un consejo por pantalla, la primera vez que se entra a ella.
function consejoPara(ruta: string, conSesion: boolean, conTienda: boolean): { id: string; texto: string } | null {
  if (ruta === '/') {
    return {
      id: 'inicio',
      texto: 'Toca un producto para verlo y apartarlo. La fila 🟢 son vendedores que están en el campus ahora.',
    };
  }
  if (ruta === '/mapa') {
    return {
      id: 'mapa',
      texto: 'Toca un punto del plano para ver quién vende ahí. Activa "dónde suelen estar" para ver sus lugares de siempre.',
    };
  }
  if (ruta === '/apartados' && conSesion) {
    return {
      id: 'apartados',
      texto: 'Aquí sigues lo que apartaste. Cuando el vendedor lo acepte, te decimos dónde recogerlo.',
    };
  }
  if (ruta === '/mi-tienda' && conSesion) {
    return conTienda
      ? {
          id: 'mi-tienda',
          texto: 'Al llegar al campus toca "Estoy aquí" para salir en el mapa. Con el switch marcas un producto como agotado.',
        }
      : { id: 'abrir-tienda', texto: 'Abre tu tienda gratis: nombre, foto y en qué punto del campus sueles estar.' };
  }
  if (ruta.startsWith('/producto/') && ruta !== '/producto/editar') {
    return {
      id: 'producto',
      texto: 'Aparta con un toque y pagas en persona. ¿Dudas? Escríbele al vendedor por WhatsApp.',
    };
  }
  if (ruta.startsWith('/tienda/') && ruta !== '/tienda/editar' && ruta !== '/tienda/metricas') {
    return { id: 'tienda', texto: 'Toca "Seguir tienda" para encontrarla rápido con el filtro "Tiendas que sigo".' };
  }
  return null;
}

export function ConsejoFlotante() {
  const { listo, bienvenidaVista, consejosVistos, cerrarConsejo } = useTutorial();
  const { session, miTienda } = useSesion();
  const ruta = usePathname();
  const insets = useSafeAreaInsets();
  const [aparecer] = useState(() => new Animated.Value(0));

  const consejo = listo && bienvenidaVista ? consejoPara(ruta, !!session, !!miTienda) : null;
  const visible = consejo && !consejosVistos.includes(consejo.id) ? consejo : null;
  const id = visible?.id;

  useEffect(() => {
    if (!id) return;
    aparecer.setValue(0);
    Animated.timing(aparecer, {
      toValue: 1,
      duration: 280,
      delay: 600,
      useNativeDriver: Platform.OS !== 'web',
    }).start();
  }, [id, aparecer]);

  if (!visible) return null;

  const enPestana = PESTANAS.includes(ruta);
  const abajo = insets.bottom + (enPestana ? 64 : 16);

  return (
    <View pointerEvents="box-none" style={{ position: 'absolute', left: 0, right: 0, bottom: abajo, alignItems: 'center' }}>
      <Animated.View
        style={{
          width: '100%',
          maxWidth: ANCHO_MAX,
          paddingHorizontal: 16,
          opacity: aparecer,
          transform: [{ translateY: aparecer.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }) }],
        }}>
        <View
          accessibilityRole="alert"
          style={{
            flexDirection: 'row',
            alignItems: 'flex-start',
            gap: 12,
            padding: 14,
            borderRadius: R.lg,
            backgroundColor: C.texto,
            shadowColor: '#000',
            shadowOpacity: 0.18,
            shadowRadius: 16,
            shadowOffset: { width: 0, height: 6 },
            elevation: 8,
          }}>
          <View
            style={{
              width: 34,
              height: 34,
              borderRadius: 17,
              backgroundColor: 'rgba(245,158,11,0.18)',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
            <Ionicons name="bulb" size={18} color={C.acento} />
          </View>
          <View style={{ flex: 1, gap: 8 }}>
            <Text style={{ color: '#fff', fontSize: 14, lineHeight: 20 }}>{visible.texto}</Text>
            <Pressable onPress={() => cerrarConsejo(visible.id)} hitSlop={8} accessibilityRole="button">
              <Text style={{ color: C.acento, fontWeight: '800', fontSize: 14 }}>Entendido</Text>
            </Pressable>
          </View>
          <Pressable
            onPress={() => cerrarConsejo(visible.id)}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel="Cerrar consejo">
            <Ionicons name="close" size={20} color="rgba(255,255,255,0.7)" />
          </Pressable>
        </View>
      </Animated.View>
    </View>
  );
}

// Botón "?" del encabezado de Inicio: vuelve a mostrar la bienvenida y los consejos.
export function BotonAyuda() {
  const { verDeNuevo } = useTutorial();
  return (
    <Pressable
      onPress={verDeNuevo}
      hitSlop={10}
      accessibilityRole="button"
      accessibilityLabel="Ver tutorial otra vez"
      style={{ marginRight: 16, flexDirection: 'row', alignItems: 'center', gap: 4 }}>
      <Ionicons name="help-circle-outline" size={24} color={C.primario} />
      <Text style={{ color: C.primario, fontWeight: '700', fontSize: 14 }}>Tutorial</Text>
    </Pressable>
  );
}
