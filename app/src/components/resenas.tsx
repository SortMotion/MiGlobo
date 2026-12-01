import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { Boton, Campo, Tarjeta, Titulo, s } from '@/components/ui';
import { haceCuanto } from '@/lib/formato';
import { useSesion } from '@/lib/sesion';
import { supabase } from '@/lib/supabase';
import { C } from '@/lib/tema';
import type { Resena } from '@/lib/tipos';

function Estrellas({ valor, tam = 16, onCambiar }: { valor: number; tam?: number; onCambiar?: (n: number) => void }) {
  return (
    <View style={{ flexDirection: 'row', gap: onCambiar ? 6 : 2 }}>
      {[1, 2, 3, 4, 5].map((n) => {
        // Medias estrellas para el promedio (4.5 → cuatro y media).
        const v = Math.round(valor * 2) / 2;
        const nombre = n <= v ? 'star' : n - 0.5 === v ? 'star-half' : 'star-outline';
        const icono = <Ionicons name={nombre} size={tam} color={C.acento} />;
        return onCambiar ? (
          <Pressable
            key={n}
            onPress={() => onCambiar(n)}
            hitSlop={6}
            accessibilityRole="button"
            accessibilityLabel={`${n} ${n === 1 ? 'estrella' : 'estrellas'}`}>
            {icono}
          </Pressable>
        ) : (
          <View key={n}>{icono}</View>
        );
      })}
    </View>
  );
}

// Promedio, lista y formulario de reseñas de una tienda (RF-36).
// Solo puede opinar quien ya recibió un apartado de la tienda (lo revisa Supabase).
export function Resenas({ tiendaId }: { tiendaId: string }) {
  const { session } = useSesion();
  const userId = session?.user?.id;
  const [resenas, setResenas] = useState<Resena[]>([]);
  const [puede, setPuede] = useState(false);
  const [estrellas, setEstrellas] = useState(0);
  const [comentario, setComentario] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [aviso, setAviso] = useState('');

  const cargar = useCallback(async () => {
    const [{ data }, permiso] = await Promise.all([
      supabase
        .from('resenas')
        .select('*, perfiles(nombre, carrera)')
        .eq('tienda_id', tiendaId)
        .order('updated_at', { ascending: false }),
      userId ? supabase.rpc('puede_resenar', { p_tienda: tiendaId }) : Promise.resolve({ data: false }),
    ]);
    const lista = (data as Resena[]) ?? [];
    setResenas(lista);
    setPuede(permiso.data === true);
    const mia = lista.find((r) => r.autor_id === userId);
    if (mia) {
      setEstrellas(mia.estrellas);
      setComentario(mia.comentario ?? '');
    }
  }, [tiendaId, userId]);

  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );

  const publicar = async () => {
    if (!userId || estrellas === 0) {
      setAviso('Elige de 1 a 5 estrellas.');
      return;
    }
    setGuardando(true);
    setAviso('');
    const { error } = await supabase.from('resenas').upsert(
      {
        tienda_id: tiendaId,
        autor_id: userId,
        estrellas,
        comentario: comentario.trim() || null,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'tienda_id,autor_id' },
    );
    setGuardando(false);
    if (error) {
      setAviso('No se pudo guardar tu reseña. Intenta otra vez.');
      return;
    }
    setAviso('¡Gracias! Tu reseña ya se ve en la tienda.');
    void cargar();
  };

  const total = resenas.length;
  const promedio = total ? resenas.reduce((suma, r) => suma + r.estrellas, 0) / total : 0;
  const yaOpine = resenas.some((r) => r.autor_id === userId);

  return (
    <View style={{ gap: 12 }}>
      <Titulo
        derecha={
          total > 0 ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Estrellas valor={promedio} />
              <Text style={[s.texto, { fontWeight: '700' }]}>{promedio.toFixed(1)}</Text>
            </View>
          ) : undefined
        }>
        Reseñas
      </Titulo>

      <Text style={s.suave}>
        {total === 0
          ? 'Todavía nadie califica esta tienda.'
          : `${total} ${total === 1 ? 'reseña' : 'reseñas'} de alumnos que ya compraron aquí.`}
      </Text>

      {puede && (
        <Tarjeta style={{ gap: 12 }}>
          <Text style={[s.texto, { fontWeight: '700' }]}>{yaOpine ? 'Tu reseña' : '¿Qué tal te fue?'}</Text>
          <Estrellas valor={estrellas} tam={30} onCambiar={setEstrellas} />
          <Campo
            etiqueta="Comentario (opcional)"
            value={comentario}
            onChangeText={setComentario}
            placeholder="Llegó a tiempo y estaba buenísimo"
            multiline
            maxLength={500}
          />
          {!!aviso && <Text style={s.suave}>{aviso}</Text>}
          <Boton
            titulo={yaOpine ? 'Actualizar reseña' : 'Publicar reseña'}
            icono="star"
            cargando={guardando}
            onPress={() => void publicar()}
          />
        </Tarjeta>
      )}

      {!!userId && !puede && (
        <Text style={s.suave}>Podrás calificar esta tienda cuando recibas un apartado de ella.</Text>
      )}

      {resenas.map((r) => (
        <Tarjeta key={r.id} style={{ gap: 6 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
            <Text style={[s.texto, { fontWeight: '700', flexShrink: 1 }]} numberOfLines={1}>
              {r.perfiles?.nombre ?? 'Alumno CUCEI'}
            </Text>
            <Text style={s.suave}>{haceCuanto(r.updated_at)}</Text>
          </View>
          <Estrellas valor={r.estrellas} />
          {!!r.comentario && <Text style={s.texto}>{r.comentario}</Text>}
          {!!r.perfiles?.carrera && <Text style={[s.suave, { fontSize: 12 }]}>{r.perfiles.carrera}</Text>}
        </Tarjeta>
      ))}
    </View>
  );
}
