import { MUNICIPIOS } from "@/lib/municipios";

// Official 2027 working-calendar holidays for Tenerife, copied from the BOC:
// - Decreto 115/2026 (BOC n.º 133, 3 July 2026): the 11 days for all of Canarias plus the island day.
// - Orden de 7 de agosto de 2026 (BOC n.º 168, 21 August 2026): two local days per municipality.
// - Orden de 30 de noviembre de 2026 (BOC n.º 248, 11 December 2026) only changes Tinajo (Lanzarote).
// Check the BOC again before relying on a change announced by a town hall.

export const ANIO = 2027;
export const RUTA_FESTIVOS = "/servicios/festivos-tenerife-2027/";

export const FUENTES = {
  decreto: {
    nombre: "Decreto 115/2026, de 29 de junio (BOC n.º 133, de 3 de julio de 2026)",
    url: "https://www.gobiernodecanarias.org/boc/2026/133/2334.html",
  },
  orden: {
    nombre: "Orden de 7 de agosto de 2026 (BOC n.º 168, de 21 de agosto de 2026)",
    url: "https://www.gobiernodecanarias.org/boc/2026/168/3035.html",
  },
  modificacion: {
    nombre: "Orden de 30 de noviembre de 2026 (BOC n.º 248, de 11 de diciembre de 2026)",
    url: "https://www.gobiernodecanarias.org/boc/2026/248/4339.html",
  },
};

/** "vacaciones" is only used by the school calendar (school holidays are not public holidays). */
export type TipoFestivo = "canarias" | "tenerife" | "local" | "vacaciones";

export type Festivo = {
  /** YYYY-MM-DD */
  fecha: string;
  nombre: string;
  tipo: TipoFestivo;
};

export const ETIQUETA_TIPO: Record<TipoFestivo, string> = {
  canarias: "Toda Canarias",
  tenerife: "Toda Tenerife",
  local: "Local",
  vacaciones: "Vacaciones escolares",
};

/** The 12 days that are holidays in every municipality of Tenerife. */
export const FESTIVOS_COMUNES: Festivo[] = [
  { fecha: "2027-01-01", nombre: "Año Nuevo", tipo: "canarias" },
  { fecha: "2027-01-06", nombre: "Epifanía del Señor (Reyes)", tipo: "canarias" },
  { fecha: "2027-02-02", nombre: "Virgen de la Candelaria", tipo: "tenerife" },
  { fecha: "2027-03-25", nombre: "Jueves Santo", tipo: "canarias" },
  { fecha: "2027-03-26", nombre: "Viernes Santo", tipo: "canarias" },
  { fecha: "2027-05-01", nombre: "Fiesta del Trabajo", tipo: "canarias" },
  { fecha: "2027-08-16", nombre: "Descanso por la Asunción de la Virgen (15 de agosto)", tipo: "canarias" },
  { fecha: "2027-10-12", nombre: "Fiesta Nacional de España", tipo: "canarias" },
  { fecha: "2027-11-01", nombre: "Todos los Santos", tipo: "canarias" },
  { fecha: "2027-12-06", nombre: "Día de la Constitución", tipo: "canarias" },
  { fecha: "2027-12-08", nombre: "Inmaculada Concepción", tipo: "canarias" },
  { fecha: "2027-12-25", nombre: "Navidad", tipo: "canarias" },
];

const l = (fecha: string, nombre: string): Festivo => ({ fecha, nombre, tipo: "local" });

