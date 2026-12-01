import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native';

import { categoria } from '@/lib/categorias';
import { enCampus, precio } from '@/lib/formato';
import { C, R } from '@/lib/tema';
import type { Producto, Tienda } from '@/lib/tipos';
import { nombrePunto } from '@/data/plano-cucei';

import { InsigniaCampus } from './ui';

export function Foto({
  url,
  cat,
  tam,
  redondo,
  style,
}: {
  url?: string | null;
  cat?: string;
  tam?: number;
  redondo?: boolean;
  style?: ViewStyle;
}) {
  const c = categoria(cat);
  const caja: ViewStyle = {
    width: tam ?? '100%',
    aspectRatio: 1,
    borderRadius: redondo ? 999 : R.md,
    backgroundColor: c.color,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  };
  return (
    <View style={[caja, style]}>
      {url ? (
        <Image source={{ uri: url }} style={{ width: '100%', height: '100%' }} contentFit="cover" transition={150} />
      ) : (
        <Text style={{ fontSize: tam ? tam * 0.45 : 48 }}>{c.emoji}</Text>
      )}
    </View>
  );
}

export function ProductoCard({ p, tienda, ancho }: { p: Producto; tienda?: Tienda; ancho: number }) {
  const agotado = !p.disponible || p.stock === 0;
  return (
    <Pressable
      onPress={() => router.push(`/producto/${p.id}`)}
      style={({ pressed }) => [st.producto, { width: ancho, opacity: pressed ? 0.85 : 1 }]}>
      <View>
        <Foto url={p.foto_url} cat={p.categoria} />
        {agotado && (
          <View style={st.agotado}>
            <Text style={st.agotadoTexto}>Agotado</Text>
          </View>
        )}
        {!agotado && p.stock != null && p.stock <= 3 && (
          <View style={[st.agotado, { backgroundColor: C.acento }]}>
            <Text style={st.agotadoTexto}>Quedan {p.stock}</Text>
          </View>
        )}
        {!agotado && p.por_encargo && (p.stock == null || p.stock > 3) && (
          <View style={[st.agotado, { backgroundColor: C.primario }]}>
            <Text style={st.agotadoTexto}>Por encargo</Text>
          </View>
        )}
      </View>
      <View style={{ padding: 10, gap: 2 }}>
        <Text style={st.precio}>{precio(p.precio)}</Text>
        <Text style={st.nombre} numberOfLines={2}>
          {p.nombre}
        </Text>
        {p.por_encargo && (
          <Text style={{ fontSize: 11, fontWeight: '700', color: C.primario }}>Por encargo</Text>
        )}
        {tienda && (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 }}>
            {enCampus(tienda) && <View style={st.puntoVerde} />}
            <Text style={st.tienda} numberOfLines={1}>
              {tienda.nombre}
            </Text>
          </View>
        )}
      </View>
    </Pressable>
  );
}

export function TiendaFila({ t, derecha }: { t: Tienda; derecha?: React.ReactNode }) {
  const activo = enCampus(t);
  return (
    <Pressable
      onPress={() => router.push(`/tienda/${t.id}`)}
      style={({ pressed }) => [st.fila, { opacity: pressed ? 0.85 : 1 }]}>
      <Foto url={t.foto_url} cat={t.categoria} tam={52} redondo />
      <View style={{ flex: 1, gap: 4 }}>
        <Text style={st.filaNombre} numberOfLines={1}>
          {t.nombre}
        </Text>
        {activo ? (
          <InsigniaCampus texto={`Ahora en ${nombrePunto(t.punto_actual)}`} />
        ) : (
          <Text style={st.tienda} numberOfLines={1}>
            {categoria(t.categoria).emoji} {categoria(t.categoria).nombre}
            {t.punto_habitual ? ` · Suele estar en ${nombrePunto(t.punto_habitual)}` : ''}
          </Text>
        )}
      </View>
      {derecha}
    </Pressable>
  );
}

export function TiendaBurbuja({ t }: { t: Tienda }) {
  return (
    <Pressable onPress={() => router.push(`/tienda/${t.id}`)} style={st.burbuja}>
      <View>
        <Foto url={t.foto_url} cat={t.categoria} tam={64} redondo style={{ borderWidth: 3, borderColor: C.verde }} />
      </View>
      <Text style={st.burbujaNombre} numberOfLines={1}>
        {t.nombre}
      </Text>
      <Text style={st.burbujaLugar} numberOfLines={1}>
        {nombrePunto(t.punto_actual)}
      </Text>
    </Pressable>
  );
}

const st = StyleSheet.create({
  producto: { backgroundColor: '#fff', borderRadius: R.md, overflow: 'hidden', borderWidth: 1, borderColor: C.borde },
  agotado: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: C.texto,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: R.full,
  },
  agotadoTexto: { color: '#fff', fontSize: 12, fontWeight: '700' },
  precio: { fontSize: 17, fontWeight: '800', color: C.texto },
  nombre: { fontSize: 14, color: C.texto },
  tienda: { fontSize: 12, color: C.textoSuave, flexShrink: 1 },
  puntoVerde: { width: 7, height: 7, borderRadius: 4, backgroundColor: C.verde },
  fila: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: R.md,
    borderWidth: 1,
    borderColor: C.borde,
  },
  filaNombre: { fontSize: 16, fontWeight: '700', color: C.texto },
  burbuja: { width: 84, alignItems: 'center', gap: 4 },
  burbujaNombre: { fontSize: 12, fontWeight: '700', color: C.texto, maxWidth: 84 },
  burbujaLugar: { fontSize: 11, color: C.verde, maxWidth: 84 },
});