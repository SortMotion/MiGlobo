# Cómo trabajamos

## Flujo de Git

`main` siempre funciona. Nadie hace push directo a `main`: todo entra por Pull Request.

```bash
git switch main
git pull
git switch -c feat/resenas
```

```bash
git add .
git commit -m "feat(tienda): reseñas con estrellas"
git push -u origin feat/resenas
```

Luego abren el PR en GitHub, piden revisión a otra persona del equipo y, cuando la aprueba,
hacen **Squash and merge** y borran la rama.

### Nombres de rama

| Prefijo | Para |
|---|---|
| `feat/` | Algo nuevo (`feat/qr-pdf`) |
| `fix/` | Arreglar un error (`fix/mapa-web`) |
| `docs/` | Solo documentación |
| `db/` | Migraciones nuevas |

### Mensajes de commit

`tipo(área): qué hace`, en español y en presente:

- `feat(mapa): mostrar hasta qué hora está cada vendedor`
- `fix(apartados): regresar el stock al cancelar`
- `db: tabla de reseñas`

## Issues y tablero

- Cada tarea del [roadmap](docs/roadmap.md) es un Issue con su requerimiento (`RF-xx`) cuando aplica.
- Tablero en **GitHub Projects** con columnas *Backlog · Por hacer · En progreso · En revisión · Hecho*.
- En el PR escriban `Closes #12` para que el Issue se cierre solo al hacer merge.

## Reglas del código

- **Nunca** subir `.env`, `.env.local` ni llaves. Si se sube una por error, se **rota** en Supabase (borrar el commit no basta).
- Paquetes nuevos con `npx expo install <paquete>` (elige la versión compatible con el SDK).
  Ojo: Expo Go solo trae los módulos nativos de Expo; uno con código nativo propio no
  funcionará en Expo Go.
- Pantallas en `app/src/app/` (cada archivo es una ruta). Componentes en `app/src/components/`,
  lógica en `app/src/lib/`. Colores en `app/src/lib/tema.ts`.
- Probar en tamaño celular **y** en la web (`w` en la terminal de Expo).
- Migraciones: archivo nuevo, nunca editar uno ya aplicado ([`docs/supabase.md`](docs/supabase.md)).
- Antes de abrir PR, dentro de `app/`: `npm run typecheck` y `npm run lint`. GitHub Actions lo vuelve a correr.
