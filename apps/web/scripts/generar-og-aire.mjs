// Genera la imagen que se ve al compartir /aire-acondicionado (WhatsApp, Facebook, X):
//   node scripts/generar-og-aire.mjs
// 1200 × 630 en JPEG, con el logo real y el mismo esquema que muestra la página.
import { mkdir } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const PUBLIC = path.join(import.meta.dirname, "..", "public");
const SALIDA = path.join(PUBLIC, "og", "aire-acondicionado.jpg");

const fondo = `
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <pattern id="puntos" width="28" height="28" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="2" r="1.2" fill="#C4762A" opacity="0.12"/>
    </pattern>
  </defs>
  <rect width="1200" height="630" fill="#0F0F0F"/>
  <rect width="1200" height="630" fill="url(#puntos)"/>
  <rect x="0" y="0" width="12" height="630" fill="#C4762A"/>

  <g font-family="Segoe UI, Arial, Helvetica, sans-serif">
    <text x="72" y="238" fill="#C4762A" font-size="24" font-weight="700" letter-spacing="6">CARLOS PAZ · PUNILLA</text>
    <text x="72" y="318" fill="#FFFFFF" font-size="64" font-weight="700">Instalación de aire</text>
    <text x="72" y="394" fill="#FFFFFF" font-size="64" font-weight="700">acondicionado</text>
    <text x="72" y="456" fill="#9A9080" font-size="28">Con la línea eléctrica y la térmica</text>
    <text x="72" y="494" fill="#9A9080" font-size="28">propias del equipo.</text>
    <text x="72" y="572" fill="#F5F2EE" font-size="26" font-weight="600">Presupuesto sin cargo por WhatsApp</text>
  </g>

  <!-- Esquema de la instalación -->
  <g transform="translate(690 150) scale(0.98)" fill="none" stroke-linecap="round" stroke-linejoin="round">
    <rect x="-20" y="-10" width="500" height="370" rx="10" fill="#18140F" stroke="#2A2520" stroke-width="2"/>
    <path d="M300 16V324" stroke="#2A2520" stroke-width="10"/>
    <rect x="50" y="52" width="210" height="62" rx="10" stroke="#F5F2EE" stroke-width="3"/>
    <path d="M64 96H246" stroke="#F5F2EE" stroke-width="3"/>
    <circle cx="238" cy="68" r="4" fill="#C4762A"/>
    <path d="M96 128c0 14-10 14-10 28M146 128c0 16-8 16-8 32M196 128c0 14 10 14 10 28" stroke="#9A9080" stroke-width="3" stroke-dasharray="2 8"/>
    <path d="M260 84H336V226H352" stroke="#C4762A" stroke-width="6"/>
    <rect x="352" y="188" width="104" height="84" rx="6" stroke="#F5F2EE" stroke-width="3"/>
    <circle cx="396" cy="230" r="27" stroke="#F5F2EE" stroke-width="3"/>
    <path d="M396 230l0-22M396 230l19 11M396 230l-19 11" stroke="#9A9080" stroke-width="3"/>
    <circle cx="396" cy="230" r="5" fill="#C4762A"/>
    <path d="M306 286H456M366 272v14M442 272v14M306 286l46-30" stroke="#9A9080" stroke-width="3"/>
    <rect x="50" y="212" width="84" height="104" rx="4" stroke="#F5F2EE" stroke-width="3"/>
    <rect x="62" y="230" width="14" height="30" rx="2" stroke="#9A9080" stroke-width="2"/>
    <rect x="85" y="230" width="14" height="30" rx="2" stroke="#9A9080" stroke-width="2"/>
    <rect x="108" y="230" width="14" height="30" rx="2" fill="#C4762A" stroke="#C4762A" stroke-width="2"/>
    <path d="M115 230V176H232V114" stroke="#C4762A" stroke-width="3" stroke-dasharray="7 6"/>
  </g>
</svg>`;

// Logo real del negocio, sobre una placa blanca con esquinas redondeadas.
const ALTO_LOGO = 110;
const logo = await sharp(path.join(PUBLIC, "logo-voltis.png")).resize({ height: ALTO_LOGO }).png().toBuffer();
const { width: anchoLogo } = await sharp(logo).metadata();
const placa = Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" width="${anchoLogo + 24}" height="${ALTO_LOGO + 24}"><rect width="100%" height="100%" rx="14" fill="#FFFFFF"/></svg>`,
);

await mkdir(path.dirname(SALIDA), { recursive: true });
await sharp(Buffer.from(fondo))
  .composite([
    { input: placa, left: 72, top: 52 },
    { input: logo, left: 84, top: 64 },
  ])
  .jpeg({ quality: 86, mozjpeg: true })
  .toFile(SALIDA);

console.log("ok", SALIDA);
