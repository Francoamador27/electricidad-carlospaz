import type { Metadata } from "next";
import Link from "next/link";
import { LOCALIDADES, MENSAJE_AIRE, RUTA_AIRE, SLUG_AIRE } from "@voltis/shared/negocio";
import { BENEFICIOS } from "@/components/sections/LandingServicio";
import ServicioJsonLd from "@/components/seo/ServicioJsonLd";
import BotonesContacto from "@/components/ui/BotonesContacto";
import FotoFranco from "@/components/ui/FotoFranco";
import IlustracionAire from "@/components/ui/IlustracionAire";
import { metaPagina } from "@/lib/seo";
import { CONTENIDO_SERVICIOS } from "@/lib/servicios";

// Página del segundo rubro del negocio. Los textos base (H1, qué incluye, preguntas) viven en
// lib/servicios.ts junto al resto de los servicios; acá están el diseño y las secciones propias.
const contenido = CONTENIDO_SERVICIOS[SLUG_AIRE];

// La genera scripts/generar-og-aire.mjs (1200 × 630, el tamaño que piden WhatsApp y Facebook).
const IMAGEN_OG_AIRE = {
  url: "/og/aire-acondicionado.jpg",
  width: 1200,
  height: 630,
  alt: "Voltis — Instalación de aire acondicionado en Carlos Paz y Punilla",
  type: "image/jpeg",
};

export const metadata: Metadata = {
  ...metaPagina({
    titulo: contenido.titulo,
    descripcion: contenido.descripcion,
    ruta: RUTA_AIRE,
    imagen: IMAGEN_OG_AIRE,
  }),
  keywords: [
    "instalación de aire acondicionado Carlos Paz",
    "instalador de aire acondicionado Carlos Paz",
    "instalación de split Carlos Paz",
    "colocación de aire acondicionado Punilla",
    "instalación aire acondicionado inverter Carlos Paz",
    "colocación de split Carlos Paz",
    "instalar aire acondicionado Villa Carlos Paz",
    "instalador de split Punilla",
    "precio instalación aire acondicionado Carlos Paz",
    "aire acondicionado Cosquín",
    "aire acondicionado La Falda",
  ],
};

