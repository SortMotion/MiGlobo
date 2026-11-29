# Configurar Supabase

Lo hace **una sola persona**. Después invita al resto del equipo.
Se puede seguir usando el proyecto que ya teníamos.

## 1. Crear el proyecto

1. Entra a https://supabase.com/dashboard y crea un proyecto (región: la más cercana, p. ej. `us-east`),
   o abre el que ya existe.
2. **Organization → Team → Invite**: agrega a los demás integrantes.

## 2. Crear las tablas

**Opción fácil: SQL Editor.** Pega en *SQL Editor* y ejecuta:

1. `supabase/migrations/20261128000000_mercado_cucei.sql`

> Si el proyecto tenía el esquema anterior (WhatsApp/n8n), esta migración **borra esas
> tablas con sus datos** y crea las nuevas. Las cuentas de usuario se conservan.

**Opción CLI** (útil cuando haya más migraciones):

```bash
npx supabase init
```

```bash
npx supabase link --project-ref TU_PROJECT_REF
```

```bash
npx supabase db push
```

> **Regla de oro:** una migración que ya se corrió **no se edita**. Si hay que cambiar algo,
> se crea un archivo nuevo con fecha más reciente, p. ej. `20261201120000_resenas.sql`.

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

Corre `supabase/seed.sql` en el SQL Editor. Crea 7 tiendas, ~25 productos y cuentas demo
(contraseña `demo1234`). Si quieren probar el botón de WhatsApp, antes de correrlo cambien
`v_whatsapp text := null;` por el número de alguien del equipo. Se puede volver a correr
para renovar los check-ins antes de la demo.

## 6. Fotos

La migración crea el bucket público **`fotos`** en *Storage*. Cada usuario sube a su propia
carpeta (`<id del usuario>/archivo.jpg`) y nadie puede borrar fotos de otro.
