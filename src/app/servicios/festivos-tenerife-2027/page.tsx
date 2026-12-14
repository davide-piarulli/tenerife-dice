import type { Metadata } from "next";
import Link from "next/link";
import { ArticleCard } from "@/components/ArticleCard";
import { CalendarioFestivos, ListaEscapadas, ProximoFestivo, TablaFestivos } from "@/components/Festivos";
import { SITE } from "@/lib/constants";
import {
  ANIO,
  AVISOS_LOCALES,
  FESTIVOS_COMUNES,
  FESTIVOS_LOCALES,
  FUENTES,
  escapadas,
  fechaCorta,
  fechaLarga,
  hoyCanarias,
  rutaFestivosMunicipio,
} from "@/lib/festivos";
import { MUNICIPIOS, ZONAS, nombreCorto } from "@/lib/municipios";
import { RUTA_CALENDARIO_ESCOLAR } from "@/lib/calendario-escolar";
import { getArticulosRelacionados, getServicio } from "@/lib/servicios";

const servicio = getServicio("festivos-tenerife-2027")!;
const path = `/servicios/${servicio.slug}/`;

export const metadata: Metadata = {
  title: servicio.title,
  description: servicio.description,
  alternates: { canonical: path },
  openGraph: { title: servicio.title, description: servicio.description, url: `${SITE.url}${path}` },
};

/** Municipalities whose local holiday is Carnival Tuesday, by date. */
function carnavalPorFecha() {
  const porFecha = new Map<string, string[]>();
  for (const m of MUNICIPIOS) {
    const f = FESTIVOS_LOCALES[m.slug]?.find((x) => /carnaval/i.test(x.nombre));
    if (f) porFecha.set(f.fecha, [...(porFecha.get(f.fecha) ?? []), m.slug]);
  }
  return [...porFecha.entries()].sort(([a], [b]) => a.localeCompare(b));
}

function lista(slugs: string[]) {
  const nombres = slugs.map(nombreCorto);
  return nombres.length > 1 ? `${nombres.slice(0, -1).join(", ")} y ${nombres.at(-1)}` : nombres[0];
}

