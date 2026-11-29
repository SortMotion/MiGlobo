// Backlog de MiGlobo (mercado de emprendedores de CUCEI).
// Lo usa scripts/crear-backlog.mjs para crear los issues. Basado en docs/roadmap.md.
// Los issues abiertos con label "tarea" que NO estén aquí se cierran como "not planned".

const REPO_URL = "https://github.com/SortMotion/MiGlobo/blob/main";
const doc = (ruta, texto = ruta) => `[${texto}](${REPO_URL}/${ruta})`;

export const fases = [
  { titulo: "Demo · 1 de diciembre", descripcion: "La app funcionando para la presentación." },
  { titulo: "Después de la entrega", descripcion: "Ideas para seguir mejorando MiGlobo." },
];

export const labels = [
  { nombre: "app", color: "4338ca", descripcion: "App en Expo: pantallas y lógica" },
  { nombre: "db", color: "3ecf8e", descripcion: "Supabase: migraciones, RLS, datos demo" },
  { nombre: "publicar", color: "f59e0b", descripcion: "APK, versión web y presentación" },
  { nombre: "tarea", color: "ededed", descripcion: "Algo que hay que construir" },
];

// Valores de los campos del Project.
export const prioridades = { M: "Mínimo demo", D: "Deseable", F: "Futuro" };
export const roles = {
  A: "Adriel · Base de la app y compras",
  B: "Andy · Supabase y mapa",
  C: "Diego · Tienda del vendedor",
  T: "Todos",
};

// Usuarios de GitHub de cada rol. Los compartidos (T) se asignan a los tres.
const ADRIEL = "ByiDray";
const ANDY = "andyPlazaCardenas";
const DIEGO = "diegohdez100106-ya";
export const equipo = { A: [ADRIEL], B: [ANDY], C: [DIEGO], T: [ADRIEL, ANDY, DIEGO] };

function cuerpo({ rf, que, listo, archivos = [], depende, refs = [] }) {
  const partes = [];
  if (rf) partes.push(`**Requerimiento:** ${rf} (${doc("docs/requerimientos.md", "requerimientos")})`, "");
  partes.push(que);
  if (depende) partes.push("", `**Depende de:** ${depende}`);
  partes.push("", "## Listo cuando", ...listo.map((l) => `- [ ] ${l}`));
  if (archivos.length) partes.push("", "## Archivos", ...archivos.map((a) => `- \`${a}\``));
  if (refs.length) partes.push("", "## Referencias", ...refs.map((r) => `- ${r}`));
  return partes.join("\n");
}

const i = (datos) => ({ ...datos, body: cuerpo(datos) });

const BASE = "Base de la app en Expo: navegación, sesión y login";

