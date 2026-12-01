# APK y versión web

Para la presentación basta con Expo Go (ver el [README](../README.md)). Esto es por si
quieren llevar la app instalada en un Android o dejar un link de la versión web.

Todo se hace desde `app/` con una cuenta gratuita de [Expo](https://expo.dev/signup).
Lo corre **una sola persona**, así el proyecto de Expo queda a su nombre.

## APK para Android

1. Entrar a Expo y ligar el proyecto (solo la primera vez):

   ```bash
   cd app
   npx eas-cli@latest login
   npx eas-cli@latest init
   ```

2. Darle a EAS las llaves de Supabase y la URL de la web. El `.env.local` no se sube a la nube,
   así que van como variables del entorno `preview`:

   ```bash
   npx eas-cli@latest env:create --environment preview --name EXPO_PUBLIC_SUPABASE_URL --value https://TU-PROYECTO.supabase.co --visibility plaintext
   npx eas-cli@latest env:create --environment preview --name EXPO_PUBLIC_SUPABASE_KEY --value sb_publishable_xxx --visibility plaintext
   npx eas-cli@latest env:create --environment preview --name EXPO_PUBLIC_WEB_URL --value https://miglobo.expo.app --visibility plaintext
   ```

   `EXPO_PUBLIC_WEB_URL` es la que usa el código QR de cada tienda. Si falta, el QR del APK apunta
   a `miglobo://tienda/<id>` y no abre nada en un celular que no tenga la app.

3. Construir el APK (tarda unos 10–20 minutos en la nube de Expo):

   ```bash
   npx eas-cli@latest build --platform android --profile preview
   ```

   Al terminar da un link y un QR para descargar el `.apk`. En el Android hay que permitir
   “instalar apps de origen desconocido”.

## Versión web

Con las llaves en `app/.env.local`:

```bash
cd app
npx expo export --platform web
npx eas-cli@latest deploy --prod
```

Da una URL pública `https://….expo.app` (la nuestra es `https://miglobo.expo.app`). Pónganla en
`EXPO_PUBLIC_WEB_URL`, en `.env.local` (el export web se hace en su computadora y lee ese archivo)
y como variable de EAS (para el APK), para que los códigos QR de las tiendas apunten a la web.
Después de cambiarla hay que volver a exportar y publicar la web, y compilar un APK nuevo: las
variables `EXPO_PUBLIC_*` se meten dentro del build.

También se puede subir la carpeta `app/dist/` a Netlify o Vercel como sitio estático.
