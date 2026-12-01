import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useRef, useState } from 'react';
import {
  Pressable,
  ScrollView,
  Text,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type ScrollViewInstance,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Boton, s } from '@/components/ui';
import { useSesion } from '@/lib/sesion';
import { ANCHO_MAX, C, R } from '@/lib/tema';
import { useTutorial, type Rol } from '@/lib/tutorial';

type Diapo = { emoji: string; fondo: string; insignias: [string, string]; titulo: string; texto: string };

const DIAPOS = {
  buscar: {
    emoji: '🔍',
    fondo: '#EEF2FF',
    insignias: ['🍪 Postres', '🌮 Comida'],
    titulo: 'Encuentra qué comprar',
    texto: 'Busca por nombre o filtra por categoría. Arriba salen los vendedores que están en el campus ahora.',
  },
  mapa: {
    emoji: '🗺️',
    fondo: '#DCFCE7',
    insignias: ['🟢 En el campus', '📍 16 puntos'],
    titulo: '¿Quién está en CUCEI?',
    texto: 'En el mapa ves en qué punto está cada vendedor y hasta qué hora. Toca un punto para ver quién vende ahí.',
  },
  apartar: {
    emoji: '🛍️',
    fondo: '#FEF3C7',
    insignias: ['💵 Pagas en persona', '💬 WhatsApp'],
    titulo: 'Aparta y recoge',
    texto: 'Aparta con un toque, con cantidad y nota. Pagas en persona cuando te veas con el vendedor.',
  },
  seguir: {
    emoji: '❤️',
    fondo: '#FCE7F3',
    insignias: ['⭐ Reseñas', '🔔 Avisos'],
    titulo: 'Sigue tus tiendas favoritas',
    texto: 'Sigue a tus vendedores para encontrarlos rápido y califícalos cuando recibas lo que apartaste.',
  },
  tienda: {
    emoji: '🏪',
    fondo: '#EEF2FF',
    insignias: ['📸 Foto', '💳 Formas de pago'],
    titulo: 'Abre tu tienda en un minuto',
    texto: 'Ponle nombre, foto, categoría y cómo te pueden pagar. Es gratis y es para alumnos de CUCEI.',
  },
  aqui: {
    emoji: '📍',
    fondo: '#DCFCE7',
    insignias: ['🟢 Estoy aquí', '⏰ Por horas'],
    titulo: 'Di dónde estás',
    texto: 'Al llegar al campus toca "Estoy aquí": sales en el mapa y en "En el campus ahora" el tiempo que elijas.',
  },
  productos: {
    emoji: '📦',
    fondo: '#FEF3C7',
    insignias: ['🔢 Piezas', '📅 Por encargo'],
    titulo: 'Tus productos, bajo control',
    texto: 'Sube foto y precio, lleva tus piezas y márcalo agotado con un toque. También aceptas encargos con fecha.',
  },
  pedidos: {
    emoji: '🔔',
    fondo: '#FCE7F3',
    insignias: ['✅ Aceptar', '📊 Métricas'],
    titulo: 'Atiende tus apartados',
    texto: 'Te avisamos cuando te apartan algo. Acéptalo, márcalo como entregado y revisa tus métricas de la semana.',
  },
} satisfies Record<string, Diapo>;

type ClaveDiapo = keyof typeof DIAPOS;

const ORDEN: Record<Rol, ClaveDiapo[]> = {
  comprar: ['buscar', 'mapa', 'apartar', 'seguir'],
  vender: ['tienda', 'aqui', 'productos', 'pedidos'],
  ambos: ['buscar', 'mapa', 'apartar', 'tienda', 'aqui'],
};

const OPCIONES: { rol: Rol; emoji: string; titulo: string; texto: string }[] = [
  { rol: 'comprar', emoji: '🛍️', titulo: 'Vengo a comprar', texto: 'Comida, postres, accesorios y más de alumnos.' },
  { rol: 'vender', emoji: '🏪', titulo: 'Vengo a vender', texto: 'Abre tu tienda y que te encuentren en el campus.' },
  { rol: 'ambos', emoji: '🎈', titulo: 'Las dos cosas', texto: 'Compro y también tengo mi emprendimiento.' },
];

