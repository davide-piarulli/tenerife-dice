import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarioFestivos, ListaEscapadas, ProximoFestivo, TablaFestivos } from "@/components/Festivos";
import { SITE } from "@/lib/constants";
import {
  ANIO,
  AVISOS_LOCALES,
  FESTIVOS_LOCALES,
  FUENTES,
  RUTA_FESTIVOS,
  diasFestivos,
  escapadas,
  fechaCorta,
  fechaLarga,
  festivosDe,
  hoyCanarias,
  rutaFestivosMunicipio,
} from "@/lib/festivos";
import { RUTA_CALENDARIO_ESCOLAR } from "@/lib/calendario-escolar";
import { RUTA_APERTURA, aperturaMunicipioTxt } from "@/lib/apertura-comercial";
import { rutaMunicipioGasolineras } from "@/lib/gasolineras";
import { MUNICIPIOS, getMunicipiosConPagina, nombreCorto } from "@/lib/municipios";

// One page per municipality of Tenerife (all 31).

export const dynamicParams = false;

const OG_IMAGE = `${SITE.url}${RUTA_FESTIVOS}opengraph-image`;

export function generateStaticParams() {
  return MUNICIPIOS.map((m) => ({ municipio: m.slug }));
}

function localesTxt(slug: string, larga = false) {
  const [a, b] = FESTIVOS_LOCALES[slug];
  const f = larga ? fechaLarga : fechaCorta;
  return `el ${f(a.fecha)} (${a.nombre}) y el ${f(b.fecha)} (${b.nombre})`;
}

export async function generateMetadata({ params }: { params: Promise<{ municipio: string }> }): Promise<Metadata> {
  const { municipio } = await params;
  const m = MUNICIPIOS.find((x) => x.slug === municipio);
  if (!m) return {};
  const nombre = nombreCorto(m.slug);
  const title = `Festivos ${ANIO} en ${nombre}: calendario laboral y fiestas locales`;
  const description = `Calendario laboral ${ANIO} de ${nombre} (Tenerife): fiestas locales ${localesTxt(m.slug)}, los 12 festivos de toda la isla y los puentes del año, según el BOC.`;
  const url = rutaFestivosMunicipio(m.slug);
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url: `${SITE.url}${url}`, images: [{ url: OG_IMAGE, width: 1200, height: 630 }] },
  };
}

