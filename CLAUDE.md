# Voltis

Sitio y panel de Voltis: electricidad e instalación de aire acondicionado en Carlos Paz y Punilla.
Sitio público estático con SEO local, panel `/admin` instalable (PWA) con agenda, consultas y
finanzas, y una API en un Worker. Detalle: [ARQUITECTURA.md](ARQUITECTURA.md). Decisiones: [PLAN.md](PLAN.md).

## Stack

- Monorepo pnpm 10 (`apps/*`, `packages/*`), TypeScript, Node 22 en el build de Pages.
- `apps/web`: Next 16.2 (App Router, `output: "export"`), React 19, Tailwind 4, Playwright. Ver @apps/web/AGENTS.md
- `apps/api`: Hono 4 en Cloudflare Workers (wrangler 4), `jose`, `worker-mailer`, `@vercel/blob`.
- `packages/db`: Drizzle ORM + Neon (Postgres, driver HTTP). Migraciones en `packages/db/drizzle`.
- `packages/shared`: datos del negocio, esquemas zod y tipos que usan web y api.

## Comandos (desde la raíz)

| Para | Comando |
| --- | --- |
| Instalar | `pnpm install` |
| Local (sitio `:3000` + API `:8787`) | `pnpm dev` |
| Tipos y lint de todo | `pnpm lint` |
| Solo tipos del sitio | `pnpm --filter @voltis/web exec tsc --noEmit` |
| Build del sitio (`apps/web/out`) | `pnpm build` |
| Tests e2e (build + Playwright) | `pnpm test` |
| Un test | `pnpm --filter @voltis/web exec playwright test agenda.spec.ts -g "texto"` |
| Generar migración tras tocar el esquema | `pnpm --filter @voltis/db db:generate` |
| Aplicar migraciones | `pnpm db:migrate` |
| Datos iniciales (idempotente) | `pnpm db:seed` |

Entorno local: `apps/web/.env.local` y `apps/api/.dev.vars`, copiados de sus `.example`. Las
migraciones y el seed leen `DATABASE_URL` de `apps/api/.dev.vars`.

## Dónde vive cada cosa

- `packages/shared/src/negocio.ts`: nombre, teléfono, horario, `LOCALIDADES` y `SERVICIOS`. De
  `SERVICIOS` salen menú, pie, sitemap, `llms.txt`, seed y `/servicios/[slug]`. `rutaServicio(slug)`
  da la URL (el aire tiene ruta propia: `/aire-acondicionado`).
- `apps/web/lib/servicios.ts`: textos de cada servicio (título, H1, incluye, detalle, FAQ, cierre).
- `apps/web/app/(sitio)/`: páginas públicas. Leen Neon en el build con `lib/contenido.ts`.
- `apps/web/app/admin/` y `components/admin/`: panel, todo `"use client"`, pide datos con
  `adminApi()` (`lib/admin-api.ts`). Estilos iOS en `app/admin/admin.css`.
- `apps/web/components/sections/`: secciones del sitio. `components/seo/`: JSON-LD.
- `apps/web/lib/seo.ts`: `metaPagina()` para title, description, canonical y Open Graph.
- `apps/api/src/index.ts`: rutas. `routes/admin.ts` tiene `crud(tabla, esquema)` para contenido.
  `lib/sesion.ts`: login del panel. `lib/fotos.ts`: Vercel Blob servido por `/img/*`.
- `packages/shared/src/admin.ts`, `consultas.ts`, `trabajos.ts`: esquemas zod de lo que recibe la API.
- `apps/web/e2e/`: tests. La API del panel se simula con `page.route`; `api.spec.ts` usa wrangler real.

## Convenciones

- **Todo en español**: nombres de variables, funciones, comentarios, mensajes de commit y textos.
  Rioplatense (vos) en lo que lee el cliente.
- **El sitio habla en plural**, como equipo: "instalamos", "te respondemos", "Escribinos". Nunca
  "una sola persona" ni "te atiendo yo". Los mensajes de WhatsApp precargados van en singular
  (los escribe el cliente).
- Comentarios cortos que explican el porqué, arriba de lo que no es obvio.
- Errores de la API: `{ ok: false, error: "codigo_en_snake" }` con el estado HTTP. El texto para el
  usuario se traduce en `MENSAJES` de `lib/admin-api.ts`.
