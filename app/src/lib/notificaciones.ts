// RF-53 · Notificaciones push (Android y iPhone). La versión web está en notificaciones.web.ts.
import Constants from 'expo-constants';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { router } from 'expo-router';
import { useEffect } from 'react';
import { Platform } from 'react-native';

import { useSesion } from './sesion';
import { supabase } from './supabase';

// Si llega un aviso con la app abierta, también se muestra.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

let tokenActual: string | null = null;

// Pide permiso, obtiene el token de Expo y lo guarda en Supabase (tabla push_tokens).
async function registrarPush(): Promise<void> {
  // Las notificaciones push solo funcionan en un celular de verdad.
  if (!Device.isDevice) return;
  try {
    // En Android 13+ el permiso solo se pide si ya existe un canal.
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('default', {
        name: 'MiGlobo',
        // eslint-disable-next-line import/namespace
        importance: Notifications.AndroidImportance.HIGH,
      });
    }
    let permiso = await Notifications.getPermissionsAsync();
    if (!permiso.granted && permiso.canAskAgain) permiso = await Notifications.requestPermissionsAsync();
    if (!permiso.granted) return;

    const projectId = Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId;
    if (!projectId) return;
    const { data: token } = await Notifications.getExpoPushTokenAsync({ projectId });

    const { error } = await supabase.rpc('registrar_push_token', { p_token: token, p_plataforma: Platform.OS });
    if (error) throw error;
    tokenActual = token;
  } catch (e) {
    // No es grave: la app funciona igual, solo no llegan avisos a este celular.
    console.warn('No se pudieron activar las notificaciones:', e);
  }
}

// Al cerrar sesión: este celular deja de recibir avisos de esa cuenta. Llamar ANTES de signOut().
export async function quitarPush(): Promise<void> {
  if (!tokenActual) return;
  try {
    await supabase.rpc('quitar_push_token', { p_token: tokenActual });
  } catch (e) {
    console.warn('No se pudo quitar el token de notificaciones:', e);
  }
  tokenActual = null;
}

// Le dice a la Edge Function "notificar" que mande el aviso. Si falla no se rompe nada.
export async function enviarAviso(tipo: 'apartado' | 'campus', id: string): Promise<void> {
  try {
    const { error } = await supabase.functions.invoke('notificar', { body: { tipo, id } });
    if (error) console.warn('No se pudo avisar:', error.message);
  } catch (e) {
    console.warn('No se pudo avisar:', e);
  }
}

// Se usa una vez en el layout raíz: registra el token al iniciar sesión y abre la pantalla
// correcta cuando se toca una notificación.
export function useNotificaciones(): void {
  const { session, cargando } = useSesion();
  const userId = session?.user.id;

  useEffect(() => {
    if (userId) registrarPush();
  }, [userId]);

  const respuesta = Notifications.useLastNotificationResponse();
  useEffect(() => {
    if (cargando || !respuesta) return;
    if (respuesta.actionIdentifier !== Notifications.DEFAULT_ACTION_IDENTIFIER) return;
    const datos = respuesta.notification.request.content.data;
    if (datos?.tipo === 'apartado') {
      router.push('/apartados');
    } else if (datos?.tipo === 'campus' && typeof datos.tienda_id === 'string') {
      router.push(`/tienda/${datos.tienda_id}`);
    }
    Notifications.clearLastNotificationResponse();
  }, [respuesta, cargando]);
}
