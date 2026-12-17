import type { Metadata } from "next";
import { metaPagina } from "@/lib/seo";
import Link from "next/link";
import ContactBanner from "@/components/sections/ContactBanner";
import { Breadcrumbs } from "@/components/seo/JsonLd";
import { getZonas } from "@/lib/contenido";
import { LOCALIDADES, RUTA_AIRE, SLUG_ZONA_BASE, rutaZona } from "@voltis/shared/negocio";

// Esta página es la que apunta a las búsquedas de Punilla ("electricista Punilla",
// "electricidad Punilla"); la de Carlos Paz es la portada.
export const metadata: Metadata = metaPagina({
  titulo: "Electricista en Punilla: Carlos Paz, Cosquín, La Falda y más",
  descripcion:
    "Electricidad en todo el valle de Punilla: arreglos, tableros, instalaciones y aire acondicionado en Carlos Paz, Tanti, Cosquín, La Falda, La Cumbre y alrededores.",
  ruta: "/zonas",
});

export default async function ZonasPage() {
  const zonas = await getZonas();
  const conPagina = new Set(zonas.map((z) => z.slug));

  return (
    <>
      <Breadcrumbs items={[{ nombre: "Zonas", url: "/zonas" }]} />
      <section className="bg-slate-900 text-white py-16 md:py-20">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <span className="text-amber-400 font-semibold text-sm uppercase tracking-wide">
            Zonas de cobertura
          </span>
          <h1 className="text-4xl md:text-5xl font-bold mt-2 mb-4">
            Electricista en Punilla
          </h1>
          <p className="text-slate-300 text-lg max-w-3xl mx-auto">
            Trabajamos desde Villa Carlos Paz en todo el valle de Punilla y alrededores. Elegí tu
            localidad para ver los trabajos que hacemos ahí.
          </p>
        </div>
      </section>

      <section className="py-16 bg-white">
        <div className="max-w-5xl mx-auto px-4">
          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {LOCALIDADES.map((l) => {
              const zona = zonas.find((z) => z.slug === l.slug);
              // Carlos Paz lleva a la portada, que es su página.
              const tienePagina = l.slug === SLUG_ZONA_BASE || conPagina.has(l.slug);
              return (
                <li key={l.slug}>
                  {tienePagina ? (
                    <Link
                      href={rutaZona(l.slug)}
                      className="flex items-center justify-between gap-3 border border-slate-200 rounded-xl px-5 py-4 hover:border-amber-400 hover:shadow-sm transition-all"
                    >
                      <span className="font-semibold text-slate-900">
                        📍 {l.nombre}
                        {zona?.estado === "borrador" && (
                          <span className="ml-2 text-xs font-bold px-2 py-0.5 rounded bg-red-600 text-white">
                            BORRADOR
                          </span>
                        )}
                      </span>
                      <span className="text-amber-700">→</span>
                    </Link>
                  ) : (
                    <span className="flex items-center border border-slate-200 rounded-xl px-5 py-4 text-slate-700">
                      📍 {l.nombre}
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
          <p className="text-slate-600 text-sm mt-8 text-center">
            ¿Tu localidad no está en la lista?{" "}
            <Link href="/contacto" className="text-amber-700 font-semibold hover:underline">
              Consultanos
            </Link>{" "}
            y te decimos si llegamos.
          </p>
        </div>
      </section>

      <section className="py-16 bg-parchment">
        <div className="max-w-4xl mx-auto px-4 space-y-4 text-warm-gray leading-relaxed">
          <h2 className="font-display text-2xl md:text-3xl font-bold text-ink mb-6">
            Electricidad en todo el valle de Punilla
          </h2>
          <p>
            Desde <Link href="/" className="text-copper-dark font-semibold hover:underline">Carlos Paz</Link>{" "}
            vamos a casas, cabañas, complejos y locales de todo Punilla: el valle del río San Antonio,
            Tanti, Bialet Massé, Santa María, Cosquín, Valle Hermoso, La Falda y La Cumbre.
          </p>
          <p>
            Hacemos{" "}
            <Link href="/servicios/reparaciones-electricas" className="text-copper-dark font-semibold hover:underline">
              arreglos y búsqueda de fallas
            </Link>
            ,{" "}
            <Link href="/servicios/tableros-electricos" className="text-copper-dark font-semibold hover:underline">
              tableros
            </Link>
            ,{" "}
            <Link href="/servicios/instalaciones-domiciliarias" className="text-copper-dark font-semibold hover:underline">
              instalaciones completas
            </Link>{" "}
            para obra nueva o reforma,{" "}
            <Link href="/comercios" className="text-copper-dark font-semibold hover:underline">
              adecuación de locales
            </Link>{" "}
            e{" "}
            <Link href={RUTA_AIRE} className="text-copper-dark font-semibold hover:underline">
              instalación de aire acondicionado
            </Link>
            .
          </p>
          <p>
            En las sierras hay muchas casas de fin de semana y de alquiler temporario que pasan meses
            cerradas o que en temporada funcionan con más equipos de los que se pensaron. Antes del
            verano conviene revisar el tablero y los circuitos para que no salten las térmicas con
            la casa llena.
          </p>
        </div>
      </section>

      <ContactBanner />
    </>
  );
}
