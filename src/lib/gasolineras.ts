import { SITE } from "@/lib/constants";
import { MUNICIPIOS, type Municipio } from "@/lib/municipios";

// Fuel prices at every petrol station in Tenerife, from the Ministry's open-data service (free reuse citing the source).
// Fetched at build time; the site rebuilds on every publication and twice a day on a schedule, so prices stay fresh.
// If the Ministry is down, the previous deploy's precios.json is used instead, so pages keep their last known prices.

export const RUTA_GASOLINERAS = "/servicios/gasolineras-baratas-tenerife/";
export const RUTA_PRECIOS_JSON = `${RUTA_GASOLINERAS}precios.json`;

export const MINISTERIO = {
  nombre: "Ministerio para la Transición Ecológica y el Reto Demográfico",
  geoportal: "https://geoportalgasolineras.es/",
};

// The Ministry does not answer GitHub's US build machines, so the build goes first through an n8n proxy hosted in
// Europe (workflow "Tenerife Dice - Precios Carburantes (proxy)", which returns the Ministry's JSON unchanged).
const FUENTES = [
  "https://n8n.manistudio.es/webhook/td-carburantes-38",
  "https://energia.serviciosmin.gob.es/ServiciosRestCarburantes/PreciosCarburantes/EstacionesTerrestres/FiltroProvincia/38",
  "https://sedeaplicaciones.minetur.gob.es/ServiciosRESTCarburantes/PreciosCarburantes/EstacionesTerrestres/FiltroProvincia/38",
];

export const COMBUSTIBLES = [
  { clave: "g95", nombre: "Gasolina 95", campo: "Precio Gasolina 95 E5" },
  { clave: "diesel", nombre: "Diésel", campo: "Precio Gasoleo A" },
  { clave: "g98", nombre: "Gasolina 98", campo: "Precio Gasolina 98 E5" },
  { clave: "dieselPlus", nombre: "Diésel premium", campo: "Precio Gasoleo Premium" },
] as const;

export type ClaveCombustible = (typeof COMBUSTIBLES)[number]["clave"];

export type Gasolinera = {
  id: string;
  rotulo: string;
  direccion: string;
  localidad: string;
  /** Slug of the Tenerife municipality (see municipios.ts). */
  municipio: string;
  cp: string;
  horario: string;
  lat: number;
  lng: number;
  precios: Partial<Record<ClaveCombustible, number>>;
};

export type DatosCarburantes = {
  /** When the Ministry produced the prices, Canary Islands time, "YYYY-MM-DDTHH:MM". */
  fecha: string;
  gasolineras: Gasolinera[];
};

type EstacionMinisterio = Record<string, string>;

// ---------- Text clean-up (the Ministry publishes everything in capitals) ----------

const MINUSCULAS = new Set(["de", "del", "al", "y", "a", "en", "por", "con"]);
const SIGLAS = new Set(["DISA", "BP", "TGAS", "GMOIL", "PCAN", "H2GO", "H2EXAGON", "TF", "GC"]);

function capitalizar(palabra: string, primera: boolean): string {
  if (!palabra) return palabra;
  if (/^KM\.?$/i.test(palabra)) return "km";
  // "CTRA." / "POL." are abbreviations of one word: write them like words. "E.S.", "S/N" or "TF-1" stay as they are.
  const abreviatura = /^\p{L}+\.$/u.test(palabra);
  if (!abreviatura && (/\d|[./]/.test(palabra) || SIGLAS.has(palabra))) return palabra;
  const min = palabra.toLocaleLowerCase("es");
  if (!primera && MINUSCULAS.has(min)) return min;
  return min.charAt(0).toLocaleUpperCase("es") + min.slice(1);
}

export function bonito(texto: string): string {
  return texto
    .replace(/\s+/g, " ")
    .trim()
    .split(" ")
    .map((p, i) => p.split("-").map((q, j) => capitalizar(q, i === 0 && j === 0)).join("-"))
    .join(" ");
}

/** "REALEJOS (LOS)" or "CUESTA, LA" → "Los Realejos" / "La Cuesta". */
export function localidadBonita(texto: string): string {
  const t = texto.replace(/\s+/g, " ").trim();
  const m = t.match(/^(.*?)(?:,| \()\s*(la|el|los|las)\)?$/i);
  return bonito(m ? `${m[2]} ${m[1]}` : t);
}

// ---------- Municipality matching ----------

const sinTildes = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim();

const ALIAS: Record<string, string> = {
  "san cristobal de la laguna": "la-laguna",
  vilaflor: "vilaflor",
  "vilaflor de chasna": "vilaflor",
};

/** "Orotava (La)" → "la orotava"; then matched against the 31 municipalities of Tenerife. */
export function municipioDeNombre(nombre: string): Municipio | undefined {
  const m = nombre.match(/^(.*) \((la|el|los|las)\)$/i);
  const n = sinTildes(m ? `${m[2]} ${m[1]}` : nombre);
  const slug = ALIAS[n];
  return MUNICIPIOS.find((x) => (slug ? x.slug === slug : sinTildes(x.nombre) === n));
}

// ---------- Fetching ----------

