---
name: endpoint-api
description: Usar al agregar o cambiar un endpoint del Worker (público en /api o del panel en /admin/api), o al sumar una variable, un secreto o una integración externa a la API.
---

# Endpoint nuevo en la API (Worker con Hono)

## Dónde va

| Tipo | Archivo | Se monta en `src/index.ts` como |
| --- | --- | --- |
| Público (lo llama el sitio) | `apps/api/src/routes/<nombre>.ts` | `app.route("/api/<nombre>", <router>)` |
| Del panel | `apps/api/src/routes/admin.ts` o un archivo propio | `admin.route("/<nombre>", <router>)` |

Solo `/api/*`, `/admin/api/*` e `/img/*` llegan al Worker (rutas de `wrangler.toml`). Cualquier otra
ruta la atiende Pages.

## Molde de un endpoint público

Tomado de `routes/consultas.ts`:

```ts
import { Hono } from "hono";
import { consultaSchema } from "@voltis/shared";
import { getDb, schema } from "@voltis/db";
import type { Env } from "../env";

export const consultas = new Hono<{ Bindings: Env }>();

consultas.post("/", async (c) => {
  const parsed = consultaSchema.safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) {
    return c.json({ ok: false, error: "datos_invalidos", detalles: parsed.error.issues }, 400);
  }
  const db = getDb(c.env.DATABASE_URL);
  const [fila] = await db.insert(schema.consultas).values({ /* ... */ }).returning({ id: schema.consultas.id });

  // Lo lento va en segundo plano: la respuesta no espera al mail.
  c.executionCtx.waitUntil(enviarAviso(c.env, parsed.data).catch((e) => console.error("[aviso]", e)));

  return c.json({ ok: true, id: fila.id }, 201);
});
```

## Reglas

- **Validar siempre con zod**, con el esquema en `packages/shared/src/` para que el sitio use el mismo.
- **Errores**: `{ ok: false, error: "codigo_en_snake" }` y el estado HTTP que corresponde. Nunca
  devolver el mensaje interno; `app.onError` ya responde `interno` con 500.
- **Público que escribe en la base**: honeypot y Turnstile (`lib/turnstile.ts`), como `consultas`.
- **Del panel**: queda protegido por `requiereSesion`, que además verifica el `Origin` en los pedidos
  que modifican. No agregar rutas de panel fuera de `/admin/api`.
- **Ids en la ruta** con expresión regular: `"/:id{[0-9]+}"`.
- **Base**: `getDb(c.env.DATABASE_URL)` dentro del handler (no a nivel de módulo).
- **Nada de datos de clientes** en respuestas públicas.

## Variable o secreto nuevo

1. Tipo en `apps/api/src/env.ts` (opcional con `?` si la función puede faltar).
2. No sensible: `[vars]` de `apps/api/wrangler.toml`. Sensible: secreto en el dashboard de Cloudflare.
3. Sumarlo a `apps/api/.dev.vars.example` y a la tabla de secretos de `DEPLOY.md`.
4. Si falta, el endpoint degrada con un error claro (ej. `fotos_sin_configurar`, 503), no revienta.

## Integración externa (pagos, mail, almacenamiento)

- Un archivo por proveedor en `apps/api/src/lib/`, con todo el acceso encapsulado. Modelo:
  `lib/fotos.ts` (Vercel Blob) y `lib/correo.ts` (SMTP).
- La librería tiene que funcionar en Workers (fetch y Web Crypto, sin APIs de Node que no cubra
  `nodejs_compat`).
- Las claves van como secretos. Los webhooks entrantes son rutas públicas en `/api/` y tienen que
  verificar la firma del proveedor antes de tocar la base.

## Que el sitio lo use

- Sitio público: `fetch(`${API_URL}/api/<nombre>`)` con `API_URL` de `lib/tracking.ts` (vacío en
  producción: mismo dominio).
- Panel: `adminApi("/<nombre>")` de `lib/admin-api.ts`. Sumar el código de error nuevo a `MENSAJES`.

## Tests

En `apps/web/e2e/api.spec.ts`, contra un wrangler real. Ningún test escribe en la base: prueban
validación (400), antispam (403) y autenticación (401).

```ts
test("consultas: rechaza datos inválidos", async ({ request }) => {
  const res = await request.post("/api/consultas", { data: { nombre: "x", telefono: "1" } });
  expect(res.status()).toBe(400);
  expect((await res.json()).error).toBe("datos_invalidos");
});
```

## Verificar

```
pnpm lint
pnpm --filter @voltis/api dev
```

Y probar el endpoint contra `http://localhost:8787`.
