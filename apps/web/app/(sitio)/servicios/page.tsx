import type { Metadata } from "next";
import Link from "next/link";
import { RUTA_AIRE, SERVICIOS, SLUG_AIRE, rutaServicio } from "@voltis/shared/negocio";
import { metaPagina } from "@/lib/seo";
import { CONTENIDO_SERVICIOS } from "@/lib/servicios";
import ContactBanner from "@/components/sections/ContactBanner";

export const metadata: Metadata = metaPagina({
  titulo: "Servicios de electricidad y aire acondicionado en Carlos Paz",
  descripcion:
    "Arreglos y fallas, tomacorrientes, ventiladores de techo, tableros, locales comerciales, instalaciones completas e instalación de aire acondicionado en Carlos Paz.",
  ruta: "/servicios",
});

// El aire acondicionado va aparte, destacado: es el otro rubro del negocio.
const principales = SERVICIOS.filter((s) => s.principal && s.slug !== SLUG_AIRE);
const secundarios = SERVICIOS.filter((s) => !s.principal);

export default function ServicesPage() {
  return (
    <>
      <section className="bg-ink text-white py-14 md:py-20">
        <div className="max-w-5xl mx-auto px-6 md:px-8">
          <h1 className="font-display text-4xl md:text-5xl font-bold mb-4">
            Electricidad y aire acondicionado en Carlos Paz
          </h1>
          <p className="text-muted text-lg max-w-3xl">
            Para casas y comercios. Decinos qué necesitás y te respondemos en el día por WhatsApp.
          </p>
        </div>
      </section>

      <section className="py-14 md:py-20 bg-white">
        <div className="max-w-5xl mx-auto px-6 md:px-8">
          <Link
            href={RUTA_AIRE}
            className="block bg-ink text-white rounded p-6 md:p-8 mb-12 border border-ink hover:border-copper transition-colors"
          >
            <p className="font-display text-copper text-xs font-semibold tracking-[0.2em] uppercase mb-2">
              Aire acondicionado
            </p>
            <h2 className="font-display text-2xl font-bold mb-2">Instalación de aire acondicionado →</h2>
            <p className="text-muted text-sm leading-relaxed max-w-3xl">
              {CONTENIDO_SERVICIOS[SLUG_AIRE].intro}
            </p>
          </Link>

          <h2 className="font-display text-lg font-semibold text-ink mb-4">Electricidad</h2>
          <div className="grid md:grid-cols-2 gap-6">
            {principales.map((s) => (
              <Link
                key={s.slug}
                href={rutaServicio(s.slug)}
                className="border border-warm-border rounded p-6 hover:border-copper transition-colors"
              >
                <h3 className="font-display text-xl font-bold text-ink mb-2">{s.nombre}</h3>
                <p className="text-warm-gray text-sm leading-relaxed">{CONTENIDO_SERVICIOS[s.slug].intro}</p>
              </Link>
            ))}
          </div>

          <h2 className="font-display text-lg font-semibold text-ink mt-12 mb-3">Otros servicios</h2>
          <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
            {secundarios.map((s) => (
              <li key={s.slug}>
                <Link href={rutaServicio(s.slug)} className="text-copper-dark hover:underline">
                  {s.corto}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/certificado-instalacion-electrica-apta" className="text-copper-dark hover:underline">
                Certificado de instalación apta
              </Link>
            </li>
          </ul>
        </div>
      </section>

      <ContactBanner />
    </>
  );
}