/** Two local holidays per municipality (keys are MUNICIPIOS slugs). */
export const FESTIVOS_LOCALES: Record<string, [Festivo, Festivo]> = {
  adeje: [l("2027-01-20", "San Sebastián"), l("2027-10-11", "Santa Úrsula")],
  arafo: [l("2027-02-23", "Martes de Carnaval"), l("2027-08-30", "San Bernardo")],
  arico: [l("2027-02-09", "Martes de Carnaval"), l("2027-09-08", "Nuestra Señora de Abona")],
  arona: [l("2027-02-09", "Martes de Carnaval"), l("2027-10-04", "Santísimo Cristo de la Salud")],
  "buenavista-del-norte": [l("2027-08-24", "San Bartolomé"), l("2027-10-25", "Nuestra Señora de los Remedios, patrona de la Villa")],
  candelaria: [l("2027-02-23", "Martes de Carnaval"), l("2027-07-26", "Santa Ana")],
  "el-rosario": [l("2027-02-23", "Martes de Carnaval de Santa Cruz de Tenerife"), l("2027-08-02", "Nuestra Señora de La Esperanza")],
  "el-sauzal": [l("2027-02-23", "Martes de Carnaval"), l("2027-06-29", "San Pedro Apóstol")],
  "el-tanque": [l("2027-08-31", "Nuestra Señora de Buen Viaje"), l("2027-10-18", "Santísimo Cristo del Calvario")],
  fasnia: [l("2027-02-09", "Martes de Carnaval"), l("2027-08-23", "Fiestas patronales")],
  garachico: [l("2027-06-24", "San Juan"), l("2027-07-26", "Santa Ana")],
  "granadilla-de-abona": [l("2027-02-09", "Martes de Carnaval"), l("2027-06-14", "San Antonio de Padua")],
  "guia-de-isora": [l("2027-06-24", "San Juan Bautista"), l("2027-09-20", "Santísimo Cristo de la Dulce Muerte")],
  guimar: [l("2027-06-29", "San Pedro Apóstol"), l("2027-09-07", "Nuestra Señora del Socorro")],
  "icod-de-los-vinos": [l("2027-02-23", "Martes de Carnaval"), l("2027-04-26", "Lunes de San Marcos Evangelista")],
  "la-guancha": [
    l("2027-01-18", "XVIII de enero, Virgen de la Esperanza"),
    l("2027-08-16", "Fiestas patronales de la Virgen de la Esperanza"),
  ],
  "la-matanza-de-acentejo": [l("2027-02-09", "Martes de Carnaval"), l("2027-08-06", "El Salvador")],
  "la-orotava": [l("2027-02-09", "Martes de Carnaval"), l("2027-06-03", "Infraoctava del Corpus Christi")],
  "la-victoria-de-acentejo": [
    l("2027-02-23", "Martes de Carnaval"),
    l("2027-08-30", "Día después de Nuestra Señora de la Encarnación"),
  ],
  "los-realejos": [l("2027-01-22", "San Vicente"), l("2027-05-03", "Exaltación de la Santa Cruz")],
  "los-silos": [l("2027-06-24", "San Juan"), l("2027-09-08", "Nuestra Señora de la Luz")],
  "puerto-de-la-cruz": [l("2027-05-03", "Exaltación de la Santa Cruz"), l("2027-07-13", "Virgen del Carmen")],
  "la-laguna": [l("2027-02-09", "Martes de Carnaval"), l("2027-09-14", "Santísimo Cristo de La Laguna")],
  "san-juan-de-la-rambla": [l("2027-06-24", "San Juan Bautista"), l("2027-09-13", "San José")],
  "san-miguel-de-abona": [l("2027-02-09", "Martes de Carnaval"), l("2027-09-29", "San Miguel Arcángel")],
  "santa-cruz-de-tenerife": [l("2027-02-23", "Martes de Carnaval"), l("2027-05-03", "Día de la Cruz")],
  "santa-ursula": [l("2027-02-23", "Martes de Carnaval"), l("2027-10-21", "Santa Úrsula")],
  "santiago-del-teide": [l("2027-07-16", "Virgen del Carmen"), l("2027-07-26", "Santa Ana")],
  tacoronte: [l("2027-02-09", "Martes de Carnaval"), l("2027-11-25", "Santa Catalina")],
  tegueste: [l("2027-04-26", "San Marcos Evangelista"), l("2027-09-08", "Nuestra Señora de los Remedios")],
  vilaflor: [l("2027-04-23", "Santo Hermano Pedro"), l("2027-08-30", "San Roque y San Agustín")],
};

/** Changes announced by a town hall that the BOC has not published yet. */
export const AVISOS_LOCALES: Record<string, string> = {
  "la-laguna":
    "El pleno del Ayuntamiento de La Laguna aprobó en octubre de 2026 trasladar el festivo del Martes de Carnaval al 23 de febrero, para hacerlo coincidir con Santa Cruz. A día de hoy, el Boletín Oficial de Canarias mantiene el 9 de febrero: si se publica el cambio, actualizaremos esta página.",
};

export function rutaFestivosMunicipio(slug: string) {
  return `${RUTA_FESTIVOS}${slug}/`;
}

/** Every holiday of a municipality, by date. Two holidays on the same day are kept (La Guancha, 16 August). */
export function festivosDe(slug: string): Festivo[] {
  return [...FESTIVOS_COMUNES, ...(FESTIVOS_LOCALES[slug] ?? [])].sort(
    (a, b) => a.fecha.localeCompare(b.fecha) || a.tipo.localeCompare(b.tipo),
  );
}

/** Number of different days off (a local holiday can fall on a common one). */
export function diasFestivos(festivos: Festivo[]): number {
  return new Set(festivos.map((f) => f.fecha)).size;
}