export default async function FestivosMunicipioPage({ params }: { params: Promise<{ municipio: string }> }) {
  const { municipio: slug } = await params;
  const m = MUNICIPIOS.find((x) => x.slug === slug);
  if (!m) notFound();
  const nombre = nombreCorto(slug);
  const hoy = hoyCanarias();

  const festivos = festivosDe(slug);
  const total = diasFestivos(festivos);
  const coinciden = festivos.filter((f) => f.tipo === "local" && festivos.some((g) => g !== f && g.fecha === f.fecha));
  const aviso = AVISOS_LOCALES[slug];
  const vecinos = MUNICIPIOS.filter((x) => x.zona === m.zona && x.slug !== slug);
  const conNoticias = (await getMunicipiosConPagina()).some(({ m: x }) => x.slug === slug);

  const FAQ = [
    {
      q: `¿Cuáles son las fiestas locales de ${nombre} en ${ANIO}?`,
      a: `Las fiestas locales de ${nombre} en ${ANIO} son ${localesTxt(slug, true)}, según el Boletín Oficial de Canarias.`,
    },
    {
      q: `¿Cuántos festivos hay en ${nombre} en ${ANIO}?`,
      a:
        total === festivos.length
          ? `${total}: los 12 festivos de toda Tenerife y las 2 fiestas locales del municipio.`
          : `${total} días distintos: los 12 festivos de toda Tenerife y 2 fiestas locales, pero una de ellas coincide con un festivo común.`,
    },
    {
      q: `¿Abren las tiendas y supermercados en los festivos de ${nombre}?`,
      a: aperturaMunicipioTxt(slug, nombre),
    },
  ];

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Servicios", item: `${SITE.url}/servicios/` },
        { "@type": "ListItem", position: 2, name: `Festivos ${ANIO}`, item: `${SITE.url}${RUTA_FESTIVOS}` },
        { "@type": "ListItem", position: 3, name: nombre, item: `${SITE.url}${rutaFestivosMunicipio(slug)}` },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    },
  ];

  return (
    <article className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <nav className="text-sm text-muted">
        <Link href={RUTA_FESTIVOS} className="hover:text-ocean">
          Festivos {ANIO} en Tenerife
        </Link>{" "}
        · {m.zona}
      </nav>
      <h1 className="mt-1 font-display text-3xl font-bold leading-tight text-volcanic sm:text-4xl">
        Festivos {ANIO} en {nombre}
      </h1>
      <p className="mt-3 text-lg text-ink/75">
        {nombre} tiene en {ANIO} {total} días festivos: los 12 de toda Tenerife y sus dos fiestas locales,{" "}
        <strong>{localesTxt(slug, true)}</strong>.
        {coinciden.map((f) => (
          <span key={f.fecha}>
            {" "}
            La fiesta local del {fechaCorta(f.fecha)} coincide con un festivo de toda la isla, así que ese día no suma un
            descanso más.
          </span>
        ))}
      </p>
      <p className="mt-2 text-sm text-muted">
        Fuente: Boletín Oficial de Canarias,{" "}
        <a href={FUENTES.orden.url} target="_blank" rel="noopener noreferrer" className="underline hover:text-ocean">
          fiestas locales de {ANIO}
        </a>{" "}
        y{" "}
        <a href={FUENTES.decreto.url} target="_blank" rel="noopener noreferrer" className="underline hover:text-ocean">
          calendario de Canarias
        </a>
        .
      </p>

      {aviso && <p className="mt-6 rounded-xl bg-amber-50 p-4 text-amber-900 ring-1 ring-amber-200">{aviso}</p>}

      <div className="mt-8 max-w-md">
        <ProximoFestivo festivos={festivos} hoy={hoy} donde={nombre} />
      </div>

      <section className="mt-10">
        <h2 className="font-display text-2xl font-bold text-volcanic">
          Calendario laboral {ANIO} de {nombre}
        </h2>
        <div className="mt-4">
          <TablaFestivos festivos={festivos} hoy={hoy} />
        </div>
      </section>

      <section className="mt-12">
        <h2 className="font-display text-2xl font-bold text-volcanic">Puentes en {nombre} en {ANIO}</h2>
        <div className="mt-4">
          <ListaEscapadas escapadas={escapadas(festivos)} hoy={hoy} />
        </div>
      </section>

      <section className="mt-12">
        <h2 className="font-display text-2xl font-bold text-volcanic">Calendario {ANIO} de {nombre}</h2>
        <div className="mt-4">
          <CalendarioFestivos festivos={festivos} />
        </div>
      </section>

      <section className="mt-12">
        <h2 className="font-display text-2xl font-bold text-volcanic">Fiestas locales cerca: {m.zona.toLowerCase()}</h2>
        <p className="mt-1 text-sm text-muted">
          Si trabajas en otro municipio, tu fiesta local es la del municipio donde está tu centro de trabajo.
        </p>
        <ul className="mt-4 space-y-1.5 text-sm">
          {vecinos.map((v) => (
            <li key={v.slug} className="border-b border-black/5 pb-1.5">
              <Link href={rutaFestivosMunicipio(v.slug)} className="font-medium text-ocean hover:underline">
                {nombreCorto(v.slug)}
              </Link>
              <span className="text-muted">: {FESTIVOS_LOCALES[v.slug].map((f) => `${fechaCorta(f.fecha)} (${f.nombre})`).join(" · ")}</span>
            </li>
          ))}
        </ul>
      </section>

      <div className="prose-article mt-12">
        <h2>Preguntas frecuentes</h2>
        {FAQ.map((f) => (
          <div key={f.q}>
            <h3>{f.q}</h3>
            <p>{f.a}</p>
          </div>
        ))}
        <p>
          Si tienes hijos en el colegio, mira también el{" "}
          <Link href={RUTA_CALENDARIO_ESCOLAR}>calendario escolar 2026-2027</Link>, con las vacaciones y los días sin clase.
        </p>
        <p>
          Los domingos y festivos en que pueden abrir los supermercados de toda la isla están en{" "}
          <Link href={RUTA_APERTURA}>supermercados abiertos en festivos</Link>.
        </p>
        <p>
          También en {nombre}: <Link href={rutaMunicipioGasolineras(slug)}>gasolineras más baratas hoy</Link>
          {conNoticias && (
            <>
              {" "}
              y <Link href={`/municipio/${slug}/`}>últimas noticias</Link>
            </>
          )}
          .
        </p>
      </div>

      <p className="mt-6 text-sm">
        <Link href={RUTA_FESTIVOS} className="font-semibold text-ocean hover:underline">
          Ver los festivos de todos los municipios de Tenerife →
        </Link>
      </p>
    </article>
  );
}