const icono = {
  width: 24,
  height: 24,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

const ICONOS = [
  // Split
  <svg key="split" {...icono}>
    <rect x="2" y="5" width="20" height="8" rx="2" />
    <path d="M5 10h14M7 16v3M12 16v4M17 16v3" />
  </svg>,
  // Inverter (ahorro)
  <svg key="inverter" {...icono}>
    <path d="M12 2v20M3.34 7l17.32 10M3.34 17L20.66 7" />
    <path d="M9 4l3 3 3-3M9 20l3-3 3 3" />
  </svg>,
  // Obra
  <svg key="obra" {...icono}>
    <path d="M3 10.5L12 2l9 8.5V21H3V10.5z" />
    <path d="M9 21v-6h6v6" />
  </svg>,
  // Traslado
  <svg key="traslado" {...icono}>
    <path d="M4 8h13l-3-3M20 16H7l3 3" />
  </svg>,
];

const PASOS = [
  {
    titulo: "Nos pasás el equipo y el lugar",
    texto: "Modelo o frigorías y un par de fotos. Te respondemos en el día con el presupuesto.",
  },
  {
    titulo: "Revisamos la parte eléctrica",
    texto: "Miramos el tablero y el circuito. Si el equipo necesita su línea y su térmica, las dejamos hechas.",
  },
  {
    titulo: "Colocamos las dos unidades",
    texto: "Interior nivelada y con caída para el desagüe; exterior firme sobre ménsulas, con cañerías aisladas y prolijas.",
  },
  {
    titulo: "Vacío, prueba y entrega",
    texto: "Hacemos el vacío del circuito, lo ponemos en marcha y te lo dejamos andando, con la garantía por escrito.",
  },
];

// Valores orientativos de uso habitual para elegir un split.
const CAPACIDADES = [
  { ambiente: "Hasta 15 m²", ejemplo: "Dormitorio chico, escritorio", frigorias: "2.250 a 2.500" },
  { ambiente: "15 a 25 m²", ejemplo: "Dormitorio grande, comedor", frigorias: "3.000 a 3.500" },
  { ambiente: "25 a 35 m²", ejemplo: "Living comedor", frigorias: "4.500" },
  { ambiente: "35 a 50 m²", ejemplo: "Ambiente integrado, local chico", frigorias: "5.500 a 6.000" },
];

const ELECTRICIDAD = [
  {
    href: "/servicios/tableros-electricos",
    titulo: "Tablero al día",
    texto: "Si tu tablero tiene fusibles o no tiene disyuntor, conviene actualizarlo antes de sumar un aire.",
  },
  {
    href: "/servicios/agregados-electricos",
    titulo: "Tomacorriente para el equipo",
    texto: "Agregamos la toma donde va la unidad interior, tomada del circuito que corresponde.",
  },
  {
    href: "/servicios/instalaciones-domiciliarias",
    titulo: "Obra nueva o reforma",
    texto: "Dejamos previstos los aires de toda la casa junto con la instalación eléctrica.",
  },
];

export default function AireAcondicionadoPage() {
  return (
    <>
      <ServicioJsonLd
        slug={SLUG_AIRE}
        faq={contenido.faq}
        descripcion={contenido.descripcion}
        imagen={IMAGEN_OG_AIRE.url}
        otrosNombres={["Instalación de split", "Colocación de aire acondicionado", "Instalador de aire acondicionado"]}
        variantes={contenido.detalle}
      />

      {/* Hero: H1 y botones visibles sin hacer scroll, también en el celular. */}
      <section className="relative bg-ink text-white overflow-hidden">
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage: "radial-gradient(circle, #C4762A 1px, transparent 1px)",
            backgroundSize: "28px 28px",
            opacity: 0.035,
          }}
          aria-hidden="true"
        />
        <div className="relative max-w-7xl mx-auto px-6 md:px-8 pt-6 pb-10 md:pt-10 md:pb-20">
          <nav aria-label="Ruta de navegación" className="text-xs text-muted mb-6 md:mb-10">
            <Link href="/" className="hover:text-copper transition-colors">
              Inicio
            </Link>
            <span className="mx-2" aria-hidden="true">
              /
            </span>
            <span className="text-white">Aire acondicionado</span>
          </nav>

          <div className="grid lg:grid-cols-[1.25fr_1fr] gap-10 lg:gap-16 items-center">
            <div>
              <p className="font-display text-copper text-xs font-semibold tracking-[0.25em] uppercase mb-4">
                Carlos Paz · Punilla
              </p>
              <h1 className="font-display text-4xl md:text-6xl font-bold leading-[1.05] tracking-tight mb-5">
                {contenido.h1}
              </h1>
              <p className="text-muted text-base md:text-lg leading-relaxed mb-7 max-w-[560px]">
                {contenido.intro}
              </p>
              <BotonesContacto mensaje={MENSAJE_AIRE} className="mb-8" />
              <ul className="grid sm:grid-cols-3 gap-3 pt-6 border-t border-dark-border text-sm font-medium">
                {BENEFICIOS.map((b) => (
                  <li key={b} className="flex gap-2">
                    <span className="text-copper" aria-hidden="true">
                      ✓
                    </span>
                    {b}
                  </li>
                ))}
              </ul>
            </div>

            <div className="border border-dark-border rounded bg-ink-deep/60 p-5 md:p-6">
              <IlustracionAire className="w-full h-auto" />
            </div>
          </div>
        </div>
      </section>

      {/* Qué incluye */}
      <section className="bg-parchment border-b border-warm-border py-12 md:py-16">
        <div className="max-w-7xl mx-auto px-6 md:px-8 grid lg:grid-cols-[1fr_2fr] gap-8 lg:gap-16">
          <div>
            <p className="font-display text-copper-dark text-xs font-semibold tracking-[0.2em] uppercase mb-2">
              Qué incluye
            </p>
            <h2 className="font-display text-2xl md:text-3xl font-bold text-ink leading-tight">
              Una instalación completa, sin sorpresas
            </h2>
          </div>
          <ul className="grid sm:grid-cols-2 gap-x-8 gap-y-4">
            {contenido.incluye.map((item) => (
              <li key={item} className="flex gap-3 text-ink leading-relaxed">
                <span
                  className="shrink-0 w-6 h-6 rounded-full bg-copper-dark text-white text-xs font-bold grid place-items-center mt-0.5"
                  aria-hidden="true"
                >
                  ✓
                </span>
                {item}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Qué instalo */}
      <section className="py-14 md:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-6 md:px-8">
          <h2 className="font-display text-2xl md:text-3xl font-bold text-ink mb-8">{contenido.detalleTitulo}</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {contenido.detalle.map((d, i) => (
              <div key={d.titulo} className="border border-warm-border rounded p-6">
                <div className="text-copper-dark mb-4">{ICONOS[i]}</div>
                <h3 className="font-display font-semibold text-ink mb-2">{d.titulo}</h3>
                <p className="text-warm-gray text-sm leading-relaxed">{d.texto}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* El diferencial: instalador y electricista */}
      <section className="py-14 md:py-20 bg-ink text-white">
        <div className="max-w-7xl mx-auto px-6 md:px-8 grid lg:grid-cols-[280px_1fr_1fr] gap-8 lg:gap-12 items-start">
          <FotoFranco
            sizes="(min-width: 1024px) 280px, 112px"
            className="w-28 h-28 rounded-full lg:w-full lg:h-auto lg:aspect-[4/5] lg:rounded"
          />
          <div>
            <p className="font-display text-copper text-xs font-semibold tracking-[0.2em] uppercase mb-3">
              Instalador y electricista
            </p>
            <h2 className="font-display text-2xl md:text-3xl font-bold leading-tight mb-4">
              Instaladores de aire acondicionado y electricistas, el mismo equipo
            </h2>
            <p className="text-muted leading-relaxed mb-4">
              Soy Franco. Muchos aires fallan o hacen saltar la térmica porque quedaron enchufados a un
              circuito que no daba para más. Revisamos el tablero antes de colgar el equipo y dejamos la
              parte eléctrica resuelta, sin que tengas que llamar a nadie más.
            </p>
            <p className="text-muted leading-relaxed">
              Vamos en equipo a instalar, y te acompañamos de la consulta al equipo andando.
            </p>
          </div>
          <ul className="space-y-3">
            {ELECTRICIDAD.map((e) => (
              <li key={e.href}>
                <Link
                  href={e.href}
                  className="block border border-dark-border rounded p-5 hover:border-copper transition-colors"
                >
                  <h3 className="font-display font-semibold mb-1">{e.titulo} →</h3>
                  <p className="text-muted text-sm leading-relaxed">{e.texto}</p>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Pasos */}
      <section className="py-14 md:py-20 bg-parchment">
        <div className="max-w-7xl mx-auto px-6 md:px-8">
          <h2 className="font-display text-2xl md:text-3xl font-bold text-ink mb-8">Cómo es la instalación de un split</h2>
          <ol className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {PASOS.map((p, i) => (
              <li key={p.titulo} className="bg-white border border-warm-border rounded p-6">
                <span className="font-display block text-copper-dark text-3xl font-bold mb-3" aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="font-display font-semibold text-ink mb-2">{p.titulo}</h3>
                <p className="text-warm-gray text-sm leading-relaxed">{p.texto}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Capacidad */}
      <section className="py-14 md:py-20 bg-white">
        <div className="max-w-3xl mx-auto px-6 md:px-8">
          <h2 className="font-display text-2xl md:text-3xl font-bold text-ink mb-3">¿Cuántas frigorías necesito?</h2>
          <p className="text-warm-gray leading-relaxed mb-6">
            Una guía rápida para elegir el equipo según el tamaño del ambiente.
          </p>
          <div className="overflow-x-auto border border-warm-border rounded">
            <table className="w-full text-sm text-left">
              <thead className="bg-ink text-white font-display">
                <tr>
                  <th scope="col" className="px-4 py-3 font-semibold">Ambiente</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Por ejemplo</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Frigorías</th>
                </tr>
              </thead>
              <tbody>
                {CAPACIDADES.map((c) => (
                  <tr key={c.ambiente} className="border-t border-warm-border">
                    <th scope="row" className="px-4 py-3 font-semibold text-ink whitespace-nowrap">
                      {c.ambiente}
                    </th>
                    <td className="px-4 py-3 text-warm-gray">{c.ejemplo}</td>
                    <td className="px-4 py-3 text-ink whitespace-nowrap">{c.frigorias}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-warm-gray text-sm leading-relaxed mt-4">
            Son valores orientativos: si al ambiente le da el sol de la tarde, tiene mucho vidrio o el
            techo es alto, conviene subir un escalón. Contanos cómo es y te decimos cuál te sirve.
          </p>
        </div>
      </section>

      {/* Dónde: las localidades por su nombre, que es como se busca. */}
      <section className="py-14 md:py-20 bg-ink text-white">
        <div className="max-w-5xl mx-auto px-6 md:px-8">
          <h2 className="font-display text-2xl md:text-3xl font-bold mb-3">
            Instalación de aire acondicionado en Carlos Paz y todo Punilla
          </h2>
          <p className="text-muted leading-relaxed mb-6 max-w-3xl">
            Salimos desde Villa Carlos Paz e instalamos aires acondicionados split en casas, departamentos,
            cabañas y locales comerciales de estas localidades:
          </p>
          <ul className="flex flex-wrap gap-2 mb-6">
            {LOCALIDADES.map((l) => (
              <li key={l.slug} className="border border-dark-border rounded-full px-3 py-1.5 text-sm">
                {l.nombre}
              </li>
            ))}
          </ul>
          <Link href="/zonas" className="text-copper text-sm font-semibold hover:underline">
            Ver todas las zonas donde trabajamos →
          </Link>
        </div>
      </section>

      {/* Preguntas frecuentes */}
      <section className="py-14 md:py-20 bg-parchment">
        <div className="max-w-3xl mx-auto px-6 md:px-8">
          <h2 className="font-display text-2xl md:text-3xl font-bold text-ink mb-8">
            Preguntas frecuentes sobre la instalación de aire acondicionado
          </h2>
          <div className="space-y-3">
            {contenido.faq.map((item) => (
              <details key={item.q} className="bg-white border border-warm-border rounded p-5">
                <summary className="font-semibold text-ink cursor-pointer">{item.q}</summary>
                <p className="mt-3 text-warm-gray text-sm leading-relaxed">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Cierre */}
      <section className="bg-ink text-white py-14 md:py-20">
        <div className="max-w-3xl mx-auto px-6 md:px-8 text-center">
          <h2 className="font-display text-2xl md:text-4xl font-bold mb-3">Pedí tu presupuesto sin cargo</h2>
          <p className="text-muted mb-7">{contenido.cierre}</p>
          <BotonesContacto mensaje={MENSAJE_AIRE} className="justify-center" />
          <p className="mt-6 text-sm text-muted">
            ¿Preferís dejar tus datos?{" "}
            <Link href="/presupuesto" className="text-copper font-semibold hover:underline">
              Completá el formulario de presupuesto →
            </Link>
          </p>
        </div>
      </section>
    </>
  );
}
