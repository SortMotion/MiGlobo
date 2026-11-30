# MiGlobo

Aplicación (Android, iPhone y web) para los estudiantes emprendedores de CUCEI: **un
mercado del campus** donde cada quien sube sus productos y los compradores ven qué se
vende, quién lo vende y **dónde encontrarle ahora mismo** en un plano de CUCEI.

Proyecto final · Equipo: Andy, Diego y Adriel.
El planteamiento y los objetivos están en [`docs/planteamiento.md`](docs/planteamiento.md).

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

1. **Base de datos.** Un solo integrante corre la migración en Supabase. Los demás usan las
   mismas llaves. Pasos: [`docs/supabase.md`](docs/supabase.md).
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
4. **APK y versión web:** [`docs/publicar.md`](docs/publicar.md).

5. **Versión web:** https://miglobo.expo.app

## Cómo trabajamos

Ramas, commits y Pull Requests: [`CONTRIBUTING.md`](CONTRIBUTING.md).
Qué sigue y quién hace qué: [`docs/roadmap.md`](docs/roadmap.md).
