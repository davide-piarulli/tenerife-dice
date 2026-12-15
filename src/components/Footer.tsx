import Link from "next/link";
import { LogoMark } from "./Logo";
import { CATEGORIES, SITE } from "@/lib/constants";

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-16 border-t border-black/10 bg-volcanic text-sand">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="flex items-center gap-2.5">
              <LogoMark className="h-9 w-9" />
              <span className="font-display text-lg font-bold">
                Tenerife<span className="text-gold italic"> Dice</span>
              </span>
            </div>
            <p className="mt-3 text-sm text-sand/70">{SITE.description}</p>
          </div>

          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wide text-gold">
              Secciones
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-sand/80">
              {CATEGORIES.map((cat) => (
                <li key={cat.slug}>
                  <Link href={`/categoria/${cat.slug}`} className="hover:text-white">
                    {cat.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wide text-gold">
              Tenerife Dice
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-sand/80">
              <li>
                <Link href="/sobre-nosotros" className="hover:text-white">
                  Sobre nosotros
                </Link>
              </li>
              <li>
                <Link href="/contacto" className="hover:text-white">
                  Contacto
                </Link>
              </li>
              <li>
                <Link href="/noticias" className="hover:text-white">
                  Todas las noticias
                </Link>
              </li>
              <li>
                <Link href="/municipios/" className="hover:text-white">
                  Noticias por municipio
                </Link>
              </li>
              <li>
                <Link href="/servicios/que-hacer-fin-de-semana-tenerife/" className="hover:text-white">
                  Qué hacer este fin de semana
                </Link>
              </li>
              <li>
                <Link href="/servicios/playas-tenerife-hoy/" className="hover:text-white">
                  Playas de Tenerife hoy
                </Link>
              </li>
              <li>
                <Link href="/servicios/permiso-subir-teide/" className="hover:text-white">
                  Permiso para subir al Teide
                </Link>
              </li>
              <li>
                <Link href="/servicios/avisos-aemet-tenerife/" className="hover:text-white">
                  Avisos AEMET en Tenerife
                </Link>
              </li>
              <li>
                <Link href="/servicios/estado-carreteras-tenerife/" className="hover:text-white">
                  Estado de las carreteras
                </Link>
              </li>
              <li>
                <Link href="/servicios/guaguas-aeropuertos-tenerife/" className="hover:text-white">
                  Guaguas desde el aeropuerto
                </Link>
              </li>
              <li>
                <Link href="/servicios/excursiones-tenerife/" className="hover:text-white">
                  Excursiones en Tenerife
                </Link>
              </li>
              <li>
                <Link href="/servicios/navidad-tenerife-2026/" className="hover:text-white">
                  Navidad 2026 en Tenerife
                </Link>
              </li>
              <li>
                <Link href="/servicios/empleo-publico-ayudas-tenerife/" className="hover:text-white">
                  Empleo público y ayudas
                </Link>
              </li>
              <li>
                <Link href="/servicios/farmacias-de-guardia-tenerife/" className="hover:text-white">
                  Farmacias de guardia
                </Link>
              </li>
              <li>
                <Link href="/servicios/gasolineras-baratas-tenerife/" className="hover:text-white">
                  Gasolineras más baratas
                </Link>
              </li>
              <li>
                <Link href="/servicios/festivos-tenerife-2027/" className="hover:text-white">
                  Festivos 2027
                </Link>
              </li>
              <li>
                <Link href="/servicios/calendario-escolar-tenerife-2026-2027/" className="hover:text-white">
                  Calendario escolar
                </Link>
              </li>
              <li>
                <Link href="/servicios/supermercados-abiertos-festivos-tenerife/" className="hover:text-white">
                  Abiertos en festivos
                </Link>
              </li>
              <li>
                <Link href="/servicios/cabalgatas-reyes-tenerife-2027/" className="hover:text-white">
                  Cabalgatas de Reyes
                </Link>
              </li>
              <li>
                <Link href="/servicios/carnaval-santa-cruz-tenerife-2027/" className="hover:text-white">
                  Carnaval 2027
                </Link>
              </li>
              <li>
                <a href="/rss.xml" className="hover:text-white">
                  RSS
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wide text-gold">
              Legal
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-sand/80">
              <li>
                <Link href="/aviso-legal" className="hover:text-white">
                  Aviso legal
                </Link>
              </li>
              <li>
                <Link href="/privacidad" className="hover:text-white">
                  Privacidad
                </Link>
              </li>
              <li>
                <Link href="/cookies" className="hover:text-white">
                  Cookies
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-white/10 pt-6 text-xs text-sand/60 sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} Tenerife Dice. Todos los derechos reservados.</p>
          <p>Hecho con 🌋 en Tenerife.</p>
        </div>
      </div>
    </footer>
  );
}
