import Link from "next/link";
import {
  mapsGasolinera,
  nombreCorto,
  precioTxt,
  rutaMunicipioGasolineras,
  type ClaveCombustible,
  type Gasolinera,
} from "@/lib/gasolineras";

const COLUMNAS: { clave: ClaveCombustible; nombre: string }[] = [
  { clave: "g95", nombre: "Gasolina 95" },
  { clave: "diesel", nombre: "Diésel" },
  { clave: "g98", nombre: "Gasolina 98" },
];

const norm = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();

/** Station table; the cheapest price of each fuel in the list is highlighted. */
export function TablaGasolineras({
  gasolineras,
  conMunicipio = false,
  distancias,
}: {
  gasolineras: Gasolinera[];
  conMunicipio?: boolean;
  distancias?: Record<string, number>;
}) {
  const minimo = Object.fromEntries(
    COLUMNAS.map(({ clave }) => {
      const v = gasolineras.map((g) => g.precios[clave]).filter((p): p is number => p !== undefined);
      return [clave, v.length ? Math.min(...v) : undefined];
    }),
  ) as Record<ClaveCombustible, number | undefined>;

  return (
    <div className="overflow-x-auto rounded-2xl bg-white shadow-sm ring-1 ring-black/5">
      <table className="w-full text-left text-sm">
        <thead className="bg-sand-dark/60 text-xs uppercase tracking-wide text-muted">
          <tr>
            <th className="px-4 py-2">Gasolinera</th>
            {COLUMNAS.map((c) => (
              <th key={c.clave} className="whitespace-nowrap px-3 py-2 text-right">
                {c.nombre}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {gasolineras.map((g) => (
            <tr key={g.id} className="border-t border-black/5 align-top">
              <td className="px-4 py-2">
                <span className="block font-semibold text-volcanic">{g.rotulo}</span>
                <a
                  href={mapsGasolinera(g)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-ink/80 hover:text-ocean hover:underline"
                >
                  {g.direccion}
                </a>
                <span className="block text-xs text-muted">
                  {conMunicipio ? (
                    <Link href={rutaMunicipioGasolineras(g.municipio)} className="hover:text-ocean hover:underline">
                      {g.localidad && norm(g.localidad) !== norm(nombreCorto(g.municipio))
                        ? `${g.localidad} (${nombreCorto(g.municipio)})`
                        : nombreCorto(g.municipio)}
                    </Link>
                  ) : (
                    g.localidad
                  )}
                  {distancias?.[g.id] !== undefined && <> · a {distancias[g.id].toLocaleString("es-ES", { maximumFractionDigits: 1 })} km</>}
                  {g.horario && <> · {g.horario}</>}
                </span>
              </td>
              {COLUMNAS.map(({ clave }) => {
                const p = g.precios[clave];
                const esMin = p !== undefined && p === minimo[clave];
                return (
                  <td
                    key={clave}
                    className={`whitespace-nowrap px-3 py-2 text-right tabular-nums ${esMin ? "font-bold text-emerald-700" : "text-ink/85"}`}
                  >
                    {precioTxt(p)}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
