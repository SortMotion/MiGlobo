    import { Ionicons } from '@expo/vector-icons';
    import { Stack, router, useFocusEffect } from 'expo-router';
    import { useCallback, useState } from 'react';
    import { Text, View } from 'react-native';

    import { Foto } from '@/components/tarjetas';
    import { Boton, Cargando, Pantalla, Tarjeta, Titulo, Vacio, s } from '@/components/ui';
    import { useSesion } from '@/lib/sesion';
    import { supabase } from '@/lib/supabase';
    import { C } from '@/lib/tema';
    import type { MetricasSemana } from '@/lib/tipos';

    const METRICAS_VACIAS: MetricasSemana = {
    visitas_tienda: 0,
    visitas_productos: 0,
    apartados_semana: 0,
    unidades_semana: 0,
    productos_mas_vistos: [],
    };

    export default function MetricasTienda() {
    const { session, miTienda } = useSesion();
    const tiendaId = miTienda?.id;
    const [metricas, setMetricas] = useState<MetricasSemana>(METRICAS_VACIAS);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');

    const cargarMetricas = useCallback(async () => {
        if (!tiendaId) {
        setCargando(false);
        return;
        }

        setCargando(true);
        setError('');

        const { data, error: rpcErr } = await supabase.rpc('metricas_semana', {
        p_tienda: tiendaId,
        });

        setCargando(false);

        if (rpcErr) {
        setError(rpcErr.message);
        return;
        }

        const raw = (data ?? {}) as Partial<MetricasSemana>;
        setMetricas({
        visitas_tienda: Number(raw.visitas_tienda ?? 0),
        visitas_productos: Number(raw.visitas_productos ?? 0),
        apartados_semana: Number(raw.apartados_semana ?? 0),
        unidades_semana: Number(raw.unidades_semana ?? 0),
        productos_mas_vistos: Array.isArray(raw.productos_mas_vistos) ? raw.productos_mas_vistos : [],
        });
    }, [tiendaId]);

    useFocusEffect(
        useCallback(() => {
        void cargarMetricas();
        }, [cargarMetricas]),
    );

    if (!session || !miTienda) {
        return (
        <Pantalla>
            <Stack.Screen options={{ title: 'Métricas de la semana' }} />
            <Vacio icono="stats-chart-outline" texto="Necesitas tener una tienda activa para ver sus métricas.">
            <Boton titulo="Volver" onPress={() => router.back()} />
            </Vacio>
        </Pantalla>
        );
    }

    if (cargando) return <Cargando />;

    if (error) {
        return (
        <Pantalla>
            <Stack.Screen options={{ title: 'Métricas de la semana' }} />
            <Vacio icono="alert-circle-outline" texto={error}>
            <Boton titulo="Reintentar" onPress={() => void cargarMetricas()} />
            </Vacio>
        </Pantalla>
        );
    }

    return (
        <Pantalla>
        <Stack.Screen options={{ title: 'Métricas de la semana' }} />
        <Text style={s.suave}>Últimos 7 días · {miTienda.nombre}</Text>

        <View style={{ flexDirection: 'row', gap: 10 }}>
            <Tarjeta style={{ flex: 1, gap: 4 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Ionicons name="eye-outline" size={18} color={C.primario} />
                <Text style={s.suave}>Visitas a tienda</Text>
            </View>
            <Text style={[s.titulo, { fontSize: 26 }]}>{metricas.visitas_tienda}</Text>
            <Text style={[s.suave, { fontSize: 12 }]}>{metricas.visitas_productos} vistas a productos</Text>
            </Tarjeta>

            <Tarjeta style={{ flex: 1, gap: 4 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Ionicons name="bag-handle-outline" size={18} color={C.verde} />
                <Text style={s.suave}>Apartados</Text>
            </View>
            <Text style={[s.titulo, { fontSize: 26 }]}>{metricas.apartados_semana}</Text>
            <Text style={[s.suave, { fontSize: 12 }]}>{metricas.unidades_semana} unidades apartadas</Text>
            </Tarjeta>
        </View>

        <Titulo>Productos más vistos</Titulo>

        {metricas.productos_mas_vistos.length === 0 ? (
            <Vacio icono="bar-chart-outline" texto="Aún no hay visitas a productos esta semana." />
        ) : (
            metricas.productos_mas_vistos.map((item, idx) => (
            <Tarjeta key={item.producto_id} style={{ padding: 12 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                <Text style={[s.texto, { fontWeight: '800', width: 22, color: C.textoSuave }]}>#{idx + 1}</Text>
                <Foto url={item.foto_url} cat="otros" tam={48} />
                <View style={{ flex: 1 }}>
                    <Text style={[s.texto, { fontWeight: '700' }]} numberOfLines={1}>
                    {item.nombre}
                    </Text>
                </View>
                <Text style={[s.texto, { fontWeight: '800', color: C.primario }]}>
                    {item.visitas} {item.visitas === 1 ? 'vista' : 'vistas'}
                </Text>
                </View>
            </Tarjeta>
            ))
        )}
        </Pantalla>
    );
    }