# Arquitectura de Voltis (y cómo replicarla para otro cliente)

Este documento explica cómo está armado el proyecto: el sitio, el panel, la API y la base de datos.
Sirve como plantilla para levantar un sitio nuevo con la misma estructura (por ejemplo, Esencia Beauty).

Para el paso a paso de la puesta en producción, ver [DEPLOY.md](DEPLOY.md).

## 1. La idea en una página

Son cuatro piezas, todas en servicios con plan gratuito:

| Pieza | Qué es | Dónde corre |
| --- | --- | --- |
| **Sitio público** | Páginas HTML estáticas, generadas una vez en el build | Cloudflare Pages |
| **Panel** (`/admin`) | App de una sola página, instalable en el celular (PWA) | Cloudflare Pages (mismos archivos estáticos) |
| **API** | Un único Worker que atiende formularios, panel, fotos y tareas programadas | Cloudflare Workers |
| **Base de datos** | Postgres | Neon |

Las fotos se guardan en Vercel Blob y los avisos por mail salen por SMTP.

```
                     tudominio.com
                           │
            ┌──────────────┴───────────────┐
            │         Cloudflare           │
            │                              │
   /  /servicios  /admin ...     /api/*  /admin/api/*  /img/*
            │                              │
     Cloudflare Pages               Worker (Hono)
     (HTML estático)                       │
            ▲                    ┌─────────┼──────────┐
            │ build              │         │          │
            │                  Neon   Vercel Blob   SMTP / Web Push
            └── lee Neon ────────┘     (fotos)      (avisos)
```

Tres decisiones explican casi todo lo demás:

1. **El sitio es estático.** Next genera todas las páginas en el build leyendo la base. No hay
   servidor: carga rápido, es barato y Google lo rastrea sin problemas.
2. **Sitio y API comparten dominio.** El Worker se engancha a tres rutas del mismo dominio, así que en
   producción no hay CORS y la cookie de sesión del panel es `SameSite=Strict`.
3. **El contenido editable vive en la base; los datos del negocio viven en el código.** Lo que el
   dueño cambia seguido (blog, proyectos, zonas, reseñas) se edita desde el panel. Lo que define al
   negocio (nombre, teléfono, lista de servicios) está en un archivo compartido.

## 2. Estructura del repositorio

Monorepo con pnpm workspaces:

```
apps/
  web/        Sitio público + panel (Next, export estático)
  api/        Worker de Cloudflare (Hono)
packages/
  db/         Esquema de la base, migraciones y datos iniciales (Drizzle + Neon)
  shared/     Datos del negocio, validaciones (zod) y tipos que usan web y api
```

`packages/shared` es el punto de unión: el formulario del sitio y la API validan con el mismo esquema
zod, así que no pueden desincronizarse.

Comandos desde la raíz:

| Comando | Qué hace |
| --- | --- |
| `pnpm dev` | Levanta el sitio (`:3000`) y la API (`:8787`) a la vez |
| `pnpm build` | Genera el sitio estático en `apps/web/out` |
| `pnpm lint` | Tipos y lint de todos los paquetes |
| `pnpm db:migrate` | Aplica las migraciones a la base |
| `pnpm db:seed` | Carga los datos iniciales |
| `pnpm test` | Build + tests end-to-end (Playwright) |

## 3. Frontend: `apps/web`

Next 16 (App Router), React 19 y Tailwind 4, con `output: "export"` en
[next.config.ts](apps/web/next.config.ts). El resultado es una carpeta `out/` de archivos estáticos.

> Esta versión de Next tiene cambios respecto de las anteriores. Antes de escribir código, leer la
> guía correspondiente en `node_modules/next/dist/docs/` (ver [AGENTS.md](apps/web/AGENTS.md)).

### 3.1 Dos zonas dentro de `app/`

| Carpeta | Qué contiene | Cómo se dibuja |
| --- | --- | --- |
| `app/(sitio)/` | Portada, servicios, zonas, blog, proyectos, contacto, presupuesto | En el build, leyendo Neon |
| `app/admin/` | Panel: agenda, consultas, finanzas, contenido, configuración | En el navegador, llamando a la API |

Cada zona tiene su `layout.tsx`. El del sitio pone encabezado, pie, botón de WhatsApp, datos
estructurados y medición. El del panel pone el manifest de la PWA, `noindex` y los estilos tipo iOS.

### 3.2 Sitio público