export const issues = [
  // ─── Adriel · Base de la app y compras ────────────────────────────
  i({
    titulo: BASE,
    rf: "RF-01 a RF-03, RNF-01", fase: 0, area: ["app"], rol: "A", prio: "M", pts: 3,
    que: "El proyecto de Expo del que parten todas las pantallas. Va primero: los demás lo necesitan.",
    listo: [
      "Proyecto Expo (SDK 58) en `app/` con Expo Router; corre en Expo Go y en la web",
      "Pestañas Inicio, Mapa, Apartados y Mi tienda",
      "Cliente de Supabase con la sesión guardada; contexto con perfil y tienda del usuario",
      "Pantalla de entrar / crear cuenta (nombre, carrera, correo, contraseña)",
      "Componentes comunes (botón, campo, chip, tarjeta) y colores en `tema.ts`",
      "`npm run typecheck` y `npm run lint` pasan",
    ],
    archivos: [
      "app/package.json, app.json, tsconfig.json, eslint.config.js, eas.json, .env.example",
      "app/src/app/_layout.tsx",
      "app/src/app/(tabs)/_layout.tsx",
      "app/src/app/login.tsx",
      "app/src/lib/supabase.ts, sesion.tsx, tema.ts, tipos.ts",
      "app/src/components/ui.tsx",
    ],
    refs: [doc("docs/arquitectura.md")],
  }),
  i({
    titulo: "RF-30 Inicio: catálogo, búsqueda y “En el campus ahora”",
    rf: "RF-30, RF-31, RF-35", fase: 0, area: ["app"], rol: "A", prio: "M", pts: 2,
    que: "La primera pantalla: qué se vende en CUCEI y quién está ahora.",
    depende: BASE,
    listo: [
      "Búsqueda que ignora acentos (producto, descripción o tienda)",
      "Chips de categorías y filtros “Disponible ahora” y “Tiendas que sigo”",
      "Fila horizontal con las tiendas que hicieron check-in",
      "Cuadrícula de productos (2 columnas en celular, 3 en compu); agotados al final",
      "Foto o emoji de la categoría cuando no hay foto",
    ],
    archivos: [
      "app/src/app/(tabs)/index.tsx",
      "app/src/components/tarjetas.tsx",
      "app/src/lib/categorias.ts, formato.ts",
    ],
  }),
  i({
    titulo: "RF-34 Detalle de producto y apartar",
    rf: "RF-33, RF-34", fase: 0, area: ["app"], rol: "A", prio: "M", pts: 2,
    que: "Ver un producto, apartarlo (“Lo quiero”) o preguntar por WhatsApp.",
    depende: `${BASE} y la función \`apartar\` de Supabase`,
    listo: [
      "Foto, precio, piezas disponibles y descripción",
      "Apartar con cantidad y nota usando `supabase.rpc('apartar')`",
      "Botón de WhatsApp con el mensaje ya escrito",
      "Si el producto es mío, botón para editarlo en lugar de apartar",
    ],
    archivos: ["app/src/app/producto/[id].tsx"],
  }),
  i({
    titulo: "RF-50 Apartados del comprador y del vendedor",
    rf: "RF-50 a RF-52", fase: 0, area: ["app"], rol: "A", prio: "M", pts: 2,
    que: "Una pestaña con lo que aparté y, si tengo tienda, los pedidos que me llegan.",
    depende: BASE,
    listo: [
      "Comprador: ve el estado, escribe por WhatsApp o cancela",
      "Vendedor: acepta, rechaza y marca como entregado",
      "Al aceptarse, el comprador ve “Recógelo en …” con el punto del campus",
      "La lista se actualiza sola con Supabase Realtime",
    ],
    archivos: ["app/src/app/(tabs)/apartados.tsx"],
  }),
  i({
    titulo: "Generar el APK para Android",
    fase: 0, area: ["publicar"], rol: "A", prio: "D", pts: 1,
    que: "Tener la app instalada en un Android sin depender de Expo Go.",
    listo: [
      "Proyecto ligado a Expo con `eas init`",
      "Variables `EXPO_PUBLIC_SUPABASE_*` en el entorno `preview` de EAS",
      "APK construido y probado en un celular; link en el README",
    ],
    refs: [doc("docs/publicar.md")],
  }),

  // ─── Andy · Supabase y mapa ───────────────────────────────────────
  i({
    titulo: "Esquema de Supabase: tablas, RLS, fotos y función apartar",
    rf: "RNF-02, RNF-04", fase: 0, area: ["db"], rol: "B", prio: "M", pts: 3,
    que: "La base de datos nueva. Reemplaza el esquema de WhatsApp/n8n en el mismo proyecto.",
    listo: [
      "Migración que borra las tablas viejas y crea `perfiles`, `tiendas`, `productos`, `apartados`, `favoritos`",
      "Perfil automático al registrarse (trigger)",
      "Función `apartar()` que revisa y descuenta piezas; al cancelar regresan",
      "Políticas RLS según `docs/arquitectura.md` y bucket público `fotos`",
      "Corrida en el proyecto del equipo; *Confirm email* desactivado; llaves compartidas por privado",
    ],
    archivos: ["supabase/migrations/20261128000000_mercado_cucei.sql"],
    refs: [doc("docs/supabase.md"), doc("docs/arquitectura.md")],
  }),
  i({
    titulo: "Datos demo: tiendas, productos y cuentas de prueba",
    fase: 0, area: ["db"], rol: "B", prio: "M", pts: 1,
    que: "Que la demo no empiece vacía.",
    listo: [
      "`seed.sql` crea 7 tiendas ficticias, ~25 productos y una cuenta de comprador",
      "Algunas tiendas con check-in vigente para que salgan en el mapa",
      "Se puede volver a correr para dejar la demo como nueva",
    ],
    archivos: ["supabase/seed.sql"],
  }),
  i({
    titulo: "RF-40 Plano de CUCEI con puntos de venta",
    rf: "RF-40", fase: 0, area: ["app"], rol: "B", prio: "M", pts: 2,
    que: "Dibujar el campus con los edificios reales de OpenStreetMap y los puntos donde se vende.",
    listo: [
      "Script que descarga el contorno y los edificios de CUCEI y genera `plano-cucei.ts`",
      "16 puntos de venta (CID, Comedor S2, módulos Alfa/Beta/Gamma, jardines…)",
      "Componente SVG que funciona igual en web y celular; puntos que se pueden tocar",
      "Crédito “© colaboradores de OpenStreetMap”",
    ],
    archivos: [
      "app/scripts/generar-plano.mjs",
      "app/src/data/plano-cucei.ts",
      "app/src/components/plano-campus.tsx",
    ],
  }),
  i({
    titulo: "RF-41 Pestaña Mapa: quién está en CUCEI ahora",
    rf: "RF-41, RF-42", fase: 0, area: ["app"], rol: "B", prio: "M", pts: 2,
    que: "El mapa con cuántos vendedores hay en cada punto y la lista al tocarlo.",
    depende: `${BASE} y el plano de CUCEI`,
    listo: [
      "Puntos en verde con el número de tiendas que hicieron check-in",
      "Al tocar un punto, la lista de tiendas y hasta qué hora están",
      "Opción para ver también dónde suelen estar",
      "Se refresca cada minuto para quitar check-ins vencidos",
    ],
    archivos: ["app/src/app/(tabs)/mapa.tsx"],
  }),
  i({
    titulo: "Publicar la versión web",
    fase: 0, area: ["publicar"], rol: "B", prio: "D", pts: 1,
    que: "Un link público para que el profe y los compañeros la abran.",
    listo: [
      "`npx expo export --platform web` sin errores",
      "Publicada en EAS Hosting, Netlify o Vercel; link en el README",
      "`EXPO_PUBLIC_WEB_URL` configurada para que el QR apunte a la web",
    ],
    refs: [doc("docs/publicar.md")],
  }),

  // ─── Diego · Tienda del vendedor ──────────────────────────────────
  i({
    titulo: "RF-10 Mi tienda: abrir, editar y check-in “Estoy aquí”",
    rf: "RF-10 a RF-14", fase: 0, area: ["app"], rol: "C", prio: "M", pts: 3,
    que: "Todo lo del vendedor en una pestaña.",
    depende: BASE,
    listo: [
      "Abrir/editar tienda: nombre, descripción, categoría, foto, WhatsApp, Instagram, horario, pagos, punto habitual",
      "Check-in: punto, duración (1–5 h) y pista; botón “Ya me fui”",
      "Lista de mis productos con switch disponible/agotado y +/− piezas",
      "Subir fotos a Supabase Storage desde la galería",
    ],
    archivos: [
      "app/src/app/(tabs)/mi-tienda.tsx",
      "app/src/app/tienda/editar.tsx",
      "app/src/lib/fotos.ts",
    ],
  }),
  i({
    titulo: "RF-20 Crear, editar y borrar productos",
    rf: "RF-20 a RF-22", fase: 0, area: ["app"], rol: "C", prio: "M", pts: 2,
    que: "Formulario de producto con foto, precio, categoría y piezas.",
    depende: BASE,
    listo: [
      "Crear y editar con foto, nombre, precio, descripción y categoría",
      "Control de piezas opcional",
      "Borrar con confirmación (web y celular)",
    ],
    archivos: ["app/src/app/producto/editar.tsx"],
  }),
  i({
    titulo: "RF-32 Página pública de la tienda",
    rf: "RF-32, RF-35, RF-43", fase: 0, area: ["app"], rol: "C", prio: "M", pts: 2,
    que: "Lo que ve un comprador al abrir una tienda.",
    depende: `${BASE} y el plano de CUCEI`,
    listo: [
      "Foto, descripción, categoría y número de seguidores",
      "Dónde encontrarle: ahora (check-in) o donde suele estar, con mini-mapa",
      "Horario, formas de pago, Instagram y botón de WhatsApp",
      "Seguir / dejar de seguir",
      "Productos de la tienda",
    ],
    archivos: ["app/src/app/tienda/[id].tsx"],
  }),
  i({
    titulo: "RF-15 Código QR de la tienda",
    rf: "RF-15", fase: 0, area: ["app"], rol: "C", prio: "D", pts: 1,
    que: "Un QR para pegar en el puesto o compartir en historias.",
    depende: BASE,
    listo: ["QR con el link de la tienda (web o Expo Go)", "Botón para compartir el link"],
    archivos: ["app/src/app/qr.tsx"],
  }),
  i({
    titulo: "Ícono, splash y nombre de la app",
    fase: 0, area: ["app"], rol: "C", prio: "D", pts: 1,
    que: "Que la app se vea como MiGlobo y no como la plantilla de Expo.",
    listo: [
      "Ícono 1024×1024 y el ícono adaptable de Android en `app/assets/images/`",
      "Splash con el logo y favicon de la web",
    ],
  }),

  // ─── Todos ────────────────────────────────────────────────────────
  i({
    titulo: "Probar la app completa y ensayar la demo",
    fase: 0, area: ["publicar"], rol: "T", prio: "M", pts: 1,
    que: "Cuando estén todas las piezas en `main`: probar de punta a punta y practicar la presentación.",
    listo: [
      "Cada quien corre la app en su compu y en su celular con Expo Go",
      "Flujo de vendedor y de comprador probados; errores reportados como issues",
      "Guion de la demo en menos de 7 minutos, con video de respaldo",
    ],
    refs: [doc("docs/evaluacion.md")],
  }),

  // ─── Después de la entrega ────────────────────────────────────────
  i({
    titulo: "RF-36 Reseñas y calificación de tiendas",
    rf: "RF-36", fase: 1, area: ["app", "db"], rol: "A", prio: "F", pts: 3,
    que: "Quien ya recibió un apartado puede dejar estrellas y un comentario.",
    listo: ["Tabla `resenas` con RLS: solo compradores con un apartado entregado", "Promedio y reseñas en la página de la tienda"],
  }),
  i({
    titulo: "RF-53 Notificaciones push",
    rf: "RF-53", fase: 1, area: ["app", "db"], rol: "B", prio: "F", pts: 3,
    que: "Avisar al vendedor cuando le apartan y a los seguidores cuando su tienda llega al campus.",
    listo: ["Registro del token con expo-notifications", "Envío desde una Edge Function de Supabase"],
  }),
  i({
    titulo: "RF-23 Pedidos por encargo con fecha",
    rf: "RF-23", fase: 1, area: ["app", "db"], rol: "C", prio: "F", pts: 2,
    que: "Productos que se piden con días de anticipación (pasteles, pedidos grandes).",
    listo: ["El producto se marca “por encargo”", "Al apartar se elige la fecha de entrega"],
  }),
  i({
    titulo: "RF-16 Estadísticas para el vendedor",
    rf: "RF-16", fase: 1, area: ["app", "db"], rol: "C", prio: "F", pts: 2,
    que: "Visitas a la tienda, productos más vistos y apartados por semana.",
    listo: ["Se registran visitas a tienda y producto", "Pantalla con los números de la semana"],
  }),
];
