// Post-build smoke check. Critical problems fail the job (the live site stays as it was);
// soft problems (external data unavailable) only emit GitHub warnings.
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

const OUT = "out";
const errores = [];
const avisos = [];
const existe = (p) => fs.existsSync(path.join(OUT, p));

for (const p of [
  "index.html",
  "sitemap.xml",
  "news-sitemap.xml",
  "rss.xml",
  "robots.txt",
  "servicios/index.html",
  "servicios/avisos-aemet-tenerife/index.html",
  "servicios/estado-carreteras-tenerife/index.html",
  "servicios/playas-tenerife-hoy/index.html",
  "servicios/permiso-subir-teide/index.html",
  "servicios/que-hacer-fin-de-semana-tenerife/index.html",
  "servicios/navidad-tenerife-2026/index.html",
  "servicios/empleo-publico-ayudas-tenerife/index.html",
  "servicios/farmacias-de-guardia-tenerife/index.html",
  "servicios/gasolineras-baratas-tenerife/index.html",
  "servicios/gasolineras-baratas-tenerife/la-laguna/index.html",
  "servicios/festivos-tenerife-2027/index.html",
  "servicios/festivos-tenerife-2027/la-laguna/index.html",
  "servicios/calendario-escolar-tenerife-2026-2027/index.html",
  "servicios/supermercados-abiertos-festivos-tenerife/index.html",
  "servicios/cabalgatas-reyes-tenerife-2027/index.html",
  "servicios/cabalgatas-reyes-tenerife-2027/santa-cruz-de-tenerife/index.html",
]) {
  if (!existe(p)) errores.push(`Falta ${p}`);
}

// Every published article must have its page.
const dir = "content/articles";
const publicados = fs
  .readdirSync(dir)
  .filter((f) => f.endsWith(".md"))
  .filter((f) => {
    const { data } = matter(fs.readFileSync(path.join(dir, f), "utf8"));
    return !data.draft && new Date(data.date).getTime() <= Date.now();
  })
  .map((f) => f.replace(/\.md$/, ""));
const sinPagina = publicados.filter((s) => !existe(`noticias/${s}/index.html`));
if (sinPagina.length) errores.push(`${sinPagina.length} artículos sin página: ${sinPagina.slice(0, 5).join(", ")}`);
if (publicados.length < 50) errores.push(`Solo ${publicados.length} artículos publicados: ¿falta contenido?`);

// Soft: beach data comes from AEMET at build time.
try {
  const hoy = JSON.parse(fs.readFileSync(path.join(OUT, "servicios/playas-tenerife-hoy/hoy.json"), "utf8"));
  if (!hoy.resumen) avisos.push("Sin datos de playas de AEMET en este build");
} catch {
  avisos.push("No se pudo leer hoy.json de playas");
}

// Soft: pharmacy rotas come from the COF PDFs (scripts/guardias.py) before the build.
try {
  const g = JSON.parse(fs.readFileSync("src/data/guardias.json", "utf8"));
  const conTurnos = Object.values(g.zonas).filter((z) => Object.keys(z.turnos).length || z.fija).length;
  if (conTurnos < 5) avisos.push(`Farmacias de guardia: solo ${conTurnos} zonas con turnos`);
} catch {
  avisos.push("Sin datos de farmacias de guardia (src/data/guardias.json)");
}

// Soft: fuel prices come from the Ministry at build time (or the previous deploy's copy).
try {
  const p = JSON.parse(fs.readFileSync(path.join(OUT, "servicios/gasolineras-baratas-tenerife/precios.json"), "utf8"));
  if ((p.gasolineras?.length ?? 0) < 100) avisos.push(`Gasolineras: solo ${p.gasolineras?.length ?? 0} con precios`);
  else if (p.fecha && Date.now() - new Date(`${p.fecha}:00Z`).getTime() > 2 * 864e5)
    avisos.push(`Gasolineras: precios del ${p.fecha}, más de dos días sin actualizar`);
} catch {
  avisos.push("No se pudo leer precios.json de gasolineras");
}

for (const a of avisos) console.log(`::warning::${a}`);
for (const e of errores) console.log(`::error::${e}`);
console.log(`Comprobación: ${publicados.length} artículos, ${errores.length} errores, ${avisos.length} avisos.`);
process.exit(errores.length ? 1 : 0);
