# Notificaciones push (RF-53)

Dos avisos, con la app cerrada o abierta:

| Cuándo | A quién le llega | Qué abre al tocarla |
|---|---|---|
| Alguien aparta un producto | Al vendedor dueño de la tienda | Pestaña **Apartados** |
| Una tienda hace check-in “Estoy aquí” | A quienes la siguen (favoritos), máximo 1 aviso por hora por tienda | Página de la tienda |

## Cómo funciona

1. Al iniciar sesión, la app pide permiso, obtiene su **Expo push token** con `expo-notifications`
   y lo guarda con la función `registrar_push_token` (tabla `push_tokens`).
   Al cerrar sesión lo quita con `quitar_push_token`. Código: `app/src/lib/notificaciones.ts`.
2. Cuando alguien aparta o hace check-in, la app llama a la **Edge Function `notificar`**
   (`supabase/functions/notificar/index.ts`).
3. La función revisa la sesión de quien llama, que el apartado o la tienda sean suyos y que no
   se haya avisado ya (`apartados.avisado_at`, `tiendas.avisado_campus_at`). Después manda el aviso por
   el Expo Push Service y borra los tokens que ya no sirven.

La tabla `push_tokens` no se puede leer desde la app (RLS sin políticas): solo la ve la Edge Function.
No hay llaves secretas en el repo: Supabase le da su llave de servidor a la función por su cuenta,
y la llave de Firebase vive en Expo (EAS), no en git.

## Ponerlo a funcionar

Lo hace **una sola persona** (la que administra Supabase, Firebase y la cuenta de Expo). Hacerlo en este orden.

### 1. Dependencia de la app

Dentro de `app/`:

```bash
npx expo install expo-notifications
```

Esto actualiza `package.json` y `package-lock.json`: súbanlos en el PR. Sin esto el CI falla.

### 2. Migración

1. Supabase Dashboard → **SQL Editor**.
2. Pegar todo `supabase/migrations/20261201000000_notificaciones_push.sql` y darle **Run**.
3. Revisar en **Table Editor** que exista la tabla `push_tokens`.

Se corre **una sola vez** (no es repetible).

### 3. Desplegar la Edge Function

Desde la **raíz del repo** (no desde `app/`).

Solo la primera vez que se usa el CLI de Supabase en el repo (crea `supabase/config.toml`):

```bash
npx supabase init
```

```bash
npx supabase login
```

El *project ref* es el ID del proyecto: el texto antes de `.supabase.co` en `EXPO_PUBLIC_SUPABASE_URL`
(también está en Dashboard → Project Settings → General).

```bash
npx supabase link --project-ref TU_PROJECT_REF
```

```bash
npx supabase functions deploy notificar --no-verify-jwt
```

- `--no-verify-jwt` es a propósito: la función valida la sesión ella misma (`auth.getUser`).
- Si pide Docker y no lo tienes: agrega `--use-api` al comando.
- Revisar en Dashboard → **Edge Functions** que aparezca `notificar`.
- No hay que configurar secretos: Supabase le da a la función su URL y su llave de servidor.

### 4. Firebase (credenciales de Android)

Las notificaciones de Android pasan por Firebase. Se puede usar una cuenta personal de Gmail.

**4.1 Proyecto y app**

1. https://console.firebase.google.com → crear proyecto.
   Si no deja continuar, falta **Seleccionar recurso superior** (cuentas de organización) o el ID del proyecto ya existe.
2. En el proyecto: **Add app → Android**, con el nombre de paquete exactamente `com.miglobo.cucei`.
3. Descargar `google-services.json` y ponerlo en `app/google-services.json`.
   Tiene que ser del **mismo proyecto** que la llave del paso 4.2; si no, falla con `MismatchSenderId`.

**4.2 Apuntarlo en `app/app.json`**, dentro de `android`:

```json
"package": "com.miglobo.cucei",
"googleServicesFile": "./google-services.json",
```

`google-services.json` no es secreto y puede ir en el repo.

**4.3 Llave de cuenta de servicio (FCM V1)** — esta **sí es secreta**.

1. Firebase → Project settings (engrane) → **Service accounts** → **Generate new private key**.
   Se descarga un `.json` (`...-firebase-adminsdk-...json`). **No es** `google-services.json`.
2. Guardarlo **fuera del repo** (por ejemplo en Descargas) y usar su ruta completa, no `~`.
3. Dentro de `app/`:

```bash
npx eas-cli@latest login
```

```bash
npx eas-cli@latest credentials
```

4. Elegir **Android** → el perfil `preview` → **Google Service Account** →
   **Manage your Google Service Account Key for Push Notifications (FCM V1)** →
   **Set up a Google Service Account Key for Push Notifications (FCM V1)** → pegar la ruta del `.json`.
