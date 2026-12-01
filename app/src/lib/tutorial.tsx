import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

// Qué vino a hacer la persona: decide qué pantallas de la bienvenida ve.
export type Rol = 'comprar' | 'vender' | 'ambos';

// Se guarda en el dispositivo (AsyncStorage en el celular, localStorage en la web):
// la bienvenida y cada consejo salen una sola vez por dispositivo.
const CLAVE = 'miglobo:tutorial:v1';

type Guardado = { rol: Rol | null; bienvenidaVista: boolean; consejosVistos: string[] };

const INICIAL: Guardado = { rol: null, bienvenidaVista: false, consejosVistos: [] };

type Tutorial = Guardado & {
  listo: boolean;
  terminarBienvenida: (rol: Rol | null) => void;
  cerrarConsejo: (id: string) => void;
  verDeNuevo: () => void;
};

const Ctx = createContext<Tutorial>({
  ...INICIAL,
  listo: false,
  terminarBienvenida: () => {},
  cerrarConsejo: () => {},
  verDeNuevo: () => {},
});

export function TutorialProvider({ children }: { children: ReactNode }) {
  const [estado, setEstado] = useState<Guardado>(INICIAL);
  const [listo, setListo] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(CLAVE)
      .then((txt) => {
        if (txt) setEstado({ ...INICIAL, ...(JSON.parse(txt) as Partial<Guardado>) });
      })
      .catch(() => {})
      .finally(() => setListo(true));
  }, []);

  const guardar = useCallback((cambio: (antes: Guardado) => Guardado) => {
    setEstado((antes) => {
      const nuevo = cambio(antes);
      AsyncStorage.setItem(CLAVE, JSON.stringify(nuevo)).catch(() => {});
      return nuevo;
    });
  }, []);

  const valor = useMemo<Tutorial>(
    () => ({
      ...estado,
      listo,
      terminarBienvenida: (rol) => guardar((a) => ({ ...a, rol: rol ?? a.rol, bienvenidaVista: true })),
      cerrarConsejo: (id) =>
        guardar((a) => (a.consejosVistos.includes(id) ? a : { ...a, consejosVistos: [...a.consejosVistos, id] })),
      verDeNuevo: () => guardar(() => INICIAL),
    }),
    [estado, listo, guardar],
  );

  return <Ctx.Provider value={valor}>{children}</Ctx.Provider>;
}

export const useTutorial = () => useContext(Ctx);
