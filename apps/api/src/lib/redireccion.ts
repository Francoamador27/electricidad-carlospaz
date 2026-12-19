// Dominios que redirigen con 301 al dominio principal, conservando ruta y query (el link del
// calendario .ics lleva el token en ?t=). Cada uno tiene su ruta "<host>/*" en wrangler.toml.
export const DOMINIO_PRINCIPAL = "voltiscba.com.ar";

const HOSTS_A_REDIRIGIR = new Set(["www.voltiscba.com.ar", "electricidadcarlospaz.proyectoswebsite.com"]);

export function redireccionDominio(url: string): Response | null {
  const u = new URL(url);
  if (!HOSTS_A_REDIRIGIR.has(u.hostname)) return null;
  const destino = `https://${DOMINIO_PRINCIPAL}${u.pathname}${u.search}`;
  return new Response(null, {
    status: 301,
    headers: { Location: destino, "Cache-Control": "public, max-age=86400" },
  });
}
