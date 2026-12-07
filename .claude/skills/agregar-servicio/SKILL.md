---
name: agregar-servicio
description: Usar al sumar un servicio nuevo al sitio (o una landing propia como /aire-acondicionado), para que aparezca en el menú, el pie, el sitemap, llms.txt y tenga su página con SEO.
---

# Agregar un servicio al sitio

Un servicio se define en un solo lugar y el resto del sitio lo toma de ahí. Hay dos variantes:
con la plantilla común (`/servicios/<slug>`) o con página propia (como `/aire-acondicionado`).

## Pasos

1. **`packages/shared/src/negocio.ts`**: agregar la entrada en `SERVICIOS`.

   ```ts
   {
     slug: "tableros-electricos",
     nombre: "Tableros eléctricos",
     corto: "Tableros eléctricos",
     principal: true, // aparece en el menú y en las páginas de zona
     resumen: "Actualización de tableros, disyuntor diferencial y térmicas.",
     whatsapp: "Hola, necesito revisar o actualizar mi tablero eléctrico",
   },
   ```

   Para página propia, sumar `ruta: "/mi-ruta"`. `rutaServicio(slug)` devuelve esa ruta y
   `SERVICIOS_CON_PLANTILLA` la excluye de `/servicios/[slug]`.

2. **`apps/web/lib/servicios.ts`**: agregar la entrada en `CONTENIDO_SERVICIOS` (TypeScript obliga:
   es un `Record<SlugServicio, ...>`). Campos: `titulo`, `descripcion`, `etiqueta`, `h1`, `intro`,
   `incluye` (4 ítems), `detalleTitulo`, `detalle`, `faq` y `cierre`. Cerrar la lista de preguntas
   con `GARANTIA` y `ZONA`, como hacen las demás.

3. **Solo si tiene página propia**: crear `apps/web/app/(sitio)/<ruta>/page.tsx`. Tomar de modelo
   `app/(sitio)/aire-acondicionado/page.tsx`: metadata con `metaPagina()`, `<ServicioJsonLd slug=... faq=... />`
   y un único `<h1>` con `contenido.h1`.

4. **`apps/web/components/sections/ServicesGrid.tsx`**: si va en la portada, sumar la tarjeta.

5. **`apps/web/e2e/utils.ts`**: agregar la URL a `PAGINAS` (los tests de SEO recorren esa lista).

6. **Base de datos**: `pnpm db:seed` inserta el servicio nuevo sin pisar lo existente. Hace falta
   para que el panel lo ofrezca como tipo de trabajo.

No hay que tocar el sitemap, el pie, `llms.txt` ni el menú: salen de `SERVICIOS`.

## Reglas del contenido

- Título de hasta 75 caracteres contando " | Voltis". H1 con lo que la gente busca más "en Carlos Paz".
- Plural: "instalamos", "te pasamos el presupuesto", "Mandanos una foto".
- Sin "24/7", sin "urgencias", sin años de experiencia. Ver la skill `textos-del-sitio`.
- Las preguntas las hace el cliente ("¿Me pasan el precio por WhatsApp?"); las respuestas, el equipo.

## Verificar

```
pnpm lint
```

Después, levantar el sitio y revisar la página nueva (skill `verificar-sin-base` si no hay base):
un solo H1, título, descripción, canonical y que aparezca en `/sitemap.xml`.
