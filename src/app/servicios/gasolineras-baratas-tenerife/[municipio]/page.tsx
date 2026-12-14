import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { TablaGasolineras } from "@/components/TablaGasolineras";
import { SITE } from "@/lib/constants";
import { MUNICIPIOS, getMunicipiosConPagina } from "@/lib/municipios";
import {
  MINISTERIO,
  RUTA_GASOLINERAS,
  distanciaKm,
  fechaTxt,
  getGasolineras,
  masBaratas,
  media,
  nombreCorto,
  precioTxt,
  rutaMunicipioGasolineras,
  type Gasolinera,
} from "@/lib/gasolineras";

// One page per municipality of Tenerife (all 31, so the set of URLs never changes with the data).

export const dynamicParams = false;

const OG_IMAGE = `${SITE.url}${RUTA_GASOLINERAS}opengraph-image`;
const RADIO_CERCANAS_KM = 12;

export function generateStaticParams() {
  return MUNICIPIOS.map((m) => ({ municipio: m.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ municipio: string }> }): Promise<Metadata> {
  const { municipio } = await params;
  const m = MUNICIPIOS.find((x) => x.slug === municipio);
  if (!m) return {};
  const nombre = nombreCorto(m.slug);
  const title = `Gasolineras más baratas en ${nombre} hoy: precio de la gasolina y el diésel`;
  const description = `Precio de la gasolina 95, la 98 y el diésel hoy en cada gasolinera de ${nombre} (Tenerife), de la más barata a la más cara, con dirección y horario. Datos oficiales del Ministerio.`;
  const url = rutaMunicipioGasolineras(m.slug);
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url: `${SITE.url}${url}`, images: [{ url: OG_IMAGE, width: 1200, height: 630 }] },
  };
}

function centro(lista: Gasolinera[]) {
  const con = lista.filter((g) => g.lat && g.lng);
  if (!con.length) return null;
  return {
    lat: con.reduce((a, g) => a + g.lat, 0) / con.length,
    lng: con.reduce((a, g) => a + g.lng, 0) / con.length,
  };
}

