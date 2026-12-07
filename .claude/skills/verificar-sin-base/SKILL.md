---
name: verificar-sin-base
description: Usar para levantar el sitio o el panel, sacar capturas o correr tests de Playwright cuando no hay un DATABASE_URL real de Neon en la máquina.
---

# Verificar en local sin la base de datos

`apps/web/lib/contenido.ts` consulta Neon al importarse, así que sin `DATABASE_URL` el sitio no
levanta. Este método responde vacío a esas consultas: alcanza para revisar el panel (que usa la API,
simulada en los tests) y las páginas del sitio que no dependen de contenido de la base.

**Qué no cubre**: zonas, blog, proyectos y reseñas salen vacíos, y no reemplaza a `pnpm build` ni a
la suite completa. Decirlo siempre al informar el resultado.

## 1. Levantar `next dev` con la base simulada

[stub-neon.mjs](stub-neon.mjs), en esta carpeta, intercepta `fetch` hacia el host `*.stub.local`.

PowerShell, desde `apps/web`:

```powershell
$stub = (Resolve-Path "../../.claude/skills/verificar-sin-base/stub-neon.mjs").Path.Replace('\','/')
$env:NODE_OPTIONS = "--import file:///$stub"
$env:DATABASE_URL = "postgresql://u:p@x.stub.local/db"
pnpm exec next dev -p 4173
```

- El host tiene que ser `x.stub.local`, con ese `x.` adelante: el driver de Neon reemplaza la
  primera etiqueta del host por `api.`, y con `stub.local` a secas el stub no coincide.
- Correrlo en segundo plano y esperar a que responda antes de pedir páginas.
- Al terminar, matar el proceso del puerto:
  `Get-NetTCPConnection -LocalPort 4173 -State Listen | % { Stop-Process -Id $_.OwningProcess -Force }`

## 2. Correr tests del panel contra ese servidor

La configuración del repo sirve `out/` y levanta wrangler, que acá no hay. Crear una configuración
temporal `apps/web/playwright.local.config.ts` (borrarla al terminar, no se commitea):

```ts
import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  timeout: 120_000,
  workers: 2,
  reporter: [["list"]],
  // Edge instalado en Windows: no hace falta descargar los navegadores de Playwright.
  use: { ...devices["Desktop Chrome"], baseURL: "http://localhost:4173", locale: "es-AR", channel: "msedge" },
});
```

```powershell
pnpm exec playwright test -c playwright.local.config.ts agenda.spec.ts
```

Sirven así: `agenda.spec.ts`, `admin.spec.ts` y los tests de `pwa.spec.ts` que no dependen del
service worker (en `next dev` no se registra). No sirven: `api.spec.ts` (necesita wrangler) ni los
que recorren contenido de la base.

## 3. Capturas en tamaño celular

Un spec temporal en `apps/web/e2e/zz-capturas.spec.ts` (borrarlo al terminar), con la API simulada
igual que `simular()` de `agenda.spec.ts`:

```ts
test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, colorScheme: "dark" });

test("capturas", async ({ page }) => {
  await page.route(`${API}/admin/api/**`, (route) => /* responder JSON simulado */);
  await page.goto("/admin/agenda");
  await page.waitForTimeout(600);
  await page.screenshot({ path: "<carpeta temporal>/agenda.png" });
});
```

Guardar las capturas fuera del repo y revisarlas en claro y en oscuro. El círculo con una "N" abajo
a la izquierda es el indicador de Next en desarrollo, no parte del panel.

## 4. Auditar SEO de una página

Con el servidor arriba, pedir el HTML y comprobar: un solo `<h1>`, `<title>` de hasta 75
caracteres, `meta description`, `link rel="canonical"`, `meta name="robots"` y que cada
`<script type="application/ld+json">` sea JSON válido. `/sitemap.xml` y `/llms.txt` también responden.

## Al terminar

- Borrar `playwright.local.config.ts`, el spec de capturas, `test-results/` y `.next-dev/`.
- `git status` tiene que mostrar solo los cambios buscados.
- En el informe, separar lo verificado así de lo que quedó sin verificar (build de producción,
  contenido de la base, service worker, iPhone real).
