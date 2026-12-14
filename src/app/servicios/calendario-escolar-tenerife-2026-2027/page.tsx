import type { Metadata } from "next";
import Link from "next/link";
import { ArticleCard } from "@/components/ArticleCard";
import { CalendarioFestivos } from "@/components/Festivos";
import { SITE } from "@/lib/constants";
import {
  ETAPAS,
  FUENTES_ESCOLAR,
  OTRAS_FECHAS,
  PERIODOS,
  diasSinClase,
  localesLectivos,
  proximoPeriodo,
} from "@/lib/calendario-escolar";
import { RUTA_FESTIVOS, diasHasta, fechaCorta, fechaLarga, hoyCanarias, rutaFestivosMunicipio } from "@/lib/festivos";
import { MUNICIPIOS, ZONAS } from "@/lib/municipios";
import { getArticulosRelacionados, getServicio } from "@/lib/servicios";

const servicio = getServicio("calendario-escolar-tenerife-2026-2027")!;
const path = `/servicios/${servicio.slug}/`;

export const metadata: Metadata = {
  title: servicio.title,
  description: servicio.description,
  alternates: { canonical: path },
  openGraph: { title: servicio.title, description: servicio.description, url: `${SITE.url}${path}` },
};

const MESES_CURSO = [
  { anio: 2026, mes: 11 },
  ...[0, 1, 2, 3, 4, 5].map((mes) => ({ anio: 2027, mes })),
];

const mayus = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

function rango(desde: string, hasta: string) {
  return desde === hasta ? fechaLarga(desde) : `del ${fechaLarga(desde)} al ${fechaLarga(hasta)}`;
}

