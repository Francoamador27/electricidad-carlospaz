import { LOCALIDADES, SERVICIOS, rutaServicio } from "@voltis/shared/negocio";
import { SITE_URL } from "@/lib/site";
import { Breadcrumbs, JsonLd } from "@/components/seo/JsonLd";

type Slug = (typeof SERVICIOS)[number]["slug"];

type Props = {
  slug: Slug;
  faq?: { q: string; a: string }[];
  descripcion?: string;
  /** Ruta de la imagen del servicio, ej. "/og/aire-acondicionado.jpg". */
  imagen?: string;
  /** Otras formas de buscar el servicio, ej. "Colocación de split". */
  otrosNombres?: string[];
  /** Variantes que se ofrecen (split inverter, preinstalación...), como catálogo del servicio. */
  variantes?: { titulo: string; texto: string }[];
};

export default function ServicioJsonLd({ slug, faq, descripcion, imagen, otrosNombres, variantes }: Props) {
  const servicio = SERVICIOS.find((s) => s.slug === slug)!;
  const url = rutaServicio(slug);
  const dentroDeServicios = url.startsWith("/servicios/");
  return (
    <>
      <Breadcrumbs
        items={[
          ...(dentroDeServicios ? [{ nombre: "Servicios", url: "/servicios" }] : []),
          { nombre: servicio.nombre, url },
        ]}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Service",
          name: servicio.nombre,
          serviceType: servicio.nombre,
          ...(descripcion && { description: descripcion }),
          ...(imagen && { image: `${SITE_URL}${imagen}` }),
          url: `${SITE_URL}${url}`,
          provider: { "@id": `${SITE_URL}/#organization` },
          areaServed: LOCALIDADES.map((l) => ({ "@type": "City", name: l.nombre })),
          ...(otrosNombres?.length && { alternateName: otrosNombres }),
          ...(variantes?.length && {
            hasOfferCatalog: {
              "@type": "OfferCatalog",
              name: servicio.nombre,
              itemListElement: variantes.map((v) => ({
                "@type": "Offer",
                itemOffered: { "@type": "Service", name: v.titulo, description: v.texto },
              })),
            },
          }),
        }}
      />
      {faq && faq.length > 0 && (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: faq.map((f) => ({
              "@type": "Question",
              name: f.q,
              acceptedAnswer: { "@type": "Answer", text: f.a },
            })),
          }}
        />
      )}
    </>
  );
}
