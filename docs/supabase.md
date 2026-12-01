# Configurar Supabase

Lo hace **una sola persona**. Después invita al resto del equipo.
Se puede seguir usando el proyecto que ya teníamos.

## 1. Crear el proyecto

1. Entra a https://supabase.com/dashboard y crea un proyecto (región: la más cercana, p. ej. `us-east`),
   o abre el que ya existe.
2. **Organization → Team → Invite**: agrega a los demás integrantes.

## 2. Migraciones (las tablas)

En el proyecto del equipo **las migraciones se aplican solas**: la integración de GitHub de
Supabase corre las de `supabase/migrations/` cuando se hace merge a `main`. Nadie las pega a
mano.

Configuración en *Project Settings → Integrations → GitHub* (ya está así):

| Campo | Valor |
|---|---|
| Working directory | `.` (la carpeta que **contiene** a `supabase/`) |
| Deploy to production | Activado |
| Production branch name | `main` |

Para agregar una migración:

1. Archivo nuevo en `supabase/migrations/` con fecha y hora al inicio:
   `20261202120000_lo_que_hace.sql`. Sin la fecha, la integración lo ignora.
2. Súbanla en su PR. Al hacer merge, revisen en el PR que el check **Supabase Preview** salga
   en verde, o los logs en *Branches → main → View Logs* (`Applying migration… file=…`).

> **Reglas de oro**
>
> - Una migración que ya se corrió **no se edita**: se crea otra con fecha más reciente.
> - **No pegarlas en el SQL Editor.** Si se pegó una a mano, la integración la vuelve a correr
>   y truena. Si ya pasó, escríbanla para que se pueda correr dos veces (`create table if not
>   exists`, `create or replace function`, `drop policy if exists` antes de `create policy`)
>   o anoten su versión en `supabase_migrations.schema_migrations`.
> - `20261128000000_mercado_cucei.sql` **borra y vuelve a crear todas las tablas**. Ya está
>   anotada como aplicada; nunca la quiten del historial.
> - Este proyecto **no da permisos de tabla solo**. Tabla nueva = `grant` para `anon` o
>   `authenticated`, y también para `service_role` si una Edge Function la usa (la llave de
>   servidor se salta el RLS, pero no los permisos).

**Proyecto nuevo (desde cero):** en el *SQL Editor* corran todas las migraciones en orden de
fecha, o liguen la integración de GitHub como en la tabla de arriba antes del primer merge.

## 3. Llaves

*Project Settings → API Keys*:

| Llave | Dónde va |
|---|---|
| Project URL | `app/.env.local` → `EXPO_PUBLIC_SUPABASE_URL` |
| Publishable key (`sb_publishable_…`) | `app/.env.local` → `EXPO_PUBLIC_SUPABASE_KEY` |
| Secret key (`sb_secret_…`) | **No se usa.** Nunca en git ni en la app |

Compártanlas por un canal privado, no en el repo ni en issues.

## 4. Login

*Authentication → Sign In / Providers → Email*:

- Desactiven **Confirm email** para poder crear cuentas sin revisar el correo (para la demo
  también conviene dejarlo así).

## 5. Datos de prueba

El seed **no** lo corre la integración (en producción lo salta). Corre `supabase/seed.sql` a
mano en el SQL Editor. Crea 7 tiendas, ~25 productos y cuentas demo
(contraseña `demo1234`). Si quieren probar el botón de WhatsApp, antes de correrlo cambien
`v_whatsapp text := null;` por el número de alguien del equipo. Se puede volver a correr
para renovar los check-ins antes de la demo.

## 6. Fotos

La migración crea el bucket público **`fotos`** en *Storage*. Cada usuario sube a su propia
carpeta (`<id del usuario>/archivo.jpg`) y nadie puede borrar fotos de otro.
