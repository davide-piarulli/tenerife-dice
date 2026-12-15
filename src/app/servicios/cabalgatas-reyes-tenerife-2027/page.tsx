import type { Metadata } from "next";
import Link from "next/link";
import { ArticleCard } from "@/components/ArticleCard";
import { SITE } from "@/lib/constants";
import {
  NOCHE_DE_REYES,
  REYES,
  agendaReyes,
  estadoReyes,
  fuenteReyesTodas,
  municipiosConPaginaReyes,
  rutaCabalgataMunicipio,
  salidaTxt,
  type Cabalgata,
} from "@/lib/cabalgatas";
import { RUTA_APERTURA } from "@/lib/apertura-comercial";
import { RUTA_CALENDARIO_ESCOLAR } from "@/lib/calendario-escolar";
import { RUTA_FESTIVOS, diasHasta, fechaLarga, hoyCanarias } from "@/lib/festivos";
import { MUNICIPIOS, ZONAS, nombreCorto } from "@/lib/municipios";
import { getArticulosRelacionados, getServicio } from "@/lib/servicios";

const servicio = getServicio("cabalgatas-reyes-tenerife-2027")!;
const path = `/servicios/${servicio.slug}/`;

export const metadata: Metadata = {
  title: servicio.title,
  description: servicio.description,
  alternates: { canonical: path },
  openGraph: { title: servicio.title, description: servicio.description, url: `${SITE.url}${path}` },
};

const REVISADO = "15 de diciembre de 2026";

const mayus = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

function horaTxt(c: Cabalgata) {
  const dia = c.fecha !== NOCHE_DE_REYES ? `${fechaLarga(c.fecha).replace(/^./, (x) => x.toUpperCase())}, ` : "";
  if (!c.hora) return `${dia}hora por confirmar`.replace(/^h/, "H");
  return `${dia}${c.hora}${c.tipo === "recepcion" ? " (recepción)" : ""}`;
}

const ESTADO = {
  confirmado: { txt: "Confirmada", cls: "bg-emerald-100 text-emerald-800" },
  "sin-hora": { txt: "Sin hora aún", cls: "bg-amber-100 text-amber-800" },
  pendiente: { txt: "Pendiente", cls: "bg-slate-100 text-slate-700" },
} as const;

