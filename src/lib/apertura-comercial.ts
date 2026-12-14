import { FESTIVOS_COMUNES, aFecha } from "@/lib/festivos";

// Sunday and holiday shop opening in Tenerife.
// Opening days: Resolución de 18 de noviembre de 2026 (BOC n.º 239, 27/11/2026) for 2027 and
// Resolución de 18 de noviembre de 2025 (BOC n.º 239, 02/12/2025) for the rest of 2026.
// Tourist zones: list of the Dirección General de Comercio, checked against each BOC order (14/12/2026).

export const RUTA_APERTURA = "/servicios/supermercados-abiertos-festivos-tenerife/";

export const FUENTES_APERTURA = {
  resolucion: {
    nombre: "Resolución de 18 de noviembre de 2026 (BOC n.º 239, de 27 de noviembre de 2026)",
    url: "https://www.gobiernodecanarias.org/boc/2026/239/4173.html",
  },
  horarios: {
    nombre: "Horarios comerciales de la Consejería de Economía, Industria, Comercio y Autónomos",
    url: "https://www.gobiernodecanarias.org/comercio/horarios/index.html",
  },
  ley: {
    nombre: "Ley 1/2004 de Horarios Comerciales, artículo 5",
    url: "https://www.boe.es/buscar/act.php?id=BOE-A-2004-21421",
  },
};

/** Sundays and holidays on which every shop in Tenerife may open (December 2026 and all of 2027). */
export const APERTURAS: string[] = [
  "2026-12-08",
  "2026-12-13",
  "2026-12-20",
  "2026-12-27",
  "2027-01-03",
  "2027-03-25",
  "2027-05-02",
  "2027-11-01",
  "2027-11-28",
  "2027-12-06",
  "2027-12-08",
  "2027-12-12",
  "2027-12-19",
  "2027-12-26",
];

export const APERTURAS_2027 = APERTURAS.filter((f) => f.startsWith("2027"));

/** Holidays of the whole island still to come in 2026 (2027 ones come from FESTIVOS_COMUNES). */
const FESTIVOS_2026 = [
  { fecha: "2026-12-08", nombre: "Inmaculada Concepción" },
  { fecha: "2026-12-25", nombre: "Navidad" },
];

const FESTIVOS = [...FESTIVOS_2026, ...FESTIVOS_COMUNES.map((f) => ({ fecha: f.fecha, nombre: f.nombre }))];

export type DiaComercial = { fecha: string; motivo: string; abre: boolean };

function esDomingo(iso: string) {
  return aFecha(iso).getUTCDay() === 0;
}

function nombreFestivo(iso: string) {
  return FESTIVOS.find((f) => f.fecha === iso)?.nombre;
}

/** Opening Sundays/holidays plus island holidays when shops close, from December 2026 to the end of 2027. */
export function calendarioComercial(): DiaComercial[] {
  const dias = new Map<string, DiaComercial>();
  for (const f of FESTIVOS) dias.set(f.fecha, { fecha: f.fecha, motivo: f.nombre, abre: false });
  for (const f of APERTURAS) {
    dias.set(f, { fecha: f, motivo: nombreFestivo(f) ?? "Domingo", abre: true });
  }
  return [...dias.values()].sort((a, b) => a.fecha.localeCompare(b.fecha));
}

export type EstadoHoy =
  | { tipo: "abre"; motivo: string }
  | { tipo: "cierra"; motivo: string }
  | { tipo: "laborable" };

/** Whether shops under the general regime may open on a given date (island holidays only). */
export function estadoDia(iso: string): EstadoHoy {
  const festivo = nombreFestivo(iso);
  if (APERTURAS.includes(iso)) return { tipo: "abre", motivo: festivo ?? "Domingo" };
  if (festivo) return { tipo: "cierra", motivo: festivo };
  if (esDomingo(iso)) return { tipo: "cierra", motivo: "Domingo" };
  return { tipo: "laborable" };
}