function Ilustracion({ d }: { d: Pick<Diapo, 'emoji' | 'fondo' | 'insignias'> }) {
  return (
    <View style={{ width: 240, height: 220, alignItems: 'center', justifyContent: 'center' }}>
      <View
        style={{
          width: 180,
          height: 180,
          borderRadius: 90,
          backgroundColor: d.fondo,
          alignItems: 'center',
          justifyContent: 'center',
        }}>
        <Text style={{ fontSize: 84 }}>{d.emoji}</Text>
      </View>
      <Insignia texto={d.insignias[0]} style={{ position: 'absolute', top: 18, left: 0 }} />
      <Insignia texto={d.insignias[1]} style={{ position: 'absolute', bottom: 14, right: 0 }} />
    </View>
  );
}

function Insignia({ texto, style }: { texto: string; style: object }) {
  return (
    <View
      style={[
        {
          backgroundColor: C.tarjeta,
          borderRadius: R.full,
          paddingVertical: 6,
          paddingHorizontal: 12,
          borderWidth: 1,
          borderColor: C.borde,
          shadowColor: '#000',
          shadowOpacity: 0.08,
          shadowRadius: 8,
          shadowOffset: { width: 0, height: 3 },
          elevation: 3,
        },
        style,
      ]}>
      <Text style={{ fontSize: 13, fontWeight: '700', color: C.texto }}>{texto}</Text>
    </View>
  );
}

