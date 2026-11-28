# Demo y evaluación (objetivo 4)

## Guion de la demo (5–7 minutos)

Antes de presentar: correr otra vez [`supabase/seed.sql`](../supabase/seed.sql) para que los
check-ins estén vigentes, y tener dos dispositivos: uno como **comprador**
(`alumno@miglobo.test`) y otro como **vendedor** (`brownies@miglobo.test`). Contraseña `demo1234`.

1. **El problema (1 min).** “¿Cuántas veces quisieron un brownie o un frappé y no sabían quién vendía ni dónde estaba?”
2. **Comprador · Inicio.** Mostrar “En el campus ahora”, buscar “brownie”, filtrar por categoría.
3. **Comprador · Mapa.** Los puntos verdes con número; tocar el CID y ver quién está ahí y hasta qué hora.
4. **Comprador · Producto.** Abrir el brownie → “Lo quiero” con 2 piezas y una nota → se descuenta el stock.
5. **Vendedor · Apartados.** En el otro celular aparece el apartado al instante → **Aceptar**.
6. **Comprador.** El apartado ya dice “Aceptado · Recógelo en CID (Biblioteca)”.
7. **Vendedor · Mi tienda.** Hacer check-in en otro punto (“Módulo Beta, 1 hora”) → en el mapa del comprador se mueve.
8. **Vendedor · Producto nuevo** con foto desde la galería, en vivo.
9. **QR.** Mostrar el código de la tienda y escanearlo.
10. **Cierre.** Qué se dejó fuera a propósito (pagos, verificación de alumnos) y qué sigue.

Plan B si falla el internet de la escuela: llevar los celulares con datos móviles y un
video corto grabado de este mismo guion.

## Prueba con compañeros

Pedirle a 5–8 compañeros de CUCEI que, sin ayuda, hagan tres tareas en la app:

| Tarea | ¿Lo logró? | Tiempo |
|---|---|---|
| Encontrar quién vende algo de comer ahora mismo y dónde está | | |
| Apartar un producto | | |
| Abrir su propia tienda y subir un producto | | |

Al final contestan el cuestionario **SUS** (System Usability Scale, 10 preguntas en escala
1–5; más de 68 es aceptable) y dos preguntas abiertas:

1. ¿Lo usarías para comprar en CUCEI? ¿Por qué?
2. Si vendes algo, ¿lo usarías para vender? ¿Qué le falta?

En el reporte se usan alias (Participante 1, 2…).
