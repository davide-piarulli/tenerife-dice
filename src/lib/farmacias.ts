// Farmacias de guardia de Tenerife.
// Los datos los genera scripts/guardias.py en cada despliegue (GitHub Actions, 09:30 y 15:30)
// a partir de los PDF mensuales del Colegio Oficial de Farmacéuticos de S/C de Tenerife.
// Si el fichero no existe o una zona no se pudo leer, la página enlaza al PDF oficial.
import { readFileSync } from "node:fs";
import path from "node:path";
import { diaGuardia, sumarDias, type Turno } from "@/lib/guardia-util";

export type { Turno };

export const COF = {
  nombre: "Colegio Oficial de Farmacéuticos de Santa Cruz de Tenerife",
  guardias: "https://www.coftenerife.es/ciudadanos/farmacias-de-guardia/",
  buscador: "https://www.coftenerife.es/farmacias/?neo",
};


// Cada día puede tener más de una farmacia (p. ej. La Orotava: una hasta medianoche y otra de 24 horas).
// Los datos antiguos guardaban un solo turno por día: se aceptan los dos formatos.
type ZonaCruda = { nombre: string; pdf: Record<string, string>; turnos: Record<string, Turno | Turno[]>; fija: Turno | null };
type Datos = { generado: string; zonas: Record<string, ZonaCruda> };

export type Area = "Área metropolitana" | "Norte" | "Sur";

/** Páginas por área: /servicios/farmacias-de-guardia-tenerife/<slug>/ */
export const AREAS: { area: Area; slug: string; titulo: string; en: string }[] = [
  { area: "Área metropolitana", slug: "area-metropolitana", titulo: "Área metropolitana", en: "en Santa Cruz, La Laguna y el área metropolitana" },
  { area: "Sur", slug: "sur", titulo: "Sur", en: "en el sur de Tenerife" },
  { area: "Norte", slug: "norte", titulo: "Norte", en: "en el norte de Tenerife" },
];

export const RUTA_FARMACIAS = "/servicios/farmacias-de-guardia-tenerife/";

