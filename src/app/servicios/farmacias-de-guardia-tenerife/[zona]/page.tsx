import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { GuardiaZona } from "@/components/GuardiaZona";
import { SITE } from "@/lib/constants";
import {
  AREAS,
  COF,
  RUTA_FARMACIAS,
  ZONAS,
  getAreaPorSlug,
  getGuardias,
  getZonaPorSlug,
  rutaZona,
  type ZonaGuardia,
} from "@/lib/farmacias";
import { diaGuardia, mapsUrl, nombreFecha, sumarDias, telHref } from "@/lib/guardia-util";

// One page per COF pharmacy zone and one per area (norte, sur, área metropolitana), rebuilt with each deploy
// (09:30 and 15:30). The cards recompute the current rota in the browser, because rotas change at 9:00.

export const dynamicParams = false;

const DIAS_TABLA = 7;
const OG_IMAGE = `${SITE.url}${RUTA_FARMACIAS}opengraph-image`;

export function generateStaticParams() {
  return [...ZONAS.map((z) => ({ zona: z.slug })), ...AREAS.map((a) => ({ zona: a.slug }))];
}

function textos(slug: string) {
  const z = getZonaPorSlug(slug);
  if (z) {
    return {
      h1: `Farmacia de guardia hoy en ${z.nombre}`,
      title: `Farmacia de guardia hoy en ${z.nombre}: dirección, teléfono y horario`,
      description: `Farmacia de guardia hoy en ${z.nombre} (${z.cubre}): dirección, teléfono y horario, y las de los próximos días, según los turnos oficiales del Colegio de Farmacéuticos.`,
    };
  }
  const a = getAreaPorSlug(slug)!;
  return {
    h1: `Farmacias de guardia hoy ${a.en}`,
    title: `Farmacias de guardia hoy ${a.en}, por zonas`,
    description: `Farmacias de guardia hoy ${a.en}: la de cada zona (${ZONAS.filter((z) => z.area === a.area)
      .map((z) => z.nombre)
      .join(", ")}) con dirección, teléfono y horario según los turnos oficiales.`,
  };
}

export async function generateMetadata({ params }: { params: Promise<{ zona: string }> }): Promise<Metadata> {
  const { zona } = await params;
  if (!getZonaPorSlug(zona) && !getAreaPorSlug(zona)) return {};
  const { title, description } = textos(zona);
  const url = rutaZona(zona);
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url: `${SITE.url}${url}`, images: [{ url: OG_IMAGE, width: 1200, height: 630 }] },
  };
}

function jsonLd(zonas: ZonaGuardia[], dia: string, slug: string, nombre: string) {
  const items = zonas.flatMap((z) => (z.fija ? [z.fija] : (z.turnos[dia] ?? [])).map((t) => ({ z, t })));
  return [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Servicios", item: `${SITE.url}/servicios/` },
        { "@type": "ListItem", position: 2, name: "Farmacias de guardia", item: `${SITE.url}${RUTA_FARMACIAS}` },
        { "@type": "ListItem", position: 3, name: nombre, item: `${SITE.url}${rutaZona(slug)}` },
      ],
    },
    ...(items.length
      ? [
          {
            "@context": "https://schema.org",
            "@type": "ItemList",
            name: `Farmacias de guardia en ${nombre} · ${nombreFecha(dia)}`,
            itemListElement: items.map(({ z, t }, i) => ({
              "@type": "ListItem",
              position: i + 1,
              item: {
                "@type": "Pharmacy",
                name: t.titular ? `Farmacia ${t.titular}` : `Farmacia de guardia de ${z.nombre}`,
                address: { "@type": "PostalAddress", streetAddress: t.direccion, addressLocality: z.municipio, addressRegion: "Santa Cruz de Tenerife", addressCountry: "ES" },
                telephone: `+34 ${t.telefono}`,
              },
            })),
          },
        ]
      : []),
  ];
}