- **Contenido desde la base**: [lib/contenido.ts](apps/web/lib/contenido.ts) lee Neon con
  `getDb(process.env.DATABASE_URL)`. Corre solo en el build (y en `next dev`). En desarrollo muestra
  también los borradores.
- **Páginas dinámicas** (`/blog/[slug]`, `/zonas/[slug]`, `/proyectos/[slug]`, `/servicios/[slug]`):
  usan `generateStaticParams` con `dynamicParams = false`, así que solo existen las URL generadas.
- **Datos del negocio**: [packages/shared/src/negocio.ts](packages/shared/src/negocio.ts) tiene nombre,
  teléfono, horario, localidades y la lista `SERVICIOS`. De esa lista salen el menú, el pie, el
  sitemap, `llms.txt` y las páginas de servicio.
- **Textos de cada servicio**: [lib/servicios.ts](apps/web/lib/servicios.ts) (título, H1, qué incluye,
  preguntas frecuentes). Una plantilla común, `LandingServicio`, los dibuja.
- **SEO**: `metaPagina()` en [lib/seo.ts](apps/web/lib/seo.ts) arma título, descripción, canonical,
  Open Graph y Twitter. Los datos estructurados están en `components/seo/`. Además hay
  [sitemap.ts](apps/web/app/sitemap.ts), [robots.ts](apps/web/app/robots.ts) y `llms.txt`.
- **Formularios** (contacto y presupuesto): validan con el esquema compartido, pasan por Turnstile
  (antispam de Cloudflare) y envían a `/api/consultas`.
- **Medición**: [lib/tracking.ts](apps/web/lib/tracking.ts) registra clics de WhatsApp y llamadas en
  `/api/eventos` y dispara las conversiones de Google Ads y GA4.

### 3.3 Panel (`/admin`)

- **Sin servidor propio**: son páginas estáticas con `"use client"`. Todo lo que muestran lo piden a
  la API con `adminApi()` de [lib/admin-api.ts](apps/web/lib/admin-api.ts), que envía la cookie de
  sesión.
- **Estructura**: `AdminShell` verifica la sesión (`/admin/api/yo`), muestra el login si hace falta y
  dibuja la navegación: pestañas inferiores en el celular, barra lateral en la computadora.
- **App instalable**: manifest en `public/admin/manifest.webmanifest`, service worker en
  `public/admin-sw.js` con alcance `/admin`, y estilos en [admin.css](apps/web/app/admin/admin.css).
  El service worker guarda la interfaz, nunca los datos de la API.
- **Secciones**: agenda de trabajos (mes, semana, día y lista), consultas recibidas, finanzas,
  proyectos, blog, zonas, reseñas, fotos de la portada y configuración.
- **Publicar**: como el sitio es estático, los cambios de contenido se ven recién al regenerarlo. El
  botón "Publicar" llama a `/admin/api/publicar`, que dispara un deploy hook de Cloudflare Pages.

### 3.4 Variables del sitio

Se leen en el build. En local van en `apps/web/.env.local`; en producción, en Cloudflare Pages.

| Variable | Para qué |
| --- | --- |
| `DATABASE_URL` | Lectura de Neon durante el build |
| `NEXT_PUBLIC_SITE_URL` | Dominio del sitio (canonical, sitemap, Open Graph) |
| `NEXT_PUBLIC_API_URL` | Solo en local (`http://localhost:8787`). En producción no se define |
| `NEXT_PUBLIC_IMG_URL` | Base de las fotos (`https://dominio/img`) |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Clave pública del antispam |
| `NEXT_PUBLIC_GTM_ID`, `NEXT_PUBLIC_GA4_ID`, `NEXT_PUBLIC_GOOGLE_ADS_*` | Medición (opcionales) |

## 4. Backend: `apps/api` (el Worker)

Un solo Worker escrito con Hono. La entrada es [src/index.ts](apps/api/src/index.ts).

### 4.1 Rutas del dominio que atiende

Se declaran en [wrangler.toml](apps/api/wrangler.toml) como rutas del mismo dominio del sitio:

| Ruta | Quién la usa | Protección |
| --- | --- | --- |
| `/api/consultas` | Formularios del sitio | Validación, honeypot y Turnstile |
| `/api/eventos` | Clics de WhatsApp y llamadas | Validación |
| `/api/agenda.ics` | Calendario del teléfono | Token secreto en la URL |
| `/api/health` | Chequeo de que el Worker responde | Ninguna |
| `/admin/api/auth/*` | Login y cierre de sesión del panel | Turnstile y bloqueo por intentos |
| `/admin/api/*` | Todo el panel | Cookie de sesión |
| `/img/*` | Fotos del sitio | Pública, con caché |