const num = (s: string | undefined) => {
  const v = Number((s ?? "").replace(",", "."));
  return s && Number.isFinite(v) && v > 0 ? v : undefined;
};

/** "14/12/2026 12:12:26" (peninsular time) → "2026-12-14T11:12" (Canary Islands, always one hour behind). */
function fechaCanarias(fecha: string): string {
  const m = fecha.match(/(\d{2})\/(\d{2})\/(\d{4}) (\d{2}):(\d{2})/);
  if (!m) return "";
  const d = new Date(Date.UTC(+m[3], +m[2] - 1, +m[1], +m[4] - 1, +m[5]));
  return d.toISOString().slice(0, 16);
}

function convertir(e: EstacionMinisterio): Gasolinera | null {
  const municipio = municipioDeNombre(e["Municipio"] ?? "");
  if (!municipio || e["Tipo Venta"] !== "P") return null;
  const coord = (s: string | undefined) => Number((s ?? "").replace(",", ".")) || 0;
  const lat = coord(e["Latitud"]);
  const lng = coord(e["Longitud (WGS84)"]);
  const precios: Gasolinera["precios"] = {};
  for (const c of COMBUSTIBLES) {
    const p = num(e[c.campo]);
    if (p && p > 0.5 && p < 4) precios[c.clave] = p;
  }
  if (!Object.keys(precios).length) return null;
  return {
    id: e["IDEESS"],
    rotulo: bonito(e["Rótulo"] ?? "") || "Gasolinera",
    direccion: bonito(e["Dirección"] ?? ""),
    localidad: localidadBonita(e["Localidad"] ?? ""),
    municipio: municipio.slug,
    cp: e["C.P."] ?? "",
    horario: (e["Horario"] ?? "").trim(),
    lat,
    lng,
    precios,
  };
}

async function delMinisterio(): Promise<DatosCarburantes | null> {
  for (const url of FUENTES) {
    try {
      const res = await fetch(url, {
        headers: { Accept: "application/json", "User-Agent": "TenerifeDiceBot/1.0 (https://tenerifedice.com)" },
        signal: AbortSignal.timeout(60000),
      });
      if (!res.ok) continue;
      const d = (await res.json()) as { Fecha?: string; ListaEESSPrecio?: EstacionMinisterio[] };
      const gasolineras = (d.ListaEESSPrecio ?? []).map(convertir).filter((g): g is Gasolinera => g !== null);
      if (gasolineras.length >= 50) return { fecha: fechaCanarias(d.Fecha ?? ""), gasolineras };
    } catch {
      // try the next host
    }
  }
  return null;
}

async function delDeployAnterior(): Promise<DatosCarburantes | null> {
  try {
    const res = await fetch(`${SITE.url}${RUTA_PRECIOS_JSON}`, { signal: AbortSignal.timeout(20000) });
    if (!res.ok) return null;
    const d = (await res.json()) as DatosCarburantes;
    return d.gasolineras?.length ? d : null;
  } catch {
    return null;
  }
}

let cache: Promise<DatosCarburantes | null> | undefined;

export function getGasolineras(): Promise<DatosCarburantes | null> {
  cache ??= delMinisterio().then((d) => d ?? delDeployAnterior());
  return cache;
}

// ---------- Helpers for the pages ----------

export const rutaMunicipioGasolineras = (slug: string) => `${RUTA_GASOLINERAS}${slug}/`;

/** The name people search for ("La Laguna", not "San Cristóbal de La Laguna"). */
export function nombreCorto(slug: string): string {
  if (slug === "la-laguna") return "La Laguna";
  return MUNICIPIOS.find((m) => m.slug === slug)?.nombre ?? slug;
}

export function precioTxt(p: number | undefined): string {
  return p === undefined ? "—" : `${p.toLocaleString("es-ES", { minimumFractionDigits: 3, maximumFractionDigits: 3 })} €`;
}

export function masBaratas(lista: Gasolinera[], clave: ClaveCombustible, n = lista.length): Gasolinera[] {
  return lista
    .filter((g) => g.precios[clave] !== undefined)
    .sort((a, b) => a.precios[clave]! - b.precios[clave]! || a.rotulo.localeCompare(b.rotulo, "es"))
    .slice(0, n);
}

export function media(lista: Gasolinera[], clave: ClaveCombustible): number | undefined {
  const v = lista.map((g) => g.precios[clave]).filter((p): p is number => p !== undefined);
  return v.length ? v.reduce((a, b) => a + b, 0) / v.length : undefined;
}

export function distanciaKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const rad = (x: number) => (x * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(h));
}

export function mapsGasolinera(g: Gasolinera): string {
  const q = g.lat && g.lng ? `${g.lat},${g.lng}` : `${g.rotulo} ${g.direccion}, ${g.localidad}, Tenerife`;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
}

/** "2026-12-14T11:12" → "lunes 14 de diciembre a las 11:12". */
export function fechaTxt(fecha: string): string {
  if (!fecha) return "";
  const dia = new Intl.DateTimeFormat("es-ES", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).format(
    new Date(`${fecha.slice(0, 10)}T12:00:00Z`),
  );
  return `${dia.replace(",", "")} a las ${fecha.slice(11, 16)}`;
}
