# Plan de evaluación (objetivo 4)

Meta: demostrar que MiGlobo facilita encontrar productos y vendedores dentro de CUCEI, y
que es fácil de usar.

## Participantes

5–8 estudiantes de CUCEI: al menos 2 que vendan algo en el campus y el resto compradores.
Consentimiento por escrito; en el reporte se usan alias (Participante 1, 2…).

## Diseño

Cada participante hace tres tareas sin ayuda, con la app cargada con los datos demo:

| Tarea | Qué se mide |
|---|---|
| Encontrar quién vende algo de comer ahora mismo y dónde está | ¿Lo logró? · tiempo |
| Apartar un producto | ¿Lo logró? · tiempo |
| Abrir su propia tienda y subir un producto | ¿Lo logró? · tiempo |

Antes de usar la app se les pregunta cómo resolverían la primera tarea hoy (grupos de
WhatsApp, Instagram, preguntar) y cuánto creen que tardarían.

## Métricas

| Métrica | Cómo se mide | Resultado |
|---|---|---|
| Tareas completadas sin ayuda | Observación | |
| Tiempo para encontrar a un vendedor | Cronómetro | |
| Tiempo para abrir tienda y subir un producto | Cronómetro | |
| Usabilidad (SUS, 0–100) | Cuestionario al final; >68 = aceptable | |
| ¿Lo usarían? | Pregunta abierta | |

## Cuestionario SUS

Las 10 preguntas estándar del System Usability Scale, en escala 1–5. Hay versiones en
español validadas; citen la que usen en el reporte. Al final, dos preguntas abiertas:

1. ¿Lo usarías para comprar en CUCEI? ¿Por qué?
2. Si vendes algo, ¿lo usarías para vender? ¿Qué le falta?

## Guion de la demo (5–7 minutos)

Antes de presentar: correr otra vez `supabase/seed.sql` para renovar los check-ins y tener
dos celulares, uno como **comprador** (`alumno@miglobo.test`) y otro como **vendedor**
(`brownies@miglobo.test`). Contraseña `demo1234`.

1. **El problema.** “¿Cuántas veces quisieron un brownie y no sabían quién vendía ni dónde estaba?”
2. **Inicio.** “En el campus ahora”, buscar “brownie”, filtrar por categoría.
3. **Mapa.** Tocar el CID y ver quién está ahí y hasta qué hora.
4. **Apartar** 2 brownies con una nota → baja el stock.
5. **Vendedor.** Le llega el apartado al instante → Aceptar.
6. **Comprador.** Ve “Aceptado · Recógelo en CID”.
7. **Check-in** del vendedor en otro punto → se mueve en el mapa.
8. **QR** de la tienda.
9. **Cierre:** qué se dejó fuera a propósito y qué sigue.

Plan B: datos móviles y un video corto grabado del mismo guion.
