# Despliegue en Cloudflare

Guía para pasar la rama `monorepo` a producción en **`voltiscba.com.ar`**.

> **Orden importante:** primero configurá Cloudflare (pasos 1 a 6) y recién después uní `monorepo`
> con `master` (paso 7). Si el código nuevo llega a `master` con la configuración vieja de Pages,
> el build falla.

## 1. Neon (base de datos)

1. Proyecto **Voltis** → **Roles** → `neondb_owner` → **Reset password**. (La contraseña anterior
   quedó expuesta durante el desarrollo.)
2. **Connect** → copiá la connection string nueva (con pooling). Es `DATABASE_URL` en los pasos 5 y 6.
3. Actualizá también `apps/api/.dev.vars` y `apps/web/.env.local` en tu PC.

## 2. Dominio en Cloudflare

**`voltiscba.com.ar` tiene que estar en tu cuenta de Cloudflare** (Add a site → cambiar los
nameservers en NIC Argentina o donde lo compraste). La API, el panel y las fotos se sirven como
rutas de `voltiscba.com.ar`.

**`www` → sin `www`:** el sitio canónico es `https://voltiscba.com.ar`.

1. DNS → registro `CNAME` `www` → `voltiscba.com.ar`, **Proxied** (nube naranja).
2. Rules → **Redirect Rules** → Create rule (plantilla "Redirect from WWW to root"):
   hostname igual a `www.voltiscba.com.ar` → redirección dinámica
   `concat("https://voltiscba.com.ar", http.request.uri.path)`, **301**, conservar query string.

**Dominio anterior:** en la zona `proyectoswebsite.com`, una Redirect Rule igual para
`electricidadcarlospaz.proyectoswebsite.com` → `https://voltiscba.com.ar` + ruta, **301**. Conserva
el posicionamiento en Google y los links viejos (incluido el calendario `.ics`). Para que la regla
actúe, el subdominio viejo tiene que seguir con un registro DNS proxied: si lo sacás de Custom
domains de Pages, dejá un registro `AAAA` a `100::` proxied.

## 3. Servicios de Cloudflare

| Servicio | Dónde | Qué hacer | Qué anotar |
| --- | --- | --- | --- |
| **Turnstile** (antispam) | Turnstile → Add widget | Hostname `voltiscba.com.ar`, modo Managed | Site key y Secret key |

## 3b. Vercel Blob (fotos del panel)

Sin tarjeta. Las fotos se guardan en Vercel pero el sitio las pide a `/img/*` de tu dominio: el
Worker las trae una vez y las deja en la caché de Cloudflare, así casi no se usa la transferencia
de Vercel.

1. vercel.com → **Storage** → **Create** → **Blob** (ya creado: `imagenes`, acceso **Private**).
   No hace falta conectarlo a ningún proyecto de Vercel.
2. En el store → **.env.local** → copiá `BLOB_READ_WRITE_TOKEN`. (Si podés, generá uno nuevo: el
   actual quedó expuesto durante el desarrollo.)
3. Cargalo como secreto del Worker (paso 6) y en `apps/api/.dev.vars` para probar en local.

Límites del plan gratis: 1 GB de almacenamiento y 10 GB de transferencia por mes. Si se superan,
Vercel bloquea el store 30 días (no cobra). El plan Hobby de Vercel es para uso no comercial.

## 4. Login del panel

El panel usa **usuario y contraseña + Turnstile** (sin Cloudflare Access, que pide tarjeta). Se
configura con tres secretos del Worker (paso 6):

- `ADMIN_USUARIO`: el usuario con el que vas a entrar (por ejemplo `franco`).
- `ADMIN_PASSWORD`: una contraseña de **12 caracteres o más**. Si la cambiás, se cierran todas las
  sesiones abiertas.
- `ADMIN_SESSION_SECRET`: una cadena aleatoria de **32 caracteres o más** (nadie la tiene que
  recordar). Para generarla, en PowerShell:
  `-join ((48..57)+(65..90)+(97..122) | Get-Random -Count 48 | % {[char]$_})`

Protecciones: Turnstile en el login, bloqueo de 15 minutos tras 5 intentos fallidos por conexión,
sesión de 30 días en cookie HttpOnly/Secure/SameSite=Strict y rechazo de pedidos desde otros sitios.

## 5. Pages (sitio web)

Workers & Pages → tu proyecto de Pages → **Settings**:

**Build**

| Campo | Valor |
| --- | --- |
| Root directory | *(vacío)* |
| Build command | `pnpm --filter @voltis/web build` |
| Build output directory | `apps/web/out` |

**Variables de entorno** (Production)