El Worker **no** lleva "Custom domain": se engancha solo a esas rutas. El dominio completo queda
asignado al proyecto de Pages.

### 4.2 Organización del código

```
src/
  index.ts          Arma la app, CORS, rutas y la tarea programada
  env.ts            Tipos de las variables y secretos
  routes/
    consultas.ts    Recibe un formulario: valida, guarda, avisa por mail y por push
    eventos.ts      Registra clics de contacto
    auth.ts         Login y salir
    admin.ts        CRUD de contenido, config, consultas, estadísticas, subida de fotos, publicar
    trabajos.ts     Agenda: trabajos, pagos y gastos
    finanzas.ts     Totales por período y exportación CSV
    avisos.ts       Notificaciones push y calendario .ics
  lib/
    sesion.ts       Sesión del panel
    turnstile.ts    Verificación del antispam
    fotos.ts        Guardar y servir fotos
    correo.ts, aviso.ts   Mail de aviso por SMTP
    push.ts         Web Push
    programadas.ts  Lo que corre con el cron
    ics.ts          Genera el calendario
```

`admin.ts` tiene una función `crud(tabla, esquema)` que genera listar, ver, crear, editar y borrar
para cualquier tabla de contenido. Sumar una sección nueva al panel es una línea más ahí.

### 4.3 Cómo funciona el login del panel

Está en [lib/sesion.ts](apps/api/src/lib/sesion.ts):

- Un usuario y una contraseña, guardados como secretos del Worker (no hay tabla de usuarios).
- El login pide Turnstile y bloquea por intentos fallidos (tabla `admin_intentos`).
- La sesión es un JWT firmado en una cookie `HttpOnly`, `Secure`, `SameSite=Strict`, de 30 días.
- La clave de firma depende de la contraseña: cambiarla cierra todas las sesiones.
- Los pedidos que modifican datos verifican el encabezado `Origin` contra `ALLOWED_ORIGINS`.
- Falla cerrado: si faltan los secretos, nadie entra.
- En local, `ADMIN_SIN_AUTH=1` en `.dev.vars` deja entrar sin login. Nunca en producción.

### 4.4 Fotos

- El panel achica y convierte cada foto a WebP en el navegador, en varios anchos, antes de subirla.
- `/admin/api/uploads` las guarda en Vercel Blob (store privado).
- El sitio las pide a `/img/<clave>`: el Worker las lee una vez y las deja en la caché de Cloudflare
  por un año.
- Todo el acceso al almacenamiento está en [lib/fotos.ts](apps/api/src/lib/fotos.ts). Para cambiar de
  proveedor (por ejemplo a Cloudflare R2) alcanza con ese archivo.

### 4.5 Tareas programadas y avisos

- Un Cron Trigger corre cada 15 minutos (`[triggers]` en `wrangler.toml`) y ejecuta
  [lib/programadas.ts](apps/api/src/lib/programadas.ts): recordatorios antes de cada trabajo y
  resumen del día a las 7:00.
- Cada consulta nueva dispara un mail por SMTP y una notificación push a los celulares que la
  activaron (claves VAPID, tabla `suscripciones_push`).
- Los avisos se mandan con `waitUntil`: la respuesta al visitante no espera al mail.

### 4.6 Variables y secretos del Worker

Las no sensibles van en `[vars]` de `wrangler.toml`; el resto son secretos del dashboard. En local,
todas en `apps/api/.dev.vars` (hay un `.dev.vars.example`).

| Nombre | Para qué | Tipo |
| --- | --- | --- |
| `ALLOWED_ORIGINS` | Dominio del sitio (CORS en local, chequeo de origen) | var |
| `SMTP_HOST`, `SMTP_PORT` | Servidor de mail | var |
| `DATABASE_URL` | Conexión a Neon | secreto |
| `TURNSTILE_SECRET` | Antispam | secreto |
| `ADMIN_USUARIO`, `ADMIN_PASSWORD`, `ADMIN_SESSION_SECRET` | Login del panel (12+ y 32+ caracteres) | secreto |
| `SMTP_USER`, `SMTP_PASS`, `AVISO_DESTINO` | Mail de avisos | secreto |
| `BLOB_READ_WRITE_TOKEN`, `BLOB_ACCESS` | Fotos en Vercel Blob | secreto |
| `PAGES_DEPLOY_HOOK_URL` | Botón "Publicar" | secreto |
| `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT` | Notificaciones push | secreto |

