import { Stack, router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, Platform, Text, View } from 'react-native';

import { Foto, TiendaFila } from '@/components/tarjetas';
import { Boton, Campo, Cargando, Pantalla, Tarjeta, Titulo, Vacio, s } from '@/components/ui';
import { categoria } from '@/lib/categorias';
import { abrirWhatsapp, precio } from '@/lib/formato';
import { useSesion } from '@/lib/sesion';
import { supabase } from '@/lib/supabase';
import { C } from '@/lib/tema';
import type { ProductoConTienda } from '@/lib/tipos';

const avisar = (titulo: string, mensaje?: string) =>
  Platform.OS === 'web' ? window.alert(mensaje ? `${titulo}\n${mensaje}` : titulo) : Alert.alert(titulo, mensaje);

export default function DetalleProducto() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { session } = useSesion();
  const [p, setP] = useState<ProductoConTienda | null | undefined>(undefined);
  const [cantidad, setCantidad] = useState(1);
  const [nota, setNota] = useState('');
  const [apartando, setApartando] = useState(false);
  const visitaProductoRef = useRef<string | null>(null);

  useEffect(() => {
    if (!p?.id || !p?.tienda_id || visitaProductoRef.current === p.id) return;
    visitaProductoRef.current = p.id;
    void supabase.rpc('registrar_visita', { p_tienda: p.tienda_id, p_producto: p.id });
  }, [p?.id, p?.tienda_id]);

  const cargar = useCallback(async () => {
    const { data } = await supabase.from('productos').select('*, tiendas(*)').eq('id', id).maybeSingle();
    setP(data as ProductoConTienda | null);
  }, [id]);

  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [cargar]),
  );

  if (p === undefined) return <Cargando />;
  if (p === null) return <Vacio icono="alert-circle-outline" texto="Este producto ya no existe." />;

  const t = p.tiendas;
  const agotado = !p.disponible || p.stock === 0;
  const esMio = session?.user.id === t.owner_id;
  const maximo = p.stock ?? 20;

  const apartar = async () => {
    if (!session) return router.push('/login');
    setApartando(true);
    const { error } = await supabase.rpc('apartar', { p_producto: p.id, p_cantidad: cantidad, p_nota: nota });
    setApartando(false);
    if (error) return avisar('No se pudo apartar', error.message);
    avisar('¡Apartado! 🎉', `${t.nombre} ya recibió tu apartado. Síguelo en la pestaña Apartados.`);
    setNota('');
    router.push('/apartados');
  };

  return (
    <Pantalla>
      <Stack.Screen options={{ title: p.nombre }} />
      <Foto url={p.foto_url} cat={p.categoria} style={{ maxWidth: 420, alignSelf: 'center' }} />

      <View style={{ gap: 6 }}>
        <Text style={s.suave}>
          {categoria(p.categoria).emoji} {categoria(p.categoria).nombre}
        </Text>
        <Text style={[s.titulo, { fontSize: 24 }]}>{p.nombre}</Text>
        <Text style={{ fontSize: 28, fontWeight: '800', color: C.primario }}>{precio(p.precio)}</Text>
        <Text style={[s.texto, { color: agotado ? C.rojo : C.verde, fontWeight: '700' }]}>
          {agotado ? 'Agotado por hoy' : p.stock != null ? `Quedan ${p.stock}` : 'Disponible'}
        </Text>
        {!!p.descripcion && <Text style={s.texto}>{p.descripcion}</Text>}
      </View>

      {esMio ? (
        <Boton
          tipo="secundario"
          icono="create-outline"
          titulo="Editar producto"
          onPress={() => router.push({ pathname: '/producto/editar', params: { id: p.id } })}
        />
      ) : (
        <Tarjeta>
          <Titulo>Apartar</Titulo>
          <Text style={s.suave}>Lo apartas aquí y pagas en persona cuando te veas con el vendedor.</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <Text style={s.etiqueta}>Cantidad</Text>
            <Boton chico tipo="secundario" titulo="−" onPress={() => setCantidad(Math.max(1, cantidad - 1))} />
            <Text style={[s.texto, { fontWeight: '800', minWidth: 20, textAlign: 'center' }]}>{cantidad}</Text>
            <Boton chico tipo="secundario" titulo="+" onPress={() => setCantidad(Math.min(maximo, cantidad + 1))} />
            <Text style={[s.texto, { marginLeft: 'auto', fontWeight: '700' }]}>{precio(p.precio * cantidad)}</Text>
          </View>
          <Campo etiqueta="Nota (opcional)" value={nota} onChangeText={setNota} placeholder="Paso a las 12 por él" />
          <Boton
            titulo={session ? 'Lo quiero' : 'Entra para apartar'}
            icono="bag-add-outline"
            deshabilitado={agotado}
            cargando={apartando}
            onPress={apartar}
          />
          {t.whatsapp && (
            <Boton
              tipo="whatsapp"
              icono="logo-whatsapp"
              titulo="Preguntar por WhatsApp"
              onPress={() =>
                abrirWhatsapp(t.whatsapp!, `Hola, vi "${p.nombre}" (${precio(p.precio)}) en MiGlobo. ¿Todavía tienes?`)
              }
            />
          )}
        </Tarjeta>
      )}

      <Titulo>Vendido por</Titulo>
      <TiendaFila t={t} />
    </Pantalla>
  );
}