/** Next opening Sunday/holiday from today (today included). */
export function proximaApertura(hoy: string): DiaComercial | undefined {
  return calendarioComercial().find((d) => d.abre && d.fecha >= hoy);
}

/** Next island holiday when large shops close, from today (today included). */
export function proximoCierre(hoy: string): DiaComercial | undefined {
  return calendarioComercial().find((d) => !d.abre && d.fecha >= hoy);
}

/** "Zonas de gran afluencia turística": shops there may open any day of the year. */
export type ZonaTuristica = { zona: string; todo: boolean; nota?: string };

export const ZONAS_TURISTICAS: Record<string, ZonaTuristica> = {
  adeje: { zona: "Todo el municipio", todo: true },
  arico: { zona: "Los Abriguitos, Porís de Abona, San Miguel de Tajao y La Caleta", todo: false },
  arona: { zona: "Playa de Las Américas, Los Cristianos, Las Galletas y Costa del Silencio", todo: false },
  candelaria: { zona: "La costa entre la Basílica, Las Caletillas y la autopista TF-1", todo: false },
  "el-rosario": {
    zona: "La carretera de La Esperanza (de La Laguna a El Portillo) a su paso por El Rosario, y Radazul Bajo",
    todo: false,
  },
  garachico: { zona: "Casco urbano", todo: false },
  "granadilla-de-abona": {
    zona: "El Médano y Los Abrigos",
    todo: false,
    nota: "En San Isidro, solo los sábados que son festivo.",
  },
  "guia-de-isora": { zona: "Todo el municipio (desde octubre de 2026)", todo: true },
  guimar: { zona: "Puertito de Güímar", todo: false },
  "la-laguna": { zona: "Casco histórico, Bajamar, Punta del Hidalgo y mercados municipales", todo: false },
  "la-orotava": { zona: "Conjunto histórico y calles de la urbanización El Mayorazgo", todo: false },
  "los-realejos": {
    zona: "El Toscal y La Longuera (Las Románticas, San Vicente, Ramblas del Mar y La Tropicana)",
    todo: false,
  },
  "puerto-de-la-cruz": { zona: "Todo el municipio", todo: true },
  "san-miguel-de-abona": {
    zona: "Golf del Sur, Amarilla Golf, Llano del Camello-Andoriñas, Las Chafiras y El Guincho",
    todo: false,
  },
  "santa-cruz-de-tenerife": {
    zona: "Casco histórico: entre la avenida Marítima, la avenida Francisco La Roche, la Rambla, la avenida de Las Asuncionistas y la calle San Sebastián",
    todo: false,
  },
  "santa-ursula": { zona: "Todo el municipio (festivos y, desde julio de 2026, también los domingos)", todo: true },
  "santiago-del-teide": { zona: "Los Gigantes, Puerto de Santiago y Playa de la Arena", todo: false },
  tacoronte: { zona: "El Pris y Mesa del Mar", todo: false },
  vilaflor: { zona: "Todo el municipio", todo: true },
};

/** One sentence on Sunday/holiday shop opening in a municipality, for its holidays page. */
export function aperturaMunicipioTxt(slug: string, nombre: string): string {
  const z = ZONAS_TURISTICAS[slug];
  if (!z) {
    return `${nombre} no tiene zona de gran afluencia turística. Los domingos y festivos, incluidas sus fiestas locales, solo pueden abrir los comercios pequeños (menos de 300 m² y que no sean de una gran cadena), panaderías, gasolineras y similares; los supermercados grandes abren únicamente los domingos y festivos autorizados para toda la isla.`;
  }
  if (z.todo) {
    return `Todo ${nombre} es zona de gran afluencia turística: las tiendas y supermercados pueden abrir cualquier domingo o festivo, también en sus fiestas locales. Cada comercio decide si abre.`;
  }
  return `En ${nombre}, las tiendas de la zona de gran afluencia turística (${z.zona}) pueden abrir cualquier domingo o festivo.${z.nota ? ` ${z.nota}` : ""} En el resto del municipio, los supermercados grandes abren solo los domingos y festivos autorizados para toda la isla.`;
}
