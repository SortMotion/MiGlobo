import { router, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Alert, Platform, RefreshControl, Text, View } from 'react-native';

import { Foto } from '@/components/tarjetas';
import { Boton, Chip, Pantalla, Tarjeta, Vacio, s } from '@/components/ui';
import { nombrePunto } from '@/data/plano-cucei';
import { avisar } from '@/lib/avisos';
import { abrirWhatsapp, enCampus, haceCuanto, precio } from '@/lib/formato';
import { useSesion } from '@/lib/sesion';
import { supabase } from '@/lib/supabase';
import { C, R } from '@/lib/tema';
import type { Apartado, EstadoApartado } from '@/lib/tipos';

const ESTADOS: Record<EstadoApartado, { texto: string; color: string; fondo: string }> = {
  pendiente: { texto: 'Esperando respuesta', color: '#92400E', fondo: '#FEF3C7' },
  aceptado: { texto: 'Aceptado', color: '#166534', fondo: C.verdeSuave },
  entregado: { texto: 'Entregado', color: '#374151', fondo: '#F3F4F6' },
  cancelado: { texto: 'Cancelado', color: C.rojo, fondo: C.rojoSuave },
};

const SELECT = '*, productos(nombre, precio, foto_url, categoria), tiendas(id, nombre, whatsapp, punto_actual, punto_habitual, en_campus_hasta), perfiles(nombre, carrera)';

function confirmar(mensaje: string, accion: () => void) {
  if (Platform.OS === 'web') {
    if (window.confirm(mensaje)) accion();
  } else {
    Alert.alert(mensaje, undefined, [{ text: 'No' }, { text: 'Sí', style: 'destructive', onPress: accion }]);
  }
}

