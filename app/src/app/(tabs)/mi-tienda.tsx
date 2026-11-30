    import { Ionicons } from '@expo/vector-icons';
    import { router, useFocusEffect } from 'expo-router';
    import { useCallback, useState } from 'react';
    import { Alert, Pressable, ScrollView, Switch, Text, View } from 'react-native';

    import { Foto } from '@/components/tarjetas';
    import { Boton, Campo, Chip, InsigniaCampus, Pantalla, Tarjeta, Titulo, Vacio, s } from '@/components/ui';
    import { PUNTOS, nombrePunto } from '@/data/plano-cucei';
    import { enCampus, hora, precio } from '@/lib/formato';
    import { useSesion } from '@/lib/sesion';
    import { supabase } from '@/lib/supabase';
    import { C } from '@/lib/tema';
    import type { Producto } from '@/lib/tipos';

    const DURACIONES = [
    { texto: '1 hora', min: 60 },
    { texto: '2 horas', min: 120 },
    { texto: '3 horas', min: 180 },
    { texto: '5 horas', min: 300 },
    ];

    export default function MiTienda() {
    const { session, perfil, miTienda, recargar } = useSesion();
    const [productos, setProductos] = useState<Producto[]>([]);
    const [puntoElegido, setPunto] = useState<string | null>(null);
    const [duracion, setDuracion] = useState(120);
    const [notaEditada, setNota] = useState<string | null>(null);
    const [guardando, setGuardando] = useState(false);

    const cargarProductos = useCallback(async () => {
        if (!miTienda) return;
        const { data, error } = await supabase
        .from('productos')
        .select('*')
        .eq('tienda_id', miTienda.id)
        .order('created_at', { ascending: false });
        if (error) {
        Alert.alert('Error al cargar productos', error.message);
        return;
        }
        setProductos(data ?? []);
    }, [miTienda]);

    useFocusEffect(
        useCallback(() => {
        cargarProductos();
        }, [cargarProductos]),
    );

    const punto = puntoElegido ?? miTienda?.punto_actual ?? miTienda?.punto_habitual ?? null;
    const nota = notaEditada ?? miTienda?.nota_ubicacion ?? '';

    if (!session) {
        return (
        <Pantalla>
            <Vacio icono="storefront-outline" texto="¿Vendes algo en CUCEI? Crea tu cuenta y abre tu tienda en un minuto.">
            <Boton titulo="Entrar o crear cuenta" onPress={() => router.push('/login')} />
            </Vacio>
        </Pantalla>
        );
    }

    const cerrarSesion = async () => {
        const { error } = await supabase.auth.signOut();
        if (error) Alert.alert('Error al cerrar sesión', error.message);
    };

    const cuenta = (
        <Tarjeta>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Ionicons name="person-circle-outline" size={40} color={C.textoSuave} />
            <View style={{ flex: 1 }}>
            <Text style={[s.texto, { fontWeight: '700' }]}>{perfil?.nombre ?? 'Alumno'}</Text>
            <Text style={s.suave}>{perfil?.carrera ?? session.user.email}</Text>
            </View>
            <Boton chico tipo="texto" titulo="Salir" icono="log-out-outline" onPress={cerrarSesion} />
        </View>
        </Tarjeta>
    );

    if (!miTienda) {
        return (
        <Pantalla>
            {cuenta}
            <Vacio icono="storefront-outline" texto="Todavía no tienes tienda. Ábrela, sube tus productos y di dónde te encuentran.">
            <Boton titulo="Abrir mi tienda" icono="add" onPress={() => router.push('/tienda/editar')} />
            </Vacio>
        </Pantalla>
        );
    }

    const activo = enCampus(miTienda);

    const checkIn = async () => {
        if (!punto) return Alert.alert('Escoge dónde estás');
        setGuardando(true);
        const hasta = new Date(Date.now() + duracion * 60000).toISOString();
        const { error } = await supabase
        .from('tiendas')
        .update({ punto_actual: punto, en_campus_hasta: hasta, nota_ubicacion: nota.trim() || null })
        .eq('id', miTienda.id);
        setGuardando(false);
        if (error) return Alert.alert('Error al hacer check-in', error.message);
        await recargar();
    };

    const meFui = async () => {
        setGuardando(true);
        const { error } = await supabase.from('tiendas').update({ en_campus_hasta: null }).eq('id', miTienda.id);
        setGuardando(false);
        if (error) return Alert.alert('Error al actualizar estado', error.message);
        await recargar();
    };

    const actualizar = async (p: Producto, cambios: Partial<Producto>) => {
        const anterior = productos;
        setProductos((lista) => lista.map((x) => (x.id === p.id ? { ...x, ...cambios } : x)));
        const { error } = await supabase.from('productos').update(cambios).eq('id', p.id);
        if (error) {
        setProductos(anterior);
        Alert.alert('Error al actualizar producto', error.message);
        }
    };

    return (
        <Pantalla>
        <Tarjeta>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <Foto url={miTienda.foto_url} cat={miTienda.categoria} tam={64} redondo />
            <View style={{ flex: 1, gap: 4 }}>
                <Text style={s.titulo} numberOfLines={1}>
                {miTienda.nombre}
                </Text>
                {activo ? (
                <InsigniaCampus texto={`En ${nombrePunto(miTienda.punto_actual)} hasta las ${hora(miTienda.en_campus_hasta!)}`} />
                ) : (
                <Text style={s.suave}>No estás en el campus</Text>
                )}
            </View>
            </View>
            <View style={{ flexDirection: 'row', gap: 8 }}>
            <Boton chico tipo="secundario" icono="eye-outline" titulo="Ver" style={{ flex: 1 }} onPress={() => router.push(`/tienda/${miTienda.id}`)} />
            <Boton chico tipo="secundario" icono="create-outline" titulo="Editar" style={{ flex: 1 }} onPress={() => router.push('/tienda/editar')} />
            <Boton chico tipo="secundario" icono="qr-code-outline" titulo="QR" style={{ flex: 1 }} onPress={() => router.push('/qr')} />
            <Boton chico tipo="secundario" icono="stats-chart-outline" titulo="Métricas" style={{ flex: 1 }} onPress={() => router.push('/tienda/metricas')} />
            </View>
        </Tarjeta>

        <Tarjeta style={activo ? { borderColor: C.verde, borderWidth: 2 } : undefined}>
            <Titulo>{activo ? '🟢 Estás en el campus' : '📍 ¿Estás en el campus?'}</Titulo>
            <Text style={s.suave}>
            {activo
                ? 'Tus compradores te ven en el mapa. Puedes cambiar el lugar o avisar que ya te fuiste.'
                : 'Haz check-in para salir en "En el campus ahora" y en el mapa.'}
            </Text>
            <Text style={s.etiqueta}>¿Dónde estás?</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
            {PUNTOS.map((p) => (
                <Chip key={p.id} texto={p.nombre} activo={punto === p.id} onPress={() => setPunto(p.id)} />
            ))}
            </ScrollView>
            <Text style={s.etiqueta}>¿Cuánto tiempo?</Text>
            <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
            {DURACIONES.map((d) => (
                <Chip key={d.min} texto={d.texto} activo={duracion === d.min} onPress={() => setDuracion(d.min)} />
            ))}
            </View>
            <Campo etiqueta="Pista (opcional)" value={nota} onChangeText={setNota} placeholder="Junto a las mesas, chamarra roja" />
            <Boton titulo={activo ? 'Actualizar ubicación' : 'Estoy aquí'} icono="location" cargando={guardando} onPress={checkIn} />
            {activo && <Boton tipo="peligro" titulo="Ya me fui" onPress={meFui} />}
        </Tarjeta>

        <Titulo derecha={<Boton chico titulo="Agregar" icono="add" onPress={() => router.push('/producto/editar')} />}>
            Mis productos
        </Titulo>

        {productos.length === 0 && <Vacio icono="pricetag-outline" texto="Agrega tu primer producto con foto y precio." />}

        {productos.map((p) => (
            <Pressable key={p.id} onPress={() => router.push({ pathname: '/producto/editar', params: { id: p.id } })}>
            <Tarjeta style={{ padding: 12 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                <Foto url={p.foto_url} cat={p.categoria} tam={56} />
                <View style={{ flex: 1, gap: 2 }}>
                    <Text style={[s.texto, { fontWeight: '700' }]} numberOfLines={1}>
                    {p.nombre}
                    </Text>
                    <Text style={s.suave}>
                    {precio(p.precio)}
                    {p.stock != null ? ` · ${p.stock} en stock` : ''}
                    </Text>
                </View>
                <View style={{ alignItems: 'center' }}>
                    <Switch
                    value={p.disponible}
                    onValueChange={(v) => actualizar(p, { disponible: v })}
                    trackColor={{ true: C.verde, false: C.borde }}
                    />
                    <Text style={[s.suave, { fontSize: 11 }]}>{p.disponible ? 'Disponible' : 'Agotado'}</Text>
                </View>
                </View>
                {p.stock != null && (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <Text style={s.suave}>Piezas:</Text>
                    <Boton chico tipo="secundario" titulo="−" onPress={() => actualizar(p, { stock: Math.max(0, p.stock! - 1) })} />
                    <Text style={[s.texto, { fontWeight: '700', minWidth: 24, textAlign: 'center' }]}>{p.stock}</Text>
                    <Boton chico tipo="secundario" titulo="+" onPress={() => actualizar(p, { stock: p.stock! + 1 })} />
                </View>
                )}
            </Tarjeta>
            </Pressable>
        ))}

        {cuenta}
        </Pantalla>
    );
    }