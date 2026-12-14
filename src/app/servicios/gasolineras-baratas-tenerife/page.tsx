import type { Metadata } from "next";
import Link from "next/link";
import { ArticleCard } from "@/components/ArticleCard";
import { TablaGasolineras } from "@/components/TablaGasolineras";
import { SITE } from "@/lib/constants";
import { MUNICIPIOS, ZONAS } from "@/lib/municipios";
import {
  MINISTERIO,
  fechaTxt,
  getGasolineras,
  masBaratas,
  media,
  nombreCorto,
  precioTxt,
  rutaMunicipioGasolineras,
  type ClaveCombustible,
  type Gasolinera,
} from "@/lib/gasolineras";
import { getArticulosRelacionados, getServicio } from "@/lib/servicios";

const servicio = getServicio("gasolineras-baratas-tenerife")!;
const path = `/servicios/${servicio.slug}/`;

export const metadata: Metadata = {
  title: servicio.title,
  description: servicio.description,
  alternates: { canonical: path },
  openGraph: { title: servicio.title, description: servicio.description, url: `${SITE.url}${path}` },
};

const nombreMunicipio = nombreCorto;

function Resumen({ lista, clave, nombre }: { lista: Gasolinera[]; clave: ClaveCombustible; nombre: string }) {
  const [mejor] = masBaratas(lista, clave, 1);
  const m = media(lista, clave);
  if (!mejor || m === undefined) return null;
  const ahorro = (m - mejor.precios[clave]!) * 50;
  return (
    <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5">
      <p className="text-sm font-semibold uppercase tracking-wide text-muted">{nombre}, la más barata</p>
      <p className="mt-1 font-display text-3xl font-bold text-emerald-700 tabular-nums">
        {precioTxt(mejor.precios[clave])}
        <span className="text-base font-semibold text-muted">/litro</span>
      </p>
      <p className="mt-1 text-sm text-ink/80">
        {mejor.rotulo},{" "}
        <Link href={rutaMunicipioGasolineras(mejor.municipio)} className="underline hover:text-ocean">
          {nombreMunicipio(mejor.municipio)}
        </Link>
      </p>
      <p className="mt-3 text-sm text-muted">
        Media de la isla: <span className="tabular-nums">{precioTxt(m)}</span>.
        {ahorro >= 0.5 && (
          <>
            {" "}
            Llenar 50 litros aquí ahorra unos{" "}
            <strong className="text-volcanic">{ahorro.toLocaleString("es-ES", { maximumFractionDigits: 0 })} €</strong> frente a la
            media.
          </>
        )}
      </p>
    </div>
  );
}