export default function Apartados() {
  const { session, miTienda } = useSesion();
  const [vista, setVista] = useState<'compras' | 'tienda'>('compras');
  const [lista, setLista] = useState<Apartado[]>([]);
  const [cargando, setCargando] = useState(false);

  const cargar = useCallback(async () => {
    if (!session) return;
    setCargando(true);
    const q = supabase.from('apartados').select(SELECT).order('created_at', { ascending: false });
    const { data } =
      vista === 'tienda' && miTienda ? await q.eq('tienda_id', miTienda.id) : await q.eq('comprador_id', session.user.id);
    setLista((data as Apartado[]) ?? []);
    setCargando(false);
  }, [session, miTienda, vista]);

  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [cargar]),
  );

  useEffect(() => {
    if (!session) return;
    const canal = supabase
      .channel('apartados')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'apartados' }, () => cargar())
      .subscribe();
    return () => {
      supabase.removeChannel(canal);
    };
  }, [session, cargar]);

  const cambiar = async (id: string, estado: EstadoApartado) => {
    const { error } = await supabase.from('apartados').update({ estado }).eq('id', id);
    if (error) avisar('No se pudo actualizar', error.message);
    cargar();
  };

  if (!session) {
    return (
      <Pantalla>
        <Vacio icono="bag-handle-outline" texto="Entra con tu cuenta para apartar productos y ver tus apartados.">
          <Boton titulo="Entrar o crear cuenta" onPress={() => router.push('/login')} />
        </Vacio>
      </Pantalla>
    );
  }

  const pendientes = lista.filter((a) => a.estado === 'pendiente').length;

  return (
    <Pantalla refreshControl={<RefreshControl refreshing={cargando} onRefresh={cargar} />}>
      {miTienda && (
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Chip texto="Lo que aparté" activo={vista === 'compras'} onPress={() => setVista('compras')} />
          <Chip texto="Pedidos de mi tienda" activo={vista === 'tienda'} onPress={() => setVista('tienda')} />
        </View>
      )}

      {vista === 'tienda' && pendientes > 0 && (
        <Text style={[s.texto, { fontWeight: '700' }]}>
          Tienes {pendientes} {pendientes === 1 ? 'apartado' : 'apartados'} por responder
        </Text>
      )}

      {lista.length === 0 && !cargando && (
        <Vacio
          icono="bag-handle-outline"
          texto={vista === 'tienda' ? 'Todavía nadie aparta en tu tienda.' : 'Aún no has apartado nada. Busca algo en Inicio.'}
        />
      )}

      {lista.map((a) => {
        const e = ESTADOS[a.estado];
        const total = (a.productos?.precio ?? 0) * a.cantidad;
        const t = a.tiendas;
        const lugar = t ? (enCampus(t) ? t.punto_actual : t.punto_habitual) : null;
        return (
          <Tarjeta key={a.id}>
            <View style={{ flexDirection: 'row', gap: 12 }}>
              <Foto url={a.productos?.foto_url} cat={a.productos?.categoria} tam={64} />
              <View style={{ flex: 1, gap: 3 }}>
                <Text style={[s.texto, { fontWeight: '700' }]} numberOfLines={2}>
                  {a.cantidad} × {a.productos?.nombre ?? 'Producto borrado'}
                </Text>
                <Text style={s.suave}>
                  {precio(total)} ·{' '}
                  {vista === 'tienda'
                    ? `${a.perfiles?.nombre ?? 'Alumno'}${a.perfiles?.carrera ? ` (${a.perfiles.carrera})` : ''}`
                    : t?.nombre}
                </Text>
                {a.fecha_entrega && (
                  <Text style={{ fontSize: 12, fontWeight: '700', color: C.primario }}>
                    📅 Entrega: {a.fecha_entrega}
                  </Text>
                )}
                <Text style={[s.suave, { fontSize: 12 }]}>{haceCuanto(a.created_at)}</Text>
              </View>
              <View style={{ backgroundColor: e.fondo, borderRadius: R.full, paddingHorizontal: 10, paddingVertical: 4, alignSelf: 'flex-start' }}>
                <Text style={{ color: e.color, fontSize: 12, fontWeight: '700' }}>{e.texto}</Text>
              </View>
            </View>

            {a.nota && <Text style={[s.suave, { fontStyle: 'italic' }]}>“{a.nota}”</Text>}

            {vista === 'compras' && a.estado === 'aceptado' && lugar && (
              <Text style={[s.texto, { color: C.verde, fontWeight: '600' }]}>📍 Recógelo en {nombrePunto(lugar)}</Text>
            )}

            {vista === 'tienda' && a.estado === 'pendiente' && (
              <View style={{ flexDirection: 'row', gap: 8 }}>
                <Boton chico titulo="Aceptar" icono="checkmark" onPress={() => cambiar(a.id, 'aceptado')} style={{ flex: 1 }} />
                <Boton chico tipo="peligro" titulo="Rechazar" onPress={() => cambiar(a.id, 'cancelado')} style={{ flex: 1 }} />
              </View>
            )}
            {vista === 'tienda' && a.estado === 'aceptado' && (
              <Boton chico titulo="Marcar como entregado" icono="checkmark-done" onPress={() => cambiar(a.id, 'entregado')} />
            )}
            {vista === 'compras' && (a.estado === 'pendiente' || a.estado === 'aceptado') && (
              <View style={{ flexDirection: 'row', gap: 8 }}>
                {t?.whatsapp && (
                  <Boton
                    chico
                    tipo="whatsapp"
                    icono="logo-whatsapp"
                    titulo="Escribir"
                    style={{ flex: 1 }}
                    onPress={() =>
                      abrirWhatsapp(t.whatsapp!, `Hola, aparté ${a.cantidad} × ${a.productos?.nombre} en MiGlobo. ¿Dónde te encuentro?`)
                    }
                  />
                )}
                <Boton
                  chico
                  tipo="peligro"
                  titulo="Cancelar"
                  style={{ flex: 1 }}
                  onPress={() => confirmar('¿Cancelar este apartado?', () => cambiar(a.id, 'cancelado'))}
                />
              </View>
            )}
          </Tarjeta>
        );
      })}
    </Pantalla>
  );
}
