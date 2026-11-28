# Configurar Supabase

Lo hace **una sola persona** del equipo. Los demás solo necesitan la URL y la
*publishable key*. Se puede usar el proyecto que ya teníamos: la migración borra las
tablas viejas (WhatsApp/n8n) y crea las nuevas.

## 1. Proyecto

1. Entra a [supabase.com](https://supabase.com) → **New project** (o abre el que ya existe).
2. Invita al equipo: **Organization settings → Members**.

## 2. Correr la migración

La migración llega con el issue *Esquema de Supabase* (Andy).

1. **SQL Editor → New query.**
2. Pega todo [`supabase/migrations/20261128000000_mercado_cucei.sql`](../supabase/migrations/20261128000000_mercado_cucei.sql) y dale **Run**.
3. En **Table Editor** deben aparecer `perfiles`, `tiendas`, `productos`, `apartados` y `favoritos`,
   y en **Storage** el bucket `fotos`.

> ⚠️ Borra las tablas viejas (`negocios`, `pedidos`, `mensajes`…) con sus datos. Las cuentas
> de usuario se conservan.

## 3. Datos demo

1. Abre [`supabase/seed.sql`](../supabase/seed.sql). Si quieren probar el botón de WhatsApp,
   cambia `v_whatsapp text := null;` por el número de alguien del equipo, por ejemplo
   `v_whatsapp text := '523312345678';`.
2. Pégalo en otra query del SQL Editor y dale **Run**.
3. Crea 7 tiendas con 25 productos y una cuenta de comprador. Contraseña de todas: `demo1234`.
   Se puede volver a correr cuando quieran dejar la demo como nueva (por ejemplo, para
   renovar los check-ins, que duran unas horas).

## 4. Desactivar la confirmación de correo

**Authentication → Sign In / Providers → Email** → apaga **Confirm email**. Así, quien se
registra entra directo sin tener que abrir su correo.

## 5. Llaves para la app

**Project Settings → API Keys**:

- **Project URL** → `EXPO_PUBLIC_SUPABASE_URL`
- **Publishable key** (`sb_publishable_…`) → `EXPO_PUBLIC_SUPABASE_KEY`

Van en `app/.env.local` (copia `app/.env.example`). La **secret key nunca** va en la app ni
en el repo. Compártanlas por un canal privado.

## Cambios a la base de datos

Si alguien necesita cambiar el esquema, hace **un archivo nuevo** en `supabase/migrations/`
con fecha en el nombre (`20261201000000_resenas.sql`) y lo corre en el SQL Editor. No se
edita una migración que ya se aplicó.