// ---------- Dates (all in UTC, so the server time zone never shifts a day) ----------

const DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
export const MESES = [
  "enero",
  "febrero",
  "marzo",
  "abril",
  "mayo",
  "junio",
  "julio",
  "agosto",
  "septiembre",
  "octubre",
  "noviembre",
  "diciembre",
];

export function aFecha(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

export function aIso(d: Date): string {
  return d.toISOString().slice(0, 10);
}

function masDias(iso: string, n: number): string {
  const d = aFecha(iso);
  d.setUTCDate(d.getUTCDate() + n);
  return aIso(d);
}

export function diaSemana(iso: string): string {
  return DIAS[aFecha(iso).getUTCDay()];
}

/** "1 de enero" */
export function fechaCorta(iso: string): string {
  const d = aFecha(iso);
  return `${d.getUTCDate()} de ${MESES[d.getUTCMonth()]}`;
}

/** "viernes 1 de enero" */
export function fechaLarga(iso: string): string {
  return `${diaSemana(iso)} ${fechaCorta(iso)}`;
}

export function esFinDeSemana(iso: string): boolean {
  const w = aFecha(iso).getUTCDay();
  return w === 0 || w === 6;
}

/** Today's date in the Canary Islands, as YYYY-MM-DD (the build date for static pages). */
export function hoyCanarias(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Atlantic/Canary" }).format(new Date());
}

/** Days from today to a date (0 = today). */
export function diasHasta(iso: string, hoy = hoyCanarias()): number {
  return Math.round((aFecha(iso).getTime() - aFecha(hoy).getTime()) / 86_400_000);
}

export function proximoFestivo(festivos: Festivo[], hoy = hoyCanarias()): Festivo | undefined {
  return festivos.find((f) => f.fecha >= hoy);
}

// ---------- Long weekends and bridges ----------

export type Escapada = {
  tipo: "largo" | "puente";
  desde: string;
  hasta: string;
  dias: number;
  /** Working day to take off, for a bridge. */
  diaPuente?: string;
  festivos: Festivo[];
};

/**
 * Long weekends (3 or more days off in a row with no day to ask for) and bridges
 * (a single working day between a holiday and the weekend: taking it off joins them).
 */
export function escapadas(festivos: Festivo[]): Escapada[] {
  const porFecha = new Map<string, Festivo[]>();
  for (const f of festivos) porFecha.set(f.fecha, [...(porFecha.get(f.fecha) ?? []), f]);
  const libre = (iso: string) => esFinDeSemana(iso) || porFecha.has(iso);

  const bloque = (desde: string, hasta: string) => {
    while (libre(masDias(desde, -1))) desde = masDias(desde, -1);
    while (libre(masDias(hasta, 1))) hasta = masDias(hasta, 1);
    const lista: Festivo[] = [];
    for (let d = desde; d <= hasta; d = masDias(d, 1)) lista.push(...(porFecha.get(d) ?? []));
    return { desde, hasta, dias: diasHasta(hasta, desde) + 1, festivos: lista };
  };

  const out: Escapada[] = [];
  const vistos = new Set<string>();
  for (const f of festivos) {
    if (esFinDeSemana(f.fecha)) continue;
    const b = bloque(f.fecha, f.fecha);
    if (b.dias >= 3 && !vistos.has(b.desde)) {
      vistos.add(b.desde);
      out.push({ tipo: "largo", ...b });
    }
    for (const dia of [masDias(b.desde, -1), masDias(b.hasta, 1)]) {
      if (libre(dia) || !libre(masDias(dia, -1)) || !libre(masDias(dia, 1))) continue;
      const p = bloque(dia, dia);
      const clave = `p${dia}`;
      if (!vistos.has(clave)) {
        vistos.add(clave);
        out.push({ tipo: "puente", diaPuente: dia, ...p });
      }
    }
  }
  // A long weekend that a bridge already contains (4-6 December inside 4-8 December) is not repeated.
  const puentes = out.filter((e) => e.tipo === "puente");
  return out
    .filter((e) => e.tipo === "puente" || !puentes.some((p) => p.desde <= e.desde && p.hasta >= e.hasta))
    .sort((a, b) => a.desde.localeCompare(b.desde) || a.dias - b.dias);
}

/** "del sábado 30 de enero al martes 2 de febrero" */
export function rangoTxt(desde: string, hasta: string): string {
  return `del ${fechaLarga(desde)} al ${fechaLarga(hasta)}`;
}

export function municipioDe(slug: string) {
  return MUNICIPIOS.find((m) => m.slug === slug);
}
