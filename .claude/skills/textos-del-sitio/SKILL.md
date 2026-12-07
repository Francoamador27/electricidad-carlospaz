---
name: textos-del-sitio
description: Usar al escribir o cambiar cualquier texto que lee el cliente (portada, servicios, landings, preguntas frecuentes, títulos y descripciones SEO), para respetar la voz, las reglas de contenido y los tests.
---

# Textos del sitio

## Dónde está cada texto

| Texto | Archivo |
| --- | --- |
| Nombre, teléfono, horario, lista de servicios, mensajes de WhatsApp | `packages/shared/src/negocio.ts` |
| Páginas de servicio (H1, incluye, detalle, preguntas, cierre) | `apps/web/lib/servicios.ts` |
| Portada | `apps/web/components/sections/` (`Hero`, `DosRubros`, `ServicesGrid`, `SeoText`, ...) |
| Menú y pie | `apps/web/components/layout/Header.tsx` y `Footer.tsx` |
| Landing de aire acondicionado | `apps/web/app/(sitio)/aire-acondicionado/page.tsx` |
| Título y descripción por defecto, datos del negocio para Google | `apps/web/app/layout.tsx` y `app/(sitio)/layout.tsx` |
| Resumen para asistentes de IA | `apps/web/lib/llms.ts` |
| Zonas, blog, proyectos y reseñas | **Base de datos**: se editan desde el panel, no en el código |

## Voz

- **Plural, como equipo**: "instalamos", "revisamos", "te pasamos el presupuesto", "Escribinos",
  "Mandanos una foto", "Contanos". Sección del menú: "Quiénes somos".
- **Nunca** "una sola persona", "la misma persona" ni "te atiendo yo": van en equipo a instalar.
  Se puede decir "Soy Franco" junto a su foto, seguido de plural ("Con mi equipo te acompañamos...").
- **Rioplatense**, de vos: "tenés", "querés", "decinos".
- **Las preguntas frecuentes las hace el cliente**: "¿Hasta dónde van?", "¿Me pasan el precio?".
- **Los mensajes de WhatsApp precargados van en singular**: los escribe el cliente
  ("Hola, necesito un electricista").
- Frases cortas, concretas, sin adjetivos de venta. Decir qué se hace y qué recibe el cliente.

## Lo que no se puede decir

- "24/7" ni "urgencias eléctricas".
- "matriculado", salvo en la frase "a través de un electricista matriculado" (constante
  `CERTIFICADO_GESTION` en `lib/servicios.ts`).
- Años de experiencia, cantidad de clientes o de trabajos.
- Precios en cifras: se responde con de qué depende y "presupuesto sin cargo".
- **Aire acondicionado**: no ofrecer preinstalación en obra ni dejar cañerías embutidas (el cliente
  pierde la garantía del equipo). El split es lo destacado; el inverter se menciona en una frase,
  sin tarjeta ni título propio.

## SEO de cada página

- Un solo `<h1>`, con lo que la gente busca y la localidad: "Tableros eléctricos en Carlos Paz".
- Título de hasta 75 caracteres **contando " | Voltis"**, que agrega `metaPagina()`.
- Descripción de más de 50 caracteres, con el servicio, la zona y un motivo para escribir.
- Encabezados en orden (H2 y después H3), con las palabras de la búsqueda cuando suena natural:
  "¿Cuántas frigorías necesito?" funciona mejor que "¿Qué capacidad necesito?".
- Nombrar las localidades por su nombre (Cosquín, Tanti, La Falda): así se busca.

## Después de cambiar un texto

1. Buscar el texto viejo en `apps/web/e2e/`: varios tests lo esperan literal
   (ej. `getByText("Trabajamos con garantía escrita")`, el H1 de la landing de aire, los links del menú).
2. Si cambió un nombre de servicio, revisar `negocio.ts`: de ahí salen menú, pie y sitemap.
3. `pnpm lint`.

## Ejemplo

Antes: "Instalo tu split y, como soy electricista, te dejo la línea eléctrica."

Después: "Instalamos tu split en casa o en tu local y, como somos electricistas, también te dejamos
la línea eléctrica y la térmica que el equipo necesita."
