# Planteamiento del problema y objetivos

## Problema

En CUCEI muchos alumnos venden algo para sacar dinero: postres, desayunos, frappés,
accesorios hechos a mano, ropa de paca, componentes electrónicos o asesorías. Hoy todo
pasa por historias de Instagram, grupos de WhatsApp y el boca a boca:

- **El comprador no sabe qué se vende ni quién lo vende.** Si no sigue a la persona o no
  está en el grupo correcto, no se entera.
- **No sabe dónde encontrar al vendedor.** El campus es grande (más de 30 módulos) y quien
  vende cambia de lugar según su horario de clases. Se pierde la venta.
- **No sabe si todavía hay.** Llega al punto y ya se acabó, o escribe y le contestan tarde.
- **El vendedor no tiene un escaparate.** Repite fotos, precios y “¿dónde estás?” en cada chat.

Mercado Libre o Marketplace están pensados para envíos y desconocidos de toda la ciudad;
no resuelven lo importante aquí: **encontrarse en el campus hoy**.

## Propuesta

**MiGlobo**: un mercado sencillo solo para la comunidad de CUCEI. Cada emprendedor abre su
tienda, sube sus productos y, cuando llega a la escuela, hace **check-in** en un punto del
plano del campus (“Estoy en el CID hasta las 2”). Los compradores ven quién está ahora y
dónde, apartan lo que quieren y pagan en persona.

No cobra comisiones, no maneja pagos ni envíos y no tiene chat propio (usa WhatsApp): se
enfoca en que comprador y vendedor se encuentren.

## Objetivo general

Desarrollar una aplicación móvil y web para los alumnos emprendedores de CUCEI que
reúna sus productos en un solo catálogo y muestre, en un plano del campus, dónde
encontrar a cada vendedor en tiempo real, con el fin de facilitar que la comunidad
compre y venda dentro de la escuela.

## Objetivos particulares

| # | Objetivo | Dónde se ve en el repo |
|---|---|---|
| 1 | **Analizar** cómo venden y compran hoy los alumnos de CUCEI e identificar qué información le falta al comprador (qué hay, dónde, si hay). | [`requerimientos.md`](requerimientos.md) |
| 2 | **Diseñar** la arquitectura, la base de datos y una interfaz sencilla, incluido un plano de CUCEI con puntos de venta reales. | [`arquitectura.md`](arquitectura.md) |
| 3 | **Desarrollar** la app multiplataforma (Android, iPhone y web) con tiendas, catálogo, check-in en el mapa, apartados y favoritos. | [`../app/`](../app), [`../supabase/`](../supabase) |
| 4 | **Evaluar** la utilidad y facilidad de uso con compañeros de CUCEI en una demo guiada. | [`evaluacion.md`](evaluacion.md) |

## Alcance de la entrega

Es un prototipo funcional para presentar la idea. Se dejó fuera a propósito:

- Verificar que el usuario sea alumno (correo institucional). Cualquiera puede registrarse.
- Pagos en línea, envíos y comisiones.
- Chat dentro de la app (se usa WhatsApp).
- Ubicación GPS en tiempo real (se usan puntos fijos del plano, que es más claro dentro
  del campus y cuida la privacidad).
- Publicarla en Play Store o App Store (se presenta con Expo Go, un APK y la versión web).