export default async function GasolinerasPage() {
  const datos = await getGasolineras();
  const lista = datos?.gasolineras ?? [];
  const noticias = await getArticulosRelacionados(/gasolina|gasolinera|gasóleo|di[eé]sel|carburante|combustible/i, 4);

  const top95 = masBaratas(lista, "g95", 10);
  const topDiesel = masBaratas(lista, "diesel", 10);
  const [mejor95] = top95;
  const [mejorDiesel] = topDiesel;
  const precios95 = lista.map((g) => g.precios.g95).filter((p): p is number => p !== undefined);
  const diferencia95 = precios95.length ? Math.max(...precios95) - Math.min(...precios95) : 0;

  const FAQ = [
    {
      q: "¿Dónde está la gasolina más barata de Tenerife hoy?",
      a: mejor95
        ? `Según los últimos datos del Ministerio, la gasolina 95 más barata está en ${mejor95.rotulo} (${mejor95.direccion}, ${nombreMunicipio(mejor95.municipio)}), a ${precioTxt(mejor95.precios.g95)} el litro${mejorDiesel ? `, y el diésel más barato en ${mejorDiesel.rotulo} (${nombreMunicipio(mejorDiesel.municipio)}), a ${precioTxt(mejorDiesel.precios.diesel)}` : ""}. Los precios cambian a menudo, así que conviene comprobarlos en el surtidor.`
        : "Consulta la tabla de esta página: se actualiza varias veces al día con los precios que comunican las gasolineras al Ministerio.",
    },
    {
      q: "¿Cada cuánto se actualizan los precios?",
      a: "Las gasolineras están obligadas a comunicar al Ministerio cada cambio de precio. Esta página recoge esos datos varias veces al día, con la hora de la última actualización indicada arriba.",
    },
    {
      q: "¿Por qué la gasolina es más barata en Canarias que en la Península?",
      a: "Canarias tiene un régimen fiscal propio: el combustible no paga IVA ni el impuesto especial estatal sobre hidrocarburos, sino un impuesto autonómico sobre combustibles derivados del petróleo, más bajo. Por eso el litro suele costar bastante menos que en la Península.",
    },
    {
      q: "¿Qué diferencia hay entre gasolina 95 y 98?",
      a: "El número es el octanaje. La mayoría de coches funciona con gasolina 95; la 98 solo tiene sentido si el fabricante la recomienda para tu motor. En el diésel, el «premium» lleva aditivos que la mayoría de motores no necesita.",
    },
  ];

  const jsonLd = [
    ...(top95.length
      ? [
          {
            "@context": "https://schema.org",
            "@type": "ItemList",
            name: "Gasolineras más baratas de Tenerife hoy (gasolina 95)",
            itemListElement: top95.map((g, i) => ({
              "@type": "ListItem",
              position: i + 1,
              item: {
                "@type": "GasStation",
                name: g.rotulo,
                address: {
                  "@type": "PostalAddress",
                  streetAddress: g.direccion,
                  addressLocality: nombreMunicipio(g.municipio),
                  postalCode: g.cp,
                  addressRegion: "Santa Cruz de Tenerife",
                  addressCountry: "ES",
                },
                ...(g.lat && g.lng ? { geo: { "@type": "GeoCoordinates", latitude: g.lat, longitude: g.lng } } : {}),
              },
            })),
          },
        ]
      : []),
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
        Gasolineras más baratas en Tenerife hoy
      </h1>
      <p className="mt-3 text-lg text-ink/75">
        El precio de la gasolina y el diésel en las {lista.length || ""} gasolineras de la isla, ordenadas de la más barata a
        la más cara, y el detalle de cada municipio.
      </p>
      <p className="mt-2 text-sm text-muted">
        Datos oficiales del{" "}
        <a href={MINISTERIO.geoportal} target="_blank" rel="noopener noreferrer" className="underline hover:text-ocean">
          {MINISTERIO.nombre}
        </a>
        {datos?.fecha && <>, actualizados el {fechaTxt(datos.fecha)}</>}. El precio puede haber cambiado: compruébalo en el
        surtidor.
      </p>

      {!lista.length ? (
        <p className="mt-8 rounded-xl bg-amber-50 p-4 text-amber-900 ring-1 ring-amber-200">
          Ahora mismo no hemos podido cargar los precios del Ministerio. Puedes consultarlos en el{" "}
          <a href={MINISTERIO.geoportal} target="_blank" rel="noopener noreferrer" className="font-semibold underline">
            Geoportal de gasolineras
          </a>
          .
        </p>
      ) : (
        <>
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            <Resumen lista={lista} clave="g95" nombre="Gasolina 95" />
            <Resumen lista={lista} clave="diesel" nombre="Diésel" />
          </div>

          <nav aria-label="Municipios" className="mt-8">
            <h2 className="font-display text-2xl font-bold text-volcanic">Gasolineras por municipio</h2>
            <div className="mt-4 grid gap-6 sm:grid-cols-2">
              {ZONAS.map((zona) => {
                const munis = MUNICIPIOS.filter((m) => m.zona === zona);
                return (
                  <div key={zona}>
                    <h3 className="font-semibold text-volcanic">{zona}</h3>
                    <ul className="mt-2 space-y-1 text-sm">
                      {munis.map((m) => {
                        const suyas = lista.filter((g) => g.municipio === m.slug);
                        const [mejor] = masBaratas(suyas, "g95", 1);
                        return (
                          <li key={m.slug} className="flex justify-between gap-3 border-b border-black/5 pb-1">
                            <Link href={rutaMunicipioGasolineras(m.slug)} className="text-ocean hover:underline">
                              {m.nombre}
                            </Link>
                            <span className="text-muted tabular-nums">
                              {suyas.length} {suyas.length === 1 ? "gasolinera" : "gasolineras"}
                              {mejor && <> · desde {precioTxt(mejor.precios.g95)}</>}
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                );
              })}
            </div>
          </nav>

          <section className="mt-12">
            <h2 className="font-display text-2xl font-bold text-volcanic">Las 10 gasolineras más baratas: gasolina 95</h2>
            <div className="mt-4">
              <TablaGasolineras gasolineras={top95} conMunicipio />
            </div>
          </section>

          <section className="mt-12">
            <h2 className="font-display text-2xl font-bold text-volcanic">Las 10 gasolineras más baratas: diésel</h2>
            <div className="mt-4">
              <TablaGasolineras gasolineras={topDiesel} conMunicipio />
            </div>
          </section>
        </>
      )}

      <div className="prose-article mt-12">
        <h2>Cómo ahorrar al repostar en Tenerife</h2>
        <ul>
          <li>
            {diferencia95 >= 0.02 ? (
              <>
                Hoy, entre la gasolinera más barata y la más cara de la isla hay{" "}
                <strong>{Math.round(diferencia95 * 100)} céntimos por litro</strong> de gasolina 95: en un depósito de 50
                litros son {(diferencia95 * 50).toLocaleString("es-ES", { maximumFractionDigits: 0 })} €.
              </>
            ) : (
              <>El precio cambia de una gasolinera a otra, aunque estén cerca: compara antes de repostar.</>
            )}{" "}
            Las de autoservicio y las marcas de bajo coste suelen estar entre las más baratas.
          </li>
          <li>
            Mira tu municipio y los de al lado: a veces la más barata está a cinco minutos, en la carretera que ya
            usas.
          </li>
          <li>
            Antes de un viaje largo, consulta también el{" "}
            <Link href="/servicios/estado-carreteras-tenerife/">estado de las carreteras</Link> y los{" "}
            <Link href="/servicios/avisos-aemet-tenerife/">avisos de AEMET</Link>.
          </li>
        </ul>

        <h2>Preguntas frecuentes</h2>
        {FAQ.map((f) => (
          <div key={f.q}>
            <h3>{f.q}</h3>
            <p>{f.a}</p>
          </div>
        ))}

        <p className="text-sm">
          Fuente: precios de los carburantes que las gasolineras comunican al {MINISTERIO.nombre}, publicados como datos
          abiertos. Tenerife Dice no está vinculado al Ministerio ni a ninguna gasolinera; el precio válido es siempre el
          del surtidor.
        </p>
      </div>

      {noticias.length > 0 && (
        <section className="mt-12">
          <h2 className="font-display text-2xl font-bold text-volcanic">Noticias sobre carburantes</h2>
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
