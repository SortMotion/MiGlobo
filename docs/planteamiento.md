# Planteamiento del problema y objetivos

## Problema

Un sector creciente de estudiantes de CUCEI emprende vendiendo productos y servicios
dentro del propio campus (postres, desayunos, bebidas, ropa de segunda mano, accesorios,
componentes electrónicos, asesorías). La difusión depende de historias de Instagram,
grupos de WhatsApp y el boca a boca, y el punto de venta cambia cada día según el horario
de clases. Eso provoca que los compradores no sepan qué se vende ni quién lo vende, que no
encuentren al vendedor en un campus de más de 30 módulos, que lleguen cuando el producto ya
se agotó, y que el emprendedor pierda tiempo repitiendo precios, fotos y “¿dónde estás?”
en cada chat.

Mercado Libre y Facebook Marketplace están pensadas para envíos y compradores de toda la
ciudad, cobran comisiones y no resuelven el encuentro en persona. Los grupos de WhatsApp
mezclan cientos de mensajes y no muestran disponibilidad ni ubicación. Falta una
herramienta sencilla, exclusiva de la comunidad de CUCEI, que reúna el catálogo de los
emprendedores y muestre dónde encontrarlos en el campus en ese momento.

## Objetivo general

Desarrollar una aplicación móvil y web, a manera de mercado digital para los estudiantes
emprendedores del Centro Universitario de Ciencias Exactas e Ingenierías (CUCEI) de la
Universidad de Guadalajara, la cual, mediante un catálogo centralizado de productos y un
plano interactivo del campus, permita a los vendedores publicar sus productos e indicar su
ubicación en tiempo real, y a los compradores encontrarlos, consultar la disponibilidad y
apartar productos, con el fin de facilitar el comercio dentro de la comunidad universitaria
y aumentar las ventas de los emprendedores.

## Objetivos particulares

| # | Objetivo | Dónde se ve en el repo |
|---|---|---|
| 1 | **Analizar** los hábitos de compra y venta de los estudiantes emprendedores de CUCEI y los puntos del campus donde se comercia, para establecer los requerimientos funcionales y técnicos. | [`requerimientos.md`](requerimientos.md) |
| 2 | **Diseñar** la arquitectura del sistema, el modelo de datos, la interfaz y un plano del campus con los puntos de venta, priorizando la simplicidad y el uso desde el celular. | [`arquitectura.md`](arquitectura.md) |
| 3 | **Desarrollar e integrar** los módulos de cuentas, tiendas, catálogo, ubicación en el campus y apartados en una única aplicación multiplataforma (Android, iPhone y web). | [`../app/`](../app), [`../supabase/`](../supabase) |
| 4 | **Evaluar** la utilidad y usabilidad mediante pruebas con estudiantes de CUCEI, para comprobar que la aplicación facilita encontrar productos y vendedores dentro del campus. | [`evaluacion.md`](evaluacion.md) |

## Cómo demostraremos que se cumplió

- App funcional en celular (Expo Go o APK) y en web, con tiendas, catálogo, mapa del campus
  con ubicación de los vendedores y apartados.
- Demo con datos de prueba de varios emprendedores en distintos puntos del campus.
- Pruebas de uso con compañeros de CUCEI: tareas completadas, tiempo y cuestionario SUS.

## Preguntas abiertas (del análisis)

- ¿Cómo asegurar que solo alumnos de CUCEI usen la app? → por ahora **registro abierto**;
  en el futuro, correo institucional.
- ¿Cobro dentro de la app o solo apartado? → **solo apartado**; el pago se hace en persona.
- ¿Ubicación por GPS o por puntos del plano? → **puntos fijos del plano**: es más claro
  dentro del campus y cuida la privacidad del vendedor.
- ¿Qué puntos del campus usar? → 16 puntos tomados de OpenStreetMap (CID, Comedor S2,
  módulos Alfa, Beta, Gamma…); validarlos con los vendedores en las entrevistas.
