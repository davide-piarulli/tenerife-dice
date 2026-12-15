import { MUNICIPIOS } from "@/lib/municipios";

// Cabalgatas de Reyes 2027, municipality by municipality.
// Only data published for 2027 by the Ayuntamiento or by the press citing its programme
// (checked 15/12/2026). Never fill a time or route from previous years: those go in `anterior`.

export const RUTA_CABALGATAS = "/servicios/cabalgatas-reyes-tenerife-2027/";
export const NOCHE_DE_REYES = "2027-01-05";

export function rutaCabalgataMunicipio(slug: string) {
  return `${RUTA_CABALGATAS}${slug}/`;
}

export type Cabalgata = {
  /** Town or neighbourhood, when the municipality has more than one. */
  localidad?: string;
  fecha: string;
  /** "19:00"; missing while the Ayuntamiento has not published it. */
  hora?: string;
  /** "recepcion" = the Reyes are received in one place, without a parade. */
  tipo?: "cabalgata" | "recepcion";
  /** Written to follow "desde" (or "en" for a reception): "la avenida de Bélgica". */
  salida?: string;
  recorrido?: string;
};

/** "desde la avenida de Bélgica" / "en el recinto junto al Ayuntamiento" */
export function salidaTxt(c: Cabalgata): string {
  return c.salida ? `${c.tipo === "recepcion" ? "en" : "desde"} ${c.salida}` : "";
}

export type Acto = {
  /** For sorting (YYYY-MM-DD). */
  fecha: string;
  /** "Martes 5 de enero, 17:30" */
  cuando: string;
  texto: string;
};

export type Fuente = { nombre: string; url: string };

export type ReyesMunicipio = {
  cabalgatas: Cabalgata[];
  otros?: Acto[];
  nota?: string;
  /** Previous edition (January 2026), only as a reference. */
  anterior?: string;
  fuentes: Fuente[];
  web: string;
};

const C = (c: Omit<Cabalgata, "fecha"> & { fecha?: string }): Cabalgata => ({ fecha: NOCHE_DE_REYES, ...c });

