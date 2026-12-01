# Roadmap

**Entrega: martes 1 de diciembre de 2026.**

El tablero ([Project MiGlobo](https://github.com/orgs/SortMotion/projects/3)) solo lleva
**tareas de código y configuración técnica**. Cada tarea es un Issue con responsable,
prioridad, puntos de esfuerzo y los archivos que toca.

El reparto se define en [`scripts/backlog.mjs`](../scripts/backlog.mjs). Si cambia, se
actualiza ahí y se vuelve a correr `node scripts/crear-backlog.mjs`.

## Reparto

Puntos de esfuerzo: 1 = un rato · 2 = medio día · 3 = un día.

| Rol | Quién | Área | Puntos |
|---|---|---|---|
| Adriel · Base de la app y compras | Adriel ([@ByiDray](https://github.com/ByiDray)) | Base de la app, Inicio, producto y apartar, apartados, APK | 10 |
| Andy · Supabase y mapa | Andy ([@andyPlazaCardenas](https://github.com/andyPlazaCardenas)) | Esquema de Supabase, datos demo, plano de CUCEI, pestaña Mapa, versión web | 9 |
| Diego · Tienda del vendedor | Diego ([@diegohdez100106-ya](https://github.com/diegohdez100106-ya)) | Mi tienda y check-in, productos, página de la tienda, QR, ícono | 9 |

## Base de la app y compras · Adriel

- [x] #50 Base de la app en Expo: navegación, sesión y login
- [x] #51 RF-30 Inicio: catálogo, búsqueda y “En el campus ahora”
- [x] #52 RF-34 Detalle de producto y apartar
- [x] #53 RF-50 Apartados del comprador y del vendedor
- [x] #54 Generar el APK para Android (lo compiló Andy en su cuenta de Expo)

## Supabase y mapa · Andy

- [x] #55 Esquema de Supabase: tablas, RLS, fotos y función apartar
- [x] #56 Datos demo: tiendas, productos y cuentas de prueba
- [x] #57 RF-40 Plano de CUCEI con puntos de venta
- [x] #58 RF-41 Pestaña Mapa: quién está en CUCEI ahora
- [x] #59 Publicar la versión web

## Tienda del vendedor · Diego

- [x] #60 RF-10 Mi tienda: abrir, editar y check-in “Estoy aquí”
- [x] #61 RF-20 Crear, editar y borrar productos
- [x] #62 RF-32 Página pública de la tienda
- [x] #63 RF-15 Código QR de la tienda
- [x] #64 Ícono, splash y nombre de la app

## Todos

- [ ] #65 Probar la app completa y ensayar la demo

## Extras que se adelantaron

Estaban planeados para después de la entrega, pero ya entraron:

- [x] #66 RF-36 Reseñas y calificación de tiendas · Adriel
- [x] #68 RF-23 Pedidos por encargo con fecha de entrega · Diego (+ selector de fecha, Adriel)
- [x] #69 RF-16 Estadísticas para el vendedor · Diego
- [ ] #67 RF-53 Notificaciones push · Andy (PR #88 abierto: falta conectarlo a la app y un APK nuevo)

## Dependencias a cuidar

- #50 (base de la app) va primero: todas las pantallas usan su navegación, sesión y componentes.
- #55 (esquema de Supabase) va primero: sin tablas no se puede probar nada.
- #52 necesita la función `apartar` de #55.
- #58 (Mapa) y #62 (página de la tienda) usan el plano de #57.
- #65 va al final, con todo en `main`.

## Fechas

| Cuándo | Qué |
|---|---|
| Sáb 28 – Dom 29 | #50 y #55, #56 |
| Dom 29 – Lun 30 | #51–#53, #57, #58, #60–#63 |
| Lun 30 | #54, #59, #64 y #65 (probar y ensayar) |
| **Mar 1** | **Presentación** |

## Fuera del tablero

Entrevistas (objetivo 1), pruebas con compañeros y reporte (objetivo 4) siguen siendo parte
del proyecto escolar, pero no se rastrean como issues. Las guías están en
[`requerimientos.md`](requerimientos.md) y [`evaluacion.md`](evaluacion.md).
Los issues del proyecto anterior (WhatsApp/n8n) se cerraron como *not planned*.
