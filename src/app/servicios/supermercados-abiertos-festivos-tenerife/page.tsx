import type { Metadata } from "next";
import Link from "next/link";
import { ArticleCard } from "@/components/ArticleCard";
import { SITE } from "@/lib/constants";
import {
  APERTURAS_2027,
  FUENTES_APERTURA,
  ZONAS_TURISTICAS,
  calendarioComercial,
  estadoDia,
  proximaApertura,
  proximoCierre,
} from "@/lib/apertura-comercial";
import { RUTA_FESTIVOS, diasHasta, fechaCorta, fechaLarga, hoyCanarias, rutaFestivosMunicipio } from "@/lib/festivos";
import { MUNICIPIOS, ZONAS, nombreCorto } from "@/lib/municipios";
import { getArticulosRelacionados, getServicio } from "@/lib/servicios";

const servicio = getServicio("supermercados-abiertos-festivos-tenerife")!;
const path = `/servicios/${servicio.slug}/`;

export const metadata: Metadata = {
  title: servicio.title,
  description: servicio.description,
  alternates: { canonical: path },
  openGraph: { title: servicio.title, description: servicio.description, url: `${SITE.url}${path}` },
};

const mayus = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

function cuando(iso: string, hoy: string) {
  const n = diasHasta(iso, hoy);
  return n === 0 ? "Hoy" : n === 1 ? "Mañana" : `Dentro de ${n} días`;
}

/** "3 de enero, 25 de marzo, … y 26 de diciembre" */
function listaFechas(fechas: string[]) {
  const t = fechas.map(fechaCorta);
  return t.length > 1 ? `${t.slice(0, -1).join(", ")} y ${t[t.length - 1]}` : t.join("");
}