## 5. Base de datos: `packages/db`

Drizzle ORM sobre Neon, con el driver HTTP (`@neondatabase/serverless`). Ese driver funciona tanto en
el Worker como en el build de Next, sin conexiones abiertas.

- [src/schema.ts](packages/db/src/schema.ts): las tablas.
- `drizzle/`: migraciones SQL generadas con `drizzle-kit generate`.
- `scripts/seed.ts` y `seed/`: datos iniciales (servicios, zonas, proyectos y artículos de ejemplo).

| Tabla | Contenido |
| --- | --- |
| `servicios`, `zonas`, `proyectos`, `posts`, `resenas` | Contenido del sitio, con estado borrador o publicado |
| `consultas` | Lo que llega por los formularios |
| `eventos` | Clics de WhatsApp y llamadas |
| `config` | Ajustes editables desde el panel (clave y valor) |
| `trabajos`, `trabajo_pagos`, `trabajo_gastos` | Agenda y finanzas |
| `suscripciones_push` | Celulares con notificaciones activas |
| `admin_intentos` | Intentos de login fallidos |

Conviene usar dos ramas de Neon: `dev` para local y previews, y la principal para producción.

## 6. Recorridos completos

**Un visitante manda una consulta**

1. El formulario valida con el esquema compartido y obtiene el token de Turnstile.
2. `POST /api/consultas`: el Worker vuelve a validar, descarta bots y verifica Turnstile.
3. Guarda la fila en `consultas`.
4. Responde al visitante y, en segundo plano, manda el mail y la notificación push.

**El dueño publica un artículo**

1. Entra a `/admin`, escribe el artículo y lo guarda como publicado (`PUT /admin/api/posts/:id`).
2. Toca "Publicar": el Worker llama al deploy hook de Pages.
3. Pages corre el build, que lee Neon y regenera todo el sitio. En uno o dos minutos está online.

**El dueño agenda un trabajo**

1. En el panel, Agenda, botón "+". El formulario envía `POST /admin/api/trabajos`.
2. El trabajo aparece en el calendario al instante (no hace falta publicar: el panel lee la API).
3. El cron manda el recordatorio antes del horario.

## 7. Replicar el proyecto para otro cliente (Esencia Beauty)

### 7.1 Punto de partida

1. Copiar el repo a uno nuevo y borrar el historial (`.git`) para empezar limpio.
2. Buscar y reemplazar el nombre del paquete: `@voltis/` por `@esencia/` y `voltis` por `esencia` en
   los `package.json`, imports, `transpilePackages` de `next.config.ts` y `name` de `wrangler.toml`.
3. Renombrar las claves que llevan la marca: la cookie `voltis_sesion`, y las claves de
   `localStorage` del panel y de la medición que empiezan con `voltis`.
4. `pnpm install` y confirmar que `pnpm lint` pasa antes de tocar contenido.

### 7.2 Qué cambiar, en orden

| Paso | Archivo | Qué poner |
| --- | --- | --- |
| 1 | [packages/shared/src/negocio.ts](packages/shared/src/negocio.ts) | Nombre, teléfono, WhatsApp, horario, localidades y la lista de servicios del salón |
| 2 | [apps/web/lib/servicios.ts](apps/web/lib/servicios.ts) | Textos de cada servicio: H1, qué incluye, preguntas frecuentes |
| 3 | [apps/web/app/globals.css](apps/web/app/globals.css) | Colores y tipografías de la marca |
| 4 | `apps/web/public/` | Logo, favicon e íconos del panel (hay un script que genera los íconos) |
| 5 | [apps/web/app/layout.tsx](apps/web/app/layout.tsx) y `app/(sitio)/layout.tsx` | Título y descripción por defecto, y el tipo de negocio en los datos estructurados |
| 6 | `apps/web/components/sections/` | Secciones de la portada |
| 7 | [packages/db/seed/](packages/db/seed/) | Zonas, proyectos y artículos iniciales |
| 8 | [apps/api/wrangler.toml](apps/api/wrangler.toml) | Nombre del Worker, las tres rutas con el dominio nuevo y `ALLOWED_ORIGINS` |
| 9 | [apps/web/lib/site.ts](apps/web/lib/site.ts) | Dominio por defecto |

