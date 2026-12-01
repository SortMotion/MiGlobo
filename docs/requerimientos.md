# Requerimientos

Versión inicial, basada en el planteamiento. **Tarea del objetivo 1:** validarla con
entrevistas a 3–5 emprendedores y 3–5 compradores de CUCEI (guía abajo) y ajustar prioridades.

Prioridad: **M** = mínimo para la demo · **D** = deseable · **F** = futuro.

Estado al 30 de noviembre de 2026: ✅ funciona en `main` · 🟡 a medias · ⬜ pendiente.
Están todos los **M** y **D** menos el mini-mapa de la tienda (RF-43), y también los **F**
RF-16, RF-23 y RF-36. RF-53 (notificaciones) está en revisión.

## Funcionales

### Cuenta
| ID | Como… | quiero… | Prioridad | Estado |
|---|---|---|---|---|
| RF-01 | alumno | crear cuenta con mi nombre, carrera, correo y contraseña | M | ✅ |
| RF-02 | alumno | entrar y que la sesión se quede guardada en mi celular | M | ✅ |
| RF-03 | visitante | ver el catálogo y el mapa sin tener cuenta | M | ✅ |
| RF-04 | alumno nuevo | que la primera vez una bienvenida me enseñe la app según si vengo a comprar o a vender | D | ✅ |
| RF-05 | alumno nuevo | ver un consejo corto la primera vez que entro a cada pantalla, y poder repetir el tutorial | D | ✅ |

### Tienda
| ID | Como… | quiero… | Prioridad | Estado |
|---|---|---|---|---|
| RF-10 | vendedor | abrir mi tienda con nombre, descripción, categoría y foto | M | ✅ |
| RF-11 | vendedor | poner mi WhatsApp, Instagram, horario y formas de pago | M | ✅ |
| RF-12 | vendedor | indicar en qué punto del campus suelo estar | M | ✅ |
| RF-13 | vendedor | hacer **check-in** (“Estoy aquí”) en un punto del plano por unas horas | M | ✅ |
| RF-14 | vendedor | avisar que ya me fui | M | ✅ |
| RF-15 | vendedor | tener un código QR de mi tienda para pegar en mi puesto | D | ✅ |
| RF-16 | vendedor | ver cuántas visitas tuvo mi tienda y mis productos | F | ✅ |

### Productos
| ID | Como… | quiero… | Prioridad | Estado |
|---|---|---|---|---|
| RF-20 | vendedor | dar de alta productos con foto, precio, categoría y descripción | M | ✅ |
| RF-21 | vendedor | llevar las piezas disponibles y que bajen solas al apartar | M | ✅ |
| RF-22 | vendedor | marcar un producto como agotado con un toque | M | ✅ |
| RF-23 | vendedor | ofrecer productos por encargo con fecha de entrega | F | ✅ |

### Comprar
| ID | Como… | quiero… | Prioridad | Estado |
|---|---|---|---|---|
| RF-30 | comprador | buscar productos y filtrarlos por categoría | M | ✅ |
| RF-31 | comprador | ver quién está en el campus ahora y filtrar “disponible ahora” | M | ✅ |
| RF-32 | comprador | ver la página de una tienda: productos, dónde está, horario y pagos | M | ✅ |
| RF-33 | comprador | escribirle al vendedor por WhatsApp con un mensaje ya escrito | M | ✅ |
| RF-34 | comprador | **apartar** un producto con cantidad y nota | M | ✅ |
| RF-35 | comprador | seguir tiendas y ver solo las que sigo | D | ✅ |
| RF-36 | comprador | calificar una tienda y dejar una reseña | F | ✅ |

### Mapa del campus
| ID | Como… | quiero… | Prioridad | Estado |
|---|---|---|---|---|
| RF-40 | comprador | ver un plano de CUCEI con los puntos de venta | M | ✅ |
| RF-41 | comprador | ver cuántos vendedores hay en cada punto y quiénes son | M | ✅ |
| RF-42 | comprador | ver también dónde suelen estar los vendedores | D | ✅ |
| RF-43 | comprador | ver en la tienda un mini-mapa con su ubicación | M | 🟡 recuadro con pin, falta usar el plano |

### Apartados
| ID | Como… | quiero… | Prioridad | Estado |
|---|---|---|---|---|
| RF-50 | comprador | ver mis apartados, su estado y poder cancelarlos | M | ✅ |
| RF-51 | vendedor | aceptar, rechazar y marcar como entregado un apartado | M | ✅ |
| RF-52 | vendedor | que la lista de apartados se actualice sola | D | ✅ |
| RF-53 | vendedor | recibir una notificación cuando me apartan algo | F | 🟡 en PR #88, falta conectarlo a la app |

## No funcionales

| ID | Requerimiento |
|---|---|
| RNF-01 | Una sola base de código para Android, iPhone y web (Expo). |
| RNF-02 | Cada usuario solo puede modificar su tienda, sus productos y sus apartados (RLS en todas las tablas). |
| RNF-03 | Un vendedor nuevo abre su tienda y sube su primer producto en menos de 5 minutos. |
| RNF-04 | Costo $0 en la etapa escolar (planes gratis de Supabase y Expo). |
| RNF-05 | Las fotos se guardan en Supabase Storage; cada usuario solo sube a su carpeta. |
| RNF-06 | Ninguna llave secreta en el repositorio ni en la app (solo la *publishable key*). |

## Guía de entrevista (objetivo 1)

**A emprendedores:**

1. ¿Qué vendes en CUCEI? ¿Cuántas ventas haces a la semana?
2. ¿Cómo se enteran tus compradores de que vendes y de dónde estás?
3. ¿En qué puntos del campus vendes? ¿Cambia según el día?
4. ¿Cuántas veces a la semana te preguntan “¿dónde estás?” o “¿todavía tienes?”
5. ¿Te ha pasado que alguien te busca y no te encuentra?
6. ¿Usarías una app para esto? ¿Qué te haría dejar de usarla?

**A compradores:**

1. ¿Qué sueles comprar a otros alumnos en el campus?
2. ¿Cómo te enteras de quién vende qué?
3. ¿Te ha pasado no encontrar al vendedor o llegar cuando ya se acabó?
4. ¿Qué te gustaría ver antes de ir a buscar a alguien?

Guarden las respuestas resumidas en `docs/entrevistas/` (sin datos personales).