export const REYES: Record<string, ReyesMunicipio> = {
  // ---------- Área metropolitana ----------
  "santa-cruz-de-tenerife": {
    cabalgatas: [
      C({
        hora: "19:00",
        salida: "la avenida de Bélgica",
        recorrido:
          "Rambla de Santa Cruz, Ramón y Cajal, Méndez Núñez, El Pilar, Villalba Hervás y La Marina, hasta la plaza de La Candelaria",
      }),
    ],
    otros: [
      {
        fecha: "2026-12-22",
        cuando: "Martes 22 de diciembre, 18:30",
        texto: "Primera Cabalgata de Papá Noel, desde el parque García Sanabria hacia la plaza de España.",
      },
      {
        fecha: "2027-01-05",
        cuando: "Martes 5 de enero, 17:00",
        texto: "Espectáculo de recibimiento de los Reyes Magos en el estadio Heliodoro Rodríguez López.",
      },
      {
        fecha: "2027-01-05",
        cuando: "Martes 5 de enero, al terminar la cabalgata",
        texto: "Adoración de los Reyes en la plaza de La Candelaria.",
      },
    ],
    anterior: "En 2026 salió también a las 19:00 desde la avenida de Bélgica, tras el recibimiento de las 17:00 en el estadio.",
    fuentes: [
      { nombre: "Canarias7, 19/11/2026", url: "https://www.canarias7.es/canarias/tenerife/santa-cruz-tenerife-enciende-navidad-horario-alumbrado-20261119091720-nt.html" },
      { nombre: "La Guía GO, 10/12/2026", url: "https://www.laguiago.com/canarias/tenerife/navidad-santa-cruz-de-tenerife-2026-2027-programa/" },
      { nombre: "Diario de Avisos, 18/11/2026", url: "https://diariodeavisos.elespanol.com/2026/11/programa-navidad-santa-cruz-tenerife/" },
    ],
    web: "https://www.santacruzdetenerife.es/",
  },
  "la-laguna": {
    cabalgatas: [
      C({
        hora: "18:30",
        salida: "la calle Santo Domingo",
        recorrido:
          "Por Obispo Rey Redondo, Hermanos Marrero, Herradores y Heraclio Sánchez. Como en 2026, evita la calle Nava y Grimón por las obras del barranco de La Carnicería",
      }),
    ],
    otros: [
      {
        fecha: "2026-12-22",
        cuando: "Del 21-22 de diciembre al lunes 4 de enero",
        texto:
          "Campamento Real de los Reyes Magos en el parque de La Vega. Las entradas y los horarios los anuncia el Ayuntamiento.",
      },
      {
        fecha: "2027-01-05",
        cuando: "Martes 5 de enero, 10:00",
        texto:
          "Llegada de los Reyes al Ayuntamiento; después, en la torre de La Concepción, reciben las llaves mágicas y recogen las cartas.",
      },
    ],
    nota: "Es la cabalgata más antigua de Canarias.",
    anterior: "En 2026 también salió a las 18:30 desde la calle Santo Domingo.",
    fuentes: [
      { nombre: "Diario de Avisos, 11/12/2026", url: "https://diariodeavisos.elespanol.com/2026/12/programa-navidad-la-laguna-2026/" },
      { nombre: "Diario de Avisos, 08/12/2026 (Campamento Real)", url: "https://diariodeavisos.elespanol.com/2026/12/campamento-real-la-laguna-2026/" },
    ],
    web: "https://www.aytolalaguna.es/",
  },
  "el-rosario": {
    cabalgatas: [
      C({
        localidad: "La Esperanza",
        hora: "16:00",
        salida: "la trasera de la estación de servicio Pcan, en La Esperanza",
        recorrido: "Calle El Calvario y plazas del Ayuntamiento y del Adelantado, donde los Reyes reciben a los niños y sus cartas",
      }),
    ],
    otros: [
      {
        fecha: "2027-01-03",
        cuando: "Domingo 3 de enero, de 11:00 a 14:00",
        texto: "Visita del Paje Real en el Mercadillo Agrícola de La Esperanza.",
      },
    ],
    anterior: "En 2026 salió a la misma hora y desde el mismo lugar, y se celebró pese a la lluvia.",
    fuentes: [
      {
        nombre: "Ayuntamiento de El Rosario, 20/11/2026",
        url: "https://www.ayuntamientoelrosario.org/index.php/2026/11/20/el-rosario-despliega-la-programacion-navidena-con-actividades-para-todos-los-publicos-hasta-la-llegada-de-los-reyes-magos/",
      },
    ],
    web: "https://www.ayuntamientoelrosario.org/",
  },
  tegueste: {
    cabalgatas: [
      C({
        hora: "20:00",
        salida: "la calle El Casino",
        recorrido: "Hasta la plaza de San Marcos, donde se representa el Auto Sacramental de los Reyes",
      }),
    ],
    otros: [
      {
        fecha: "2027-01-04",
        cuando: "Lunes 4 de enero, de 18:00 a 19:00",
        texto: "Los Reyes recogen las cartas en la plaza Pedro Álvarez.",
      },
      {
        fecha: "2027-01-05",
        cuando: "Martes 5 de enero, 18:00",
        texto: "Auto Sacramental de los Reyes Magos en la parroquia de El Socorro.",
      },
    ],
    fuentes: [
      { nombre: "Ayuntamiento de Tegueste, programa de Navidad 2026", url: "https://www.tegueste.es/wp-content/uploads/2026/11/PROGRAMA-DE-NAVIDAD-2026_of-1.pdf" },
    ],
    web: "https://www.tegueste.es/",
  },

  // ---------- Norte ----------
  tacoronte: {
    cabalgatas: [
      C({
        hora: "18:00",
        salida: "la carretera General, en La Estación",
        recorrido: "Por el recorrido tradicional («Cabalgata de la Ilusión»)",
      }),
      C({ localidad: "Barrio de La Luz", fecha: "2027-01-06", hora: "07:00", recorrido: "Cabalgata del barrio, de 7:00 a 10:00" }),
    ],
    otros: [
      {
        fecha: "2027-01-05",
        cuando: "Martes 5 de enero, de 11:00 a 13:00",
        texto: "Gran recibimiento de los Reyes Magos en la plaza del Cristo, con hinchables y música.",
      },
    ],
    anterior: "En 2026 la cabalgata estaba prevista a las 18:00 en La Estación, pero se suspendió por la lluvia.",
    fuentes: [{ nombre: "Ayuntamiento de Tacoronte, programa de Navidad y Reyes 2026-2027", url: "https://www.tacoronte.es/eventos/programa-de-navidad-reyes-2026-2027-tacoronte/" }],
    web: "https://www.tacoronte.es/",
  },
  "el-sauzal": {
    cabalgatas: [
      C({
        hora: "19:00",
        salida: "el barrio de El Calvario",
        recorrido:
          "Hasta la plaza del Príncipe («Gran Cabalgata Mágica»). Hay un tramo libre de ruidos en la ronda Sauzalito y un tramo reservado a personas con movilidad reducida en la avenida Inmaculada Concepción",
      }),
    ],
    otros: [
      {
        fecha: "2027-01-05",
        cuando: "Martes 5 de enero, desde las 15:00",
        texto: "Caravana de los Reyes por todos los barrios, saliendo de la plaza del Príncipe.",
      },
    ],
    anterior: "En 2026 se suspendió la cabalgata por la lluvia y los Reyes fueron recibidos en el teatro; la caravana sí recorrió los barrios.",
    fuentes: [{ nombre: "Ayuntamiento de El Sauzal, Caravana y Gran Cabalgata Mágica de Reyes 2027", url: "https://www.elsauzal.es/actividad/caravana-y-gran-cabalgata-magica-de-reyes-2027/" }],
    web: "https://www.elsauzal.es/",
  },
  "la-matanza-de-acentejo": {
    cabalgatas: [],
    otros: [
      {
        fecha: "2027-01-02",
        cuando: "Sábado 2 de enero, de 10:00 a 13:00",
        texto: "Visita del Paje Real en la plaza de El Salvador.",
      },
    ],
    nota: "El programa de Navidad del Ayuntamiento solo recoge, por ahora, la visita del Paje Real del 2 de enero.",
    fuentes: [{ nombre: "Ayuntamiento de La Matanza, programa navideño 2026-2027", url: "https://www.matanceros.es/noticias/2026/programa-navideno-2026-2027/" }],
    web: "https://www.matanceros.es/",
  },
  "la-victoria-de-acentejo": {
    cabalgatas: [C({ hora: "19:00", salida: "la calle Salazar", recorrido: "Hasta el parque El Pinar («gran cabalgata anunciadora»)" })],
    anterior: "En 2026 la cabalgata se sustituyó por una recepción en el pabellón de deportes por la lluvia.",
    fuentes: [
      {
        nombre: "Ayuntamiento de La Victoria de Acentejo, 03/12/2026",
        url: "https://www.lavictoriadeacentejo.es/musica-talleres-y-actividades-para-toda-la-familia-protagonizan-la-navidad-con-alma-propia-de-la-victoria-de-acentejo/",
      },
    ],
    web: "https://www.lavictoriadeacentejo.es/",
  },
  "santa-ursula": {
    cabalgatas: [
      C({
        salida: "el campo de fútbol Argelio Tabares",
        recorrido: "Por el itinerario habitual, con recibimiento en el exterior del Ayuntamiento y la 101 Brass Band",
      }),
    ],
    nota: "La hora de salida aún no se ha publicado.",
    anterior: "En 2026 la cabalgata se suspendió por la lluvia y los Reyes fueron recibidos en el pabellón Fernando Luis.",
    fuentes: [
      {
        nombre: "El Periódico de Icod y Daute, 04/12/2026",
        url: "https://www.elperiodicodeycodendaute.es/santa-ursula-se-prepara-para-vivir-una-navidad-llena-de-tradicion-y-actividades-para-toda-la-familia/",
      },
    ],
    web: "https://www.santaursula.es/",
  },
  "la-orotava": {
    cabalgatas: [C({ salida: "el parque cultural Doña Chana", recorrido: "Por las calles de la Villa hasta la plaza del Ayuntamiento" })],
    otros: [
      {
        fecha: "2027-01-04",
        cuando: "Lunes 4 de enero, de 17:00 a 21:00",
        texto: "Gran Roscón de Reyes solidario en la avenida Emilio Luque.",
      },
    ],
    nota: "El Ayuntamiento aún no ha publicado la hora de salida.",
    anterior: "En 2026 estaba prevista a las 20:00 desde el parque Doña Chana, pero acabó suspendida por el mal tiempo.",
    fuentes: [
      {
        nombre: "Ayuntamiento de La Orotava, 27/11/2026",
        url: "https://www.laorotava.es/es/noticias/la-orotava-inaugura-la-navidad-con-un-amplio-programa-de-actividades-para-todos-los",
      },
    ],
    web: "https://www.laorotava.es/es/agenda",
  },
  "puerto-de-la-cruz": {
    cabalgatas: [
      C({
        hora: "19:30",
        salida: "el castillo de San Felipe, tras el recibimiento de las 19:00",
        recorrido:
          "Luis Lavaggi, Blas Pérez González, José María del Campo Llarena, San Felipe, plaza del Charco, La Marina y Santo Domingo, hasta la plaza de la Iglesia",
      }),
    ],
    otros: [
      {
        fecha: "2027-01-05",
        cuando: "Martes 5 de enero, 11:30",
        texto: "Recibimiento de los Reyes en la iglesia de Nuestra Señora de la Peña de Francia.",
      },
      {
        fecha: "2027-01-05",
        cuando: "Martes 5 de enero, 21:30",
        texto: "Despedida de los Reyes, entrega de la llave mágica y espectáculo piromusical.",
      },
    ],
    anterior: "En 2026 la cabalgata, prevista a las 19:30, se suspendió por la lluvia y los Reyes fueron recibidos en el pabellón.",
    fuentes: [{ nombre: "Ayuntamiento del Puerto de la Cruz, Navidad 2026", url: "https://www.puertodelacruz.es/navidad-2026/" }],
    web: "https://www.puertodelacruz.es/navidad-2026/",
  },
  "los-realejos": {
    cabalgatas: [
      C({
        hora: "19:00",
        salida: "la calle Reyes Católicos, en Realejo Alto",
        recorrido:
          "Hacia San Agustín, Realejo Bajo y Tigaiga; al final, Adoración de los Reyes al Niño Jesús en la plaza de la Hispanidad",
      }),
    ],
    otros: [
      {
        fecha: "2026-12-26",
        cuando: "Del 26 de diciembre al 2 de enero",
        texto: "El Embajador de los Reyes Magos visita los barrios para recoger las cartas, con talleres y cuentacuentos.",
      },
      {
        fecha: "2027-01-05",
        cuando: "Martes 5 de enero, 17:00",
        texto: "Recepción oficial de los Reyes en la plaza de La Cruz Santa.",
      },
    ],
    nota: "El Ayuntamiento da la hora de salida como aproximada («en torno a las 19:00»).",
    anterior: "En 2026 la lluvia obligó a cambiar el recorrido, que salió a las 18:15 desde la calle Reyes Católicos.",
    fuentes: [{ nombre: "Ayuntamiento de Los Realejos, programa de Navidad 2026-2027", url: "https://losrealejos.es/programa-navidad-2026-2027/" }],
    web: "https://losrealejos.es/programa-navidad-2026-2027/",
  },
  "san-juan-de-la-rambla": {
    cabalgatas: [C({ hora: "18:00", recorrido: "Por el recorrido de costumbre, con recepción de los Reyes" })],
    anterior: "En 2026 la cabalgata se suspendió por la lluvia y los Reyes fueron recibidos en el pabellón municipal.",
    fuentes: [
      {
        nombre: "Ayuntamiento de San Juan de la Rambla, programa «Una Villa de Navidad» 2026",
        url: "https://www.sanjuandelarambla.es/wp-content/uploads/2026/12/Programacion-Una-Villa-de-Navidad-2026.jpg",
      },
    ],
    web: "https://www.sanjuandelarambla.es/areas-municipales/area-de-fiestas/una-villa-de-navidad/",
  },
  "la-guancha": {
    cabalgatas: [
      C({
        hora: "19:00",
        salida: "la calle Los Pinos",
        recorrido: "Por Natero, Doctor Fleming, El Vínculo, la avenida Hipólito Sinforiano y La Alhóndiga",
      }),
    ],
    otros: [
      {
        fecha: "2026-12-26",
        cuando: "Del 26 de diciembre al 3 de enero, de 11:00 a 14:00",
        texto: "El Paje de los Reyes visita las plazas de los barrios (El Farrobo, Las Cucharas, Santo Domingo, Santa Catalina y Venezuela), con talleres.",
      },
    ],
    fuentes: [
      { nombre: "Ayuntamiento de La Guancha, programa de Navidad 2026", url: "https://www.laguancha.es/wp-content/uploads/2026/12/libreto-programacion-navidad-la-guancha-2026.pdf" },
    ],
    web: "https://www.laguancha.es/",
  },
  "icod-de-los-vinos": {
    cabalgatas: [],
    anterior: "En 2026 la cabalgata se suspendió por la lluvia y los Reyes fueron recibidos en el pabellón de La Centinela.",
    fuentes: [],
    web: "https://icoddelosvinos.es/",
  },
  garachico: {
    cabalgatas: [
      C({
        hora: "18:30",
        salida: "Las Cruces",
        recorrido:
          "Por las calles del casco, con la representación de la llegada de los Reyes a Belén; a las 19:30, recibimiento en la ermita de Nuestra Señora de los Reyes y reparto de regalos",
      }),
    ],
    otros: [
      {
        fecha: "2026-12-26",
        cuando: "Sábado 26 de diciembre, 19:00",
        texto: "Recogida de cartas por el embajador de los Reyes en la plaza de la Libertad.",
      },
    ],
    nota: "Hay transporte gratuito desde los barrios de medianías, con inscripción previa.",
    anterior: "En 2026, por el mal tiempo, salió a las 19:00 desde el muelle viejo con un recorrido reducido.",
    fuentes: [{ nombre: "Ayuntamiento de Garachico, programa de Navidad 2026", url: "https://www.garachico.es/wp-content/uploads/2026/12/PROGRAMA-Navidad-Garachico-2026-WEB.pdf" }],
    web: "https://www.garachico.es/?news=navidad-y-reyes-2026-2027",
  },
  "el-tanque": {
    cabalgatas: [
      C({ hora: "17:00", salida: "el colegio Miguel de Cervantes", recorrido: "Hasta la plaza del Santísimo Cristo del Calvario" }),
    ],
    otros: [
      {
        fecha: "2027-01-04",
        cuando: "Lunes 4 de enero, de 10:00 a 13:00",
        texto: "Recogida de cartas por el Paje en la plaza de El Tanque.",
      },
    ],
    anterior: "En 2026 la lluvia obligó a celebrar los actos dentro de la parroquia del Santísimo Cristo del Calvario.",
    fuentes: [{ nombre: "Ayuntamiento de El Tanque, programa de Navidad 2026", url: "https://www.eltanque.es/wp-content/uploads/2026/12/navidad-4-1024x724.jpg" }],
    web: "https://www.eltanque.es/",
  },
  "los-silos": {
    cabalgatas: [
      C({ localidad: "Los Silos", hora: "20:00" }),
      C({ localidad: "La Caleta de Interián", hora: "20:00", salida: "el campo de fútbol de La Caleta", recorrido: "Por las calles del barrio, con la representación de la llegada de los Reyes a Belén" }),
    ],
    otros: [
      {
        fecha: "2027-01-05",
        cuando: "Martes 5 de enero, 17:45",
        texto: "Los Reyes llegan a Los Silos en helicóptero y reciben la llave mágica del municipio.",
      },
    ],
    nota: "El recorrido de la cabalgata de Los Silos aún no se ha publicado.",
    anterior: "En 2026 la cabalgata de Los Silos también salió a las 20:00.",
    fuentes: [
      {
        nombre: "El Periódico de Icod y Daute, 11/12/2026",
        url: "https://www.elperiodicodeycodendaute.es/los-silos-presenta-una-programacion-de-navidad-con-mas-de-tres-semanas-de-actividades-para-disfrutar-en-familia/",
      },
      { nombre: "Ayuntamiento de Garachico, programa de Navidad 2026 (La Caleta de Interián)", url: "https://www.garachico.es/wp-content/uploads/2026/12/PROGRAMA-Navidad-Garachico-2026-WEB.pdf" },
    ],
    web: "https://www.lossilos.es/",
  },
  "buenavista-del-norte": {
    cabalgatas: [],
    anterior: "En 2026 estaba prevista a las 18:30, pero se suspendió por la lluvia y los Reyes fueron recibidos en la iglesia.",
    fuentes: [],
    web: "https://www.buenavistadelnorte.es/",
  },

  // ---------- Este ----------
  candelaria: {
    cabalgatas: [
      C({
        hora: "19:00",
        tipo: "recepcion",
        salida: "el recinto junto al Ayuntamiento",
        recorrido:
          "No hay desfile: durante la mañana y la tarde los Reyes recorren Barranco Hondo, Igueste, Araya, Las Cuevecitas, Malpaís, Playa La Viuda, Punta Larga y Las Caletillas, y a las 19:00 llegan al recinto junto al Ayuntamiento para saludar a los niños",
      }),
    ],
    otros: [
      {
        fecha: "2027-01-05",
        cuando: "Martes 5 de enero, 18:00",
        texto: "Estreno del musical «Cuando la estrella tocó el mar» en el recinto junto al Ayuntamiento, antes de la llegada de los Reyes.",
      },
    ],
    nota: "Hay diez buzones reales repartidos por el municipio para dejar las cartas.",
    anterior: "En 2026 el formato fue el mismo: recorrido por los barrios y llegada a las 19:00 al Ayuntamiento.",
    fuentes: [{ nombre: "Ayuntamiento de Candelaria, programa de Navidad 2026", url: "https://www.candelaria.es/wp-content/uploads/programa_navidad_2026.pdf" }],
    web: "https://www.candelaria.es/",
  },
  arafo: {
    cabalgatas: [],
    anterior: "En 2026 la cabalgata se suspendió por la lluvia y los Reyes fueron recibidos a las 19:00 en el auditorio Juan Carlos I.",
    fuentes: [],
    web: "https://www.arafo.es/",
  },
  guimar: {
    cabalgatas: [
      C({
        localidad: "Güímar casco",
        hora: "16:00",
        salida: "el campo de Tasagaya, donde a esa hora se recibe a los Reyes; la cabalgata sale después",
        recorrido:
          "Después del recibimiento, cabalgata por la avenida Santa Cruz hasta la parroquia de San Pedro Apóstol. Hay una zona sin ruidos en la calle Canarias",
      }),
      C({ localidad: "Agache", hora: "18:00", recorrido: "Cabalgata por los barrios de Agache, de 18:00 a 21:30" }),
    ],
    otros: [
      {
        fecha: "2026-12-26",
        cuando: "Sábado 26 de diciembre, 16:30",
        texto: "Cabalgata de los Pajes Reales en Fátima, desde la urbanización Francisco Afonso Carrillo hasta la plaza; recogen las cartas.",
      },
      {
        fecha: "2026-12-27",
        cuando: "Domingo 27 de diciembre, de 17:00 a 22:00",
        texto: "Cabalgata de los Pajes Reales y recogida de cartas en el Puertito de Güímar.",
      },
    ],
    nota: "La hora de las 16:00 es la del recibimiento en el campo de Tasagaya; el programa no da una hora aparte para la salida de la cabalgata.",
    fuentes: [
      {
        nombre: "Ayuntamiento de Güímar, programa de Navidad 2026",
        url: "https://guimar.es/sites/default/files/2026-11/WEB%20TRI%CC%81PTICO%20Programa%20Navidad%20Gu%CC%88i%CC%81mar%202026%20HORIZONTAL.pdf",
      },
    ],
    web: "https://www.guimar.es/programa-navidad-2026",
  },
  fasnia: {
    cabalgatas: [],
    anterior: "En 2026 recorrió el casco a las 18:15 y llegó a la plaza de la Constitución a las 18:30.",
    fuentes: [],
    web: "https://www.fasnia.com/",
  },

  // ---------- Sur ----------
  arico: {
    cabalgatas: [C({ localidad: "Villa de Arico" })],
    nota: "Habrá también visita de los Pajes Reales. La hora y el recorrido aún no se han publicado.",
    anterior: "En 2026 empezó a las 17:00.",
    fuentes: [
      {
        nombre: "Con Fernando Álvarez, 11/12/2026",
        url: "https://www.confernandoalvarezlasnoticias.com/post/la-navidad-llega-a-arico-con-una-programaci%C3%B3n-llena-de-ilusi%C3%B3n",
      },
    ],
    web: "https://www.ayuntamientodearico.com/",
  },
  "granadilla-de-abona": {
    cabalgatas: [
      C({
        localidad: "Granadilla casco",
        hora: "17:30",
        salida: "la iglesia de San Antonio de Padua, tras la recepción de los Reyes a las 17:00",
        recorrido:
          "Calles del casco hasta el pabellón municipal de deportes Los Hinojeros, donde se entrega la Llave Mágica y se recogen las cartas",
      }),
    ],
    otros: [
      {
        fecha: "2027-01-05",
        cuando: "Martes 5 de enero, 17:00",
        texto: "Recepción de los Reyes Magos en la iglesia de San Antonio de Padua.",
      },
    ],
    nota: "Antes del 5 de enero, los pajes de los Reyes visitan todos los núcleos del municipio para recoger cartas («Barrios con Magia»).",
    anterior: "En 2026 la cabalgata también empezó a las 17:30.",
    fuentes: [
      {
        nombre: "Sol del Sur, 03/12/2026",
        url: "https://www.soldelsurtenerife.com/granadilla/granadilla-abona-donde-tradicion-hace-navidad-ofrece-amplia-programacion-disfrutar-familia-que-dinamizara-todos-nucleos/20261203105109112356.html",
      },
    ],
    web: "https://www.granadilladeabona.org/",
  },
  "san-miguel-de-abona": {
    cabalgatas: [
      C({
        localidad: "San Miguel casco",
        recorrido: "Calles del casco hasta el polideportivo Óscar González, donde los Reyes recogen las cartas",
      }),
    ],
    nota: "El Ayuntamiento aún no ha publicado la hora.",
    anterior: "En 2026 estaba prevista a las 18:00 desde la plaza de la Iglesia, pero se suspendió por la lluvia y los Reyes fueron recibidos en el terrero de lucha.",
    fuentes: [
      {
        nombre: "Ayuntamiento de San Miguel de Abona, 04/12/2026",
        url: "https://www.sanmigueldeabona.es/2026/12/04/el-ayuntamiento-de-san-miguel-de-abona-programa-mas-de-un-mes-de-actividades-para-celebrar-la-navidad/",
      },
    ],
    web: "https://www.sanmigueldeabona.es/eventos/",
  },
  arona: {
    cabalgatas: [],
    nota: "El programa de Navidad del Ayuntamiento todavía no incluye los actos de Reyes.",
    anterior:
      "En 2026 los Reyes fueron recibidos a las 12:00 en Arona casco, y la cabalgata salió a las 18:30 de la avenida Juan Carlos I, en Los Cristianos, hasta la plaza del Pescador.",
    fuentes: [],
    web: "https://www.arona.org/Agenda/ctl/Grupo/mid/429?id=1898",
  },
  vilaflor: {
    cabalgatas: [],
    fuentes: [],
    web: "https://vilaflordechasna.es/todos-los-eventos",
  },
  adeje: {
    cabalgatas: [
      C({
        hora: "19:00",
        salida: "la calle Grande de Adeje",
        recorrido: "Por la calle Grande, con personajes infantiles del cine y la televisión",
      }),
    ],
    otros: [
      {
        fecha: "2027-01-05",
        cuando: "Martes 5 de enero, 17:30",
        texto: "Los Reyes llegan en helicóptero al campo municipal de fútbol de Adeje. Entradas en Tomaticket.",
      },
    ],
    anterior: "En 2026 la cabalgata salió también a las 19:00 por la calle Grande, y los Reyes llegaron en helicóptero.",
    fuentes: [{ nombre: "Ayuntamiento de Adeje, programa de Navidad 2026", url: "https://www.adeje.es/navidad/programa-de-actos/26177-programa-de-navidad-2026" }],
    web: "https://www.adeje.es/navidad",
  },

  // ---------- Oeste ----------
  "guia-de-isora": {
    cabalgatas: [
      C({
        localidad: "Chío",
        hora: "18:00",
        tipo: "recepcion",
        salida: "la plaza de Chío",
        recorrido: "Cabalgata y recepción de los Reyes en la plaza, donde los niños entregan sus cartas",
      }),
      C({
        localidad: "Guía casco",
        hora: "19:00",
        salida: "la calle del Campo",
        recorrido: "Hasta la plaza, donde los Reyes recogen las cartas. Con carrozas, bandas, zancudos y malabares",
      }),
    ],
    nota: "Antes del 5 de enero, los Pajes Reales visitan por la mañana las plazas de muchos barrios del municipio; el día de cada uno está en el programa de Navidad.",
    anterior: "En 2026 la cabalgata de Guía también salió a las 19:00 desde la calle del Campo.",
    fuentes: [
      {
        nombre: "Ayuntamiento de Guía de Isora, programa de Navidad 2026",
        url: "https://visitguiadeisora.es/wp-content/uploads/2026/12/PROGRAMA-NAVIDAD-GUIA-ISORA_compressed-1.pdf",
      },
    ],
    web: "https://www.guiadeisora.org/corp/",
  },
  "santiago-del-teide": {
    cabalgatas: [C({})],
    nota: "El Ayuntamiento ha anunciado la Gran Cabalgata de Reyes del 5 de enero, pero aún no la hora ni el recorrido.",
    fuentes: [
      { nombre: "Ayuntamiento de Santiago del Teide, 19/11/2026", url: "https://www.santiagodelteide.es/el-alcalde-presenta-la-campana-de-navidad-2026-2027/" },
    ],
    web: "https://www.santiagodelteide.es/eventos",
  },
};

export type EstadoReyes = "confirmado" | "sin-hora" | "pendiente";

export function estadoReyes(slug: string): EstadoReyes {
  const r = REYES[slug];
  if (!r || r.cabalgatas.length === 0) return "pendiente";
  return r.cabalgatas.some((c) => c.hora) ? "confirmado" : "sin-hora";
}

/** Municipalities with a published time get their own page. */
export function municipiosConPaginaReyes(): string[] {
  return MUNICIPIOS.filter((m) => estadoReyes(m.slug) === "confirmado").map((m) => m.slug);
}

/** All sources, without repeats. */
export function fuenteReyesTodas(): Fuente[] {
  const vistas = new Set<string>();
  return MUNICIPIOS.flatMap((m) => REYES[m.slug]?.fuentes ?? []).filter((f) => !vistas.has(f.url) && vistas.add(f.url));
}

/** Every event before or on the night of the Reyes, sorted by date. */
export function agendaReyes(): (Acto & { slug: string })[] {
  return MUNICIPIOS.flatMap((m) => (REYES[m.slug]?.otros ?? []).map((a) => ({ ...a, slug: m.slug }))).sort((a, b) =>
    a.fecha.localeCompare(b.fecha),
  );
}