export default async function GasolinerasMunicipioPage({ params }: { params: Promise<{ municipio: string }> }) {
  const { municipio: slug } = await params;
  const m = MUNICIPIOS.find((x) => x.slug === slug);
  if (!m) notFound();
  const nombre = nombreCorto(slug);

  const datos = await getGasolineras();
  const lista = datos?.gasolineras ?? [];
  const suyas = lista.filter((g) => g.municipio === slug);
  const ordenadas = [...masBaratas(suyas, "g95"), ...suyas.filter((g) => g.precios.g95 === undefined)];
  const [mejor95] = masBaratas(suyas, "g95", 1);
  const [mejorDiesel] = masBaratas(suyas, "diesel", 1);
  const media95 = media(suyas, "g95");
  const media95Isla = media(lista, "g95");

  const c = centro(suyas);
  const distancias: Record<string, number> = {};
  const cercanas = c
    ? masBaratas(
        lista.filter((g) => {
          if (g.municipio === slug || !g.lat || !g.lng) return false;
          const d = distanciaKm(c, g);
          distancias[g.id] = d;
          return d <= RADIO_CERCANAS_KM;
        }),
        "g95",
        6,
      )
    : [];

  const vecinos = MUNICIPIOS.filter((x) => x.zona === m.zona && x.slug !== slug);
  const conNoticias = (await getMunicipiosConPagina()).some(({ m: x }) => x.slug === slug);

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Servicios", item: `${SITE.url}/servicios/` },
        { "@type": "ListItem", position: 2, name: "Gasolineras más baratas", item: `${SITE.url}${RUTA_GASOLINERAS}` },
        { "@type": "ListItem", position: 3, name: nombre, item: `${SITE.url}${rutaMunicipioGasolineras(slug)}` },
      ],
    },
    ...(ordenadas.length
      ? [
          {
            "@context": "https://schema.org",
            "@type": "ItemList",
            name: `Gasolineras en ${nombre}`,
            itemListElement: ordenadas.map((g, i) => ({
              "@type": "ListItem",
              position: i + 1,
              item: {
                "@type": "GasStation",
                name: g.rotulo,
                address: {
                  "@type": "PostalAddress",
                  streetAddress: g.direccion,
                  addressLocality: m.nombre,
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
  ];

  return (
    <article className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <nav className="text-sm text-muted">
        <Link href={RUTA_GASOLINERAS} className="hover:text-ocean">
          Gasolineras más baratas en Tenerife
        </Link>{" "}
        · {m.zona}
      </nav>
      <h1 className="mt-1 font-display text-3xl font-bold leading-tight text-volcanic sm:text-4xl">
        Gasolineras más baratas en {nombre} hoy
      </h1>

      {suyas.length ? (
        <p className="mt-3 text-lg text-ink/75">
          {suyas.length === 1 ? `${nombre} tiene una gasolinera` : `Hay ${suyas.length} gasolineras en ${nombre}`}.{" "}
          {mejor95 && (
            <>
              {suyas.length === 1 ? (
                "La gasolina 95 cuesta hoy "
              ) : (
                <>
                  La gasolina 95 más barata está hoy en <strong>{mejor95.rotulo}</strong>, a{" "}
                </>
              )}
              <strong className="tabular-nums">{precioTxt(mejor95.precios.g95)}</strong> el litro
            </>
          )}
          {mejorDiesel && (
            <>
              {mejor95 ? "; el diésel, " : "El diésel más barato: "}
              {suyas.length > 1 && <>en {mejorDiesel.rotulo}, </>}
              <strong className="tabular-nums">{precioTxt(mejorDiesel.precios.diesel)}</strong>
            </>
          )}
          .
          {media95 !== undefined && media95Isla !== undefined && Math.abs(media95 - media95Isla) >= 0.01 && (
            <>
              {" "}
              De media, la gasolina 95 está aquí {Math.round(Math.abs(media95 - media95Isla) * 100)} céntimos{" "}
              {media95 > media95Isla ? "más cara" : "más barata"} que en el resto de la isla.
            </>
          )}
        </p>
      ) : (
        <p className="mt-3 text-lg text-ink/75">
          Ahora mismo no tenemos precios de gasolineras en {nombre}. Abajo tienes las más baratas de los municipios
          cercanos.
        </p>
      )}
      <p className="mt-2 text-sm text-muted">
        Datos oficiales del{" "}
        <a href={MINISTERIO.geoportal} target="_blank" rel="noopener noreferrer" className="underline hover:text-ocean">
          {MINISTERIO.nombre}
        </a>
        {datos?.fecha && <>, actualizados el {fechaTxt(datos.fecha)}</>}. El precio puede haber cambiado: compruébalo en el
        surtidor.
      </p>

      {ordenadas.length > 0 && (
        <section className="mt-8">
          <h2 className="font-display text-2xl font-bold text-volcanic">Precio en cada gasolinera de {nombre}</h2>
          <p className="mt-1 text-sm text-muted">De la más barata a la más cara en gasolina 95. En verde, el mejor precio de cada carburante.</p>
          <div className="mt-4">
            <TablaGasolineras gasolineras={ordenadas} />
          </div>
        </section>
      )}

      {cercanas.length > 0 && (
        <section className="mt-12">
          <h2 className="font-display text-2xl font-bold text-volcanic">Más baratas cerca de {nombre}</h2>
          <p className="mt-1 text-sm text-muted">
            Gasolineras de otros municipios a menos de {RADIO_CERCANAS_KM} km en línea recta, por precio de la gasolina 95.
          </p>
          <div className="mt-4">
            <TablaGasolineras gasolineras={cercanas} conMunicipio distancias={distancias} />
          </div>
        </section>
      )}

      <div className="prose-article mt-12">
        <h2>Antes de repostar</h2>
        <ul>
          <li>
            Los precios son los que cada gasolinera comunica al Ministerio y pueden cambiar varias veces a la semana; el
            válido es siempre el del surtidor.
          </li>
          <li>Pulsa la dirección para abrir la gasolinera en el mapa y ver cómo llegar.</li>
          <li>
            Si vas a cruzar la isla, mira antes el <Link href="/servicios/estado-carreteras-tenerife/">estado de las carreteras</Link>.
          </li>
        </ul>
        {conNoticias && (
          <p>
            Más sobre el municipio en las <Link href={`/municipio/${slug}/`}>noticias de {nombre}</Link>.
          </p>
        )}
      </div>

      <section className="mt-12">
        <h2 className="font-display text-xl font-bold text-volcanic">Gasolineras en otros municipios: {m.zona.toLowerCase()}</h2>
        <ul className="mt-3 flex flex-wrap gap-2">
          {vecinos.map((v) => (
            <li key={v.slug}>
              <Link
                href={rutaMunicipioGasolineras(v.slug)}
                className="inline-block rounded-full bg-white px-3 py-1.5 text-sm ring-1 ring-black/10 hover:ring-ocean"
              >
                {nombreCorto(v.slug)}
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <p className="mt-6 text-sm">
        <Link href={RUTA_GASOLINERAS} className="font-semibold text-ocean hover:underline">
          Ver las gasolineras más baratas de toda la isla →
        </Link>
      </p>
    </article>
  );
}
