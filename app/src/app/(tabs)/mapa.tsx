import { useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { Text, View } from 'react-native';

import { PlanoCampus } from '@/components/plano-campus';
import { TiendaFila } from '@/components/tarjetas';
import { Chip, Pantalla, Titulo, Vacio, s } from '@/components/ui';
import { nombrePunto } from '@/data/plano-cucei';
import { enCampus, hora } from '@/lib/formato';
import { supabase } from '@/lib/supabase';
import type { Tienda } from '@/lib/tipos';

export default function Mapa() {
  const [tiendas, setTiendas] = useState<Tienda[]>([]);
  const [punto, setPunto] = useState<string | null>(null);
  const [verHabituales, setVerHabituales] = useState(false);

  const cargar = useCallback(() => {
    supabase
      .from('tiendas')
      .select('*')
      .then(({ data }) => setTiendas(data ?? []));
  }, []);

  useFocusEffect(
    useCallback(() => {
      cargar();
      // Refresca cada minuto para que los check-ins vencidos desaparezcan.
      const id = setInterval(cargar, 60000);
      return () => clearInterval(id);
    }, [cargar]),
  );

  // Dónde está cada tienda: ahora (check-in) o donde suele estar.
  const ubicadas = useMemo(
    () =>
      tiendas
        .map((t) => ({ t, lugar: enCampus(t) ? t.punto_actual : verHabituales ? t.punto_habitual : null }))
        .filter((x): x is { t: Tienda; lugar: string } => !!x.lugar),
    [tiendas, verHabituales],
  );

  const conteo = useMemo(() => {
    const c: Record<string, number> = {};
    for (const { lugar } of ubicadas) c[lugar] = (c[lugar] ?? 0) + 1;
    return c;
  }, [ubicadas]);

  const aqui = ubicadas.filter((x) => !punto || x.lugar === punto);
  const activas = tiendas.filter(enCampus).length;

  return (
    <Pantalla>
      <Text style={s.suave}>
        {activas === 0
          ? 'Nadie ha hecho check-in todavía. Activa "dónde suelen estar" para ver los puntos habituales.'
          : `${activas} ${activas === 1 ? 'emprendedor está' : 'emprendedores están'} en el campus ahora. Toca un punto.`}
      </Text>
      <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
        <Chip texto="Ahora" emoji="🟢" activo={!verHabituales} onPress={() => setVerHabituales(false)} />
        <Chip texto="Ahora + dónde suelen estar" activo={verHabituales} onPress={() => setVerHabituales(true)} />
      </View>

      <PlanoCampus conteo={conteo} seleccionado={punto} onSelect={(id) => setPunto(punto === id ? null : id)} />

      <Titulo derecha={punto ? <Chip texto="Ver todos" onPress={() => setPunto(null)} /> : undefined}>
        {punto ? nombrePunto(punto) : 'Todos los puntos'}
      </Titulo>

      {aqui.length === 0 ? (
        <Vacio icono="location-outline" texto={punto ? 'Nadie por aquí en este momento.' : 'Nadie en el mapa por ahora.'} />
      ) : (
        aqui.map(({ t }) => (
          <View key={t.id} style={{ gap: 4 }}>
            <TiendaFila t={t} />
            {enCampus(t) && (
              <Text style={[s.suave, { fontSize: 12, marginLeft: 4 }]}>
                Hasta las {hora(t.en_campus_hasta!)}
                {t.nota_ubicacion ? ` · “${t.nota_ubicacion}”` : ''}
              </Text>
            )}
          </View>
        ))
      )}
    </Pantalla>
  );
}
