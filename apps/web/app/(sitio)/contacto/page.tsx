import type { Metadata } from "next";
import { metaPagina } from "@/lib/seo";
import ContactoForm from "@/components/forms/ContactoForm";
import { Breadcrumbs } from "@/components/seo/JsonLd";

export const metadata: Metadata = metaPagina({
  titulo: "Contacto — Electricista y aire acondicionado en Carlos Paz",
  descripcion:
    "Contactá a Voltis, electricista e instalador de aire acondicionado en Carlos Paz y Punilla. WhatsApp, teléfono o formulario: respondemos en el día.",
  ruta: "/contacto",
});

export default function ContactoPage() {
  return (
    <>
      <Breadcrumbs items={[{ nombre: "Contacto", url: "/contacto" }]} />
      <ContactoForm />
    </>
  );
}