5. Verificar: en la pantalla de credenciales debe aparecer **Push Notifications (FCM V1)** con el Project ID de Firebase.

> No elegir *Push Notifications (Legacy)* (ya no sirve) ni *credentials.json* (es del keystore de firma).
> Si el `.json` de la cuenta de servicio llega a subirse a git, hay que **revocarlo en Firebase**: borrar el commit no basta.

### 5. Variables de entorno en EAS

El APK se compila en la nube y **no lee `app/.env.local`** (está en `.gitignore`). Las variables
`EXPO_PUBLIC_*` se meten dentro del APK al compilar; si no están en EAS, la app abre con
“Falta configurar Supabase”. Dentro de `app/`:

```bash
npx eas-cli@latest env:set --name EXPO_PUBLIC_SUPABASE_URL --value "https://TU-PROYECTO.supabase.co" --environment preview --visibility plaintext
```

```bash
npx eas-cli@latest env:set --name EXPO_PUBLIC_SUPABASE_KEY --value "sb_publishable_xxx" --environment preview --visibility plaintext
```

```bash
npx eas-cli@latest env:set --name EXPO_PUBLIC_WEB_URL --value "https://TU-URL-WEB" --environment preview --visibility plaintext
```

- Usar la llave **publishable** (`sb_publishable_...`). **Nunca** la `sb_secret_...`.
- `plaintext` porque las `EXPO_PUBLIC_*` terminan dentro del APK de todos modos.
- Verificar: `npx eas-cli@latest env:list --environment preview` (deben salir las tres).
- También se pueden ver y editar en expo.dev → el proyecto → **Environment variables**.

### 6. Generar el APK

Las notificaciones **no funcionan en Expo Go de Android**: hace falta un build.
Hay que generar un **APK nuevo** (el anterior no trae el módulo nativo, el plugin, `google-services.json` ni las variables):

```bash
npx eas-cli@latest build --platform android --profile preview
```

Al terminar, EAS da un link y un QR. Instalarlo en un celular real **encima** del anterior
(mismo paquete y mismo keystore; no hace falta desinstalar). Quien tenga el APK viejo debe actualizarlo.

## Probar

Dos celulares (o uno y la web) y dos cuentas, por ejemplo las de `seed.sql` (contraseña `demo1234`).

1. **Vendedora:** abrir el APK, iniciar sesión y aceptar el permiso de notificaciones.
   En Supabase → Table Editor → `push_tokens` debe aparecer una fila con un token `ExponentPushToken[...]`.
2. **Compradora:** apartar un producto de esa tienda → a la vendedora le llega **Nuevo apartado**.
3. **Compradora:** seguir la tienda (corazón). **Vendedora:** check-in en **Mi tienda** →
   a la compradora le llega **“… llegó a CUCEI”**.
   (Máximo un aviso de este tipo por tienda por hora; para repetir la prueba antes, poner en NULL
   `avisado_campus_at` de la tienda en Table Editor.)

## Si algo falla

| Síntoma | Qué revisar |
|---|---|
| La app abre con “Falta configurar Supabase” | Faltan las variables en EAS (paso 5) o el APK es anterior a ellas: recompilar. |
| No aparece fila en `push_tokens` | No se aceptó el permiso, el APK es el viejo, se probó en Expo Go/emulador, o falta `google-services.json`/el plugin. |
| Hay fila pero no llega la notificación | Dashboard → Edge Functions → `notificar` → **Logs**. Sin llamadas: la app no llega a la función. Con error: el log dice cuál. |
| `MismatchSenderId` | `google-services.json` y la llave FCM V1 son de proyectos de Firebase distintos. |
| `InvalidCredentials` | La llave FCM V1 no está subida a EAS o se revocó (paso 4.3). |
| `Unable to resolve path to module 'expo-notifications'` | Falta `npx expo install expo-notifications` (paso 1). |
| Lint: `'AndroidImportance' not found in imported namespace` | Falso positivo de `import/namespace`. Si `npm run typecheck` pasa, agregar `// eslint-disable-next-line import/namespace` sobre esa línea. |
| La ruta del `.json` “no existe” en `eas credentials` | Usar ruta completa (`/Users/tu_usuario/Downloads/...`), sin `~`; comprobar el nombre con `ls`. |

## Límites conocidos

- No se revisan los *push receipts* (solo los tickets); los tokens muertos se limpian cuando Expo lo avisa en el ticket.
- Si la app no alcanza a llamar a la función (sin internet justo después de apartar), ese aviso no se manda.
- iPhone necesita una cuenta de Apple Developer de paga; para la demo basta con Android.
