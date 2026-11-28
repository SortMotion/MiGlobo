# Arquitectura

```
 Celular (Expo Go / APK)  ─┐
                           ├──►  Supabase
 Navegador (versión web)  ─┘     ├─ Auth        cuentas con correo y contraseña
                                 ├─ Postgres    tiendas, productos, apartados… (con RLS)
                                 ├─ Storage     bucket "fotos"
                                 └─ Realtime    la lista de apartados se actualiza sola
```

No hay servidor propio: la app habla directo con Supabase usando la *publishable key*, y
la seguridad la ponen las políticas RLS de la base de datos.

## La app (`app/`)

Expo SDK 58 + Expo Router. Las rutas son archivos dentro de `app/src/app/`:

| Ruta | Pantalla |
|---|---|
| `(tabs)/index.tsx` | **Inicio:** búsqueda, categorías, “En el campus ahora”, catálogo |
| `(tabs)/mapa.tsx` | **Mapa:** plano de CUCEI con quién está en cada punto |
| `(tabs)/apartados.tsx` | **Apartados:** lo que aparté / pedidos de mi tienda |
| `(tabs)/mi-tienda.tsx` | **Mi tienda:** check-in, productos, cuenta |
| `tienda/[id].tsx` | Página pública de una tienda |
| `tienda/editar.tsx` | Crear o editar mi tienda |
| `producto/[id].tsx` | Detalle de producto y apartar |
| `producto/editar.tsx` | Crear o editar producto |
| `login.tsx` | Entrar / crear cuenta |
| `qr.tsx` | Código QR de mi tienda |

Código de apoyo:

| Archivo | Qué hace |
|---|---|
| `src/lib/supabase.ts` | Cliente de Supabase (sesión guardada con AsyncStorage) |
| `src/lib/sesion.tsx` | Contexto con la sesión, el perfil y la tienda del usuario |
| `src/lib/fotos.ts` | Elegir foto de la galería y subirla a Storage |
| `src/components/plano-campus.tsx` | Dibuja el plano (SVG) y los puntos |
| `src/data/plano-cucei.ts` | Edificios y puntos del campus (generado, no editar a mano) |

## El plano de CUCEI

Los edificios salen de [OpenStreetMap](https://www.openstreetmap.org) (© colaboradores,
licencia ODbL). `app/scripts/generar-plano.mjs` descarga el contorno del campus y sus
edificios, los convierte a coordenadas de pantalla y escribe `src/data/plano-cucei.ts`.
Ahí mismo se definen los **16 puntos de venta**: CID, Comedor S2, Café La Flor de Córdoba,
módulos Alfa, Beta, Gamma, D, L, Q, T y X, jardines de las Matemáticas y de los Químicos,
Letras CUCEI, Auditorio Matute Remus y Lonaria del Y.

Para agregar o quitar puntos: editar la lista `PUNTOS` del script y correr `npm run plano`
dentro de `app/`. Se dibuja con `react-native-svg`, así que funciona igual en web y en el
celular, sin llaves de Google Maps.

## Base de datos

Migración: [`supabase/migrations/20261128000000_mercado_cucei.sql`](../supabase/migrations/20261128000000_mercado_cucei.sql).

| Tabla | Qué guarda |
|---|---|
| `perfiles` | Nombre y carrera de cada usuario. Se crea sola al registrarse (trigger) |
| `tiendas` | Una por usuario. Datos, punto habitual y **check-in** (`punto_actual`, `en_campus_hasta`, `nota_ubicacion`) |
| `productos` | Productos de cada tienda; `stock` null = sin control de piezas |
| `apartados` | Comprador, producto, cantidad, nota y estado (`pendiente → aceptado → entregado` o `cancelado`) |
| `favoritos` | Tiendas que sigue cada usuario |

Funciones:

- `apartar(producto, cantidad, nota)`: revisa que haya piezas, las descuenta y crea el apartado.
- Trigger `al_cancelar`: si un apartado se cancela, las piezas regresan al stock.
- `contar_seguidores(tienda)`: número de seguidores sin exponer quién sigue a quién.

Una tienda “está en el campus” mientras `en_campus_hasta > now()`; no hace falta ningún
proceso que la apague.

### Seguridad (RLS)

| Tabla | Leer | Escribir |
|---|---|---|
| `tiendas`, `productos` | Todos | Solo el dueño |
| `perfiles` | Todos | Cada quien el suyo |
| `apartados` | El comprador y el vendedor | Crear con `apartar()`; cambiar estado: comprador o vendedor |
| `favoritos` | Cada quien los suyos | Cada quien los suyos |
| Storage `fotos` | Todos | Cada quien en su carpeta `<user id>/` |