export default function Bienvenida() {
  const { session } = useSesion();
  const { terminarBienvenida } = useTutorial();
  const [rol, setRol] = useState<Rol | null>(null);
  const [ancho, setAncho] = useState(0);
  const [indice, setIndice] = useState(0);
  const carrusel = useRef<ScrollViewInstance>(null);

  const diapos = rol ? ORDEN[rol] : [];
  const total = diapos.length + 1; // + la pantalla final
  const esUltima = indice === total - 1;

  const salir = (destino?: '/login') => {
    terminarBienvenida(rol);
    if (destino) router.replace(destino);
    else if (router.canGoBack()) router.back();
    else router.replace('/');
  };

  const irA = (i: number) => {
    setIndice(i);
    carrusel.current?.scrollTo({ x: i * ancho, animated: true });
  };

  const alDeslizar = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (!ancho) return;
    const i = Math.round(e.nativeEvent.contentOffset.x / ancho);
    if (i !== indice) setIndice(i);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.fondo }}>
      <View style={{ flex: 1, width: '100%', maxWidth: ANCHO_MAX, alignSelf: 'center' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16 }}>
          {rol ? (
            <Pressable
              onPress={() => (indice === 0 ? setRol(null) : irA(indice - 1))}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel="Atrás">
              <Ionicons name="chevron-back" size={26} color={C.textoSuave} />
            </Pressable>
          ) : (
            <View style={{ width: 26 }} />
          )}
          <Pressable onPress={() => salir()} hitSlop={10} accessibilityRole="button">
            <Text style={{ fontSize: 15, fontWeight: '700', color: C.textoSuave }}>Saltar</Text>
          </Pressable>
        </View>

        {!rol ? (
          <ScrollView contentContainerStyle={{ padding: 24, gap: 20, alignItems: 'center' }}>
            <Ilustracion d={{ emoji: '🎈', fondo: C.primarioSuave, insignias: ['🍪 Brownies', '🟢 En el campus'] }} />
            <View style={{ gap: 8, alignItems: 'center' }}>
              <Text style={{ fontSize: 30, fontWeight: '800', color: C.texto, textAlign: 'center' }}>
                ¡Bienvenido a MiGlobo!
              </Text>
              <Text style={[s.suave, { fontSize: 16, textAlign: 'center', lineHeight: 22 }]}>
                El mercado de los emprendedores de CUCEI. Como en el Globo: aquí encuentras qué comer y qué comprarle a
                otros alumnos.
              </Text>
            </View>
            <Text style={[s.etiqueta, { alignSelf: 'flex-start', fontSize: 16 }]}>¿Qué vienes a hacer?</Text>
            <View style={{ gap: 12, width: '100%' }}>
              {OPCIONES.map((o) => (
                <Pressable
                  key={o.rol}
                  onPress={() => {
                    setRol(o.rol);
                    setIndice(0);
                  }}
                  accessibilityRole="button"
                  style={({ pressed }) => [
                    s.tarjeta,
                    { flexDirection: 'row', alignItems: 'center', gap: 14, opacity: pressed ? 0.7 : 1 },
                  ]}>
                  <View
                    style={{
                      width: 52,
                      height: 52,
                      borderRadius: R.md,
                      backgroundColor: C.primarioSuave,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}>
                    <Text style={{ fontSize: 28 }}>{o.emoji}</Text>
                  </View>
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text style={[s.texto, { fontWeight: '800', fontSize: 16 }]}>{o.titulo}</Text>
                    <Text style={s.suave}>{o.texto}</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={22} color={C.textoSuave} />
                </Pressable>
              ))}
            </View>
          </ScrollView>
        ) : (
          <>
            <View style={{ flex: 1 }} onLayout={(e) => setAncho(e.nativeEvent.layout.width)}>
              {ancho > 0 && (
                <ScrollView
                  ref={carrusel}
                  horizontal
                  pagingEnabled
                  showsHorizontalScrollIndicator={false}
                  onScroll={alDeslizar}
                  scrollEventThrottle={32}>
                  {diapos.map((clave) => {
                    const d = DIAPOS[clave];
                    return (
                      <View key={clave} style={{ width: ancho, alignItems: 'center', justifyContent: 'center', padding: 28, gap: 24 }}>
                        <Ilustracion d={d} />
                        <View style={{ gap: 10, maxWidth: 420 }}>
                          <Text style={{ fontSize: 26, fontWeight: '800', color: C.texto, textAlign: 'center' }}>
                            {d.titulo}
                          </Text>
                          <Text style={[s.suave, { fontSize: 16, textAlign: 'center', lineHeight: 23 }]}>{d.texto}</Text>
                        </View>
                      </View>
                    );
                  })}
                  <View style={{ width: ancho, alignItems: 'center', justifyContent: 'center', padding: 28, gap: 24 }}>
                    <Ilustracion d={{ emoji: '🎈', fondo: C.primarioSuave, insignias: ['✨ Gratis', '🎓 Solo CUCEI'] }} />
                    <View style={{ gap: 10, maxWidth: 420 }}>
                      <Text style={{ fontSize: 26, fontWeight: '800', color: C.texto, textAlign: 'center' }}>
                        ¡Listo para empezar!
                      </Text>
                      <Text style={[s.suave, { fontSize: 16, textAlign: 'center', lineHeight: 23 }]}>
                        {session
                          ? 'Ya puedes usar MiGlobo. Te dejamos consejos cortos la primera vez que entres a cada pantalla.'
                          : rol === 'comprar'
                            ? 'Crea tu cuenta para apartar, o explora primero el catálogo y el mapa sin cuenta.'
                            : 'Crea tu cuenta para abrir tu tienda, o explora primero sin cuenta.'}
                      </Text>
                    </View>
                  </View>
                </ScrollView>
              )}
            </View>

            <View style={{ padding: 24, gap: 16 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 6 }}>
                {Array.from({ length: total }, (_, i) => (
                  <Pressable key={i} onPress={() => irA(i)} hitSlop={6} accessibilityLabel={`Paso ${i + 1} de ${total}`}>
                    <View
                      style={{
                        width: i === indice ? 22 : 8,
                        height: 8,
                        borderRadius: 4,
                        backgroundColor: i === indice ? C.primario : C.borde,
                      }}
                    />
                  </Pressable>
                ))}
              </View>
              {!esUltima ? (
                <Boton titulo="Siguiente" icono="arrow-forward" onPress={() => irA(indice + 1)} />
              ) : session ? (
                <Boton titulo="Empezar" icono="rocket-outline" onPress={() => salir()} />
              ) : (
                <View style={{ gap: 8 }}>
                  <Boton titulo="Crear cuenta" icono="person-add-outline" onPress={() => salir('/login')} />
                  <Boton tipo="texto" titulo="Explorar sin cuenta" onPress={() => salir()} />
                </View>
              )}
            </View>
          </>
        )}
      </View>
    </SafeAreaView>
  );
}
