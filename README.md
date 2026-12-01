# MiGlobo

Aplicación (Android y web) para los estudiantes emprendedores de CUCEI: **un
mercado del campus** donde cada quien sube sus productos y los compradores ven qué se
vende, quién lo vende y **dónde encontrarle ahora mismo** en un plano de CUCEI.

Proyecto final · Equipo SortMotion: Adriel Ordaz, Andy Plaza y Diego Hernández.
El planteamiento y los objetivos están en [`docs/planteamiento.md`](docs/planteamiento.md).

## Entrega final

| Qué | Dónde |
|---|---|
| App web (sin cuenta) | https://miglobo.expo.app |
| APK para Android | Liga de descarga en el issue [#54](https://github.com/SortMotion/MiGlobo/issues/54) |
| Reporte técnico, mediciones y evidencias | https://sortmotion.github.io/MiGlobo/ |
| Reporte en PDF | https://sortmotion.github.io/MiGlobo/MiGlobo-reporte-final.pdf |

Resultados principales, medidos contra el sistema en producción (30 repeticiones por caso):

- **Mapa:** una sola consulta es **16.3 veces más rápida** que una consulta por punto (83 ms contra 1,350 ms).
- **Búsqueda:** filtrar en el servidor descarga **20 veces menos datos**, con casi el mismo tiempo.
- **Seguridad:** **11 de 11** casos de prueba superados (RLS).

Por ahora la app está disponible para **Android y web**.

## Cómo está armado

| Carpeta | Qué hay | Tecnología |
|---|---|---|
| [`app/`](app) | La app: catálogo, mapa del campus, apartados y tienda del vendedor | Expo (React Native) + Expo Router |
| [`supabase/`](supabase) | Esquema de la base de datos, seguridad (RLS), fotos y datos demo | Postgres en Supabase |
| [`docs/`](docs) | Arquitectura, requerimientos, roadmap, guías de configuración | Markdown |
| [`scripts/`](scripts) | Script que crea los issues y el tablero en GitHub | Node + GitHub CLI |

Arquitectura completa: [`docs/arquitectura.md`](docs/arquitectura.md).

## Arrancar en tu compu

Requisitos: Node 22 o más nuevo, Git, una cuenta en [Supabase](https://supabase.com) (gratis)
y la app **Expo Go** en tu celular.

1. **Base de datos.** El proyecto de Supabase del equipo ya está listo: las migraciones se
   aplican solas al hacer merge a `main`. Solo pide las llaves a quien administra el
   proyecto. Detalles: [`docs/supabase.md`](docs/supabase.md).
2. **App:**

   ```bash
   cd app
   npm install
   cp .env.example .env.local   # y llena las llaves de Supabase
   npx expo start
   ```

   Escanea el QR con Expo Go (el celular y la compu en la misma red Wi-Fi) o presiona `w`
   para abrirla en el navegador. Crea una cuenta y luego tu tienda.
3. **Datos de prueba (opcional):** corre [`supabase/seed.sql`](supabase/seed.sql) en el SQL Editor.
   Crea tiendas y cuentas demo con contraseña `demo1234`.
4. **Versión web:** https://miglobo.expo.app
5. **APK para Android:** lo compila Andy en su cuenta de Expo; la liga de descarga va en el
   issue #54. Cómo se genera: [`docs/publicar.md`](docs/publicar.md).

## Qué hace hoy

Estado de cada requerimiento: [`docs/requerimientos.md`](docs/requerimientos.md).

- **Comprar:** catálogo con búsqueda y categorías, quién está en el campus ahora, apartar con
  cantidad y nota (y fecha de entrega en productos por encargo), WhatsApp con mensaje listo.
- **Vender:** abrir tu tienda, check-in “Estoy aquí”, productos con foto y piezas, agotado
  con un toque, apartados que se actualizan solos, código QR y métricas de la semana.
- **Campus:** plano de CUCEI con los 16 puntos de venta y dónde suele estar cada vendedor.
- **Comunidad:** seguir tiendas y reseñas con estrellas de quien ya compró.

## Cómo trabajamos

Ramas, commits y Pull Requests: [`CONTRIBUTING.md`](CONTRIBUTING.md).
Qué sigue y quién hace qué: [`docs/roadmap.md`](docs/roadmap.md).
