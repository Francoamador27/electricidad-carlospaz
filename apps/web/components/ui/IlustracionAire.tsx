// Esquema de una instalación de split: unidad interior, cañerías hasta la exterior y la línea
// eléctrica propia desde el tablero. SVG en línea: no pide ningún archivo y pesa menos de 3 KB.
export default function IlustracionAire({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 480 340"
      className={className}
      role="img"
      aria-label="Esquema de la instalación: unidad interior en la pared, cañerías aisladas hasta la unidad exterior y línea eléctrica con térmica propia desde el tablero"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {/* Pared entre interior y exterior */}
      <path d="M300 16V324" stroke="#2A2520" strokeWidth="10" />
      <text x="150" y="26" textAnchor="middle" fill="#9A9080" fontSize="11" letterSpacing="2">INTERIOR</text>
      <text x="395" y="26" textAnchor="middle" fill="#9A9080" fontSize="11" letterSpacing="2">EXTERIOR</text>

      {/* Unidad interior */}
      <rect x="50" y="52" width="210" height="62" rx="10" stroke="#F5F2EE" strokeWidth="2" />
      <path d="M64 96H246" stroke="#F5F2EE" strokeWidth="2" />
      <path d="M64 104H246" stroke="#9A9080" strokeWidth="1.5" />
      <circle cx="238" cy="68" r="3" fill="#C4762A" />
      {/* Aire */}
      <path
        d="M96 128c0 14-10 14-10 28M146 128c0 16-8 16-8 32M196 128c0 14 10 14 10 28"
        stroke="#9A9080"
        strokeWidth="2"
        strokeDasharray="2 7"
      />

      {/* Cañerías de cobre aisladas */}
      <path d="M260 84H336V226H352" stroke="#C4762A" strokeWidth="5" />
      <path d="M260 84H336V226H352" stroke="#0F0F0F" strokeWidth="1.5" strokeDasharray="1 9" />
      <text x="344" y="150" fill="#C4762A" fontSize="11">Cañerías</text>
      <text x="344" y="164" fill="#C4762A" fontSize="11">aisladas</text>

      {/* Unidad exterior sobre ménsulas */}
      <rect x="352" y="188" width="104" height="84" rx="6" stroke="#F5F2EE" strokeWidth="2" />
      <circle cx="396" cy="230" r="27" stroke="#F5F2EE" strokeWidth="2" />
      <path d="M396 230l0-22M396 230l19 11M396 230l-19 11" stroke="#9A9080" strokeWidth="2" />
      <circle cx="396" cy="230" r="4" fill="#C4762A" />
      <path d="M438 204v52M446 204v52" stroke="#9A9080" strokeWidth="1.5" />
      <path d="M306 286H456M366 272v14M442 272v14M306 286l46-30" stroke="#9A9080" strokeWidth="2" />

      {/* Tablero con la térmica del equipo */}
      <rect x="50" y="212" width="84" height="104" rx="4" stroke="#F5F2EE" strokeWidth="2" />
      <rect x="62" y="230" width="14" height="30" rx="2" stroke="#9A9080" strokeWidth="1.5" />
      <rect x="85" y="230" width="14" height="30" rx="2" stroke="#9A9080" strokeWidth="1.5" />
      <rect x="108" y="230" width="14" height="30" rx="2" fill="#C4762A" stroke="#C4762A" strokeWidth="1.5" />
      <path d="M62 280H122M62 292H104" stroke="#9A9080" strokeWidth="1.5" />

      {/* Línea eléctrica propia */}
      <path d="M115 230V176H232V114" stroke="#C4762A" strokeWidth="2" strokeDasharray="6 5" />
      <text x="146" y="198" fill="#C4762A" fontSize="11">Línea y térmica propias</text>
      <text x="92" y="332" textAnchor="middle" fill="#9A9080" fontSize="11">Tablero</text>
    </svg>
  );
}