export default async function CalendarioEscolarPage() {
  const hoy = hoyCanarias();
  const proximo = proximoPeriodo(hoy);
  const noticias = await getArticulosRelacionados(
    /calendario escolar|vacaciones escolares|curso escolar|vuelta al cole|d[ií]as? (no )?lectivos?|fin de curso/i,
    4,
  );

  const FAQ = [
    {
      q: "¿Cuándo son las vacaciones de Navidad 2026 en los colegios de Canarias?",
      a: "Del miércoles 23 de diciembre de 2026 al viernes 8 de enero de 2027, ambos incluidos. El último día de clase es el martes 22 de diciembre y se vuelve al colegio el lunes 11 de enero. La fecha se corrigió en abril de 2026: la primera versión decía del 22 de diciembre al 7 de enero.",
    },
    {
      q: "¿Cuándo es Semana Santa en el calendario escolar?",
      a: "Las vacaciones de Semana Santa van del lunes 22 al viernes 26 de marzo de 2027. Las clases vuelven el lunes 29 de marzo.",
    },
    {
      q: "¿Cuándo terminan las clases en junio de 2027?",
      a: "En Infantil, Primaria y ESO el último día de clase es el martes 22 de junio de 2027. En 1.º de Bachillerato, el 18 de junio, y en 2.º de Bachillerato, el 14 de mayo.",
    },
    {
      q: "¿Hay clase el 2 de febrero en Tenerife?",
      a: "No. El 2 de febrero, Virgen de la Candelaria, es festivo en toda la isla. En 2027 cae en martes; el lunes 1 de febrero hay clase salvo que tu colegio lo haya elegido como día de libre disposición.",
    },
    {
      q: "¿Hay clase en Carnaval?",
      a: "Depende del municipio y del colegio. Si el Martes de Carnaval es fiesta local en tu municipio, ese día no hay clase. Además, muchos colegios usan sus días de libre disposición en Carnaval: consulta el calendario de tu centro.",
    },
    {
      q: "¿Qué son los días de libre disposición?",
      a: "Cada colegio o instituto puede fijar hasta cuatro días sin clase más, aprobados por su consejo escolar. No son iguales en todos los centros: están en el calendario que el centro entrega a las familias y expone durante todo el curso.",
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
        Calendario escolar 2026-2027 en Tenerife
      </h1>
      <p className="mt-3 text-lg text-ink/75">
        Vacaciones de Navidad y Semana Santa, festivos sin clase y fin de curso en los colegios e institutos de Tenerife, con
        las fechas oficiales del Gobierno de Canarias.
      </p>
      <p className="mt-2 text-sm text-muted">
        Fuente:{" "}
        <a href={FUENTES_ESCOLAR.resolucion.url} target="_blank" rel="noopener noreferrer" className="underline hover:text-ocean">
          calendario escolar en el Boletín Oficial de Canarias
        </a>{" "}
        y su{" "}
        <a href={FUENTES_ESCOLAR.correccion.url} target="_blank" rel="noopener noreferrer" className="underline hover:text-ocean">
          corrección de las vacaciones de Navidad
        </a>
        .
      </p>

      {proximo && (
        <div className="mt-8 max-w-xl rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5">
          <p className="text-sm font-semibold uppercase tracking-wide text-muted">
            {proximo.desde <= hoy ? "Ahora" : "Próximo"}
            {proximo.tipo === "fin" ? "" : " sin clase"}
          </p>
          <p className="mt-1 font-display text-2xl font-bold text-volcanic">{proximo.nombre}</p>
          <p className="mt-1 text-ink/85">{mayus(rango(proximo.desde, proximo.hasta))}</p>
          {proximo.vuelta && <p className="mt-1 text-ink/85">Vuelta a clase: {fechaLarga(proximo.vuelta)}.</p>}
          {proximo.desde > hoy && (
            <p className="mt-2 text-sm font-semibold text-ocean">
              {diasHasta(proximo.desde, hoy) === 1 ? "Mañana" : `Dentro de ${diasHasta(proximo.desde, hoy)} días`}
            </p>
          )}
        </div>
      )}

      <section className="mt-10">
        <h2 className="font-display text-2xl font-bold text-volcanic">Días sin clase en toda Tenerife</h2>
        <ul className="mt-4 space-y-2">
          {PERIODOS.map((p) => (
            <li
              key={p.desde + p.tipo}
              className={`rounded-xl bg-white p-4 shadow-sm ring-1 ring-black/5 ${p.hasta < hoy ? "opacity-50" : ""}`}
            >
              <p className="font-semibold text-volcanic">{p.nombre}</p>
              <p className="text-sm text-ink/80">
                {mayus(rango(p.desde, p.hasta))}
                {p.vuelta && <> · vuelta a clase el {fechaLarga(p.vuelta)}</>}
              </p>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-sm text-muted">
          A estos días se suman las dos fiestas locales de cada municipio y los días de libre disposición de cada colegio
          (abajo).
        </p>
      </section>

      <section className="mt-12">
        <h2 className="font-display text-2xl font-bold text-volcanic">Lo que queda de curso</h2>
        <div className="mt-4">
          <CalendarioFestivos festivos={diasSinClase()} meses={MESES_CURSO} />
        </div>
      </section>

      <section className="mt-12">
        <h2 className="font-display text-2xl font-bold text-volcanic">Inicio y fin de las clases por etapa</h2>
        <div className="mt-4 overflow-x-auto rounded-2xl bg-white shadow-sm ring-1 ring-black/5">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-black/10 text-xs uppercase tracking-wide text-muted">
              <tr>
                <th className="px-4 py-3 font-semibold">Etapa</th>
                <th className="px-4 py-3 font-semibold">Empezó</th>
                <th className="px-4 py-3 font-semibold">Termina</th>
              </tr>
            </thead>
            <tbody>
              {ETAPAS.map((e) => (
                <tr key={e.nombre} className="border-b border-black/5 last:border-0">
                  <td className="px-4 py-3">
                    <span className="font-medium text-volcanic">{e.nombre}</span>
                    {e.nota && <span className="block text-xs text-muted">{e.nota}</span>}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-ink/80">{fechaCorta(e.inicio)}</td>
                  <td className="whitespace-nowrap px-4 py-3 font-semibold text-volcanic">{fechaLarga(e.fin)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-12">
        <h2 className="font-display text-2xl font-bold text-volcanic">Sin clase por fiesta local</h2>
        <p className="mt-1 text-sm text-muted">
          Fiestas locales de 2027 que caen en día de clase, según el municipio donde está el colegio.
        </p>
        <div className="mt-4 grid gap-6 sm:grid-cols-2">
          {ZONAS.map((zona) => (
            <div key={zona}>
              <h3 className="font-semibold text-volcanic">{zona}</h3>
              <ul className="mt-2 space-y-1.5 text-sm">
                {MUNICIPIOS.filter((m) => m.zona === zona).map((m) => {
                  const dias = localesLectivos(m.slug);
                  return (
                    <li key={m.slug} className="border-b border-black/5 pb-1.5">
                      <Link href={rutaFestivosMunicipio(m.slug)} className="font-medium text-ocean hover:underline">
                        {m.nombre}
                      </Link>
                      <span className="block text-muted">
                        {dias.length
                          ? dias.map((f) => `${fechaLarga(f.fecha)} (${f.nombre})`).join(" · ")
                          : "Ninguna durante el curso"}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <div className="prose-article mt-12">
        <h2>Días de libre disposición</h2>
        <p>
          Además de los festivos, cada colegio e instituto puede tener <strong>hasta cuatro días sin clase</strong> que
          aprueba su consejo escolar. Muchos los ponen en Carnaval o junto a un festivo para hacer puente. Como cambian de un
          centro a otro, consulta el calendario de tu colegio: tiene que darlo a conocer a las familias y exponerlo durante
          todo el curso.
        </p>

        <h2>Otras fechas del curso</h2>
        <ul>
          {OTRAS_FECHAS.map((f) => (
            <li key={f.fecha}>{f.texto}</li>
          ))}
        </ul>

        <h2>Preguntas frecuentes</h2>
        {FAQ.map((f) => (
          <div key={f.q}>
            <h3>{f.q}</h3>
            <p>{f.a}</p>
          </div>
        ))}

        <p>
          Los festivos de 2027 de cada municipio, con los puentes del año, están en{" "}
          <Link href={RUTA_FESTIVOS}>festivos 2027 en Tenerife</Link>.
        </p>
        <p className="text-sm">
          Fuentes: {FUENTES_ESCOLAR.resolucion.nombre}, corregida por la {FUENTES_ESCOLAR.correccion.nombre.replace(/^R/, "r")};
          calendario de fiestas laborales y fiestas locales de 2027 del Boletín Oficial de Canarias. Más información en la{" "}
          <a href={FUENTES_ESCOLAR.consejeria.url} target="_blank" rel="noopener noreferrer">
            {FUENTES_ESCOLAR.consejeria.nombre}
          </a>
          .
        </p>
      </div>

      {noticias.length > 0 && (
        <section className="mt-12">
          <h2 className="font-display text-2xl font-bold text-volcanic">Noticias de educación</h2>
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
