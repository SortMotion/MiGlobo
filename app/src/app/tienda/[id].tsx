    import { Ionicons } from '@expo/vector-icons';
    import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
    import { useCallback, useEffect, useRef, useState } from 'react';
    import { Alert, Linking, Pressable, Text, View } from 'react-native';

    import { Resenas } from '@/components/resenas';
    import { Foto } from '@/components/tarjetas';
    import { Boton, Cargando, InsigniaCampus, Pantalla, Tarjeta, Titulo, Vacio, s } from '@/components/ui';
    import { PUNTOS, nombrePunto } from '@/data/plano-cucei';
    import { CATEGORIAS, METODOS_PAGO } from '@/lib/categorias';
    import { enCampus, hora, limpiarWhatsapp, precio } from '@/lib/formato';
    import { useSesion } from '@/lib/sesion';
    import { supabase } from '@/lib/supabase';
    import { C } from '@/lib/tema';
    import type { Producto, Tienda } from '@/lib/tipos';

    type PuntoMapa = {
    id: string;
    nombre: string;
    x?: number;
    y?: number;
    lat?: number;
    lng?: number;
    };

    function MiniMapa({ puntoId, activo }: { puntoId: string | null; activo: boolean }) {
    const puntosLista = PUNTOS as unknown as PuntoMapa[];
    const seleccionado = puntosLista.find((p) => p.id === puntoId) ?? null;

    const tieneCoordenadasXY =
        seleccionado != null &&
        typeof seleccionado.x === 'number' &&
        typeof seleccionado.y === 'number';

    return (
        <View
        style={{
            height: 150,
            borderRadius: 12,
            backgroundColor: C.tarjeta,
            borderWidth: 1,
            borderColor: C.borde,
            padding: 10,
            justifyContent: 'space-between',
            overflow: 'hidden',
        }}
        >
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text style={[s.suave, { fontWeight: '700' }]}>Plano CUCEI</Text>
            <Text style={[s.suave, { fontSize: 12 }]}>
            {seleccionado ? seleccionado.nombre : 'Sin punto asignado'}
            </Text>
        </View>

        <View
            style={{
            flex: 1,
            marginVertical: 6,
            borderRadius: 8,
            backgroundColor: C.primarioSuave,
            position: 'relative',
            justifyContent: 'center',
            alignItems: 'center',
            }}
        >
            {tieneCoordenadasXY ? (
            <View
                style={{
                position: 'absolute',
                left: `${Math.min(90, Math.max(10, seleccionado.x!))}%`,
                top: `${Math.min(85, Math.max(15, seleccionado.y!))}%`,
                transform: [{ translateX: -12 }, { translateY: -12 }],
                alignItems: 'center',
                }}
            >
                <Ionicons
                name="location"
                size={24}
                color={activo ? C.verde : C.primario}
                />
            </View>
            ) : (
            <View style={{ alignItems: 'center', gap: 4, paddingHorizontal: 12 }}>
                <Ionicons
                name="map-outline"
                size={24}
                color={seleccionado ? (activo ? C.verde : C.primario) : C.textoSuave}
                />
                <Text style={[s.suave, { textAlign: 'center', fontSize: 12 }]}>
                {seleccionado
                    ? `${seleccionado.nombre} (${activo ? 'Ubicación actual' : 'Punto habitual'})`
                    : 'El vendedor aún no define un punto en el plano.'}
                </Text>
            </View>
            )}
        </View>

        <Text style={[s.suave, { fontSize: 11 }]}>
            {activo ? 'Marcador en tiempo real por check-in' : 'Referencia de ubicación en campus'}
        </Text>
        </View>
    );
    }

    export default function DetalleTienda() {
    const { id } = useLocalSearchParams<{ id?: string }>();
    const tiendaId = Array.isArray(id) ? id[0] : id;
    const { session } = useSesion();
    const userId = session?.user?.id;

    const [tienda, setTienda] = useState<Tienda | null>(null);
    const [productos, setProductos] = useState<Producto[]>([]);
    const [seguidoresCount, setSeguidoresCount] = useState(0);
    const [siguiendo, setSiguiendo] = useState(false);
    const [cargando, setCargando] = useState(true);
    const [cambiandoSeguir, setCambiandoSeguir] = useState(false);
    const [error, setError] = useState('');
    const visitaRegistradaRef = useRef<string | null>(null);

    useEffect(() => {
        if (!tienda?.id || visitaRegistradaRef.current === tienda.id) return;
        visitaRegistradaRef.current = tienda.id;
        void supabase.rpc('registrar_visita', { p_tienda: tienda.id, p_producto: null });
    }, [tienda?.id]);

    const cargarDatos = useCallback(async () => {
        if (!tiendaId) {
        setError('Tienda no encontrada.');
        setCargando(false);
        return;
        }

        setCargando(true);
        setError('');

        const [{ data: tiendaData, error: tiendaErr }, { data: prodData, error: prodErr }, { data: count, error: countErr }] =
        await Promise.all([
            supabase.from('tiendas').select('*').eq('id', tiendaId).single(),
            supabase
            .from('productos')
            .select('*')
            .eq('tienda_id', tiendaId)
            .order('created_at', { ascending: false }),
            supabase.rpc('contar_seguidores', { p_tienda: tiendaId }),
        ]);

        if (tiendaErr || !tiendaData) {
        setError(tiendaErr?.message ?? 'No se pudo cargar la tienda.');
        setCargando(false);
        return;
        }

        setTienda(tiendaData as Tienda);
        if (!prodErr) setProductos((prodData as Producto[]) ?? []);
        if (!countErr && typeof count === 'number') setSeguidoresCount(count);

        if (userId) {
        const { data: followRow } = await supabase
            .from('favoritos')
            .select('tienda_id')
            .eq('tienda_id', tiendaId)
            .eq('user_id', userId)
            .maybeSingle();
        setSiguiendo(Boolean(followRow));
        } else {
        setSiguiendo(false);
        }

        setCargando(false);
    }, [tiendaId, userId]);

    useFocusEffect(
        useCallback(() => {
        void cargarDatos();
        }, [cargarDatos]),
    );

    const toggleSeguir = async () => {
        if (!tiendaId) return;
        if (!session?.user?.id) {
        Alert.alert('Inicia sesión', 'Necesitas una cuenta para seguir tiendas.', [
            { text: 'Cancelar', style: 'cancel' },
            { text: 'Entrar', onPress: () => router.push('/login') },
        ]);
        return;
        }

        setCambiandoSeguir(true);
        if (siguiendo) {
        const { error: err } = await supabase
            .from('favoritos')
            .delete()
            .eq('tienda_id', tiendaId)
            .eq('user_id', session.user.id);
        setCambiandoSeguir(false);
        if (err) {
            Alert.alert('Error', err.message);
            return;
        }
        setSiguiendo(false);
        setSeguidoresCount((n) => Math.max(0, n - 1));
        } else {
        const { error: err } = await supabase
            .from('favoritos')
            .insert({ tienda_id: tiendaId });
        setCambiandoSeguir(false);
        if (err) {
            Alert.alert('Error', err.message);
            return;
        }
        setSiguiendo(true);
        setSeguidoresCount((n) => n + 1);
        }
    };

    const abrirWhatsapp = async (rawTelefono: string) => {
        const limpio = limpiarWhatsapp(rawTelefono);
        const numero = limpio.length === 10 ? `52${limpio}` : limpio;
        const url = `https://wa.me/${numero}`;
        const puede = await Linking.canOpenURL(url);
        if (!puede) {
        Alert.alert('No se pudo abrir WhatsApp', `Número: ${rawTelefono}`);
        return;
        }
        await Linking.openURL(url);
    };

    const abrirInstagram = async (rawUsuario: string) => {
        const usuario = rawUsuario.replace(/^@/, '').trim();
        if (!usuario) return;
        const url = `https://instagram.com/${usuario}`;
        await Linking.openURL(url);
    };

    if (cargando) return <Cargando />;

    if (error || !tienda) {
        return (
        <Pantalla>
            <Vacio icono="storefront-outline" texto={error || 'Tienda no disponible.'}>
            <Boton titulo="Volver" onPress={() => router.back()} />
            </Vacio>
        </Pantalla>
        );
    }

    const activo = enCampus(tienda);
    const puntoVisible = activo ? tienda.punto_actual : tienda.punto_habitual;
    const categoriaInfo = CATEGORIAS.find((c) => c.id === tienda.categoria);
    const metodosActivos = METODOS_PAGO.filter((m) => tienda.pagos?.includes(m.id));

    return (
        <Pantalla>
        <Tarjeta>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <Foto url={tienda.foto_url} cat={tienda.categoria} tam={76} redondo />
            <View style={{ flex: 1, gap: 4 }}>
                <Text style={s.titulo}>{tienda.nombre}</Text>
                <Text style={s.suave}>
                {categoriaInfo ? `${categoriaInfo.emoji} ${categoriaInfo.nombre}` : tienda.categoria}
                {' · '}
                {seguidoresCount} {seguidoresCount === 1 ? 'seguidor' : 'seguidores'}
                </Text>
                {activo && tienda.punto_actual && tienda.en_campus_hasta && (
                <InsigniaCampus
                    texto={`En ${nombrePunto(tienda.punto_actual)} hasta las ${hora(tienda.en_campus_hasta)}`}
                />
                )}
            </View>
            </View>

            {!!tienda.descripcion && <Text style={s.texto}>{tienda.descripcion}</Text>}

            <Boton
            tipo={siguiendo ? 'secundario' : 'primario'}
            icono={siguiendo ? 'checkmark-circle-outline' : 'heart-outline'}
            titulo={siguiendo ? 'Siguiendo' : 'Seguir tienda'}
            cargando={cambiandoSeguir}
            onPress={toggleSeguir}
            />
        </Tarjeta>

        <Tarjeta>
            <Titulo>{activo ? 'Dónde encontrarle ahora' : 'Dónde suele estar'}</Titulo>
            <Text style={s.suave}>
            {activo && tienda.punto_actual
                ? `Check-in activo en ${nombrePunto(tienda.punto_actual)}${
                    tienda.en_campus_hasta ? ` hasta las ${hora(tienda.en_campus_hasta)}` : ''
                }.`
                : tienda.punto_habitual
                ? `Punto habitual: ${nombrePunto(tienda.punto_habitual)} (sin check-in activo ahora).`
                : 'Sin ubicación reportada por el momento.'}
            </Text>
            {activo && !!tienda.nota_ubicacion && (
            <Text style={[s.texto, { fontWeight: '600' }]}>Pista: {tienda.nota_ubicacion}</Text>
            )}
            <MiniMapa puntoId={puntoVisible ?? null} activo={activo} />
        </Tarjeta>

        <Tarjeta>
            <Titulo>Información y contacto</Titulo>
            {!!tienda.horario && (
            <Text style={s.texto}>
                <Text style={{ fontWeight: '700' }}>Horario: </Text>
                {tienda.horario}
            </Text>
            )}
            <View style={{ gap: 4 }}>
            <Text style={[s.texto, { fontWeight: '700' }]}>Formas de pago:</Text>
            {metodosActivos.length > 0 ? (
                <Text style={s.suave}>
                {metodosActivos.map((m) => `${m.emoji} ${m.nombre}`).join(' · ')}
                </Text>
            ) : (
                <Text style={s.suave}>Consultar con el vendedor</Text>
            )}
            </View>

            <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
            {!!tienda.whatsapp && (
                <Boton
                icono="logo-whatsapp"
                titulo="WhatsApp"
                style={{ flex: 1 }}
                onPress={() => void abrirWhatsapp(tienda.whatsapp!)}
                />
            )}
            {!!tienda.instagram && (
                <Boton
                tipo="secundario"
                icono="logo-instagram"
                titulo={`@${tienda.instagram.replace(/^@/, '')}`}
                style={{ flex: 1 }}
                onPress={() => void abrirInstagram(tienda.instagram!)}
                />
            )}
            </View>
        </Tarjeta>

        <Titulo>Productos</Titulo>

        {productos.length === 0 ? (
            <Vacio icono="pricetag-outline" texto="Esta tienda aún no tiene productos publicados." />
        ) : (
            productos.map((p) => (
            <Pressable
                key={p.id}
                onPress={() =>
                router.push({
                    pathname: tienda.owner_id === userId ? '/producto/editar' : '/producto/[id]',
                    params: { id: p.id },
                })
                }
            >
                <Tarjeta style={{ padding: 12 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                    <Foto url={p.foto_url} cat={p.categoria} tam={60} />
                    <View style={{ flex: 1, gap: 2 }}>
                    <Text style={[s.texto, { fontWeight: '700' }]} numberOfLines={1}>
                        {p.nombre}
                    </Text>
                    {!!p.descripcion && (
                        <Text style={s.suave} numberOfLines={2}>
                        {p.descripcion}
                        </Text>
                    )}
                    <Text style={[s.texto, { fontWeight: '700', color: C.primario }]}>
                        {precio(p.precio)}
                        {p.stock != null ? ` · ${p.stock} disponibles` : ''}
                    </Text>
                    </View>
                    <Text style={[s.suave, { fontWeight: '700' }]}>
                    {p.disponible ? 'Disponible' : 'Agotado'}
                    </Text>
                </View>
                </Tarjeta>
            </Pressable>
            ))
        )}

        <Resenas tiendaId={tienda.id} />
        </Pantalla>
    );
    }