function Fuente({ generado }: { generado: string | null }) {
  return (
    <p className="mt-2 text-sm text-muted">
      Datos de los turnos oficiales del{" "}
      <a href={COF.guardias} target="_blank" rel="noopener noreferrer" className="underline hover:text-ocean">
        {COF.nombre}
      </a>
      {generado && <>, actualizados el {nombreFecha(generado.slice(0, 10))} a las {generado.slice(11, 16)}</>}. Ante la
      duda, llama antes de ir.
    </p>
  );
}

function OtrasZonas({ titulo, zonas }: { titulo: string; zonas: { slug: string; nombre: string }[] }) {
  if (!zonas.length) return null;
  return (
    <section className="mt-12">
      <h2 className="font-display text-xl font-bold text-volcanic">{titulo}</h2>
      <ul className="mt-3 flex flex-wrap gap-2">
        {zonas.map((o) => (
          <li key={o.slug}>
            <Link href={rutaZona(o.slug)} className="inline-block rounded-full bg-white px-3 py-1.5 text-sm ring-1 ring-black/10 hover:ring-ocean">
              {o.nombre}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default async function FarmaciaZonaPage({ params }: { params: Promise<{ zona: string }> }) {
  const { zona: slug } = await params;
  const zona = getZonaPorSlug(slug);
  const area = getAreaPorSlug(slug);
  if (!zona && !area) notFound();

  const { zonas, generado } = getGuardias(DIAS_TABLA);
  const dia = diaGuardia();
  const { h1 } = textos(slug);

  if (area) {
    const delArea = zonas.filter((z) => z.area === area.area);
    return (
      <article className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd(delArea, dia, slug, area.titulo)) }} />
        <nav className="text-sm text-muted">
          <Link href={RUTA_FARMACIAS} className="hover:text-ocean">Farmacias de guardia en Tenerife</Link> · {area.titulo}
        </nav>
        <h1 className="mt-1 font-display text-3xl font-bold leading-tight text-volcanic sm:text-4xl">{h1}</h1>
        <p className="mt-3 text-lg text-ink/75">
          La farmacia de guardia de cada zona, con dirección, teléfono y la de mañana. Las guardias cambian a las{" "}
          <strong>9:00 de la mañana</strong>: de madrugada sigue abierta la del día anterior.
        </p>
        <Fuente generado={generado} />
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {delArea.map((z) => (
            <GuardiaZona key={z.clave} nombre={z.nombre} cubre={z.cubre} turnos={z.turnos} fija={z.fija} pdf={z.pdf} diaInicial={dia} href={rutaZona(z.slug)} />
          ))}
        </div>
        <OtrasZonas titulo="Otras áreas de la isla" zonas={AREAS.filter((a) => a.slug !== slug).map((a) => ({ slug: a.slug, nombre: a.titulo }))} />
      </article>
    );
  }

  const z = zonas.find((x) => x.slug === slug)!;
  const proximos = Array.from({ length: DIAS_TABLA }, (_, i) => sumarDias(dia, i)).filter((d) => z.turnos[d]?.length);
  const horarios = [...new Set(proximos.flatMap((d) => z.turnos[d].map((t) => t.horario).filter(Boolean)))];
  const solo24h = horarios.length === 1 && horarios[0]!.startsWith("24 horas");
  const noche = z.nocheEn ? getZonaPorSlug(z.nocheEn) : undefined;
  const vecinas = ZONAS.filter((x) => x.area === z.area && x.slug !== z.slug);
  const areaZona = AREAS.find((a) => a.area === z.area)!;

  return (
    <article className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd([z], dia, slug, z.nombre)) }} />
      <nav className="text-sm text-muted">
        <Link href={RUTA_FARMACIAS} className="hover:text-ocean">Farmacias de guardia en Tenerife</Link> ·{" "}
        <Link href={rutaZona(areaZona.slug)} className="hover:text-ocean">{areaZona.titulo}</Link>
      </nav>
      <h1 className="mt-1 font-display text-3xl font-bold leading-tight text-volcanic sm:text-4xl">{h1}</h1>
      <p className="mt-3 text-lg text-ink/75">
        Zona de guardia del Colegio de Farmacéuticos que cubre <strong>{z.cubre}</strong>.{" "}
        {z.fija
          ? "Aquí la guardia no rota: hay una farmacia fija abierta las 24 horas, todos los días."
          : solo24h
            ? "La guardia dura 24 horas: empieza a las 9:00 del día indicado y termina a las 9:00 del día siguiente."
            : "Las guardias empiezan a las 9:00 de la mañana; abajo tienes el horario exacto de cada farmacia."}
      </p>
      <Fuente generado={generado} />

      <div className="mt-6">
        <GuardiaZona nombre={z.nombre} cubre={z.cubre} turnos={z.turnos} fija={z.fija} pdf={z.pdf} diaInicial={dia} />
      </div>

      {noche && (
        <p className="mt-4 rounded-xl bg-amber-50 p-4 text-sm text-amber-900 ring-1 ring-amber-200">
          Según el calendario del Colegio, las guardias nocturnas de esta zona se hacen en{" "}
          <Link href={rutaZona(noche.slug)} className="font-semibold underline">{noche.nombre}</Link>.
        </p>
      )}

      {proximos.length > 1 && (
        <section className="mt-10">
          <h2 className="font-display text-2xl font-bold text-volcanic">Farmacias de guardia en {z.nombre}, próximos días</h2>
          <div className="mt-4 overflow-x-auto rounded-2xl bg-white shadow-sm ring-1 ring-black/5">
            <table className="w-full text-left text-sm">
              <thead className="bg-sand-dark/60 text-xs uppercase tracking-wide text-muted">
                <tr>
                  <th className="px-4 py-2">Día (desde las 9:00)</th>
                  <th className="px-4 py-2">Farmacia</th>
                  <th className="px-4 py-2">Teléfono</th>
                </tr>
              </thead>
              <tbody>
                {proximos.flatMap((d) =>
                  z.turnos[d].map((t, i) => (
                    <tr key={`${d}-${i}`} className="border-t border-black/5 align-top">
                      <td className="px-4 py-2 font-semibold capitalize text-volcanic">{i === 0 ? nombreFecha(d) : ""}</td>
                      <td className="px-4 py-2">
                        {t.titular && <span className="block">{t.titular}</span>}
                        <a href={mapsUrl(t, z.nombre)} target="_blank" rel="noopener noreferrer" className="text-ink/80 hover:text-ocean hover:underline">
                          {t.direccion}
                        </a>
                        {!solo24h && t.horario && <span className="block text-xs text-muted">{t.horario}</span>}
                      </td>
                      <td className="whitespace-nowrap px-4 py-2">
                        <a href={telHref(t.telefono)} className="font-semibold text-ocean hover:underline">{t.telefono}</a>
                      </td>
                    </tr>
                  )),
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <div className="prose-article mt-12">
        <h2>Antes de ir</h2>
        <ul>
          <li>
            Llama antes si vas a recoger un medicamento concreto: la farmacia de guardia puede no tenerlo en ese
            momento.
          </li>
          <li>
            Con la tarjeta sanitaria del Servicio Canario de la Salud puedes retirar la receta electrónica en cualquier
            farmacia de Canarias, también en las de guardia.
          </li>
          <li>Si es una urgencia grave, llama al 112.</li>
        </ul>
        <p>
          ¿Necesitas una farmacia abierta ahora mismo cerca de ti, incluidas las de horario ampliado? El{" "}
          <a href={COF.buscador} target="_blank" rel="noopener noreferrer">buscador del Colegio de Farmacéuticos</a> usa tu
          ubicación.
        </p>
        <p className="text-sm">
          Fuente: turnos de guardia publicados mensualmente por el {COF.nombre}. Tenerife Dice no está vinculado al
          Colegio; si ves un dato que no coincide, la referencia es siempre el calendario oficial de la zona.
        </p>
      </div>

      <OtrasZonas titulo={`Otras zonas de guardia: ${areaZona.titulo.toLowerCase()}`} zonas={vecinas} />
      <p className="mt-6 text-sm">
        <Link href={RUTA_FARMACIAS} className="font-semibold text-ocean hover:underline">
          Ver las farmacias de guardia de toda la isla →
        </Link>
      </p>
    </article>
  );
}
