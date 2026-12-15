import { getAllArticles } from "@/lib/articles";
import type { Article } from "@/types/article";

export type Servicio = {
  slug: string;
  title: string;
  short: string;
  description: string;
  /** One-line "what it's for", shown on the services hub. */
  util: string;
};

export const SERVICIOS: Servicio[] = [
  {
    slug: "farmacias-de-guardia-tenerife",
    util: "La farmacia de guardia de hoy en cada zona de la isla.",
    title: "Farmacias de guardia hoy en Tenerife: dirección y teléfono por zonas",
    short: "Farmacias de guardia",
    description:
      "Farmacias de guardia hoy en Tenerife por zonas: Santa Cruz, La Laguna, Adeje y Arona, Puerto de la Cruz, Icod, Candelaria y más, con dirección, teléfono y horario según los turnos oficiales.",
  },
  {
    slug: "gasolineras-baratas-tenerife",
    util: "Dónde está hoy la gasolina y el diésel más baratos, por municipio.",
    title: "Gasolineras más baratas en Tenerife hoy: precio de la gasolina y el diésel",
    short: "Gasolineras más baratas",
    description:
      "Las gasolineras más baratas de Tenerife hoy, municipio a municipio: precio de la gasolina 95, la 98 y el diésel en cada estación, con dirección y horario, según los datos oficiales del Ministerio.",
  },
  {
    slug: "festivos-tenerife-2027",
    util: "Los 14 festivos de cada municipio, puentes y calendario laboral.",
    title: "Festivos 2027 en Tenerife: calendario laboral, fiestas locales y puentes",
    short: "Festivos 2027",
    description:
      "Calendario laboral 2027 de Tenerife: los 12 festivos de toda la isla, las 2 fiestas locales de cada uno de los 31 municipios y los puentes del año, según el Boletín Oficial de Canarias.",
  },
  {
    slug: "calendario-escolar-tenerife-2026-2027",
    util: "Vacaciones de Navidad y Semana Santa, días sin clase y fin de curso.",
    title: "Calendario escolar 2026-2027 en Tenerife: vacaciones, festivos y fin de curso",
    short: "Calendario escolar",
    description:
      "Calendario escolar 2026-2027 en Tenerife y Canarias: vacaciones de Navidad (23 de diciembre al 8 de enero), Semana Santa, festivos sin clase en cada municipio y fin de curso por etapa, según el BOC.",
  },
  {
    slug: "supermercados-abiertos-festivos-tenerife",
    util: "Qué domingos y festivos abren los supermercados y dónde abren siempre.",
    title: "Supermercados abiertos en domingos y festivos en Tenerife: calendario 2027",
    short: "Abiertos en festivos",
    description:
      "¿Abren los supermercados el 25 de diciembre o el 1 de enero en Tenerife? Los domingos y festivos de apertura de 2027, las zonas turísticas donde las tiendas abren cualquier día y quién puede abrir siempre.",
  },
  {
    slug: "cabalgatas-reyes-tenerife-2027",
    util: "A qué hora y por dónde pasan los Reyes Magos en cada municipio.",
    title: "Cabalgatas de Reyes 2027 en Tenerife: horarios y recorridos por municipio",
    short: "Cabalgatas de Reyes",
    description:
      "Horario y recorrido de la Cabalgata de Reyes del 5 de enero de 2027 en cada municipio de Tenerife: Santa Cruz, La Laguna, Puerto de la Cruz, Adeje y el resto, con los pajes, campamentos y recogida de cartas.",
  },
  {
    slug: "navidad-tenerife-2026",
    util: "Encendidos de luces, mercadillos, belenes y Reyes.",
    title: "Navidad 2026 en Tenerife: luces, mercadillos, belenes y Cabalgata de Reyes",
    short: "Navidad en Tenerife",
    description:
      "Guía de la Navidad 2026 en Tenerife: cuándo se encienden las luces en cada municipio, mercadillos navideños, belenes, conciertos, Nochevieja y Cabalgata de Reyes, con fechas y lugares.",
  },
  {
    slug: "empleo-publico-ayudas-tenerife",
    util: "Dónde salen las oposiciones, bolsas, ayudas y becas.",
    title: "Empleo público, ayudas y becas en Tenerife: dónde consultar las convocatorias",
    short: "Empleo y ayudas",
    description:
      "Dónde se publican las oposiciones, bolsas de empleo, ayudas y becas del Cabildo de Tenerife, el Gobierno de Canarias y los ayuntamientos, con las convocatorias abiertas más recientes.",
  },
  {
    slug: "que-hacer-fin-de-semana-tenerife",
    util: "Planes, carreras y eventos de viernes a domingo.",
    title: "Qué hacer este fin de semana en Tenerife: agenda de planes y eventos",
    short: "Agenda del fin de semana",
    description:
      "Planes para este fin de semana en Tenerife: eventos deportivos, carreras populares, fiestas y actividades de viernes a domingo, con horarios y lugares. Actualizado cada día.",
  },
  {
    slug: "excursiones-tenerife",
    util: "Teide, cetáceos, parques y aventura, con un 10 % de descuento.",
    title: "Excursiones en Tenerife: qué hacer en la isla",
    short: "Excursiones",
    description:
      "Las mejores excursiones y actividades en Tenerife: Teide en quad o teleférico, avistamiento de cetáceos, kayak, Siam Park, Loro Parque y más, con una empresa local y un 10 % de descuento con el código DAVIDE10.",
  },
  {
    slug: "playas-tenerife-hoy",
    util: "Oleaje, viento y webcams: a qué playa ir hoy.",
    title: "Playas de Tenerife hoy: estado del mar, viento y webcams",
    short: "Playas hoy",
    description:
      "¿A qué playa ir hoy en Tenerife? Oleaje, viento, temperatura del agua e índice UV en las playas del sur, norte, este y oeste según AEMET, con webcams en directo.",
  },
  {
    slug: "carnaval-santa-cruz-tenerife-2027",
    util: "Fechas, galas, Coso y entradas del próximo Carnaval.",
    title: "Carnaval de Santa Cruz de Tenerife 2027: fechas, programa y entradas",
    short: "Carnaval 2027",
    description:
      "Fechas del Carnaval de Santa Cruz de Tenerife 2027 (tema «Roma Eterna»): galas, concurso de murgas, Gala de la Reina, Carnaval de Día, Coso y cómo comprar entradas.",
  },
  {
    slug: "guaguas-aeropuertos-tenerife",
    util: "Qué línea coger al aterrizar en el Sur o el Norte.",
    title: "Cómo ir de los aeropuertos de Tenerife en guagua: líneas de TITSA",
    short: "Guaguas desde los aeropuertos",
    description:
      "Qué guagua coger desde el aeropuerto Tenerife Sur y Tenerife Norte a Santa Cruz, La Laguna, Puerto de la Cruz, Los Cristianos o Costa Adeje: líneas de TITSA, horarios y billetes.",
  },
  {
    slug: "permiso-subir-teide",
    util: "Cómo reservar el pico, precio de la ecotasa y alternativas.",
    title: "Permiso para subir al Teide en 2026: cómo reservar, precio y alternativas",
    short: "Permiso para subir al Teide",
    description:
      "Cómo conseguir el permiso para subir al pico del Teide en 2026: reserva en Tenerife ON, ecotasa (15 €, gratis para residentes), horarios, normas y cómo subir sin permiso desde el Refugio de Altavista.",
  },
  {
    slug: "avisos-aemet-tenerife",
    util: "Viento, lluvia, calima y costeros por zonas, en directo.",
    title: "Avisos de AEMET hoy en Tenerife",
    short: "Avisos meteorológicos",
    description:
      "Avisos meteorológicos de AEMET vigentes hoy en Tenerife por zonas (norte, sur, cumbres y área metropolitana): viento, lluvia, calima, costeros. Actualizado en tiempo real.",
  },
  {
    slug: "estado-carreteras-tenerife",
    util: "Tráfico, cámaras de la TF-1 y TF-5 y cierres al Teide.",
    title: "Estado de las carreteras de Tenerife: TF-1, TF-5 y accesos al Teide",
    short: "Estado de las carreteras",
    description:
      "Dónde consultar el estado del tráfico en Tenerife en tiempo real, cámaras de la TF-1 y la TF-5, cierres de accesos al Teide, obras en curso y últimas noticias de carreteras.",
  },
];

