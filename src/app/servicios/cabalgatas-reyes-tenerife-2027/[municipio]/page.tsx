import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SITE } from "@/lib/constants";
import {
  NOCHE_DE_REYES,
  REYES,
  RUTA_CABALGATAS,
  municipiosConPaginaReyes,
  rutaCabalgataMunicipio,
  salidaTxt,
  type Cabalgata,
} from "@/lib/cabalgatas";
import { fechaLarga, rutaFestivosMunicipio } from "@/lib/festivos";
import { MUNICIPIOS, nombreCorto } from "@/lib/municipios";

// One page per municipality that has published the time of its cabalgata.

export const dynamicParams = false;

const OG_IMAGE = `${SITE.url}${RUTA_CABALGATAS}opengraph-image`;

export function generateStaticParams() {
  return municipiosConPaginaReyes().map((municipio) => ({ municipio }));
}

const mayus = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** "el martes 5 de enero a las 19:00, desde la calle Grande de Adeje" */
function resumen(c: Cabalgata) {
  const partes = [`el ${fechaLarga(c.fecha)}`];
  if (c.hora) partes.push(`a las ${c.hora}`);
  let t = partes.join(" ");
  if (c.salida) t += `, ${salidaTxt(c)}`;
  return t;
}

function principal(slug: string) {
  return REYES[slug].cabalgatas.find((c) => c.hora && c.fecha === NOCHE_DE_REYES) ?? REYES[slug].cabalgatas[0];
}

export async function generateMetadata({ params }: { params: Promise<{ municipio: string }> }): Promise<Metadata> {
  const { municipio } = await params;
  if (!REYES[municipio]) return {};
  const nombre = nombreCorto(municipio);
  const c = principal(municipio);
  const title = `Cabalgata de Reyes 2027 en ${nombre}: horario y recorrido`;
  const description = `La ${c.tipo === "recepcion" ? "llegada de los Reyes Magos" : "Cabalgata de Reyes"} de ${nombre} es ${resumen(c)}. Recorrido, otros actos de Reyes y qué hacer si llueve, según el programa del Ayuntamiento.`;
  const url = rutaCabalgataMunicipio(municipio);
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url: `${SITE.url}${url}`, images: [{ url: OG_IMAGE, width: 1200, height: 630 }] },
  };
}

