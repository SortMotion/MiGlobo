# Roadmap

**Entrega: martes 1 de diciembre de 2026.**

El tablero ([Project MiGlobo](https://github.com/orgs/SortMotion/projects/3)) solo lleva
**tareas de código y configuración técnica**. Cada tarea es un Issue con responsable,
prioridad, puntos de esfuerzo y la lista de archivos que toca. El reparto está en
[`scripts/backlog.mjs`](../scripts/backlog.mjs); si cambia, se edita ahí y se vuelve a
correr el script (ver abajo).

Puntos: 1 = un rato · 2 = medio día · 3 = un día.

## Reparto

| Rol | Quién | Issues | Puntos |
|---|---|---|---|
| Adriel · Base de la app y compras | Adriel ([@ByiDray](https://github.com/ByiDray)) | Base de la app (navegación, sesión, login) · Inicio y búsqueda · Detalle de producto y apartar · Apartados · APK | 10 |
| Andy · Supabase y mapa | Andy ([@andyPlazaCardenas](https://github.com/andyPlazaCardenas)) | Esquema de Supabase · Datos demo · Plano de CUCEI · Pestaña Mapa · Versión web | 9 |
| Diego · Tienda del vendedor | Diego ([@diegohdez100106-ya](https://github.com/diegohdez100106-ya)) | Mi tienda y check-in · Productos · Página pública de la tienda · QR · Ícono y splash | 9 |
| Todos | | Probar la app completa y ensayar la demo | 1 |

## Orden

| Cuándo | Qué |
|---|---|
| Sáb 28 – Dom 29 | **Andy:** esquema de Supabase y datos demo. **Adriel:** base de la app. Van primero porque las demás piezas dependen de ellas |
| Dom 29 – Lun 30 | **Adriel:** Inicio, producto, apartados. **Andy:** plano y mapa. **Diego:** todo lo del vendedor |
| Lun 30 | Ícono y splash, APK, versión web; probar la app completa |
| Lun 30 | Ensayo con el [guion de la demo](evaluacion.md) |
| **Mar 1** | **Presentación** |

## Después de la entrega

Reseñas con estrellas · notificaciones push · pedidos por encargo con fecha ·
estadísticas para el vendedor (ya están como issues con prioridad *Futuro*).

## Crear o actualizar los issues en GitHub

Lo corre **Adriel** con su sesión de GitHub CLI, así todo queda a su nombre:

```bash
gh auth login --scopes project,read:org
node scripts/crear-backlog.mjs --dry-run   # solo muestra lo que haría
node scripts/crear-backlog.mjs
```

El script cierra como *not planned* los issues abiertos del proyecto anterior
(WhatsApp/n8n/panel) que ya no están en el backlog, crea los nuevos y los acomoda en el Project.
