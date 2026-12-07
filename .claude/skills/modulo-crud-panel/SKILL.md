---
name: modulo-crud-panel
description: Usar al agregar al panel una sección nueva de contenido editable (tabla, migración, validación, API, pantallas de lista y edición y, si corresponde, su página pública).
---

# Módulo CRUD completo en el panel

El recorrido es siempre el mismo: tabla → migración → esquema zod → ruta de la API → pantallas del
panel → navegación → (opcional) lectura en el sitio. Modelo más simple para copiar: **reseñas**.

## 1. Tabla: `packages/db/src/schema.ts`

```ts
export const resenas = pgTable(
  "resenas",
  {
    id: serial("id").primaryKey(),
    nombre: text("nombre").notNull(),
    texto: text("texto").notNull(),
    estrellas: integer("estrellas").notNull(),
    estado: estado("estado").notNull().default("borrador"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [check("estrellas_rango", sql`${t.estrellas} between 1 and 5`)],
);
```

Columnas en `snake_case`, propiedades en `camelCase`. Si es contenido del sitio, lleva `estado`
(borrador o publicado). Plata en centavos (`bigint`), fechas con zona horaria.

## 2. Migración

```
pnpm --filter @voltis/db db:generate
pnpm db:migrate
```

Revisar el SQL generado en `packages/db/drizzle/` antes de aplicarlo. No editar migraciones ya
aplicadas: generar una nueva.

## 3. Validación: `packages/shared/src/admin.ts`

Un esquema `<nombre>Input` con zod, exportado desde `packages/shared/src/index.ts` junto con su
tipo. Reusar `slug`, `textoOpcional(max)`, `estadoSchema` y `fotoSchema` que ya están en el archivo.

## 4. API: `apps/api/src/routes/admin.ts`

Para un CRUD estándar alcanza con una línea, y sumar la tabla al tipo `Tabla`:

```ts
admin.route("/resenas", crud(schema.resenas, resenaInput));
```

`crud()` genera listar, ver, crear, editar y borrar, valida con el esquema y devuelve
`{ ok: false, error: "datos_invalidos", detalles }` con 400. El tercer argumento `"orden"` ordena
por la columna `orden` en vez de por más reciente. Todo queda detrás de `requiereSesion`.

Si necesita lógica propia (como `trabajos.ts`), crear `routes/<nombre>.ts` y montarlo con
`admin.route("/<nombre>", <router>)`.

## 5. Pantallas: `apps/web/app/admin/<nombre>/`

- **Lista y edición en una sola pantalla** (pocos campos): copiar `app/admin/resenas/page.tsx`.
- **Lista + editor aparte** (muchos campos o fotos): copiar `app/admin/proyectos/page.tsx` y
  `app/admin/proyectos/editar/page.tsx`. El id va en `?id=` (no hay rutas dinámicas en el panel).

Piezas a reutilizar:

- `useLista(recurso)` y `useEditor(recurso, vacio, aInput)` de `components/admin/useEditor.ts`.
- `Titulo`, `Tarjeta`, `Campo`, `Boton`, `Estado`, `Cargando`, `MensajeError`, `claseInput` y
  `errorDe(errorApi, "campo")` de `components/admin/ui.tsx`.
- `Segmentado`, `Interruptor`, `Hoja` y `FilaDato` de `components/admin/ios.tsx`.
- `FotosEditor` para fotos; `EditorTexto` para texto con formato.

Toda pantalla empieza con `"use client"` y un `<h1 className="ios-titulo-grande">`.

## 6. Navegación: `apps/web/components/admin/AdminShell.tsx`

Agregar la sección a `SECCIONES_MAS` (pantalla "Más" del celular y barra lateral). Las pestañas
inferiores son cinco como máximo: no sumar ahí salvo que reemplace a otra.

## 7. Si se muestra en el sitio

- Agregar el `get<Nombre>()` en `apps/web/lib/contenido.ts`, envuelto en `cache()` y filtrando por
  `visibles` (en desarrollo incluye borradores).
- Página en `apps/web/app/(sitio)/`. Si es dinámica: `generateStaticParams` con `paramsOVacio(...)`
  y `export const dynamicParams = false`.
- Sumarla a `app/sitemap.ts`, a `lib/llms.ts` y a `PAGINAS` de `e2e/utils.ts`.
- Mensajes de error nuevos de la API: traducirlos en `MENSAJES` de `lib/admin-api.ts`.

## 8. Tests

- Panel: en `apps/web/e2e/admin.spec.ts`, simulando la API con `page.route` (ver `simular()` en
  `agenda.spec.ts`).
- Seguridad: en `apps/web/e2e/api.spec.ts`, que la ruta nueva responda 401 sin sesión.

## Verificar

```
pnpm lint
```

Y abrir la pantalla en el panel: crear, editar, borrar y ver el error de un campo inválido.
