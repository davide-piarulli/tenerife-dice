import {
  ANIO,
  ETIQUETA_TIPO,
  MESES,
  aFecha,
  aIso,
  diaSemana,
  fechaCorta,
  fechaLarga,
  rangoTxt,
  type Escapada,
  type Festivo,
  type TipoFestivo,
} from "@/lib/festivos";

const COLOR_TIPO: Record<TipoFestivo, string> = {
  canarias: "bg-ocean text-white",
  tenerife: "bg-gold text-volcanic",
  local: "bg-sunset text-white",
  vacaciones: "bg-emerald-100 text-emerald-800",
};

const BADGE_TIPO: Record<TipoFestivo, string> = {
  canarias: "bg-ocean/10 text-ocean",
  tenerife: "bg-gold/20 text-volcanic",
  local: "bg-sunset/10 text-sunset-dark",
  vacaciones: "bg-emerald-100 text-emerald-800",
};

export function BadgeTipo({ tipo }: { tipo: TipoFestivo }) {
  return (
    <span className={`inline-block whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-semibold ${BADGE_TIPO[tipo]}`}>
      {ETIQUETA_TIPO[tipo]}
    </span>
  );
}

/** List of holidays with weekday and scope. Past days are dimmed. */
export function TablaFestivos({ festivos, hoy }: { festivos: Festivo[]; hoy: string }) {
  return (
    <div className="overflow-x-auto rounded-2xl bg-white shadow-sm ring-1 ring-black/5">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-black/10 text-xs uppercase tracking-wide text-muted">
          <tr>
            <th className="px-4 py-3 font-semibold">Fecha</th>
            <th className="px-4 py-3 font-semibold">Festivo</th>
            <th className="px-4 py-3 font-semibold">Dónde</th>
          </tr>
        </thead>
        <tbody>
          {festivos.map((f) => {
            const pasado = f.fecha < hoy;
            return (
              <tr key={`${f.fecha}-${f.tipo}`} className={`border-b border-black/5 last:border-0 ${pasado ? "opacity-50" : ""}`}>
                <td className="whitespace-nowrap px-4 py-3">
                  <span className="font-semibold text-volcanic">{fechaCorta(f.fecha)}</span>
                  <span className="block text-xs capitalize text-muted">{diaSemana(f.fecha)}</span>
                </td>
                <td className="px-4 py-3 text-ink/90">{f.nombre}</td>
                <td className="px-4 py-3">
                  <BadgeTipo tipo={f.tipo} />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

const PRIORIDAD: TipoFestivo[] = ["local", "tenerife", "canarias", "vacaciones"];

/** Small month grids (Monday first) with the holidays coloured. By default the twelve months of ANIO. */
export function CalendarioFestivos({
  festivos,
  meses = MESES.map((_, mes) => ({ anio: ANIO, mes })),
}: {
  festivos: Festivo[];
  /** Months to draw (mes from 0 to 11). */
  meses?: { anio: number; mes: number }[];
}) {
  const variosAnios = new Set(meses.map((x) => x.anio)).size > 1;
  const porFecha = new Map<string, Festivo[]>();
  for (const f of festivos) porFecha.set(f.fecha, [...(porFecha.get(f.fecha) ?? []), f]);

  return (
    <div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {meses.map(({ anio, mes: m }) => {
          const primero = new Date(Date.UTC(anio, m, 1));
          const huecos = (primero.getUTCDay() + 6) % 7;
          const dias = new Date(Date.UTC(anio, m + 1, 0)).getUTCDate();
          return (
            <div key={`${anio}-${m}`} className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-black/5">
              <h3 className="font-semibold capitalize text-volcanic">
                {MESES[m]}
                {variosAnios && ` ${anio}`}
              </h3>
              <div className="mt-2 grid grid-cols-7 gap-1 text-center text-xs">
                {["L", "M", "X", "J", "V", "S", "D"].map((d) => (
                  <span key={d} className="font-semibold text-muted">
                    {d}
                  </span>
                ))}
                {Array.from({ length: huecos }, (_, i) => (
                  <span key={`h${i}`} />
                ))}
                {Array.from({ length: dias }, (_, i) => {
                  const iso = aIso(new Date(Date.UTC(anio, m, i + 1)));
                  const suyos = porFecha.get(iso);
                  const finde = aFecha(iso).getUTCDay() % 6 === 0;
                  const tipo = PRIORIDAD.find((t) => suyos?.some((f) => f.tipo === t));
                  return (
                    <span
                      key={iso}
                      title={suyos ? suyos.map((f) => f.nombre).join(" · ") : undefined}
                      className={`rounded-md py-1 tabular-nums ${
                        tipo ? `font-bold ${COLOR_TIPO[tipo]}` : finde ? "text-muted" : "text-ink/80"
                      }`}
                    >
                      {i + 1}
                    </span>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
      <p className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs text-muted">
        {(Object.keys(COLOR_TIPO) as TipoFestivo[])
          .filter((t) => festivos.some((f) => f.tipo === t))
          .map((t) => (
            <span key={t} className="inline-flex items-center gap-1.5">
              <span className={`inline-block h-3 w-3 rounded ${COLOR_TIPO[t]}`} />{" "}
              {t === "vacaciones" ? ETIQUETA_TIPO[t] : `Festivo ${ETIQUETA_TIPO[t].toLowerCase()}`}
            </span>
          ))}
      </p>
    </div>
  );
}

/** Long weekends and bridges of the year. */
export function ListaEscapadas({ escapadas, hoy }: { escapadas: Escapada[]; hoy: string }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {escapadas.map((e) => (
        <li
          key={`${e.tipo}-${e.desde}`}
          className={`rounded-2xl bg-white p-4 shadow-sm ring-1 ring-black/5 ${e.hasta < hoy ? "opacity-50" : ""}`}
        >
          <p className="flex items-center gap-2">
            <span
              className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                e.tipo === "puente" ? "bg-sunset/10 text-sunset-dark" : "bg-ocean/10 text-ocean"
              }`}
            >
              {e.tipo === "puente" ? "Puente" : "Fin de semana largo"}
            </span>
            <span className="font-display text-lg font-bold text-volcanic">{e.dias} días</span>
          </p>
          <p className="mt-1 text-sm text-ink/85">{rangoTxt(e.desde, e.hasta).replace(/^d/, "D")}</p>
          <p className="mt-1 text-xs text-muted">
            {e.diaPuente && <>Pidiendo libre el {fechaLarga(e.diaPuente)} · </>}
            {e.festivos.map((f) => f.nombre).join(" + ")}
          </p>
        </li>
      ))}
    </ul>
  );
}

/** "Next holiday" box. Static pages are rebuilt several times a day, so the count stays right. */
export function ProximoFestivo({ festivos, hoy, donde }: { festivos: Festivo[]; hoy: string; donde: string }) {
  const proximo = festivos.find((f) => f.fecha >= hoy);
  if (!proximo) return null;
  const mismos = festivos.filter((f) => f.fecha === proximo.fecha);
  const dias = Math.round((aFecha(proximo.fecha).getTime() - aFecha(hoy).getTime()) / 86_400_000);
  const cuando = dias === 0 ? "Hoy" : dias === 1 ? "Mañana" : `Dentro de ${dias} días`;
  const primero = hoy < `${ANIO}-01-01`;
  return (
    <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5">
      <p className="text-sm font-semibold uppercase tracking-wide text-muted">
        {primero ? `Primer festivo de ${ANIO}` : "Próximo festivo"} en {donde}
      </p>
      <p className="mt-1 font-display text-2xl font-bold capitalize text-volcanic sm:text-3xl">{fechaLarga(proximo.fecha)}</p>
      <p className="mt-1 text-ink/85">{mismos.map((f) => f.nombre).join(" · ")}</p>
      {!primero && <p className="mt-2 text-sm font-semibold text-ocean">{cuando}</p>}
    </div>
  );
}