| Variable | Valor |
| --- | --- |
| `DATABASE_URL` | connection string de Neon |
| `NEXT_PUBLIC_SITE_URL` | `https://voltiscba.com.ar` |
| `NEXT_PUBLIC_API_URL` | *(no la definas: la API vive en el mismo dominio)* |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | site key de Turnstile |
| `NEXT_PUBLIC_IMG_URL` | `https://voltiscba.com.ar/img` (lo sirve el Worker) |
| `NODE_VERSION` | `22` |

**Custom domains** → agregá `voltiscba.com.ar` (si ya está, dejalo).

**Builds → Deploy hooks** → Add deploy hook (rama `master`) → copiá la URL.

## 6. Worker (API)

Workers & Pages → **Create** → Import a repository → este repo.

| Campo | Valor |
| --- | --- |
| Root directory | `apps/api` |
| Deploy command | `npx wrangler deploy` |

`apps/api/wrangler.toml` ya tiene las rutas (`/api/*`, `/admin/api/*`, `/img/*`) y el servidor SMTP de
Hostinger (`smtp.hostinger.com:465`). No hay que tocarlo.

Los avisos de consultas salen por SMTP de Hostinger: **no hace falta activar Email Routing** (y no
conviene: reemplaza los registros MX del dominio).

**Settings → Variables and Secrets** (tipo *Secret*):

| Secreto | Valor |
| --- | --- |
| `DATABASE_URL` | connection string de Neon |
| `TURNSTILE_SECRET` | secret key de Turnstile |
| `AVISO_DESTINO` | `francohugoamador25@gmail.com` |
| `SMTP_USER` | casilla de Hostinger que envía los avisos (ej. `avisos@proyectoswebsite.com`) |
| `SMTP_PASS` | contraseña de esa casilla |
| `ADMIN_USUARIO` | usuario del panel (paso 4) |
| `ADMIN_PASSWORD` | contraseña del panel, 12+ caracteres (paso 4) |
| `ADMIN_SESSION_SECRET` | cadena aleatoria de 32+ caracteres (paso 4) |
| `PAGES_DEPLOY_HOOK_URL` | URL del deploy hook de Pages |
| `BLOB_READ_WRITE_TOKEN` | token de Vercel Blob (paso 3b) |
| `BLOB_ACCESS` | `private` (o `public` si el store es público) — opcional, por defecto `private` |
| `VAPID_PUBLIC_KEY` | clave pública para las notificaciones (ver abajo) |
| `VAPID_PRIVATE_KEY` | clave privada para las notificaciones (ver abajo) |
| `VAPID_SUBJECT` | `mailto:francohugoamador25@gmail.com` |

Cargá todos como tipo **Secret**: las variables de texto agregadas en el dashboard se borran en
cada deploy.

**Nunca** cargues `ADMIN_SIN_AUTH` en producción.

**Notificaciones (VAPID):** generá las claves una sola vez con
`cd apps/api && node scripts/generar-claves-vapid.mjs` y cargá las tres como Secret. Si las
cambiás, cada dispositivo tiene que volver a activar las notificaciones. Sin estas claves el panel
funciona igual, pero sin avisos.

**Recordatorios:** el Cron Trigger (`*/15 * * * *`) viene en `wrangler.toml` y se crea solo con
el deploy. Manda los avisos de cada trabajo y el resumen del día a las 7:00.

## 7. Pasar a producción

Uní la rama `monorepo` con `master` (Pull request en GitHub → Merge). Cloudflare construye el sitio
y la API automáticamente.

## 8. Verificar

- [ ] `https://voltiscba.com.ar` carga; `/sitemap.xml`, `/robots.txt` y `/llms.txt` responden.
- [ ] Formulario de presupuesto → llega el email y aparece en Panel → Consultas.
- [ ] `/admin` pide usuario y contraseña; con datos incorrectos no entra y tras 5 intentos se bloquea.
- [ ] Subir una foto a un proyecto → **Publicar cambios** → en 1–2 minutos se ve en el sitio.
- [ ] `https://<proyecto>.pages.dev` redirige al dominio (Pages → Custom domains).
- [ ] `https://www.voltiscba.com.ar/servicios` y `https://electricidadcarlospaz.proyectoswebsite.com/servicios`
      redirigen con 301 a `https://voltiscba.com.ar/servicios`.
- [ ] [PageSpeed Insights](https://pagespeed.web.dev) móvil ≥ 90 y [prueba de resultados enriquecidos](https://search.google.com/test/rich-results) sin errores.

## 9. Google, Meta y Bing

Desde **Panel → Configuración** (cada campo tiene su paso a paso):

1. Google Tag Manager: crear contenedor, cargar el ID. Dentro de GTM: etiqueta de GA4 y eventos
   `generate_lead`, `click_whatsapp`, `click_telefono`.
2. Search Console: verificar con la etiqueta HTML y enviar `/sitemap.xml`.
3. Bing Webmaster Tools: importar desde Search Console (Bing alimenta a ChatGPT y Copilot).
4. Después de cada cambio en Configuración: **Publicar cambios**.