export default async function AperturaComercialPage() {
  const hoy = hoyCanarias();
  const estado = estadoDia(hoy);
  const apertura = proximaApertura(hoy);
  const cierre = proximoCierre(hoy);
  const calendario = calendarioComercial();
  const noticias = await getArticulosRelacionados(
    /qué abre|¿que abre|supermercados? abiert|centros? comerciales? abiert|abren los (supermercados|centros comerciales|comercios)|apertura comercial|horarios? comercial/i,
    4,
  );
  const todoMunicipio = MUNICIPIOS.filter((m) => ZONAS_TURISTICAS[m.slug]?.todo).map((m) => nombreCorto(m.slug));

  const FAQ = [
    {
      q: "¿Abren los supermercados el 25 de diciembre en Tenerife?",
      a: "Los grandes supermercados, no: el día de Navidad no está entre los días de apertura autorizados. Pueden abrir las tiendas de las zonas turísticas (por ejemplo, todo Adeje y Puerto de la Cruz, o Los Cristianos y Las Américas) y los comercios con libertad de horario, como las tiendas de menos de 300 m² que no son de una gran cadena, panaderías y gasolineras. El domingo 27 de diciembre sí pueden abrir todos.",
    },
    {
      q: "¿Abren el 1 y el 6 de enero de 2027?",
      a: "Tampoco son días de apertura autorizada, así que los grandes supermercados cierran salvo en zonas turísticas. Entre medias, el domingo 3 de enero sí pueden abrir todos los comercios.",
    },
    {
      q: "¿Abren los supermercados el 24 y el 31 de diciembre?",
      a: "Sí. Nochebuena y Nochevieja no son festivos: en 2026 caen en jueves y son días laborables. Muchos comercios cierran antes de lo habitual esas tardes; cada uno fija su horario y debe anunciarlo en la entrada.",
    },
    {
      q: "¿Cuántos domingos y festivos se puede abrir en 2027 en Tenerife?",
      a: `Diez: ${listaFechas(APERTURAS_2027)}. La ley permite subir a doce por isla si lo propone la Comisión Insular de Comercio, pero para 2027 ninguna isla lo pidió.`,
    },
    {
      q: "¿Abren el Jueves Santo y el Viernes Santo de 2027?",
      a: "El Jueves Santo, 25 de marzo de 2027, es uno de los días de apertura autorizados en Tenerife: pueden abrir todos los comercios. El Viernes Santo, 26 de marzo, no.",
    },
    {
      q: "¿Por qué hay centros comerciales que abren todos los domingos?",
      a: `Porque están en una zona de gran afluencia turística, donde cada comercio decide libremente qué días abre. En Tenerife lo es todo el municipio de ${todoMunicipio.slice(0, -1).join(", ")} y ${todoMunicipio[todoMunicipio.length - 1]}, y partes de otros como Arona, Santiago del Teide o el casco histórico de Santa Cruz.`,
    },
    {
      q: "¿Abren las tiendas en las fiestas locales de mi municipio?",
      a: "Las fiestas locales cuentan como festivo: ese día solo pueden abrir los comercios con libertad de horario y los de las zonas turísticas. Consulta la fiesta local de tu municipio en la página de festivos 2027.",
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
        Supermercados y tiendas abiertos en domingos y festivos en Tenerife
      </h1>
      <p className="mt-3 text-lg text-ink/75">
        Qué domingos y festivos pueden abrir los supermercados y centros comerciales de Tenerife en lo que queda de 2026 y
        en 2027, y en qué zonas turísticas las tiendas abren cualquier día.
      </p>
      <p className="mt-2 text-sm text-muted">
        Fuente: Gobierno de Canarias,{" "}
        <a href={FUENTES_APERTURA.resolucion.url} target="_blank" rel="noopener noreferrer" className="underline hover:text-ocean">
          domingos y festivos de apertura de 2027
        </a>{" "}
        (Boletín Oficial de Canarias) y{" "}
        <a href={FUENTES_APERTURA.horarios.url} target="_blank" rel="noopener noreferrer" className="underline hover:text-ocean">
          zonas de gran afluencia turística
        </a>
        .
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5">
          <p className="text-sm font-semibold uppercase tracking-wide text-muted">Hoy, {fechaLarga(hoy)}</p>
          {estado.tipo === "abre" && (
            <>
              <p className="mt-1 font-display text-2xl font-bold text-emerald-700">Pueden abrir todos</p>
              <p className="mt-1 text-ink/85">
                {estado.motivo === "Domingo" ? "Es uno de los domingos" : `${estado.motivo}: es uno de los festivos`} de
                apertura autorizada en Tenerife.
              </p>
            </>
          )}
          {estado.tipo === "cierra" && (
            <>
              <p className="mt-1 font-display text-2xl font-bold text-rose-700">Cierran los grandes supermercados</p>
              <p className="mt-1 text-ink/85">
                {estado.motivo === "Domingo" ? "Domingo sin apertura autorizada" : `${estado.motivo}, festivo sin apertura autorizada`}.
                Abren las zonas turísticas y las tiendas pequeñas.
              </p>
            </>
          )}
          {estado.tipo === "laborable" && (
            <>
              <p className="mt-1 font-display text-2xl font-bold text-volcanic">Día laborable</p>
              <p className="mt-1 text-ink/85">Los comercios abren con su horario habitual.</p>
            </>
          )}
        </div>
        {apertura && (
          <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5">
            <p className="text-sm font-semibold uppercase tracking-wide text-muted">Próximo domingo o festivo con apertura</p>
            <p className="mt-1 font-display text-2xl font-bold text-volcanic">{mayus(fechaLarga(apertura.fecha))}</p>
            {apertura.motivo !== "Domingo" && <p className="mt-1 text-ink/85">{apertura.motivo}</p>}
            <p className="mt-2 text-sm font-semibold text-ocean">{cuando(apertura.fecha, hoy)}</p>
            {cierre && cierre.fecha > hoy && (
              <p className="mt-2 text-sm text-muted">
                Próximo festivo con cierre: {fechaLarga(cierre.fecha)} ({cierre.motivo}).
              </p>
            )}
          </div>
        )}
      </div>

      <section className="mt-10">
        <h2 className="font-display text-2xl font-bold text-volcanic">Domingos y festivos: ¿abren o cierran?</h2>
        <p className="mt-1 text-sm text-muted">
          Para los supermercados y tiendas grandes fuera de las zonas turísticas. Los domingos que no aparecen, cierran.
        </p>
        <div className="mt-4 overflow-x-auto rounded-2xl bg-white shadow-sm ring-1 ring-black/5">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-black/10 text-xs uppercase tracking-wide text-muted">
              <tr>
                <th className="px-4 py-3 font-semibold">Fecha</th>
                <th className="px-4 py-3 font-semibold">Día</th>
                <th className="px-4 py-3 font-semibold">Comercios</th>
              </tr>
            </thead>
            <tbody>
              {calendario.map((d) => (
                <tr
                  key={d.fecha}
                  className={`border-b border-black/5 last:border-0 ${d.fecha < hoy ? "opacity-40" : ""}`}
                >
                  <td className="whitespace-nowrap px-4 py-3 font-medium text-volcanic">
                    {mayus(fechaLarga(d.fecha))}
                    {d.fecha.startsWith("2026") && <span className="text-muted"> de 2026</span>}
                  </td>
                  <td className="px-4 py-3 text-ink/80">{d.motivo}</td>
                  <td className="whitespace-nowrap px-4 py-3">
                    {d.abre ? (
                      <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-800">
                        Pueden abrir
                      </span>
                    ) : (
                      <span className="rounded-full bg-rose-100 px-2.5 py-1 text-xs font-semibold text-rose-800">
                        Cierran
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-sm text-muted">
          «Cierran» vale para las tiendas sin libertad de horario: en las zonas turísticas y en los comercios pequeños se
          puede abrir. Las fiestas locales de cada municipio también son días de cierre.
        </p>
      </section>

      <section className="mt-12">
        <h2 className="font-display text-2xl font-bold text-volcanic">Zonas turísticas: abren cualquier día</h2>
        <p className="mt-1 text-sm text-muted">
          En las zonas de gran afluencia turística cada comercio decide qué domingos y festivos abre.
        </p>
        <div className="mt-4 grid gap-6 sm:grid-cols-2">
          {ZONAS.map((zona) => (
            <div key={zona}>
              <h3 className="font-semibold text-volcanic">{zona}</h3>
              <ul className="mt-2 space-y-1.5 text-sm">
                {MUNICIPIOS.filter((m) => m.zona === zona).map((m) => {
                  const z = ZONAS_TURISTICAS[m.slug];
                  return (
                    <li key={m.slug} className="border-b border-black/5 pb-1.5">
                      <Link href={rutaFestivosMunicipio(m.slug)} className="font-medium text-ocean hover:underline">
                        {m.nombre}
                      </Link>
                      <span className={`block ${z?.todo ? "font-semibold text-emerald-800" : "text-muted"}`}>
                        {z ? z.zona : "Sin zona turística"}
                        {z?.nota && <span className="block font-normal text-muted">{z.nota}</span>}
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
        <h2>Quién puede abrir siempre</h2>
        <p>Aunque no sea día de apertura autorizada, pueden abrir los domingos y festivos que quieran:</p>
        <ul>
          <li>
            Las tiendas de <strong>menos de 300 m²</strong> de superficie de venta que no pertenecen a una gran empresa o
            cadena de distribución.
          </li>
          <li>
            Panaderías, pastelerías, tiendas de platos preparados, prensa, floristerías, gasolineras y tiendas de
            conveniencia (hasta 500 m² y abiertas al menos 18 horas al día).
          </li>
          <li>Las tiendas de aeropuertos, puertos y estaciones.</li>
          <li>Todos los comercios de las zonas de gran afluencia turística de la lista de arriba.</li>
        </ul>
        <p>
          Bares, restaurantes y farmacias tienen sus propias normas. Si necesitas un medicamento un festivo, busca la{" "}
          <Link href="/servicios/farmacias-de-guardia-tenerife/">farmacia de guardia de hoy</Link>. Las gasolineras tienen libertad de horario: aquí
          están las <Link href="/servicios/gasolineras-baratas-tenerife/">más baratas de hoy</Link>.
        </p>

        <h2>Ojo: las tiendas grandes pueden cambiar de día</h2>
        <p>
          Desde 2027, las tiendas de más de 300 m² y los centros comerciales pueden elegir otros domingos o festivos en lugar
          de los fijados para la isla, sin pasar del máximo de días. Tenían que comunicarlo en los 15 días siguientes a la
          publicación del calendario, y el Gobierno de Canarias publica en su web las fechas que acepta. Si vas a un
          supermercado grande un domingo, confirma antes en su web o en el cartel de la entrada: cada tienda tiene que
          anunciar sus días y su horario.
        </p>

        <h2>¿Y el horario?</h2>
        <p>
          Los domingos y festivos de apertura, cada comercio fija su propio horario. En días laborables, cada tienda puede
          abrir hasta 90 horas a la semana en total, repartidas como quiera.
        </p>

        <h2>Preguntas frecuentes</h2>
        {FAQ.map((f) => (
          <div key={f.q}>
            <h3>{f.q}</h3>
            <p>{f.a}</p>
          </div>
        ))}

        <p>
          Los festivos y las fiestas locales de cada municipio están en{" "}
          <Link href={RUTA_FESTIVOS}>festivos 2027 en Tenerife</Link>.
        </p>
        <p className="text-sm">
          Fuentes: {FUENTES_APERTURA.resolucion.nombre}, de la Viceconsejería de Industria, Comercio y Consumo; listado de
          zonas de gran afluencia turística de la{" "}
          <a href={FUENTES_APERTURA.horarios.url} target="_blank" rel="noopener noreferrer">
            Consejería de Economía, Industria, Comercio y Autónomos
          </a>
          ;{" "}
          <a href={FUENTES_APERTURA.ley.url} target="_blank" rel="noopener noreferrer">
            {FUENTES_APERTURA.ley.nombre}
          </a>
          .
        </p>
      </div>

      {noticias.length > 0 && (
        <section className="mt-12">
          <h2 className="font-display text-2xl font-bold text-volcanic">Noticias sobre aperturas</h2>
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
