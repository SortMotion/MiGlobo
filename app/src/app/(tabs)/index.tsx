import { router } from 'expo-router';

import { Boton, Pantalla, Vacio } from '@/components/ui';
import { useSesion } from '@/lib/sesion';
import { supabase } from '@/lib/supabase';

// Pantalla temporal: el catálogo llega con RF-30 (#51).
export default function Inicio() {
  const { session, perfil } = useSesion();

  return (
    <Pantalla>
      <Vacio
        icono="storefront-outline"
        texto={session ? `Hola, ${perfil?.nombre ?? 'Alumno CUCEI'}. Aquí va el catálogo.` : 'Aquí va el catálogo de CUCEI.'}>
        {session ? (
          <Boton titulo="Cerrar sesión" tipo="secundario" onPress={() => supabase.auth.signOut()} />
        ) : (
          <Boton titulo="Entrar" onPress={() => router.push('/login')} />
        )}
      </Vacio>
    </Pantalla>
  );
}