export function getServicio(slug: string) {
  return SERVICIOS.find((s) => s.slug === slug);
}

/** Latest articles whose title, excerpt or tags match the pattern. */
export async function getArticulosRelacionados(
  pattern: RegExp,
  limit = 6,
): Promise<Article[]> {
  const all = await getAllArticles();
  return all
    .filter((a) => pattern.test([a.title, a.excerpt, ...(a.tags ?? [])].join(" ")))
    .slice(0, limit);
}

const REGLAS_SERVICIO: { slug: string; patron: RegExp; texto: string }[] = [
  {
    slug: "farmacias-de-guardia-tenerife",
    patron: /\bfarmacias?\b|farmacéutic|\bmedicamentos?\b|receta electrónica/i,
    texto: "Consulta la farmacia de guardia de hoy en tu zona de Tenerife, con dirección y teléfono.",
  },
  {
    slug: "gasolineras-baratas-tenerife",
    patron: /gasolineras?|\bgasolinas?\b|gasóleo|gasoil|\bdi[eé]sel\b|carburantes?|precios? del? (los )?combustibles?/i,
    texto: "Consulta las gasolineras más baratas de Tenerife hoy, con el precio en cada municipio.",
  },
  {
    slug: "supermercados-abiertos-festivos-tenerife",
    patron:
      /qué abre|¿que abre|supermercados? abiert|centros? comerciales? abiert|abren (los )?(supermercados|centros comerciales|comercios|tiendas)|apertura comercial|domingos? de apertura|horarios? comercial/i,
    texto: "Qué domingos y festivos pueden abrir los supermercados en Tenerife y dónde abren siempre.",
  },
  {
    slug: "cabalgatas-reyes-tenerife-2027",
    patron: /cabalgatas? de (los )?reyes|reyes magos|campamento real|pajes? reales?|noche de reyes/i,
    texto: "Horario y recorrido de la Cabalgata de Reyes 2027 en cada municipio de Tenerife.",
  },
  {
    slug: "navidad-tenerife-2026",
    patron: /navidad|navideñ|belén|belenes|cabalgata de reyes|nochevieja|reyes magos/i,
    texto: "Luces, mercadillos, belenes y Cabalgata de Reyes: la guía de la Navidad 2026 en Tenerife.",
  },
  {
    slug: "empleo-publico-ayudas-tenerife",
    patron: /oposici[oó]n|oposiciones|oferta de empleo público|bolsa de empleo|subvenci[oó]n|subvenciones|\bbecas?\b|\bayudas? (de|para|al|a la|a los)\b/i,
    texto: "Dónde consultar oposiciones, bolsas de empleo, ayudas y becas en Tenerife.",
  },
  {
    slug: "carnaval-santa-cruz-tenerife-2027",
    patron: /carnaval|murgas?\b|comparsas?\b|reina del carnaval/i,
    texto: "Fechas, programa y entradas del Carnaval de Santa Cruz de Tenerife 2027.",
  },
  {
    slug: "calendario-escolar-tenerife-2026-2027",
    patron: /calendario escolar|vacaciones (de navidad |de semana santa )?escolares|curso escolar|vuelta al cole|d[ií]as? (no )?lectivos?|fin de curso|inicio (del|de) curso/i,
    texto: "Vacaciones, días sin clase y fin de curso: el calendario escolar 2026-2027 en Tenerife.",
  },
  {
    slug: "festivos-tenerife-2027",
    patron: /\bfestivos?\b|calendario laboral|fiestas? locales?|d[ií]as? inh[aá]bil|\bpuente (festivo|de diciembre|de la constituci[oó]n|del pilar|de mayo|de reyes)/i,
    texto: "Consulta los festivos de 2027 en tu municipio de Tenerife y los puentes del año.",
  },
  {
    slug: "guaguas-aeropuertos-tenerife",
    patron: /aeropuerto|titsa|guaguas?\b/i,
    texto: "Qué guagua coger desde los aeropuertos Tenerife Sur y Norte: líneas, horarios y billetes.",
  },
  {
    slug: "avisos-aemet-tenerife",
    patron: /\baemet\b|aviso (amarillo|naranja|rojo)|lluvias?\b|viento|calima|borrasca|temporal|tormenta|oleaje|prealerta/i,
    texto: "Consulta en tiempo real los avisos meteorológicos de AEMET para cada zona de Tenerife.",
  },
  {
    slug: "permiso-subir-teide",
    patron: /\bteide\b|las cañadas|teleférico|altavista/i,
    texto: "Cómo reservar el permiso para subir al pico del Teide, precios de la ecotasa y alternativas.",
  },
  {
    slug: "estado-carreteras-tenerife",
    patron: /\bTF-\d|tráfico|carretera|atasco|retenciones|guaguas?\b|tranvía|autopista/i,
    texto: "Dónde ver el tráfico en tiempo real, cámaras de la TF-1 y la TF-5 y cierres de carreteras.",
  },
  {
    slug: "playas-tenerife-hoy",
    patron: /\bplayas?\b|bañistas?|socorrista|bandera azul|litoral/i,
    texto: "Estado del mar, viento y webcams de las playas de Tenerife, actualizado cada día.",
  },
  {
    slug: "que-hacer-fin-de-semana-tenerife",
    patron: /fin de semana|romería|romeria|fiestas? (patronales|de)|concierto|festival|carrera popular|trail/i,
    texto: "Más planes para este fin de semana en Tenerife, con horarios y lugares.",
  },
];

/** Service page most related to an article (first matching rule wins), if any. */
export function servicioRelacionado(texto: string): (Servicio & { texto: string }) | null {
  for (const r of REGLAS_SERVICIO) {
    if (r.patron.test(texto)) {
      const s = getServicio(r.slug);
      if (s) return { ...s, texto: r.texto };
    }
  }
  return null;
}
