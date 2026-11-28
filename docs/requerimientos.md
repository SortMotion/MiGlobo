# Requerimientos

Prioridad: **M** = mínimo para la demo · **D** = deseable · **F** = futuro.
Estado: ⬜ pendiente · ✅ hecho (se actualiza conforme entren los PRs).

## Cuentas

| ID | Requerimiento | Prioridad | Estado |
|---|---|---|---|
| RF-01 | Crear cuenta con nombre, carrera (opcional), correo y contraseña | M | ⬜ |
| RF-02 | Entrar y salir de la cuenta; la sesión se queda guardada en el celular | M | ⬜ |
| RF-03 | Se puede ver el catálogo y el mapa sin cuenta; para apartar o vender sí se pide | M | ⬜ |

## Tiendas (vendedor)

| ID | Requerimiento | Prioridad | Estado |
|---|---|---|---|
| RF-10 | Abrir una tienda: nombre, descripción, categoría, foto/logo | M | ⬜ |
| RF-11 | WhatsApp, Instagram, horario y formas de pago (efectivo, transferencia, tarjeta) | M | ⬜ |
| RF-12 | Punto habitual del campus (“suelo estar en…”) | M | ⬜ |
| RF-13 | **Check-in “Estoy aquí”:** punto del plano, duración (1–5 h) y una pista. Se vence solo | M | ⬜ |
| RF-14 | Botón “Ya me fui” | M | ⬜ |
| RF-15 | Código QR de la tienda para imprimir o compartir | D | ⬜ |
| RF-16 | Estadísticas: visitas, productos más vistos | F | ⬜ |

## Productos

| ID | Requerimiento | Prioridad | Estado |
|---|---|---|---|
| RF-20 | Agregar, editar y borrar productos con foto, precio, categoría y descripción | M | ⬜ |
| RF-21 | Control de piezas opcional; baja solo al apartar y regresa si se cancela | M | ⬜ |
| RF-22 | Marcar disponible / agotado con un toque | M | ⬜ |
| RF-23 | Productos por encargo con fecha de entrega | F | ⬜ |

## Comprar

| ID | Requerimiento | Prioridad | Estado |
|---|---|---|---|
| RF-30 | Catálogo con búsqueda (sin importar acentos) y filtro por categoría | M | ⬜ |
| RF-31 | Fila “En el campus ahora” y filtro “Disponible ahora” | M | ⬜ |
| RF-32 | Página de la tienda: datos, dónde está, horario, pagos, productos | M | ⬜ |
| RF-33 | Botón de WhatsApp con mensaje ya escrito (“Vi tu brownie en MiGlobo…”) | M | ⬜ |
| RF-34 | **Apartar** (“Lo quiero”) con cantidad y nota | M | ⬜ |
| RF-35 | Seguir tiendas y filtrar “Tiendas que sigo” | D | ⬜ |
| RF-36 | Reseñas y calificación de tiendas | F | ⬜ |

## Mapa

| ID | Requerimiento | Prioridad | Estado |
|---|---|---|---|
| RF-40 | Plano de CUCEI con edificios reales y 16 puntos de venta | M | ⬜ |
| RF-41 | Cada punto muestra cuántos vendedores hay ahora; al tocarlo, la lista | M | ⬜ |
| RF-42 | Ver también dónde suelen estar (puntos habituales) | D | ⬜ |
| RF-43 | En la página de cada tienda, mini-mapa con su punto | M | ⬜ |

## Apartados

| ID | Requerimiento | Prioridad | Estado |
|---|---|---|---|
| RF-50 | El comprador ve sus apartados y su estado; puede cancelar | M | ⬜ |
| RF-51 | El vendedor acepta, rechaza y marca como entregado | M | ⬜ |
| RF-52 | La lista se actualiza sola (tiempo real) | D | ⬜ |
| RF-53 | Notificación push al vendedor cuando le apartan | F | ⬜ |

## No funcionales

| ID | Requerimiento |
|---|---|
| RNF-01 | Una sola base de código para Android, iPhone y web (Expo) |
| RNF-02 | Cada usuario solo puede modificar su tienda, sus productos y sus apartados (RLS en Supabase) |
| RNF-03 | Se usa cómodamente en celular; en compu el contenido se centra a 720 px |
| RNF-04 | Fotos públicas en Supabase Storage; cada usuario sube solo a su carpeta |
| RNF-05 | Sin llaves secretas en la app: solo la *publishable key* de Supabase |
