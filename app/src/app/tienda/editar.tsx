    import { router } from 'expo-router';
    import { useState } from 'react';
    import { Pressable, ScrollView, Text, View } from 'react-native';

    import { Foto } from '@/components/tarjetas';
    import { Boton, Campo, Chip, Pantalla, s } from '@/components/ui';
    import { PUNTOS } from '@/data/plano-cucei';
    import { CATEGORIAS, METODOS_PAGO } from '@/lib/categorias';
    import { elegirYSubirFoto } from '@/lib/fotos';
    import { limpiarWhatsapp } from '@/lib/formato';
    import { useSesion } from '@/lib/sesion';
    import { supabase } from '@/lib/supabase';
    import { C } from '@/lib/tema';

    export default function EditarTienda() {
    const { session, miTienda, recargar } = useSesion();
    const [nombre, setNombre] = useState(miTienda?.nombre ?? '');
    const [descripcion, setDescripcion] = useState(miTienda?.descripcion ?? '');
    const [cat, setCat] = useState(miTienda?.categoria ?? 'comida');
    const [whatsapp, setWhatsapp] = useState(miTienda?.whatsapp ?? '');
    const [instagram, setInstagram] = useState(miTienda?.instagram ?? '');
    const [horario, setHorario] = useState(miTienda?.horario ?? '');
    const [punto, setPunto] = useState(miTienda?.punto_habitual ?? null);
    const [pagos, setPagos] = useState<string[]>(miTienda?.pagos ?? ['efectivo']);
    const [foto, setFoto] = useState(miTienda?.foto_url ?? null);
    const [subiendo, setSubiendo] = useState(false);
    const [guardando, setGuardando] = useState(false);
    const [error, setError] = useState('');

    if (!session) return null;

    const cambiarFoto = async () => {
        try {
        setSubiendo(true);
        const url = await elegirYSubirFoto(session.user.id);
        if (url) setFoto(url);
        } catch (e) {
        setError(`No se pudo subir la foto: ${(e as Error).message}`);
        } finally {
        setSubiendo(false);
        }
    };

    const guardar = async () => {
        setError('');
        const wa = limpiarWhatsapp(whatsapp);
        if (nombre.trim().length < 2) return setError('Ponle nombre a tu tienda.');
        if (wa && (wa.length < 10 || wa.length > 15)) return setError('El WhatsApp debe tener 10 dígitos.');
        setGuardando(true);
        const datos = {
        nombre: nombre.trim(),
        descripcion: descripcion.trim() || null,
        categoria: cat,
        whatsapp: wa || null,
        instagram: instagram.trim().replace(/^@/, '') || null,
        horario: horario.trim() || null,
        punto_habitual: punto,
        pagos,
        foto_url: foto,
        };
        const { error } = miTienda
        ? await supabase.from('tiendas').update(datos).eq('id', miTienda.id)
        : await supabase.from('tiendas').insert({ ...datos, owner_id: session.user.id });
        setGuardando(false);
        if (error) return setError(error.message);
        await recargar();
        router.back();
    };

    return (
        <Pantalla>
        <Pressable onPress={cambiarFoto} style={{ alignItems: 'center', gap: 6 }}>
            <Foto url={foto} cat={cat} tam={96} redondo />
            <Text style={{ color: C.primario, fontWeight: '700' }}>{subiendo ? 'Subiendo…' : 'Cambiar foto o logo'}</Text>
        </Pressable>

        <Campo etiqueta="Nombre de la tienda" value={nombre} onChangeText={setNombre} placeholder="Brownies de la Abuela" />
        <Campo
            etiqueta="Descripción"
            value={descripcion}
            onChangeText={setDescripcion}
            placeholder="Qué vendes, si haces pedidos por encargo…"
            multiline
        />

        <View style={{ gap: 8 }}>
            <Text style={s.etiqueta}>¿Qué vendes principalmente?</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {CATEGORIAS.map((c) => (
                <Chip key={c.id} texto={c.nombre} emoji={c.emoji} activo={cat === c.id} onPress={() => setCat(c.id)} />
            ))}
            </View>
        </View>

        <Campo
            etiqueta="WhatsApp"
            value={whatsapp}
            onChangeText={setWhatsapp}
            placeholder="33 1234 5678"
            keyboardType="phone-pad"
            ayuda="Para el botón de WhatsApp. Si pones 10 dígitos le agregamos el 52."
        />
        <Campo etiqueta="Instagram (opcional)" value={instagram} onChangeText={setInstagram} placeholder="@mitienda" autoCapitalize="none" />
        <Campo etiqueta="Horario (opcional)" value={horario} onChangeText={setHorario} placeholder="Lun a Jue de 11 a 3" />

        <View style={{ gap: 8 }}>
            <Text style={s.etiqueta}>¿Dónde sueles estar?</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
            {PUNTOS.map((p) => (
                <Chip key={p.id} texto={p.nombre} activo={punto === p.id} onPress={() => setPunto(punto === p.id ? null : p.id)} />
            ))}
            </ScrollView>
        </View>

        <View style={{ gap: 8 }}>
            <Text style={s.etiqueta}>¿Cómo te pueden pagar?</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {METODOS_PAGO.map((m) => (
                <Chip
                key={m.id}
                texto={m.nombre}
                emoji={m.emoji}
                activo={pagos.includes(m.id)}
                onPress={() => setPagos(pagos.includes(m.id) ? pagos.filter((x) => x !== m.id) : [...pagos, m.id])}
                />
            ))}
            </View>
        </View>

        {!!error && <Text style={{ color: C.rojo, fontWeight: '600' }}>{error}</Text>}
        <Boton titulo={miTienda ? 'Guardar cambios' : 'Abrir mi tienda'} cargando={guardando} onPress={guardar} />
        </Pantalla>
    );
    }