export default async function CabalgatasPage() {
  const hoy = hoyCanarias();
  const faltan = diasHasta(NOCHE_DE_REYES, hoy);
  const conPagina = new Set(municipiosConPaginaReyes());
  const confirmados = MUNICIPIOS.filter((m) => estadoReyes(m.slug) === "confirmado").length;
  const proximos = agendaReyes()
    .filter((a) => a.fecha >= hoy)
    .slice(0, 4);
  const noticias = await getArticulosRelacionados(/cabalgatas? de reyes|reyes magos|campamento real|pajes? reales?/i, 4);

  const hoyCabalgatas = MUNICIPIOS.flatMap((m) =>
    (REYES[m.slug]?.cabalgatas ?? []).filter((c) => c.hora && c.fecha === hoy).map((c) => ({ ...c, slug: m.slug })),
  ).sort((a, b) => (a.hora ?? "").localeCompare(b.hora ?? ""));

  const FAQ = [
    {
      q: "¿A qué hora es la Cabalgata de Reyes 2027 en Santa Cruz de Tenerife?",
      a: "El martes 5 de enero a las 19:00, desde la avenida de Bélgica, por la Rambla, Ramón y Cajal, Méndez Núñez, El Pilar, Villalba Hervás y La Marina hasta la plaza de La Candelaria. Antes, a las 17:00, hay un espectáculo de recibimiento de los Reyes en el estadio Heliodoro Rodríguez López.",
    },
    {
      q: "¿A qué hora es la Cabalgata de Reyes en La Laguna?",
      a: "El martes 5 de enero a las 18:30, desde la calle Santo Domingo, por Obispo Rey Redondo, Hermanos Marrero, Herradores y Heraclio Sánchez. Por la mañana, a las 10:00, los Reyes llegan al Ayuntamiento. Es la cabalgata más antigua de Canarias.",
    },
    {
      q: "¿Es festivo el 5 de enero en Tenerife?",
      a: "No. El 5 de enero de 2027 es martes y día laborable; el festivo es el miércoles 6 de enero, día de Reyes. Los colegios siguen de vacaciones de Navidad hasta el viernes 8 de enero.",
    },
    {
      q: "¿Qué pasa con la cabalgata si llueve?",
      a: "Cada ayuntamiento decide el mismo día. En 2026 la lluvia obligó a suspender varias cabalgatas, como las de Tacoronte, El Sauzal, Santa Úrsula, La Victoria, Arafo o San Miguel de Abona, y los Reyes fueron recibidos en pabellones, teatros o auditorios. Consulta los avisos de la AEMET y las redes de tu ayuntamiento esa tarde.",
    },
    {
      q: "¿Abren las tiendas el día de Reyes?",
      a: "El 6 de enero de 2027 no es día de apertura autorizada: los grandes supermercados cierran, salvo en las zonas turísticas. El 5 de enero es laborable y abren con normalidad.",
    },
  ];

  const eventos = MUNICIPIOS.flatMap((m) =>
    (REYES[m.slug]?.cabalgatas ?? [])
      .filter((c) => c.hora)
      .map((c) => {
        const lugar = [c.localidad, nombreCorto(m.slug)].filter(Boolean).join(", ");
        return {
          "@type": "Event",
          name: `${c.tipo === "recepcion" ? "Llegada de los Reyes Magos" : "Cabalgata de Reyes"} 2027 en ${lugar}`,
          startDate: `${c.fecha}T${c.hora}:00+00:00`,
          eventStatus: "https://schema.org/EventScheduled",
          eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
          isAccessibleForFree: true,
          location: {
            "@type": "Place",
            name: c.salida ? mayus(c.salida) : lugar,
            address: { "@type": "PostalAddress", addressLocality: nombreCorto(m.slug), addressRegion: "Santa Cruz de Tenerife", addressCountry: "ES" },
          },
          organizer: { "@type": "Organization", name: `Ayuntamiento de ${nombreCorto(m.slug)}`, url: REYES[m.slug].web },
        };
      }),
  );

  const jsonLd = [
    { "@context": "https://schema.org", "@type": "ItemList", name: "Cabalgatas de Reyes 2027 en Tenerife", itemListElement: eventos.map((e, i) => ({ "@type": "ListItem", position: i + 1, item: e })) },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    },
  ];

  const fuentes = fuenteReyesTodas();

  return (
    <article className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <p className="text-sm font-semibold uppercase tracking-wide text-ocean">Servicio</p>
      <h1 className="mt-1 font-display text-3xl font-bold leading-tight text-volcanic sm:text-4xl">
        Cabalgatas de Reyes 2027 en Tenerife: horarios y recorridos
      </h1>
      <p className="mt-3 text-lg text-ink/75">
        A qué hora y por dónde pasan los Reyes Magos el <strong>martes 5 de enero de 2027</strong> en cada municipio de
        Tenerife, y qué actos hay antes: pajes, campamentos y recogida de cartas.
      </p>
      <p className="mt-2 text-sm text-muted">
        Datos de los programas de Navidad de cada ayuntamiento, revisados el {REVISADO}. Donde todavía no hay horario
        oficial lo indicamos, y actualizamos la página a medida que se publican.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5">
          {faltan > 0 && (
            <>
              <p className="text-sm font-semibold uppercase tracking-wide text-muted">Noche de Reyes</p>
              <p className="mt-1 font-display text-2xl font-bold text-volcanic">Martes 5 de enero</p>
              <p className="mt-2 text-sm font-semibold text-ocean">{faltan === 1 ? "Mañana" : `Faltan ${faltan} días`}</p>
              <p className="mt-2 text-sm text-muted">
                {confirmados} de los 31 municipios han publicado ya la hora de su cabalgata.
              </p>
            </>
          )}
          {faltan === 0 && (
            <>
              <p className="text-sm font-semibold uppercase tracking-wide text-muted">Hoy es la noche de Reyes</p>
              <ul className="mt-2 space-y-1 text-ink/85">
                {hoyCabalgatas.slice(0, 6).map((c) => (
                  <li key={`${c.slug}-${c.localidad ?? ""}`}>
                    <strong>{c.hora}</strong> · {[c.localidad, nombreCorto(c.slug)].filter(Boolean).join(", ")}
                  </li>
                ))}
              </ul>
            </>
          )}
          {faltan < 0 && (
            <>
              <p className="text-sm font-semibold uppercase tracking-wide text-muted">Reyes 2027</p>
              <p className="mt-1 font-display text-2xl font-bold text-volcanic">Las cabalgatas ya se celebraron</p>
              <p className="mt-1 text-ink/85">Esta página recoge cómo fueron los horarios y recorridos de 2027.</p>
            </>
          )}
        </div>
        {proximos.length > 0 && (
          <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5">
            <p className="text-sm font-semibold uppercase tracking-wide text-muted">Próximos actos de Reyes</p>
            <ul className="mt-2 space-y-2 text-sm text-ink/85">
              {proximos.map((a) => (
                <li key={`${a.slug}-${a.cuando}`}>
                  <span className="font-semibold text-volcanic">{a.cuando}</span> · {nombreCorto(a.slug)}
                  <br />
                  {a.texto}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <section className="mt-10">
        <h2 className="font-display text-2xl font-bold text-volcanic">Horario de la cabalgata en cada municipio</h2>
        <p className="mt-1 text-sm text-muted">
          Todas son el martes 5 de enero salvo que se indique otra fecha. Pulsa en el municipio para ver el detalle.
        </p>
        {ZONAS.map((zona) => (
          <div key={zona} className="mt-6">
            <h3 className="font-display text-lg font-bold text-volcanic">{zona}</h3>
            <div className="mt-2 overflow-x-auto rounded-2xl bg-white shadow-sm ring-1 ring-black/5">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-black/10 text-xs uppercase tracking-wide text-muted">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Municipio</th>
                    <th className="px-4 py-3 font-semibold">Hora</th>
                    <th className="px-4 py-3 font-semibold">Salida y recorrido</th>
                    <th className="px-4 py-3 font-semibold">Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {MUNICIPIOS.filter((m) => m.zona === zona).map((m) => {
                    const r = REYES[m.slug];
                    const estado = estadoReyes(m.slug);
                    const nombre = nombreCorto(m.slug);
                    return (
                      <tr key={m.slug} className="border-b border-black/5 align-top last:border-0">
                        <td className="whitespace-nowrap px-4 py-3 font-medium text-volcanic">
                          {conPagina.has(m.slug) ? (
                            <Link href={rutaCabalgataMunicipio(m.slug)} className="underline decoration-ocean/40 hover:text-ocean">
                              {nombre}
                            </Link>
                          ) : (
                            nombre
                          )}
                        </td>
                        {r && r.cabalgatas.length > 0 ? (
                          <>
                            <td className="px-4 py-3 text-ink/85">
                              {r.cabalgatas.map((c, i) => (
                                <p key={i} className={i ? "mt-2" : ""}>
                                  {c.localidad && r.cabalgatas.length > 1 && <span className="text-muted">{c.localidad}: </span>}
                                  <span className="whitespace-nowrap font-semibold">{horaTxt(c)}</span>
                                </p>
                              ))}
                            </td>
                            <td className="px-4 py-3 text-ink/80">
                              {r.cabalgatas.map((c, i) => (
                                <p key={i} className={i ? "mt-2" : ""}>
                                  {c.salida && <>{mayus(salidaTxt(c))}. </>}
                                  {c.recorrido ?? (!c.salida ? "Recorrido por confirmar." : "")}
                                </p>
                              ))}
                            </td>
                          </>
                        ) : (
                          <td colSpan={2} className="px-4 py-3 text-ink/70">
                            Sin programa publicado.{" "}
                            {r?.anterior && <span className="text-muted">{r.anterior} </span>}
                            {r?.web && (
                              <a href={r.web} target="_blank" rel="noopener noreferrer" className="underline hover:text-ocean">
                                Web del Ayuntamiento
                              </a>
                            )}
                          </td>
                        )}
                        <td className="whitespace-nowrap px-4 py-3">
                          <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${ESTADO[estado].cls}`}>
                            {ESTADO[estado].txt}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </section>

      <div className="prose-article mt-10">
        <h2>Antes del 5 de enero: pajes, campamentos y cartas</h2>
        <p>
          Muchos municipios reparten los actos de Reyes por las semanas anteriores. En La Laguna, el Campamento Real vuelve
          al parque de La Vega hasta el 4 de enero; en Güímar y Guía de Isora, los Pajes Reales recorren los barrios para
          recoger las cartas; en Candelaria hay diez buzones reales repartidos por el municipio, y en Santa Cruz se estrena
          este año una Cabalgata de Papá Noel el 22 de diciembre. El detalle de cada municipio está en su página.
        </p>

        <h2>Tráfico, guaguas y tranvía</h2>
        <p>
          En los recorridos se corta el tráfico y se prohíbe aparcar desde varias horas antes; los ayuntamientos publican
          los cortes en los días previos. En Santa Cruz y La Laguna lo más cómodo es ir en tranvía o en guagua. Consulta
          también el{" "}
          <Link href="/servicios/estado-carreteras-tenerife/">estado de las carreteras</Link> antes de salir.
        </p>

        <h2>Si llueve</h2>
        <p>
          El 5 de enero de 2026 la lluvia obligó a suspender muchas cabalgatas del norte y del sur, y los Reyes fueron
          recibidos en pabellones y teatros. Si el tiempo amenaza, mira los{" "}
          <Link href="/servicios/avisos-aemet-tenerife/">avisos de la AEMET</Link> y las redes de tu ayuntamiento esa misma
          tarde.
        </p>

        <h2>Después de Reyes</h2>
        <p>
          El 6 de enero es festivo en toda Canarias (consulta los <Link href={RUTA_FESTIVOS}>festivos 2027</Link>) y ese día
          cierran los grandes supermercados fuera de las zonas turísticas (más en{" "}
          <Link href={RUTA_APERTURA}>supermercados abiertos en festivos</Link>). Los colegios vuelven a clase el lunes 11 de
          enero, según el <Link href={RUTA_CALENDARIO_ESCOLAR}>calendario escolar</Link>. Para el resto de planes navideños,
          mira la <Link href="/servicios/navidad-tenerife-2026/">guía de la Navidad en Tenerife</Link>.
        </p>

        <h2>Preguntas frecuentes</h2>
        {FAQ.map((f) => (
          <div key={f.q}>
            <h3>{f.q}</h3>
            <p>{f.a}</p>
          </div>
        ))}
      </div>

      <section className="mt-10 text-sm text-muted">
        <h2 className="font-display text-lg font-bold text-volcanic">Fuentes</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          {fuentes.map((f) => (
            <li key={f.url}>
              <a href={f.url} target="_blank" rel="noopener noreferrer" className="underline hover:text-ocean">
                {f.nombre}
              </a>
            </li>
          ))}
        </ul>
      </section>

      {noticias.length > 0 && (
        <section className="mt-12">
          <h2 className="font-display text-2xl font-bold text-volcanic">Últimas noticias sobre Reyes</h2>
          <div className="mt-4 grid gap-6 sm:grid-cols-2">
            {noticias.map((a) => (
              <ArticleCard key={a.slug} article={a} />
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
