import Link from "next/link";
import { RUTA_AIRE } from "@voltis/shared/negocio";

const RayoIcon = () => (
  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
  </svg>
);

const CopoIcon = () => (
  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 2v20M3.34 7l17.32 10M3.34 17L20.66 7" />
    <path d="M9 4l3 3 3-3M9 20l3-3 3 3" />
  </svg>
);

const RUBROS = [
  {
    Icon: RayoIcon,
    etiqueta: "Electricidad",
    titulo: "Electricista para casas y comercios",
    puntos: ["Arreglos y búsqueda de fallas", "Tableros, tomacorrientes y bocas de luz", "Instalaciones completas y locales comerciales"],
    href: "/servicios",
    cta: "Ver servicios de electricidad",
    oscuro: false,
  },
  {
    Icon: CopoIcon,
    etiqueta: "Aire acondicionado",
    titulo: "Instalación de aire acondicionado",
    puntos: ["Colocación de splits frío/calor en casas y locales", "Línea eléctrica y térmica propias del equipo", "Traslado de equipos de un ambiente a otro"],
    href: RUTA_AIRE,
    cta: "Ver instalación de aires",
    oscuro: true,
  },
];

// Los dos rubros del negocio, uno al lado del otro, apenas termina el hero.
export default function DosRubros() {
  return (
    <section className="bg-parchment pt-14 md:pt-20">
      <div className="max-w-7xl mx-auto px-6 md:px-8">
        <h2 className="font-display text-2xl md:text-3xl font-bold text-ink mb-6">
          Dos oficios, un mismo equipo
        </h2>
        <div className="grid md:grid-cols-2 gap-4">
          {RUBROS.map((r) => (
            <Link
              key={r.href}
              href={r.href}
              className={`group flex flex-col rounded p-6 md:p-8 border transition-colors hover:border-copper ${
                r.oscuro ? "bg-ink text-white border-ink" : "bg-white text-ink border-warm-border"
              }`}
            >
              <div className={`mb-4 ${r.oscuro ? "text-copper" : "text-copper-dark"}`}>
                <r.Icon />
              </div>
              <p
                className={`font-display text-xs font-semibold tracking-[0.2em] uppercase mb-2 ${
                  r.oscuro ? "text-copper" : "text-copper-dark"
                }`}
              >
                {r.etiqueta}
              </p>
              <h3 className="font-display text-xl md:text-2xl font-bold leading-tight mb-4">{r.titulo}</h3>
              <ul className={`space-y-2 text-sm leading-relaxed flex-1 ${r.oscuro ? "text-muted" : "text-warm-gray"}`}>
                {r.puntos.map((p) => (
                  <li key={p} className="flex gap-2">
                    <span className={r.oscuro ? "text-copper" : "text-copper-dark"} aria-hidden="true">
                      ✓
                    </span>
                    {p}
                  </li>
                ))}
              </ul>
              <div
                className={`mt-6 text-xs font-semibold tracking-wide uppercase flex items-center gap-1 ${
                  r.oscuro ? "text-copper" : "text-copper-dark"
                }`}
              >
                <span>{r.cta}</span>
                <span className="transition-transform duration-200 group-hover:translate-x-1">→</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