/** Zonas de guardia del COF en Tenerife, con nombre legible y municipios/barrios que cubren. */
export const ZONAS: {
  clave: string;
  /** Ruta de la página de la zona. */
  slug: string;
  nombre: string;
  cubre: string;
  area: Area;
  municipio: string;
  /** Zona que cubre las noches, si el calendario del COF lo indica. */
  nocheEn?: string;
}[] = [
  { clave: "santa-cruz-de-tenerife", slug: "santa-cruz-de-tenerife", nombre: "Santa Cruz de Tenerife", cubre: "Capital: centro, Ofra, Añaza, San Andrés…", area: "Área metropolitana", municipio: "Santa Cruz de Tenerife" },
  { clave: "san-cristobal-de-la-laguna", slug: "la-laguna", nombre: "La Laguna", cubre: "Casco de La Laguna, San Benito, La Concepción, Barrio Nuevo", area: "Área metropolitana", municipio: "San Cristóbal de La Laguna" },
  { clave: "la-cuesta", slug: "la-cuesta", nombre: "La Cuesta", cubre: "La Cuesta y alrededores", area: "Área metropolitana", municipio: "San Cristóbal de La Laguna" },
  { clave: "taco", slug: "taco", nombre: "Taco", cubre: "Taco, Los Majuelos, Tíncer", area: "Área metropolitana", municipio: "San Cristóbal de La Laguna" },
  { clave: "valle-guerra-bajamar-tejina-tegueste", slug: "tegueste-valle-guerra-bajamar-tejina", nombre: "Valle Guerra, Bajamar, Tejina y Tegueste", cubre: "Nordeste de La Laguna y Tegueste", area: "Área metropolitana", municipio: "Tegueste" },
  { clave: "candelaria", slug: "candelaria", nombre: "Candelaria", cubre: "Candelaria, Las Caletillas, Igueste", area: "Sur", municipio: "Candelaria" },
  { clave: "guimar-arafo", slug: "guimar-arafo", nombre: "Güímar y Arafo", cubre: "Güímar, El Puertito, Arafo", area: "Sur", municipio: "Güímar" },
  { clave: "arico-y-fasnia", slug: "arico-fasnia", nombre: "Arico y Fasnia", cubre: "Arico, Poris, Fasnia", area: "Sur", municipio: "Arico" },
  { clave: "san-miguel-y-granadilla", slug: "san-miguel-granadilla", nombre: "San Miguel y Granadilla", cubre: "Golf del Sur, San Isidro, El Médano, Granadilla", area: "Sur", municipio: "Granadilla de Abona" },
  { clave: "adeje-y-arona", slug: "adeje-arona", nombre: "Adeje y Arona", cubre: "Costa Adeje, Playa de las Américas, Los Cristianos, Arona", area: "Sur", municipio: "Adeje" },
  { clave: "guia-de-isora-santiago-del-teide", slug: "guia-de-isora-santiago-del-teide", nombre: "Guía de Isora y Santiago del Teide", cubre: "Guía de Isora, Playa San Juan, Los Gigantes", area: "Sur", municipio: "Guía de Isora" },
  { clave: "la-matanza-la-victoria-santa-ursula-tacoronte-y-el-sauzal", slug: "tacoronte-acentejo", nombre: "Tacoronte, El Sauzal, La Matanza, La Victoria y Santa Úrsula", cubre: "Comarca de Acentejo", area: "Norte", municipio: "Tacoronte" },
  { clave: "puerto-de-la-cruz", slug: "puerto-de-la-cruz", nombre: "Puerto de la Cruz", cubre: "Puerto de la Cruz, Punta Brava", area: "Norte", municipio: "Puerto de la Cruz" },
  { clave: "la-orotava-los-realejos", slug: "la-orotava-los-realejos", nombre: "La Orotava y Los Realejos", cubre: "La Orotava, Los Realejos", area: "Norte", municipio: "La Orotava" },
  { clave: "la-guancha-san-juan-de-la-rambla", slug: "la-guancha-san-juan-de-la-rambla", nombre: "La Guancha y San Juan de la Rambla", cubre: "La Guancha, San Juan de la Rambla", area: "Norte", municipio: "La Guancha", nocheEn: "icod-de-los-vinos" },
  { clave: "icod-de-los-vinos", slug: "icod-de-los-vinos", nombre: "Icod de los Vinos", cubre: "Icod de los Vinos", area: "Norte", municipio: "Icod de los Vinos" },
  { clave: "garachico", slug: "garachico", nombre: "Garachico", cubre: "Garachico", area: "Norte", municipio: "Garachico" },
  { clave: "buenavista-los-silos", slug: "buenavista-los-silos", nombre: "Buenavista del Norte y Los Silos", cubre: "Buenavista, Los Silos", area: "Norte", municipio: "Buenavista del Norte" },
];

export type ZonaGuardia = (typeof ZONAS)[number] & {
  /** Turnos desde ayer (clave YYYY-MM-DD = día en que empieza la guardia, a las 9:00); la de 24 horas va primero. */
  turnos: Record<string, Turno[]>;
  fija: Turno | null;
  /** PDF oficial del mes en curso (o el último disponible). */
  pdf: string | null;
};

function leer(): Datos | null {
  try {
    return JSON.parse(readFileSync(path.join(process.cwd(), "src/data/guardias.json"), "utf8")) as Datos;
  } catch {
    return null;
  }
}

/** @param hasta último día incluido, contado desde hoy (2 = pasado mañana). */
export function getGuardias(hasta = 2): { zonas: ZonaGuardia[]; generado: string | null } {
  const datos = leer();
  const hoy = diaGuardia();
  const mes = hoy.slice(0, 7);
  const ventana = Array.from({ length: hasta + 2 }, (_, i) => sumarDias(hoy, i - 1));
  const zonas = ZONAS.map((z) => {
    const cruda = datos?.zonas[z.clave];
    const turnos: Record<string, Turno[]> = {};
    for (const d of ventana) {
      const t = cruda?.turnos[d];
      if (t) turnos[d] = Array.isArray(t) ? t : [t];
    }
    const pdfs = cruda ? Object.entries(cruda.pdf).sort(([a], [b]) => a.localeCompare(b)) : [];
    const pdf = cruda?.pdf[mes] ?? pdfs.at(-1)?.[1] ?? null;
    return { ...z, turnos, fija: cruda?.fija ?? null, pdf };
  });
  return { zonas, generado: datos?.generado ?? null };
}

export function getZonaPorSlug(slug: string) {
  return ZONAS.find((z) => z.slug === slug);
}

export function getAreaPorSlug(slug: string) {
  return AREAS.find((a) => a.slug === slug);
}

export function rutaZona(slug: string) {
  return `${RUTA_FARMACIAS}${slug}/`;
}