- Validación con zod en `packages/shared`, usada igual por el formulario y por la API.
- Panel: clases `ios-*` y variables `--ios-*` de `admin.css`; componentes de `components/admin/ui.tsx`
  e `ios.tsx`. Campos con `claseInput` (16 px: con menos, Safari hace zoom).
- Sitio: tokens `ink`, `copper`, `copper-dark`, `parchment`, `warm-gray`, `warm-border`; títulos con
  `font-display`.
- Plata en centavos (enteros). Fechas con zona horaria, mostradas en hora de Córdoba con los helpers
  de `packages/shared/src/agenda.ts`.
- Commits: `Área: qué cambió` (ej. `Portada: quitar la sección Cómo trabajo`).

## Reglas

- **No hacer push ni deploy sin pedido explícito.** Un push a `master` despliega solo.
- **Contenido** (lo verifican PLAN.md y los tests):
  - Nada de "24/7" ni "urgencias eléctricas".
  - "matriculado" solo en "a través de un electricista matriculado".
  - Sin años de experiencia ni cantidad de clientes.
  - Aire acondicionado: no ofrecer preinstalación en obra (el cliente pierde la garantía del
    equipo). El split es lo destacado; el inverter se menciona sin destacarlo.
- **SEO**: un solo `<h1>` por página; título de hasta 75 caracteres con la marca incluida; cada
  página nueva del sitio va en `PAGINAS` de `apps/web/e2e/utils.ts` y en `app/sitemap.ts`.
- **Panel**: nunca indexable (`robots` en `app/admin/layout.tsx`). Datos de clientes solo detrás
  del login; nada de eso en el sitio, el sitemap ni `llms.txt`.
- **Secretos**: nunca en el repo. `.env*` y `.dev.vars*` están en `.gitignore`.
- Después de tocar código: `pnpm lint`. Después de tocar el panel: los tests de `agenda.spec.ts` y
  `pwa.spec.ts` (ver la skill `verificar-sin-base` si no hay base).
- Los tests buscan por texto y por etiqueta: al cambiar un texto visible, buscarlo en `apps/web/e2e`.

## Deploy y entornos

- Un solo entorno: producción, en `electricidadcarlospaz.proyectoswebsite.com`. Paso a paso en
  [DEPLOY.md](DEPLOY.md).
- Sitio: Cloudflare Pages, build `pnpm --filter @voltis/web build`, salida `apps/web/out`.
- API: Worker `voltis-api`, enganchado a `/api/*`, `/admin/api/*` y `/img/*` del mismo dominio
  (`apps/api/wrangler.toml`). No lleva Custom domain.
- El contenido editado en el panel se ve recién al regenerar el sitio: botón "Publicar" →
  `/admin/api/publicar` → deploy hook de Pages.
- Neon: rama `dev` para local, rama principal para producción.

## Trampas conocidas

- **Sin `DATABASE_URL` real no hay build ni páginas del sitio.** `lib/contenido.ts` consulta Neon al
  importarse. Para trabajar sin base, usar la skill `verificar-sin-base`.
- **`robots: undefined` en la metadata pisa la del layout.** En `metaPagina()` las claves opcionales
  se agregan con spread condicional, no con `undefined`.
- **`NEXT_PUBLIC_API_URL` no se define en producción.** Si se define, el sitio llama a otro origen
  y la API lo rechaza.
- **Next guarda las respuestas de Neon entre builds**: el script `prebuild` borra esa caché. No quitarlo.
- **`dynamicParams = false`**: en `next dev`, una URL dinámica inexistente da 500, no 404.
- **El panel no tiene rutas dinámicas** (export estático): el id va en `?id=`, no en la URL.
- **`getByLabel` de Playwright matchea por subcadena**: un `aria-label` con "hora", "nombre" o
  "título" puede romper tests del formulario de la agenda.
- **Animaciones con `transform` en un contenedor** descolocan los elementos `position: fixed` de
  adentro (botón flotante, barra de guardar). En el panel, las pantallas entran solo con opacidad.
- **Archivos con CRLF y LF mezclados**: para reemplazos de varias líneas, usar la herramienta de
  edición y no reemplazos por script.
- **Windows / PowerShell 5.1**: no hay `&&`; `git` puede no estar en el PATH de la sesión
  (`C:\Program Files\Git\cmd\git.exe`). Ver la skill `subir-cambios`.
- **Service worker del panel**: solo se registra en producción; en `next dev` no existe.
