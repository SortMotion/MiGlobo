// En la versión web no hay notificaciones push. Misma API que notificaciones.ts, sin efecto.
import { supabase } from './supabase';

export async function quitarPush(): Promise<void> {}

// El aviso al vendedor sí se manda desde web: lo recibe en su celular.
export async function enviarAviso(tipo: 'apartado' | 'campus', id: string): Promise<void> {
  try {
    const { error } = await supabase.functions.invoke('notificar', { body: { tipo, id } });
    if (error) console.warn('No se pudo avisar:', error.message);
  } catch (e) {
    console.warn('No se pudo avisar:', e);
  }
}

export function useNotificaciones(): void {}
