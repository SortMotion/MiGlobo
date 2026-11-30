import type { Session } from '@supabase/supabase-js';
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';

import { supabase } from './supabase';
import type { Perfil, Tienda } from './tipos';

type Sesion = {
  cargando: boolean;
  session: Session | null;
  perfil: Perfil | null;
  miTienda: Tienda | null;
  recargar: () => Promise<void>;
};

const Ctx = createContext<Sesion>({
  cargando: true,
  session: null,
  perfil: null,
  miTienda: null,
  recargar: async () => {},
});

export function SesionProvider({ children }: { children: ReactNode }) {
  const [cargando, setCargando] = useState(true);
  const [session, setSession] = useState<Session | null>(null);
  const [perfil, setPerfil] = useState<Perfil | null>(null);
  const [miTienda, setMiTienda] = useState<Tienda | null>(null);

  const cargarDatos = useCallback(async (s: Session | null) => {
    if (!s) {
      setPerfil(null);
      setMiTienda(null);
      return;
    }
    const [p, t] = await Promise.all([
      supabase.from('perfiles').select('*').eq('id', s.user.id).maybeSingle(),
      supabase.from('tiendas').select('*').eq('owner_id', s.user.id).maybeSingle(),
    ]);
    setPerfil(p.data);
    setMiTienda(t.data);
  }, []);

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data }) => {
      setSession(data.session);
      await cargarDatos(data.session);
      setCargando(false);
    });
    const { data } = supabase.auth.onAuthStateChange((_evento, s) => {
      setSession(s);
      // Fuera del callback para no bloquear a supabase-js.
      setTimeout(() => cargarDatos(s), 0);
    });
    return () => data.subscription.unsubscribe();
  }, [cargarDatos]);

  const recargar = useCallback(() => cargarDatos(session), [cargarDatos, session]);

  return <Ctx.Provider value={{ cargando, session, perfil, miTienda, recargar }}>{children}</Ctx.Provider>;
}

export const useSesion = () => useContext(Ctx);