### 7.3 Qué adaptar al rubro

El proyecto está pensado para un oficio que va al domicilio del cliente. Un salón de belleza atiende
en un local, y eso cambia varias cosas:

| En Voltis | En Esencia Beauty |
| --- | --- |
| Zona de servicio, sin dirección | Dirección fija: agregar domicilio, mapa y coordenadas a los datos estructurados |
| Tipo `Electrician` en los datos estructurados | `BeautySalon` (o `HairSalon`, `NailSalon`, según el caso) |
| Páginas por localidad (`/zonas`) | Probablemente sobran, o se reducen a los barrios cercanos |
| `proyectos` (trabajos realizados) | Galería de trabajos: antes y después |
| Agenda de trabajos, cargada por el dueño | Turnos, con profesional y duración por servicio |
| Formulario de presupuesto | Pedido de turno |
| Finanzas por tipo de trabajo | Sirve igual: ingresos por servicio y por profesional |
| Mapas y "cómo llegar" hacia el cliente | No hacen falta en la agenda |

Lo que se reutiliza sin cambios: la estructura del monorepo, el login del panel, la subida de fotos,
el blog, las reseñas, el SEO, la medición, las notificaciones y el circuito de publicación.

### 7.4 Decisión a tomar antes de empezar: reserva de turnos online

Hoy la agenda es interna: solo el dueño carga los trabajos. Si los clientes del salón van a reservar
turno desde el sitio, es una funcionalidad nueva y la más grande del proyecto. Necesita:

- Una ruta pública nueva (por ejemplo `/api/turnos`) con horarios disponibles y creación de reserva.
- Reglas de disponibilidad: horario del local, duración de cada servicio, profesionales y feriados.
- Control de superposición en la base, para que dos personas no tomen el mismo horario.
- Confirmación al cliente (WhatsApp o mail) y forma de cancelar.
- Protección antispam, igual que los formularios.

La alternativa simple es mantener el pedido de turno por WhatsApp o formulario, y que el salón lo
cargue en la agenda del panel. Funciona con lo que ya existe.

### 7.5 Cuentas y servicios a crear

| Servicio | Para qué | Dato que entrega |
| --- | --- | --- |
| Neon | Base de datos | `DATABASE_URL` (rama principal y rama dev) |
| Cloudflare | Dominio, Pages, Worker y Turnstile | Zona DNS, site key y secret key |
| Vercel Blob | Fotos | `BLOB_READ_WRITE_TOKEN` |
| Casilla de mail con SMTP | Avisos de consultas | Usuario y contraseña |
| GitHub | Repositorio, conectado a Pages y al Worker | — |

El dominio tiene que estar como zona en la misma cuenta de Cloudflare que el Worker: las rutas
dependen de eso.

### 7.6 Puesta en marcha

1. Crear la base en Neon y correr `pnpm db:migrate` y `pnpm db:seed`.
2. Completar `apps/web/.env.local` y `apps/api/.dev.vars` a partir de los `.example`.
3. `pnpm dev` y revisar sitio y panel en local.
4. Crear el proyecto de Pages (build `pnpm --filter @esencia/web build`, salida `apps/web/out`) y
   cargar sus variables.
5. Crear el Worker desde `apps/api` y cargar sus secretos.
6. Asignar el dominio al proyecto de Pages (no al Worker).
7. Probar en producción: un formulario, el login del panel, subir una foto y "Publicar".

El detalle de cada paso, con los valores exactos, está en [DEPLOY.md](DEPLOY.md).

## 8. Reglas que conviene mantener

- **Nada de secretos en el repo.** Van en `.env.local`, `.dev.vars` o el dashboard.
- **`NEXT_PUBLIC_API_URL` sin definir en producción.** Si se define, el sitio llama a otro origen y la
  API lo rechaza.
- **El Worker sin Custom domain.** Solo rutas; si se le asigna el dominio, tapa el sitio.
- **Después de editar contenido, publicar.** El sitio no cambia hasta el próximo build.
- **Un solo H1 por página y títulos de hasta 75 caracteres.** Los tests de SEO lo verifican.
- **El panel nunca se indexa.** `noindex` en su layout y `Disallow: /admin` en `robots.txt`.
