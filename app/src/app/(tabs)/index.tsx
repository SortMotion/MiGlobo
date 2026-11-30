import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { RefreshControl, ScrollView, Text, TextInput, View, useWindowDimensions } from 'react-native';

import { ProductoCard, TiendaBurbuja } from '@/components/tarjetas';
import { Chip, Pantalla, Titulo, Vacio, s } from '@/components/ui';
import { CATEGORIAS } from '@/lib/categorias';
import { enCampus } from '@/lib/formato';
import { useSesion } from '@/lib/sesion';
import { supabase } from '@/lib/supabase';
import { ANCHO_MAX, C, R } from '@/lib/tema';
import type { ProductoConTienda, Tienda } from '@/lib/tipos';

const quitarAcentos = (t: string) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

export default function Inicio() {
  const { session } = useSesion();
  const { width } = useWindowDimensions();
  const [productos, setProductos] = useState<ProductoConTienda[]>([]);
  const [tiendas, setTiendas] = useState<Tienda[]>([]);
  const [favoritos, setFavoritos] = useState<string[]>([]);
  const [busqueda, setBusqueda] = useState('');
  const [cat, setCat] = useState<string | null>(null);
  const [soloCampus, setSoloCampus] = useState(false);
  const [soloFavoritos, setSoloFavoritos] = useState(false);
  const [cargando, setCargando] = useState(false);

  const cargar = useCallback(async () => {
    setCargando(true);
    const [p, t, f] = await Promise.all([
      supabase.from('productos').select('*, tiendas(*)').order('created_at', { ascending: false }),
      supabase.from('tiendas').select('*').order('en_campus_hasta', { ascending: false, nullsFirst: false }),
      session ? supabase.from('favoritos').select('tienda_id') : Promise.resolve({ data: [] }),
    ]);
    setProductos((p.data as ProductoConTienda[]) ?? []);
    setTiendas(t.data ?? []);
    setFavoritos((f.data ?? []).map((x: { tienda_id: string }) => x.tienda_id));
    setCargando(false);
  }, [session]);

  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [cargar]),
  );

  const activas = tiendas.filter(enCampus);

  const filtrados = useMemo(() => {
    const q = quitarAcentos(busqueda.trim());
    return productos
      .filter((p) => !cat || p.categoria === cat)
      .filter((p) => !soloCampus || enCampus(p.tiendas))
      .filter((p) => !soloFavoritos || favoritos.includes(p.tienda_id))
      .filter(
        (p) =>
          !q ||
          quitarAcentos(`${p.nombre} ${p.descripcion ?? ''} ${p.tiendas.nombre}`).includes(q),
      )
      // Primero lo disponible y lo de quien está en el campus.
      .sort(
        (a, b) =>
          Number(b.disponible && b.stock !== 0) - Number(a.disponible && a.stock !== 0) ||
          Number(enCampus(b.tiendas)) - Number(enCampus(a.tiendas)),
      );
  }, [productos, busqueda, cat, soloCampus, soloFavoritos, favoritos]);

  const contenido = Math.min(width, ANCHO_MAX) - 32;
  const columnas = contenido > 560 ? 3 : 2;
  const anchoCard = (contenido - 12 * (columnas - 1)) / columnas;

  return (
    <Pantalla refreshControl={<RefreshControl refreshing={cargando} onRefresh={cargar} />}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 8,
          backgroundColor: '#fff',
          borderRadius: R.md,
          borderWidth: 1,
          borderColor: C.borde,
          paddingHorizontal: 12,
        }}>
        <Ionicons name="search" size={20} color={C.textoSuave} />
        <TextInput
          value={busqueda}
          onChangeText={setBusqueda}
          placeholder="Busca brownies, tazas, tutorías…"
          placeholderTextColor="#9CA3AF"
          style={{ flex: 1, paddingVertical: 12, fontSize: 16, color: C.texto }}
        />
        {!!busqueda && <Ionicons name="close-circle" size={20} color={C.textoSuave} onPress={() => setBusqueda('')} />}
      </View>

      {activas.length > 0 && !busqueda && (
        <View style={{ gap: 10 }}>
          <Titulo>🟢 En el campus ahora</Titulo>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
            {activas.map((t) => (
              <TiendaBurbuja key={t.id} t={t} />
            ))}
          </ScrollView>
        </View>
      )}

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
        <Chip texto="Todo" activo={!cat} onPress={() => setCat(null)} />
        {CATEGORIAS.map((c) => (
          <Chip
            key={c.id}
            texto={c.nombre}
            emoji={c.emoji}
            activo={cat === c.id}
            onPress={() => setCat(cat === c.id ? null : c.id)}
          />
        ))}
      </ScrollView>

      <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
        <Chip texto="Disponible ahora" emoji="🟢" activo={soloCampus} onPress={() => setSoloCampus(!soloCampus)} />
        {session && (
          <Chip
            texto="Tiendas que sigo"
            emoji="❤️"
            activo={soloFavoritos}
            onPress={() => setSoloFavoritos(!soloFavoritos)}
          />
        )}
      </View>

      <Text style={s.suave}>
        {filtrados.length} {filtrados.length === 1 ? 'producto' : 'productos'}
      </Text>

      {filtrados.length === 0 && !cargando ? (
        <Vacio icono="search-outline" texto="No encontramos nada con esos filtros." />
      ) : (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
          {filtrados.map((p) => (
            <ProductoCard key={p.id} p={p} tienda={p.tiendas} ancho={anchoCard} />
          ))}
        </View>
      )}
    </Pantalla>
  );
}
