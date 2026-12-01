import { Redirect, router, useLocalSearchParams } from 'expo-router';
    import { useEffect, useState } from 'react';
    import { Alert, Platform, Pressable, Switch, Text, View } from 'react-native';

    import { Foto } from '@/components/tarjetas';
    import { Boton, Campo, Chip, Cargando, Pantalla, s } from '@/components/ui';
    import { CATEGORIAS } from '@/lib/categorias';
    import { elegirYSubirFoto } from '@/lib/fotos';
    import { useSesion } from '@/lib/sesion';
    import { supabase } from '@/lib/supabase';
    import { C } from '@/lib/tema';
    import type { Producto } from '@/lib/tipos';

    export default function EditarProducto() {
    const { id } = useLocalSearchParams<{ id?: string }>();
    const productoId = Array.isArray(id) ? id[0] : id;
    const editando = Boolean(productoId);

    const { session, miTienda } = useSesion();
    const [nombre, setNombre] = useState('');
    const [descripcion, setDescripcion] = useState('');
    const [precioTexto, setPrecioTexto] = useState('');
    const [cat, setCat] = useState(miTienda?.categoria ?? 'comida');
    const [foto, setFoto] = useState<string | null>(null);
    const [controlarPiezas, setControlarPiezas] = useState(false);
    const [stockTexto, setStockTexto] = useState('10');
    const [porEncargo, setPorEncargo] = useState(false);
    const [disponible, setDisponible] = useState(true);

    const [cargandoInicial, setCargandoInicial] = useState(editando);
    const [subiendo, setSubiendo] = useState(false);
    const [guardando, setGuardando] = useState(false);
    const [borrando, setBorrando] = useState(false);
    const [error, setError] = useState('');
    const [tiendaDelProducto, setTiendaDelProducto] = useState<string | null>(null);

    useEffect(() => {
        if (!productoId) return;
        let activo = true;
        (async () => {
        setCargandoInicial(true);
        const { data, error: err } = await supabase
            .from('productos')
            .select('*')
            .eq('id', productoId)
            .single();
        if (!activo) return;
        if (err || !data) {
            setError(err?.message ?? 'No se encontró el producto.');
        } else {
            const p = data as Producto;
            setTiendaDelProducto(p.tienda_id);
            setNombre(p.nombre);
            setDescripcion(p.descripcion ?? '');
            setPrecioTexto(String(p.precio));
            setCat(p.categoria);
            setFoto(p.foto_url);
            setPorEncargo(Boolean(p.por_encargo));
            setDisponible(p.disponible);
            if (p.stock != null) {
            setControlarPiezas(true);
            setStockTexto(String(p.stock));
            } else {
            setControlarPiezas(false);
            setStockTexto('10');
            }
        }
        setCargandoInicial(false);
        })();
        return () => {
        activo = false;
        };
    }, [productoId]);

    if (!session) return null;
    if (cargandoInicial) return <Cargando />;

    // Producto de otra tienda: no es tuyo, así que te mandamos a su página para apartarlo.
    if (editando && tiendaDelProducto && tiendaDelProducto !== miTienda?.id) {
        return <Redirect href={`/producto/${productoId}`} />;
    }

    if (!miTienda && !editando) {
        return (
        <Pantalla>
            <Text style={s.texto}>Primero abre tu tienda en “Mi tienda” para poder agregar productos.</Text>
            <Boton titulo="Ir a Mi tienda" onPress={() => router.replace('/(tabs)/mi-tienda')} />
        </Pantalla>
        );
    }

    const cambiarFoto = async () => {
        try {
        setError('');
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
        const nombreLimpio = nombre.trim();
        if (nombreLimpio.length < 2) return setError('Ponle nombre al producto.');

        const precioNum = Number(precioTexto.replace(',', '.'));
        if (!Number.isFinite(precioNum) || precioNum < 0) {
        return setError('Escribe un precio válido.');
        }

        let stockValor: number | null = null;
        if (controlarPiezas) {
        const piezasNum = Number(stockTexto);
        if (!Number.isInteger(piezasNum) || piezasNum < 0) {
            return setError('Las piezas deben ser un número entero mayor o igual a 0.');
        }
        stockValor = piezasNum;
        }

        const datos = {
        nombre: nombreLimpio,
        descripcion: descripcion.trim() || null,
        precio: precioNum,
        categoria: cat,
        foto_url: foto,
        stock: stockValor,
        por_encargo: porEncargo,
        disponible: stockValor === 0 ? false : disponible,
        };

        setGuardando(true);
        if (editando && productoId) {
        // Con RLS, un UPDATE sin permiso no da error: solo afecta 0 filas. Por eso pedimos las filas de vuelta.
        const { data, error: err } = await supabase
            .from('productos')
            .update(datos)
            .eq('id', productoId)
            .select('id');
        setGuardando(false);
        if (err) return setError(err.message);
        if (!data || data.length === 0) return setError('No tienes permiso para cambiar este producto.');
        } else {
        const { error: err } = await supabase.from('productos').insert({ ...datos, tienda_id: miTienda!.id });
        setGuardando(false);
        if (err) return setError(err.message);
        }
        router.back();
    };

    const ejecutarBorrado = async () => {
        if (!productoId) return;
        setError('');
        setBorrando(true);
        // Con RLS, un DELETE sin permiso no da error: solo afecta 0 filas. Por eso pedimos las filas de vuelta.
        const { data, error: err } = await supabase
        .from('productos')
        .delete()
        .eq('id', productoId)
        .select('id');
        setBorrando(false);
        if (err) return setError(err.message);
        if (!data || data.length === 0) return setError('No tienes permiso para borrar este producto.');
        router.back();
    };

    const pedirConfirmacionBorrar = () => {
        if (!productoId) return;
        const titulo = 'Borrar producto';
        const mensaje = '¿Seguro que quieres borrar este producto? Esta acción no se puede deshacer.';

        if (Platform.OS === 'web') {
        if (window.confirm(`${titulo}\n\n${mensaje}`)) {
            void ejecutarBorrado();
        }
        return;
        }

        Alert.alert(titulo, mensaje, [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Borrar', style: 'destructive', onPress: () => void ejecutarBorrado() },
        ]);
    };

    return (
        <Pantalla>
        <Pressable onPress={cambiarFoto} style={{ alignItems: 'center', gap: 6 }}>
            <Foto url={foto} cat={cat} tam={112} />
            <Text style={{ color: C.primario, fontWeight: '700' }}>
            {subiendo ? 'Subiendo…' : foto ? 'Cambiar foto' : 'Agregar foto'}
            </Text>
        </Pressable>

        <Campo
            etiqueta="Nombre del producto"
            value={nombre}
            onChangeText={setNombre}
            placeholder="Brownie clásico o pastel"
        />

        <Campo
            etiqueta="Precio ($)"
            value={precioTexto}
            onChangeText={setPrecioTexto}
            placeholder="25"
            keyboardType="decimal-pad"
        />

        <Campo
            etiqueta="Descripción (opcional)"
            value={descripcion}
            onChangeText={setDescripcion}
            placeholder="Hechos en casa, con nuez o chocolate…"
            multiline
        />

        <View style={{ gap: 8 }}>
            <Text style={s.etiqueta}>Categoría</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {CATEGORIAS.map((c) => (
                <Chip
                key={c.id}
                texto={c.nombre}
                emoji={c.emoji}
                activo={cat === c.id}
                onPress={() => setCat(c.id)}
                />
            ))}
            </View>
        </View>

        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <View style={{ flex: 1, gap: 2 }}>
            <Text style={s.etiqueta}>Por encargo</Text>
            <Text style={s.ayuda}>Ideal para pasteles o pedidos grandes; el comprador elegirá fecha de entrega.</Text>
            </View>
            <Switch
            value={porEncargo}
            onValueChange={setPorEncargo}
            trackColor={{ true: C.primario, false: C.borde }}
            />
        </View>

        <View style={{ gap: 10 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <View style={{ flex: 1, gap: 2 }}>
                <Text style={s.etiqueta}>Controlar piezas en stock</Text>
                <Text style={s.ayuda}>Si lo desactivas, el producto no lleva conteo de piezas.</Text>
            </View>
            <Switch
                value={controlarPiezas}
                onValueChange={setControlarPiezas}
                trackColor={{ true: C.verde, false: C.borde }}
            />
            </View>

            {controlarPiezas && (
            <Campo
                etiqueta="Piezas disponibles"
                value={stockTexto}
                onChangeText={setStockTexto}
                placeholder="10"
                keyboardType="number-pad"
            />
            )}
        </View>

        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Text style={s.etiqueta}>Disponible para vender</Text>
            <Switch
            value={disponible}
            onValueChange={setDisponible}
            trackColor={{ true: C.verde, false: C.borde }}
            />
        </View>

        {!!error && <Text style={{ color: C.rojo, fontWeight: '600' }}>{error}</Text>}

        <Boton
            titulo={editando ? 'Guardar cambios' : 'Publicar producto'}
            cargando={guardando}
            onPress={guardar}
        />

        {editando && (
            <Boton
            tipo="peligro"
            icono="trash-outline"
            titulo="Borrar producto"
            cargando={borrando}
            onPress={pedirConfirmacionBorrar}
            />
        )}
        </Pantalla>
    );
    }
