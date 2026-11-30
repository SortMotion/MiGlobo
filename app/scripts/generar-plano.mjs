// Genera src/data/plano-cucei.ts: el plano de CUCEI que se dibuja en la app.
// Los edificios salen de OpenStreetMap (© colaboradores de OpenStreetMap, licencia ODbL).
//
//   node scripts/generar-plano.mjs                 # descarga de Overpass
//   node scripts/generar-plano.mjs campus.json     # usa un archivo ya descargado
//
// Solo hace falta volver a correrlo si se quiere actualizar el plano o los puntos.

import { readFileSync, writeFileSync } from "node:fs";

const CUCEI_WAY = 589064435; // contorno del campus en OSM
const CONSULTA = `[out:json][timeout:60][bbox:20.650,-103.332,20.662,-103.320];
(way["building"];way["amenity"];way["leisure"];node["name"];);out geom tags;`;
const SERVIDORES = [
  "https://overpass-api.de/api/interpreter",
  "https://maps.mail.ru/osm/tools/overpass/api/interpreter",
  "https://overpass.private.coffee/api/interpreter",
];

// Lugares donde se puede vender o quedar de verse. nombre = como aparece en OSM.
const PUNTOS = [
  { id: "cid", nombre: "Centro Integral de Documentación (CID)", etiqueta: "CID (Biblioteca)" },
  { id: "comedor-s2", nombre: "Comedor S2", etiqueta: "Comedor S2" },
  { id: "flor-cordoba", nombre: "La Flor de Córdoba", etiqueta: "Café La Flor de Córdoba" },
  { id: "alfa", nombre: "UCT1 (Alfa)", etiqueta: "Módulo Alfa" },
  { id: "beta", nombre: "UCT2 (Beta)", etiqueta: "Módulo Beta" },
  { id: "gamma", nombre: "CTA (Gamma)", etiqueta: "Módulo Gamma (CTA)" },
  { id: "jardin-matematicas", nombre: "Jardín de las Matemáticas", etiqueta: "Jardín de las Matemáticas" },
  { id: "jardin-quimicos", nombre: "Jardín de los Químicos", etiqueta: "Jardín de los Químicos" },
  { id: "letras", nombre: "Letras CUCEI", etiqueta: "Letras CUCEI" },
  { id: "matute", nombre: "Auditorio Ing. Jorge Matute Remus", etiqueta: "Auditorio Matute Remus" },
  { id: "lonaria-y", nombre: "Lonaria del Y", etiqueta: "Lonaria del Y" },
  { id: "modulo-d", nombre: "D", etiqueta: "Módulo D" },
  { id: "modulo-l", nombre: "L", etiqueta: "Módulo L" },
  { id: "modulo-q", nombre: "Q", etiqueta: "Módulo Q" },
  { id: "modulo-t", nombre: "T", etiqueta: "Módulo T" },
  { id: "modulo-x", nombre: "X", etiqueta: "Módulo X" },
];

async function descargar() {
  for (const url of SERVIDORES) {
    try {
      const r = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded", "User-Agent": "miglobo-plano/1.0" },
        body: "data=" + encodeURIComponent(CONSULTA),
      });
      const texto = await r.text();
      if (texto.trimStart().startsWith("{")) return JSON.parse(texto);
      console.warn("Overpass ocupado:", url);
    } catch (e) {
      console.warn("Falló", url, e.message);
    }
  }
  throw new Error("Ningún servidor de Overpass respondió. Intenta en unos minutos.");
}

const datos = process.argv[2] ? JSON.parse(readFileSync(process.argv[2], "utf8")) : await descargar();
const contorno = datos.elements.find((e) => e.id === CUCEI_WAY)?.geometry;
if (!contorno) throw new Error("No encontré el contorno de CUCEI en los datos");

// Proyección local: metros aproximados, norte arriba.
const lat0 = contorno.reduce((a, p) => a + p.lat, 0) / contorno.length;
const kx = 111320 * Math.cos((lat0 * Math.PI) / 180);
const ky = 110540;
const minLon = Math.min(...contorno.map((p) => p.lon));
const maxLat = Math.max(...contorno.map((p) => p.lat));
const MARGEN = 20;
const xy = (p) => [(p.lon - minLon) * kx + MARGEN, (maxLat - p.lat) * ky + MARGEN];
const r1 = (n) => Math.round(n * 10) / 10;
const ruta = (geom) => "M" + geom.map((p) => xy(p).map(r1).join(" ")).join("L") + "Z";
const centro = (geom) => {
  const pts = geom.map(xy);
  return [r1(pts.reduce((a, p) => a + p[0], 0) / pts.length), r1(pts.reduce((a, p) => a + p[1], 0) / pts.length)];
};
const dentro = ([x, y], poly) => {
  let adentro = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) adentro = !adentro;
  }
  return adentro;
};

const polyCampus = contorno.map(xy);
const ancho = Math.ceil(Math.max(...polyCampus.map((p) => p[0])) + MARGEN);
const alto = Math.ceil(Math.max(...polyCampus.map((p) => p[1])) + MARGEN);

const corto = (n) =>
  ({ "UCT1 (Alfa)": "Alfa", "UCT2 (Beta)": "Beta", "CTA (Gamma)": "Gamma", "Centro Integral de Documentación (CID)": "CID" })[n] ??
  (/^[A-Z][0-9]?$/.test(n) ? n : undefined);

const edificios = datos.elements
  .filter((e) => e.type === "way" && e.id !== CUCEI_WAY && e.geometry && e.tags)
  .map((e) => ({ e, c: centro(e.geometry) }))
  .filter(({ c }) => dentro(c, polyCampus))
  .map(({ e, c }) => ({
    d: ruta(e.geometry),
    tipo: e.tags.leisure === "park" || e.tags.leisure === "garden" ? "jardin" : "edificio",
    etiqueta: e.tags.name ? corto(e.tags.name) : undefined,
    x: c[0],
    y: c[1],
  }));

const puntos = PUNTOS.map((p) => {
  const e = datos.elements.find((x) => x.tags?.name === p.nombre && (x.type === "node" || dentro(centro(x.geometry), polyCampus)));
  if (!e) throw new Error(`No encontré "${p.nombre}" en OSM`);
  const [x, y] = e.type === "node" ? xy(e).map(r1) : centro(e.geometry);
  return { id: p.id, nombre: p.etiqueta, x, y };
});

const ts = `// Generado por scripts/generar-plano.mjs. No editar a mano.
// Edificios: © colaboradores de OpenStreetMap (ODbL).

export type Edificio = { d: string; tipo: 'edificio' | 'jardin'; etiqueta?: string; x: number; y: number };
export type Punto = { id: string; nombre: string; x: number; y: number };

export const PLANO = { ancho: ${ancho}, alto: ${alto}, contorno: ${JSON.stringify(ruta(contorno))} };

export const EDIFICIOS: Edificio[] = ${JSON.stringify(edificios, null, 1)};

export const PUNTOS: Punto[] = ${JSON.stringify(puntos, null, 2)};

export const nombrePunto = (id?: string | null) => PUNTOS.find((p) => p.id === id)?.nombre ?? 'En el campus';
`;
writeFileSync(new URL("../src/data/plano-cucei.ts", import.meta.url), ts);
console.log(`Plano ${ancho}×${alto}: ${edificios.length} edificios, ${puntos.length} puntos.`);
