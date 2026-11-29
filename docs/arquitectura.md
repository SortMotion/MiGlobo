# Arquitectura

```mermaid
flowchart LR
    C[Comprador] -- usa --> APP["App MiGlobo<br/>Expo: Android, iPhone, web"]
    V[Vendedor] -- usa --> APP
    APP -- "lee/escribe (RLS)" --> DB[(Supabase<br/>Postgres)]
    APP -- "rpc apartar" --> DB
    APP -- fotos --> ST[Supabase Storage]
    DB -- tiempo real --> APP
    APP -- "botón wa.me" --> WA[WhatsApp]
    OSM[OpenStreetMap] -- "generar-plano.mjs" --> PLANO["Plano de CUCEI<br/>(SVG en la app)"]
    PLANO --> APP
```

## Piezas

| Pieza | Responsabilidad | Por qué esta opción |
|---|---|---|
| **Expo (app/)** | Todas las pantallas: catálogo, mapa, apartados y tienda del vendedor. Expo Router para la navegación. | Un solo código para Android, iPhone y web; se prueba en el celular con Expo Go sin publicar en tiendas. |
| **Supabase** | Postgres, login (correo + contraseña), Storage para fotos y tiempo real para los apartados. | Plan gratis, RLS para que cada quien modifique solo lo suyo, cliente oficial para React Native. |
| **Plano de CUCEI** | Dibujo del campus con los edificios reales y 16 puntos de venta. | Sale de OpenStreetMap (licencia libre); no necesita llaves de Google Maps y se ve igual en web y celular. |
| **WhatsApp** | Contacto directo con el vendedor (enlace `wa.me` con mensaje ya escrito). | Todos lo usan; no hace falta construir un chat propio. |

## Decisiones importantes

1. **La lógica delicada vive en Postgres.** Apartar revisa y descuenta las piezas en una sola
   función (`apartar`), y si el apartado se cancela un trigger las regresa. Así dos personas
   no pueden apartar la última pieza al mismo tiempo.
2. **Seguridad con RLS.** La app usa solo la *publishable key*; Postgres decide qué puede ver
   y cambiar cada usuario. No hay servidor propio ni llave secreta en la app.
3. **Una tienda por usuario** por ahora (`owner_id` único). Cualquiera puede comprar.
4. **No se cobra en la app.** El comprador aparta y paga en persona; la tienda dice qué
   formas de pago acepta.
5. **Ubicación por puntos, no por GPS.** El vendedor elige un punto del plano y por cuánto
   tiempo (`en_campus_hasta`). Al pasar la hora deja de aparecer solo, sin procesos extra.
6. **Registro abierto.** Para la entrega escolar no se verifica el correo institucional.

## Modelo de datos

```mermaid
erDiagram
    perfiles ||--o| tiendas : "abre"
    tiendas ||--o{ productos : vende
    perfiles ||--o{ apartados : "aparta"
    productos ||--o{ apartados : ""
    tiendas ||--o{ apartados : recibe
    perfiles ||--o{ favoritos : sigue
    tiendas ||--o{ favoritos : ""
```

| Tabla | Qué guarda |
|---|---|
| `perfiles` | Nombre y carrera de cada usuario; se crea sola al registrarse |
| `tiendas` | Datos de la tienda, punto habitual y check-in (`punto_actual`, `en_campus_hasta`, `nota_ubicacion`) |
| `productos` | Productos con precio, foto y piezas (`stock` vacío = sin control) |
| `apartados` | Quién apartó qué, cuántas piezas y su estado: pendiente → aceptado → entregado, o cancelado |
| `favoritos` | Tiendas que sigue cada usuario |

Detalle de columnas: `supabase/migrations/20261128000000_mercado_cucei.sql`.

## Estructura de `app/src`

```
app/                    Rutas (cada archivo es una pantalla)
  _layout.tsx           Navegación y sesión
  (tabs)/
    index.tsx           Inicio: búsqueda, categorías, "En el campus ahora"
    mapa.tsx            Plano de CUCEI con quién está en cada punto
    apartados.tsx       Lo que aparté / pedidos de mi tienda
    mi-tienda.tsx       Check-in, mis productos, mi cuenta
  tienda/[id].tsx       Página pública de una tienda
  tienda/editar.tsx     Abrir o editar mi tienda
  producto/[id].tsx     Detalle de producto y apartar
  producto/editar.tsx   Crear o editar producto
  login.tsx             Entrar / crear cuenta
  qr.tsx                Código QR de mi tienda
components/
  ui.tsx                Botones, campos, chips, tarjetas
  tarjetas.tsx          Tarjeta de producto y de tienda
  plano-campus.tsx      Dibuja el plano y los puntos
data/
  plano-cucei.ts        Edificios y puntos (generado por scripts/generar-plano.mjs)
lib/
  supabase.ts           Cliente de Supabase
  sesion.tsx            Quién es el usuario y cuál es su tienda
  fotos.ts              Elegir y subir fotos
  tipos.ts              Tipos de las tablas
```
