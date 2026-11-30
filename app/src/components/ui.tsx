import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps, ReactNode } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type ScrollViewProps,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';

import { ANCHO_MAX, C, R } from '@/lib/tema';

type Icono = ComponentProps<typeof Ionicons>['name'];

export function Pantalla({ children, style, ...props }: ScrollViewProps & { children: ReactNode }) {
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: C.fondo }}
      contentContainerStyle={[s.pantalla, style as ViewStyle]}
      keyboardShouldPersistTaps="handled"
      {...props}>
      {children}
    </ScrollView>
  );
}

type BotonProps = {
  titulo: string;
  onPress?: () => void;
  icono?: Icono;
  tipo?: 'primario' | 'secundario' | 'whatsapp' | 'peligro' | 'texto';
  cargando?: boolean;
  deshabilitado?: boolean;
  chico?: boolean;
  style?: ViewStyle;
};

export function Boton({ titulo, onPress, icono, tipo = 'primario', cargando, deshabilitado, chico, style }: BotonProps) {
  const fondo = {
    primario: C.primario,
    secundario: C.primarioSuave,
    whatsapp: C.whatsapp,
    peligro: C.rojoSuave,
    texto: 'transparent',
  }[tipo];
  const color = { primario: '#fff', secundario: C.primario, whatsapp: '#fff', peligro: C.rojo, texto: C.primario }[tipo];
  return (
    <Pressable
      onPress={onPress}
      disabled={deshabilitado || cargando}
      style={({ pressed }) => [
        s.boton,
        chico && s.botonChico,
        { backgroundColor: fondo, opacity: deshabilitado ? 0.5 : pressed ? 0.8 : 1 },
        style,
      ]}>
      {cargando ? (
        <ActivityIndicator color={color} />
      ) : (
        <>
          {icono && <Ionicons name={icono} size={chico ? 16 : 20} color={color} />}
          <Text style={[s.botonTexto, chico && { fontSize: 14 }, { color }]}>{titulo}</Text>
        </>
      )}
    </Pressable>
  );
}

export function Campo({ etiqueta, ayuda, ...props }: TextInputProps & { etiqueta: string; ayuda?: string }) {
  return (
    <View style={{ gap: 6 }}>
      <Text style={s.etiqueta}>{etiqueta}</Text>
      <TextInput
        placeholderTextColor="#9CA3AF"
        {...props}
        style={[s.campo, props.multiline && { minHeight: 80, textAlignVertical: 'top' }, props.style]}
      />
      {ayuda && <Text style={s.ayuda}>{ayuda}</Text>}
    </View>
  );
}

export function Chip({
  texto,
  activo,
  onPress,
  emoji,
}: {
  texto: string;
  activo?: boolean;
  onPress?: () => void;
  emoji?: string;
}) {
  return (
    <Pressable onPress={onPress} style={[s.chip, activo && s.chipActivo]}>
      <Text style={[s.chipTexto, activo && { color: '#fff' }]}>
        {emoji ? `${emoji} ` : ''}
        {texto}
      </Text>
    </Pressable>
  );
}

export function Titulo({ children, derecha }: { children: ReactNode; derecha?: ReactNode }) {
  return (
    <View style={s.tituloFila}>
      <Text style={s.titulo}>{children}</Text>
      {derecha}
    </View>
  );
}

export function Tarjeta({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  return <View style={[s.tarjeta, style]}>{children}</View>;
}

export function Vacio({ icono = 'sparkles-outline', texto, children }: { icono?: Icono; texto: string; children?: ReactNode }) {
  return (
    <View style={s.vacio}>
      <Ionicons name={icono} size={36} color={C.textoSuave} />
      <Text style={s.vacioTexto}>{texto}</Text>
      {children}
    </View>
  );
}

export function Cargando() {
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 40, backgroundColor: C.fondo }}>
      <ActivityIndicator size="large" color={C.primario} />
    </View>
  );
}

export function InsigniaCampus({ texto }: { texto: string }) {
  return (
    <View style={s.insignia}>
      <View style={s.punto} />
      <Text style={s.insigniaTexto} numberOfLines={1}>
        {texto}
      </Text>
    </View>
  );
}

export const s = StyleSheet.create({
  pantalla: { padding: 16, gap: 16, width: '100%', maxWidth: ANCHO_MAX, alignSelf: 'center', paddingBottom: 40 },
  boton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    paddingHorizontal: 18,
    borderRadius: R.md,
  },
  botonChico: { paddingVertical: 8, paddingHorizontal: 12, borderRadius: R.sm },
  botonTexto: { fontSize: 16, fontWeight: '700' },
  etiqueta: { fontSize: 14, fontWeight: '600', color: C.texto },
  ayuda: { fontSize: 12, color: C.textoSuave },
  campo: {
    borderWidth: 1,
    borderColor: C.borde,
    backgroundColor: '#fff',
    borderRadius: R.md,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: C.texto,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: R.full,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: C.borde,
  },
  chipActivo: { backgroundColor: C.primario, borderColor: C.primario },
  chipTexto: { fontSize: 14, fontWeight: '600', color: C.texto },
  tituloFila: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  titulo: { fontSize: 20, fontWeight: '800', color: C.texto },
  tarjeta: { backgroundColor: C.tarjeta, borderRadius: R.lg, padding: 16, gap: 12, borderWidth: 1, borderColor: C.borde },
  vacio: { alignItems: 'center', gap: 10, padding: 32 },
  vacioTexto: { fontSize: 15, color: C.textoSuave, textAlign: 'center' },
  insignia: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: C.verdeSuave,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: R.full,
    alignSelf: 'flex-start',
    maxWidth: '100%',
  },
  punto: { width: 8, height: 8, borderRadius: 4, backgroundColor: C.verde },
  insigniaTexto: { fontSize: 12, fontWeight: '700', color: '#166534', flexShrink: 1 },
  texto: { fontSize: 15, color: C.texto, lineHeight: 21 },
  suave: { fontSize: 14, color: C.textoSuave },
});
