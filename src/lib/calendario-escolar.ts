import { FESTIVOS_COMUNES, FESTIVOS_LOCALES, esFinDeSemana, type Festivo } from "@/lib/festivos";

// School calendar 2026-2027 for the Canary Islands, copied from the BOC:
// - Resolución de 17 de marzo de 2026 (BOC n.º 61, 30 March 2026): dates per stage, holidays, free days.
// - Resolución de 10 de abril de 2026 (BOC n.º 75, 20 April 2026): moves Christmas to 23 Dec - 8 Jan.

export const CURSO = "2026-2027";
export const RUTA_CALENDARIO_ESCOLAR = "/servicios/calendario-escolar-tenerife-2026-2027/";

export const FUENTES_ESCOLAR = {
  resolucion: {
    nombre: "Resolución de 17 de marzo de 2026 (BOC n.º 61, de 30 de marzo de 2026)",
    url: "https://www.gobiernodecanarias.org/boc/2026/061/1025.html",
  },
  correccion: {
    nombre: "Resolución de 10 de abril de 2026 (BOC n.º 75, de 20 de abril de 2026)",
    url: "https://www.gobiernodecanarias.org/boc/2026/075/1240.html",
  },
  consejeria: {
    nombre: "Consejería de Educación del Gobierno de Canarias",
    url: "https://www.gobiernodecanarias.org/educacion/web/centros/calendario_escolar/",
  },
};

/** Start and end of classes by stage (dates are YYYY-MM-DD). */
export const ETAPAS: { nombre: string; inicio: string; fin: string; nota?: string }[] = [
  { nombre: "Educación Infantil y Primaria", inicio: "2026-09-09", fin: "2027-06-22", nota: "Notas: 21 de junio" },
  { nombre: "Educación Secundaria (ESO)", inicio: "2026-09-10", fin: "2027-06-22", nota: "Notas: 21 de junio" },
  { nombre: "1.º de Bachillerato", inicio: "2026-09-11", fin: "2027-06-18", nota: "Notas: 11 de junio (ordinaria) y 23 de junio (extraordinaria)" },
  { nombre: "2.º de Bachillerato", inicio: "2026-09-11", fin: "2027-05-14", nota: "Notas: 14 de mayo (ordinaria) y 11 de junio (extraordinaria)" },
  { nombre: "Formación Profesional (grado básico, medio y superior)", inicio: "2026-09-16", fin: "2027-06-22", nota: "2.º de grado superior: hasta el 27 de mayo" },
  { nombre: "Enseñanzas deportivas", inicio: "2026-09-16", fin: "2027-06-22" },
  { nombre: "Conservatorios (música elemental y profesional)", inicio: "2026-09-16", fin: "2027-06-09", nota: "6.º curso: hasta el 2 de junio" },
  { nombre: "Escuelas oficiales de idiomas", inicio: "2026-09-21", fin: "2027-05-27" },
];

export type Periodo = {
  desde: string;
  hasta: string;
  nombre: string;
  /** When classes start again, for holidays. */
  vuelta?: string;
  tipo: "vacaciones" | "festivo" | "fin";
};

/** Days without school for every school in Tenerife, from Christmas to the end of the year. */
export const PERIODOS: Periodo[] = [
  { desde: "2026-12-23", hasta: "2027-01-08", nombre: "Vacaciones de Navidad", vuelta: "2027-01-11", tipo: "vacaciones" },
  { desde: "2027-02-02", hasta: "2027-02-02", nombre: "Virgen de la Candelaria (festivo en toda Tenerife)", vuelta: "2027-02-03", tipo: "festivo" },
  { desde: "2027-03-22", hasta: "2027-03-26", nombre: "Vacaciones de Semana Santa", vuelta: "2027-03-29", tipo: "vacaciones" },
  { desde: "2027-06-22", hasta: "2027-06-22", nombre: "Último día de clase en Infantil, Primaria y ESO", tipo: "fin" },
];

/** Other dates worth knowing. */
export const OTRAS_FECHAS: { fecha: string; texto: string }[] = [
  { fecha: "2027-05-04", texto: "Del 4 al 14 de mayo: evaluación de diagnóstico de 4.º de Primaria." },
  { fecha: "2027-05-14", texto: "14 de mayo: último día de clase en 2.º de Bachillerato." },
  { fecha: "2027-05-17", texto: "Del 17 al 28 de mayo: evaluación de diagnóstico de 2.º de ESO." },
  { fecha: "2027-06-14", texto: "Desde el 14 de junio: jornada intensiva (una hora menos) en Infantil y Primaria." },
];

/** Every day of a range, as YYYY-MM-DD. */
function dias(desde: string, hasta: string): string[] {
  const out: string[] = [];
  const d = new Date(`${desde}T00:00:00Z`);
  const fin = new Date(`${hasta}T00:00:00Z`);
  while (d <= fin) {
    out.push(d.toISOString().slice(0, 10));
    d.setUTCDate(d.getUTCDate() + 1);
  }
  return out;
}

/** School holidays and public holidays as calendar entries (for CalendarioFestivos). */
export function diasSinClase(): Festivo[] {
  const vacaciones: Festivo[] = PERIODOS.filter((p) => p.tipo === "vacaciones").flatMap((p) =>
    dias(p.desde, p.hasta).map((fecha) => ({ fecha, nombre: p.nombre, tipo: "vacaciones" as const })),
  );
  const festivos = FESTIVOS_COMUNES.filter((f) => f.fecha <= "2027-06-30");
  return [...vacaciones, ...festivos];
}

/** Local holidays of a municipality that fall on a school day (after Christmas, before the end of classes). */
export function localesLectivos(slug: string): Festivo[] {
  const vacas = new Set(diasSinClase().filter((f) => f.tipo === "vacaciones").map((f) => f.fecha));
  return (FESTIVOS_LOCALES[slug] ?? []).filter(
    (f) => f.fecha >= "2027-01-11" && f.fecha <= "2027-06-22" && !esFinDeSemana(f.fecha) && !vacas.has(f.fecha),
  );
}

/** The current or next period without school. */
export function proximoPeriodo(hoy: string): Periodo | undefined {
  return PERIODOS.find((p) => p.hasta >= hoy);
}