export default async function FestivosPage() {
  const hoy = hoyCanarias();
  const noticias = await getArticulosRelacionados(/\bfestivos?\b|calendario laboral|fiestas? locales?/i, 4);
  const carnaval = carnavalPorFecha();
  const puentes = escapadas(FESTIVOS_COMUNES);

  const FAQ = [
    {
      q: `¿Cuántos festivos hay en Tenerife en ${ANIO}?`,
      a: `Cada municipio tiene 14 días festivos: 11 para toda Canarias, el 2 de febrero (Virgen de la Candelaria) para toda la isla de Tenerife y 2 fiestas locales que elige cada ayuntamiento. Las fiestas locales cambian de un municipio a otro.`,
    },
    {
      q: `¿Es festivo el Día de Canarias en ${ANIO}?`,
      a: `No como día laborable: el 30 de mayo de ${ANIO} cae en domingo y el calendario del Gobierno de Canarias no lo traslada al lunes, así que no figura entre los festivos laborales del año.`,
    },
    {
      q: "¿Qué pasa con el 15 de agosto?",
      a: `La Asunción de la Virgen cae en domingo en ${ANIO}, así que el descanso pasa al lunes 16 de agosto en toda Canarias.`,
    },
    {
      q: "¿El 2 de febrero es festivo en toda Tenerife?",
      a: "Sí. La Virgen de la Candelaria es la fiesta de la isla y es festivo en los 31 municipios. En 2027 cae en martes, así que pidiendo libre el lunes 1 de febrero hay puente de cuatro días.",
    },
    {
      q: "¿Por qué el Martes de Carnaval no es festivo el mismo día en todos los municipios?",
      a: `Santa Cruz retrasó su carnaval de 2027 dos semanas, así que su Martes de Carnaval es el 23 de febrero y no el 9, la fecha que marca el calendario. ${carnaval
        .map(([fecha, slugs]) => `El ${fechaCorta(fecha)} es festivo en ${lista(slugs)}`)
        .join(". ")}.`,
    },
    {
      q: "Si vivo en un municipio y trabajo en otro, ¿qué fiesta local tengo?",
      a: "Las fiestas locales se aplican según el municipio donde está tu centro de trabajo, no donde vives. Si trabajas en Santa Cruz y vives en La Laguna, tus festivos locales son los de Santa Cruz.",
    },
  ];

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    },
  ];

  return (
    <article className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <p className="text-sm font-semibold uppercase tracking-wide text-ocean">Servicio</p>
      <h1 className="mt-1 font-display text-3xl font-bold leading-tight text-volcanic sm:text-4xl">
        Festivos {ANIO} en Tenerife: calendario laboral y fiestas locales
      </h1>
      <p className="mt-3 text-lg text-ink/75">
        En {ANIO} cada municipio de Tenerife tiene 14 días festivos: los 12 comunes a toda la isla y 2 fiestas locales. Busca
        el tuyo para ver su calendario completo y sus puentes.
      </p>
      <p className="mt-2 text-sm text-muted">
        Fuente: Boletín Oficial de Canarias,{" "}
        <a href={FUENTES.decreto.url} target="_blank" rel="noopener noreferrer" className="underline hover:text-ocean">
          calendario de Canarias
        </a>{" "}
        y{" "}
        <a href={FUENTES.orden.url} target="_blank" rel="noopener noreferrer" className="underline hover:text-ocean">
          fiestas locales de {ANIO}
        </a>
        .
      </p>

      <div className="mt-8 max-w-md">
        <ProximoFestivo festivos={FESTIVOS_COMUNES} hoy={hoy} donde="toda Tenerife" />
      </div>

      <nav aria-label="Municipios" className="mt-10">
        <h2 className="font-display text-2xl font-bold text-volcanic">Fiestas locales {ANIO} por municipio</h2>
        <p className="mt-1 text-sm text-muted">Pulsa tu municipio para ver sus 14 festivos, el calendario del año y los puentes.</p>
        <div className="mt-4 grid gap-6 sm:grid-cols-2">
          {ZONAS.map((zona) => (
            <div key={zona}>
              <h3 className="font-semibold text-volcanic">{zona}</h3>
              <ul className="mt-2 space-y-1.5 text-sm">
                {MUNICIPIOS.filter((m) => m.zona === zona).map((m) => {
                  const locales = FESTIVOS_LOCALES[m.slug];
                  return (
                    <li key={m.slug} className="border-b border-black/5 pb-1.5">
                      <Link href={rutaFestivosMunicipio(m.slug)} className="font-medium text-ocean hover:underline">
                        {m.nombre}
                      </Link>
                      <span className="block text-muted">{locales.map((f) => `${fechaCorta(f.fecha)} (${f.nombre})`).join(" · ")}</span>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </nav>

      <section className="mt-12">
        <h2 className="font-display text-2xl font-bold text-volcanic">Festivos en toda Tenerife</h2>
        <p className="mt-1 text-sm text-muted">Los 12 días que son festivos en los 31 municipios. A estos se suman las 2 fiestas locales.</p>
        <div className="mt-4">
          <TablaFestivos festivos={FESTIVOS_COMUNES} hoy={hoy} />
        </div>
      </section>

      <section className="mt-12">
        <h2 className="font-display text-2xl font-bold text-volcanic">Puentes y fines de semana largos en {ANIO}</h2>
        <p className="mt-1 text-sm text-muted">
          Con los festivos de toda la isla. Las fiestas locales añaden más: los verás en la página de tu municipio.
        </p>
        <div className="mt-4">
          <ListaEscapadas escapadas={puentes} hoy={hoy} />
        </div>
      </section>

      <section className="mt-12">
        <h2 className="font-display text-2xl font-bold text-volcanic">Calendario {ANIO}</h2>
        <div className="mt-4">
          <CalendarioFestivos festivos={FESTIVOS_COMUNES} />
        </div>
      </section>

      <div className="prose-article mt-12">
        <h2>Martes de Carnaval: ¿9 o 23 de febrero?</h2>
        <ul>
          {carnaval.map(([fecha, slugs]) => (
            <li key={fecha}>
              <strong>{fechaLarga(fecha)}</strong>: {lista(slugs)}.
            </li>
          ))}
        </ul>
        {Object.values(AVISOS_LOCALES).map((t) => (
          <p key={t}>{t}</p>
        ))}
        <p>
          El resto de municipios no tiene el Martes de Carnaval como festivo. Las fechas de las galas y el Coso están en la{" "}
          <Link href="/servicios/carnaval-santa-cruz-tenerife-2027/">guía del Carnaval de Santa Cruz 2027</Link>.
        </p>

        <p>
          Las vacaciones de los colegios y los días sin clase están en el{" "}
          <Link href={RUTA_CALENDARIO_ESCOLAR}>calendario escolar 2026-2027</Link>.
        </p>

        <h2>Preguntas frecuentes</h2>
        {FAQ.map((f) => (
          <div key={f.q}>
            <h3>{f.q}</h3>
            <p>{f.a}</p>
          </div>
        ))}

        <p className="text-sm">
          Fuentes: {FUENTES.decreto.nombre}; {FUENTES.orden.nombre}, con la modificación de la{" "}
          {FUENTES.modificacion.nombre.replace(/^Orden/, "orden")}, que no afecta a Tenerife. Si un ayuntamiento cambia una
          fecha, la válida es la que publique el Boletín Oficial de Canarias.
        </p>
      </div>

      {noticias.length > 0 && (
        <section className="mt-12">
          <h2 className="font-display text-2xl font-bold text-volcanic">Noticias sobre festivos</h2>
          <div className="mt-4 grid gap-6 sm:grid-cols-2">
            {noticias.map((n) => (
              <ArticleCard key={n.slug} article={n} />
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
