import { Ionicons } from '@expo/vector-icons';
    import * as Linking from 'expo-linking';
    import { router } from 'expo-router';
    import { useState } from 'react';
    import { Image, Platform, Share, Text, View } from 'react-native';

    import { Foto } from '@/components/tarjetas';
    import { Boton, Pantalla, Tarjeta, Titulo, Vacio, s } from '@/components/ui';
    import { nombrePunto } from '@/data/plano-cucei';
    import { avisar } from '@/lib/avisos';
    import { enCampus } from '@/lib/formato';
    import { useSesion } from '@/lib/sesion';
    import { C } from '@/lib/tema';

    function construirUrlTienda(tiendaId: string): string {
    const baseWeb = process.env.EXPO_PUBLIC_WEB_URL?.trim().replace(/\/+$/, '');
    if (baseWeb) {
        return `${baseWeb}/tienda/${tiendaId}`;
    }
    return Linking.createURL(`/tienda/${tiendaId}`);
    }

    export default function PantallaQr() {
    const { session, miTienda } = useSesion();
    const [compartiendo, setCompartiendo] = useState(false);

    if (!session) {
        return (
        <Pantalla>
            <Vacio icono="qr-code-outline" texto="Inicia sesión para ver y compartir el QR de tu tienda.">
            <Boton titulo="Entrar o crear cuenta" onPress={() => router.push('/login')} />
            </Vacio>
        </Pantalla>
        );
    }

    if (!miTienda) {
        return (
        <Pantalla>
            <Vacio icono="storefront-outline" texto="Primero abre tu tienda para generar su código QR.">
            <Boton titulo="Abrir mi tienda" icono="add" onPress={() => router.push('/tienda/editar')} />
            </Vacio>
        </Pantalla>
        );
    }

    const urlTienda = construirUrlTienda(miTienda.id);
    const qrImagenUrl = `https://api.qrserver.com/v1/create-qr-code/?size=320x320&margin=12&data=${encodeURIComponent(urlTienda)}`;
    const activo = enCampus(miTienda);
    const mensajeCompartir = `Visita ${miTienda.nombre} en MiGlobo: ${urlTienda}`;

    const compartirEnlace = async () => {
        try {
        setCompartiendo(true);
        if (Platform.OS === 'web' && typeof navigator !== 'undefined' && navigator.share) {
            await navigator.share({
            title: miTienda.nombre,
            text: `Visita ${miTienda.nombre} en MiGlobo`,
            url: urlTienda,
            });
            return;
        }

        await Share.share(
            Platform.OS === 'ios'
            ? { message: `Visita ${miTienda.nombre} en MiGlobo`, url: urlTienda }
            : { message: mensajeCompartir, title: miTienda.nombre },
        );
        } catch (e) {
        const msg = (e as Error)?.message ?? '';
        if (msg && !msg.toLowerCase().includes('cancel') && !msg.toLowerCase().includes('abort')) {
            avisar('No se pudo compartir', msg);
        }
        } finally {
        setCompartiendo(false);
        }
    };

    return (
        <Pantalla>
        <Tarjeta style={{ alignItems: 'center', gap: 14, paddingVertical: 20 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, alignSelf: 'stretch' }}>
            <Foto url={miTienda.foto_url} cat={miTienda.categoria} tam={52} redondo />
            <View style={{ flex: 1, gap: 2 }}>
                <Text style={s.titulo} numberOfLines={1}>
                {miTienda.nombre}
                </Text>
                <Text style={s.suave} numberOfLines={1}>
                {activo && miTienda.punto_actual
                    ? `En ${nombrePunto(miTienda.punto_actual)}`
                    : 'Listo para pegar en tu puesto o compartir'}
                </Text>
            </View>
            </View>

            <View
            style={{
                padding: 14,
                borderRadius: 16,
                backgroundColor: C.tarjeta,
                borderWidth: 1,
                borderColor: C.borde,
                alignItems: 'center',
                justifyContent: 'center',
            }}
            >
            <Image
                source={{ uri: qrImagenUrl }}
                style={{ width: 220, height: 220 }}
                resizeMode="contain"
                accessibilityLabel={`Código QR de ${miTienda.nombre}`}
            />
            </View>

            <View style={{ alignItems: 'center', gap: 4, paddingHorizontal: 8 }}>
            <Titulo>Escanea para abrir la tienda</Titulo>
            <Text style={[s.suave, { textAlign: 'center', fontSize: 12 }]} selectable>
                {urlTienda}
            </Text>
            </View>

            <Boton
            icono="share-social-outline"
            titulo="Compartir enlace"
            cargando={compartiendo}
            style={{ alignSelf: 'stretch' }}
            onPress={() => void compartirEnlace()}
            />
        </Tarjeta>

        <Tarjeta>
            <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 10 }}>
            <Ionicons name="information-circle-outline" size={20} color={C.primario} />
            <Text style={[s.suave, { flex: 1 }]}>
                Imprime o muestra este QR en tu lugar o compártelo en historias para que los compradores entren directo a tu tienda.
            </Text>
            </View>
        </Tarjeta>
        </Pantalla>
    );
    }
