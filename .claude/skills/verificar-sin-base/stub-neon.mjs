// Solo para verificar en local sin base: responde vacío a las consultas HTTP de Neon.
import { appendFileSync } from "node:fs";
import { isMainThread } from "node:worker_threads";
const LOG = process.env.STUB_LOG;
const log = (m) => { try { appendFileSync(LOG, `${process.pid} main=${isMainThread} ${m}\n`); } catch {} };
const respuesta = () =>
  new Response(JSON.stringify({ fields: [], rows: [], command: "SELECT", rowCount: 0, rowAsArray: true }), {
    status: 200,
    headers: { "content-type": "application/json" },
  });
function envolver(real) {
  const f = async (input, init) => {
    const url = typeof input === "string" ? input : input?.url ?? String(input);
    if (url.includes("stub.local")) { log("stub " + url); return respuesta(); }
    return real(input, init);
  };
  f.__stub = true;
  return f;
}
let actual = envolver(globalThis.fetch);
// Si alguien reemplaza fetch (Next lo hace), se vuelve a envolver.
Object.defineProperty(globalThis, "fetch", {
  configurable: true,
  get: () => actual,
  set: (v) => { log("fetch reemplazado"); actual = v?.__stub ? v : envolver(v); },
});
log("cargado");
