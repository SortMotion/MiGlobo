import { Pressable, Text, View } from 'react-native';
import Svg, { Circle, G, Path, Text as SvgText } from 'react-native-svg';

import { EDIFICIOS, PLANO, PUNTOS } from '@/data/plano-cucei';
import { C } from '@/lib/tema';

type Props = {
  // Cuántas tiendas hay en cada punto (id → número). Los que tienen > 0 se pintan en verde.
  conteo?: Record<string, number>;
  seleccionado?: string | null;
  onSelect?: (id: string) => void;
  // Mostrar solo estos puntos (por ejemplo, el de una tienda).
  soloPuntos?: string[];
  // Solo con un único punto: true (por defecto) lo pinta verde (en el campus ahora); false, morado (punto habitual).
  activo?: boolean;
};

export function PlanoCampus({ conteo = {}, seleccionado, onSelect, soloPuntos, activo = true }: Props) {
  const puntos = soloPuntos ? PUNTOS.filter((p) => soloPuntos.includes(p.id)) : PUNTOS;
  // Si se muestra un solo punto, se acerca la vista alrededor de él.
  const unico = soloPuntos?.length === 1 ? puntos[0] : null;
  const caja = unico
    ? { x: Math.max(0, unico.x - 160), y: Math.max(0, unico.y - 120), w: 320, h: 240 }
    : { x: 0, y: 0, w: PLANO.ancho, h: PLANO.alto };

  return (
    <View
      style={{
        width: '100%',
        maxWidth: unico ? undefined : 460,
        alignSelf: 'center',
        aspectRatio: caja.w / caja.h,
        backgroundColor: '#EEF2E6',
        borderRadius: 16,
        overflow: 'hidden',
      }}>
      <Svg width="100%" height="100%" viewBox={`${caja.x} ${caja.y} ${caja.w} ${caja.h}`}>
        <Path d={PLANO.contorno} fill="#F7F7F2" stroke="#C9CFBF" strokeWidth={2} />
        {EDIFICIOS.map((e, i) => (
          <Path
            key={i}
            d={e.d}
            fill={e.tipo === 'jardin' ? '#CDE8C4' : '#DADCE3'}
            stroke={e.tipo === 'jardin' ? '#A9D39C' : '#B8BBC6'}
            strokeWidth={1}
          />
        ))}
        {EDIFICIOS.filter((e) => e.etiqueta).map((e, i) => (
          <SvgText key={`t${i}`} x={e.x} y={e.y + 4} fontSize={11} fontWeight="700" fill="#7C8090" textAnchor="middle">
            {e.etiqueta}
          </SvgText>
        ))}
        {puntos.map((p) => {
          const n = conteo[p.id] ?? 0;
          const sel = seleccionado === p.id || !!unico;
          const color = unico ? (activo ? C.verde : C.primario) : n > 0 ? C.verde : C.primario;
          return (
            <G key={p.id}>
              {sel && <Circle cx={p.x} cy={p.y} r={20} fill={color} opacity={0.2} />}
              <Circle
                cx={p.x}
                cy={p.y}
                r={n > 0 ? 13 : 9}
                fill={n > 0 || unico ? color : '#fff'}
                stroke={color}
                strokeWidth={3}
              />
              {n > 0 && (
                <SvgText x={p.x} y={p.y + 4.5} fontSize={13} fontWeight="800" fill="#fff" textAnchor="middle">
                  {n}
                </SvgText>
              )}
            </G>
          );
        })}
      </Svg>

      {/* Zonas para tocar cada punto, encima del dibujo (funcionan igual en web y en el celular). */}
      {onSelect &&
        puntos.map((p) => (
          <Pressable
            key={p.id}
            accessibilityLabel={p.nombre}
            onPress={() => onSelect(p.id)}
            style={{
              position: 'absolute',
              left: `${((p.x - caja.x) / caja.w) * 100}%`,
              top: `${((p.y - caja.y) / caja.h) * 100}%`,
              width: 44,
              height: 44,
              marginLeft: -22,
              marginTop: -22,
              borderRadius: 22,
            }}
          />
        ))}

      {/* Crédito obligatorio de OpenStreetMap (licencia ODbL). */}
      <Text
        style={{
          position: 'absolute',
          right: 8,
          bottom: 6,
          fontSize: 10,
          color: '#7C8090',
          pointerEvents: 'none',
        }}>
        © colaboradores de OpenStreetMap
      </Text>
    </View>
  );
}
