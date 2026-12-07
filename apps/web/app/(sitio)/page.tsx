import type { Metadata } from "next";
import { metaPagina } from "@/lib/seo";
import Hero from "@/components/sections/Hero";
import DosRubros from "@/components/sections/DosRubros";
import ServicesGrid from "@/components/sections/ServicesGrid";
import FeaturedProjects from "@/components/sections/FeaturedProjects";
import Testimonials from "@/components/sections/Testimonials";
import CoverageArea from "@/components/sections/CoverageArea";
import BlogPreview from "@/components/sections/BlogPreview";
import SeoText from "@/components/sections/SeoText";
import CTAPresupuesto from "@/components/sections/CTAPresupuesto";
import ContactBanner from "@/components/sections/ContactBanner";

export const metadata: Metadata = metaPagina({
  titulo: "Electricista y aire acondicionado en Carlos Paz",
  descripcion:
    "Electricista e instalador de aire acondicionado en Carlos Paz para casas y comercios: arreglos, tableros, instalaciones eléctricas y colocación de splits.",
  ruta: "/",
  tituloAbsoluto: true,
});

export default function HomePage() {
  return (
    <>
      {/* 1. Hero — CTA principal + beneficios */}
      <Hero />

      {/* 1b. Los dos rubros: electricidad y aire acondicionado */}
      <DosRubros />

      {/* 2. Servicios principales */}
      <ServicesGrid />

      {/* 3. Proyectos destacados con imágenes */}
      <FeaturedProjects />

      {/* 4. Testimonios de clientes */}
      <Testimonials />

      {/* 5. Zona de cobertura + mapa */}
      <CoverageArea />

      {/* 6. Blog — últimos artículos */}
      <BlogPreview />

      {/* 7. Texto SEO rico */}
      <SeoText />

      {/* 8. Banner presupuesto */}
      <CTAPresupuesto />

      {/* 9. CTA contacto */}
      <ContactBanner />
    </>
  );
}
