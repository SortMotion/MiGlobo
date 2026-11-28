# MiGlobo 🎈

**El mercado de los emprendedores de CUCEI.** Una app (Android, iPhone y web) donde los
alumnos que venden algo en el campus suben sus productos, y los compradores ven **qué hay,
quién lo vende y dónde encontrarle ahora mismo** en un plano de CUCEI.

Proyecto final · Equipo: Andy, Diego y Adriel.
Planteamiento y objetivos: [`docs/planteamiento.md`](docs/planteamiento.md).

## Qué hace

| Para quien compra | Para quien vende |
|---|---|
| Buscar por texto y por categoría | Abrir su tienda con foto, WhatsApp, horario y formas de pago |
| Ver **quién está en el campus ahora** y dónde, en el mapa | Subir productos con foto, precio y piezas |
| Apartar un producto (“Lo quiero”) y pagar en persona | **Check-in “Estoy aquí”**: sale en el mapa por 1–5 horas |
| Escribirle por WhatsApp con un mensaje ya escrito | Aceptar, rechazar y entregar apartados |
| Seguir tiendas favoritas | Marcar agotado con un toque, el stock baja solo al apartar |
| | Código QR de su tienda para pegarlo en el puesto o compartirlo |

## Cómo está armado

| Carpeta | Qué hay | Tecnología |
|---|---|---|
| [`app/`](app) | La app: una sola base de código para Android, iPhone y web | Expo (React Native) + Expo Router |
| [`supabase/`](supabase) | Esquema de la base de datos, seguridad (RLS), fotos y datos demo | Postgres en Supabase |
| [`docs/`](docs) | Planteamiento, requerimientos, arquitectura, roadmap y guías | Markdown |
| [`scripts/`](scripts) | Script que crea los issues y el tablero en GitHub | Node + GitHub CLI |

Arquitectura: [`docs/arquitectura.md`](docs/arquitectura.md).

## Arrancar en tu compu

> La app se está construyendo por partes (ver el [roadmap](docs/roadmap.md)). Estos pasos
> funcionan en cuanto la base de la app y el esquema de Supabase estén en `main`.

Requisitos: Node 22 o más nuevo, Git y la app **Expo Go** en tu celular
([Android](https://play.google.com/store/apps/details?id=host.exp.exponent) ·
[iPhone](https://apps.apple.com/app/expo-go/id982107779)).

1. **Base de datos** (una sola persona, una sola vez): [`docs/supabase.md`](docs/supabase.md).
2. **Llaves:** copia `app/.env.example` como `app/.env.local` y pon la URL y la
   *publishable key* del proyecto de Supabase (las comparte el equipo por privado).
3. **Correr la app:**

   ```bash
   cd app
   npm install
   npx expo start
   ```

   - **En el celular:** escanea el QR de la terminal con Expo Go (Android) o con la cámara (iPhone).
     El celular y la compu deben estar en la misma red Wi-Fi. Si la red de la escuela no lo
     permite, usa `npx expo start --tunnel`.
   - **En la compu:** presiona `w` en la terminal para abrir la versión web.

4. **Cuentas demo** (después de correr [`supabase/seed.sql`](supabase/seed.sql)), contraseña `demo1234`:
   `alumno@miglobo.test` (comprador), `brownies@miglobo.test`, `chilaquiles@miglobo.test`,
   `frappes@miglobo.test`, `asesorias@miglobo.test`, `electronica@miglobo.test`,
   `pines@miglobo.test`, `paca@miglobo.test`.

## APK y versión web

Para instalar la app sin Expo Go o publicar la web: [`docs/publicar.md`](docs/publicar.md).

## Cómo trabajamos

Ramas, commits y Pull Requests: [`CONTRIBUTING.md`](CONTRIBUTING.md).
Qué sigue y quién hace qué: [`docs/roadmap.md`](docs/roadmap.md).

El plano de CUCEI se dibuja con datos de © colaboradores de
[OpenStreetMap](https://www.openstreetmap.org/copyright) (licencia ODbL).