export default async function CabalgataMunicipioPage({ params }: { params: Promise<{ municipio: string }> }) {
  const { municipio: slug } = await params;
  const m = MUNICIPIOS.find((x) => x.slug === slug);
  const r = REYES[slug];
  if (!m || !r) notFound();
  const nombre = nombreCorto(slug);
  const c = principal(slug);
  const conPagina = new Set(municipiosConPaginaReyes());
  const vecinos = MUNICIPIOS.filter((x) => x.zona === m.zona && x.slug !== slug && conPagina.has(x.slug));
  const otros = [...(r.otros ?? [])].sort((a, b) => a.fecha.localeCompare(b.fecha));
  const varias = r.cabalgatas.length > 1;

  const FAQ = [
    {
      q: `¿A qué hora es la Cabalgata de Reyes 2027 en ${nombre}?`,
      a: varias
        ? `${nombre} tiene ${r.cabalgatas.length} cabalgatas: ${r.cabalgatas
            .map((x) => `${x.localidad ?? nombre}, ${resumen(x)}`)
            .join("; ")}.`
        : `${mayus(resumen(c))}.${c.recorrido ? ` Recorrido: ${c.recorrido}.` : ""}`,
    },
    {
      q: `¿Es festivo el 6 de enero en ${nombre}?`,
      a: "Sí. El miércoles 6 de enero de 2027, día de Reyes, es festivo en toda Canarias. El 5 de enero es laborable.",
    },
  ];

  const lugar = (x: Cabalgata) => [x.localidad, nombre].filter(Boolean).join(", ");
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Servicios", item: `${SITE.url}/servicios/` },
        { "@type": "ListItem", position: 2, name: "Cabalgatas de Reyes 2027", item: `${SITE.url}${RUTA_CABALGATAS}` },
        { "@type": "ListItem", position: 3, name: nombre, item: `${SITE.url}${rutaCabalgataMunicipio(slug)}` },
      ],
    },
    ...r.cabalgatas
      .filter((x) => x.hora)
      .map((x) => ({
        "@context": "https://schema.org",
        "@type": "Event",
        name: `${x.tipo === "recepcion" ? "Llegada de los Reyes Magos" : "Cabalgata de Reyes"} 2027 en ${lugar(x)}`,
        startDate: `${x.fecha}T${x.hora}:00+00:00`,
        eventStatus: "https://schema.org/EventScheduled",
        eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
        isAccessibleForFree: true,
        description: x.recorrido,
        location: {
          "@type": "Place",
          name: x.salida ? mayus(x.salida) : lugar(x),
          address: { "@type": "PostalAddress", addressLocality: nombre, addressRegion: "Santa Cruz de Tenerife", addressCountry: "ES" },
        },
        organizer: { "@type": "Organization", name: `Ayuntamiento de ${nombre}`, url: r.web },
      })),
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    },
  ];

  return (
    <article className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <nav className="text-sm text-muted">
        <Link href={RUTA_CABALGATAS} className="hover:text-ocean">
          Cabalgatas de Reyes 2027 en Tenerife
        </Link>{" "}
        · {m.zona}
      </nav>
      <h1 className="mt-1 font-display text-3xl font-bold leading-tight text-volcanic sm:text-4xl">
        Cabalgata de Reyes 2027 en {nombre}
      </h1>
      <p className="mt-3 text-lg text-ink/75">
        {varias ? (
          <>
            {nombre} recibe a los Reyes Magos con {r.cabalgatas.length} cabalgatas. La principal es{" "}
            <strong>{resumen(c)}</strong>.
          </>
        ) : (
          <>
            La {c.tipo === "recepcion" ? "llegada de los Reyes Magos" : "Cabalgata de Reyes"} de {nombre} es{" "}
            <strong>{resumen(c)}</strong>.
          </>
        )}
      </p>

      <div className="mt-8 space-y-4">
        {r.cabalgatas.map((x, i) => (
          <div key={i} className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5">
            <p className="text-sm font-semibold uppercase tracking-wide text-muted">
              {x.tipo === "recepcion" ? "Llegada de los Reyes" : "Cabalgata"}
              {x.localidad ? ` · ${x.localidad}` : ""}
            </p>
            <p className="mt-1 font-display text-2xl font-bold text-volcanic">
              {mayus(fechaLarga(x.fecha))}
              {x.hora ? `, ${x.hora}` : ""}
            </p>
            {!x.hora && <p className="mt-1 text-sm text-amber-700">Hora por confirmar</p>}
            {x.salida && (
              <p className="mt-2 text-ink/85">
                <span className="font-semibold">{x.tipo === "recepcion" ? "Lugar" : "Salida"}:</span> {mayus(x.salida)}
              </p>
            )}
            {x.recorrido && (
              <p className="mt-1 text-ink/85">
                <span className="font-semibold">Recorrido:</span> {x.recorrido}.
              </p>
            )}
          </div>
        ))}
      </div>

      {otros.length > 0 && (
        <section className="mt-10">
          <h2 className="font-display text-2xl font-bold text-volcanic">Otros actos de Reyes en {nombre}</h2>
          <ul className="mt-3 space-y-3">
            {otros.map((a) => (
              <li key={a.cuando + a.texto} className="rounded-xl bg-white p-4 shadow-sm ring-1 ring-black/5">
                <p className="font-semibold text-volcanic">{a.cuando}</p>
                <p className="text-ink/85">{a.texto}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="prose-article mt-10">
        {(r.nota || r.anterior) && <h2>A tener en cuenta</h2>}
        {r.nota && <p>{r.nota}</p>}
        {r.anterior && <p>{r.anterior}</p>}
        <p>
          Si el tiempo amenaza, el Ayuntamiento puede cambiar el recorrido o trasladar la recepción a un pabellón el
          mismo día: revisa los <Link href="/servicios/avisos-aemet-tenerife/">avisos de la AEMET</Link> y la{" "}
          <a href={r.web} target="_blank" rel="noopener noreferrer">
            web del Ayuntamiento de {nombre}
          </a>{" "}
          esa tarde. Consulta también los <Link href={rutaFestivosMunicipio(slug)}>festivos 2027 en {nombre}</Link>.
        </p>

        <h2>Preguntas frecuentes</h2>
        {FAQ.map((f) => (
          <div key={f.q}>
            <h3>{f.q}</h3>
            <p>{f.a}</p>
          </div>
        ))}
      </div>

      <section className="mt-10">
        <h2 className="font-display text-xl font-bold text-volcanic">Cabalgatas cerca de {nombre}</h2>
        <p className="mt-2 text-ink/85">
          {vecinos.map((v, i) => (
            <span key={v.slug}>
              {i > 0 && " · "}
              <Link href={rutaCabalgataMunicipio(v.slug)} className="underline decoration-ocean/40 hover:text-ocean">
                {nombreCorto(v.slug)}
              </Link>
            </span>
          ))}
          {vecinos.length > 0 && " · "}
          <Link href={RUTA_CABALGATAS} className="font-semibold underline decoration-ocean/40 hover:text-ocean">
            Todos los municipios
          </Link>
        </p>
      </section>

      <section className="mt-10 text-sm text-muted">
        <h2 className="font-display text-lg font-bold text-volcanic">Fuentes</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          {r.fuentes.map((f) => (
            <li key={f.url}>
              <a href={f.url} target="_blank" rel="noopener noreferrer" className="underline hover:text-ocean">
                {f.nombre}
              </a>
            </li>
          ))}
        </ul>
        <p className="mt-2">Revisado el 15 de diciembre de 2026.</p>
      </section>
    </article>
  );
}
