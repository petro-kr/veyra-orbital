/**
 * Architectural plan of an Aurora cabin: one segment of the habitation ring,
 * seen from above, with the Earth-facing window along the curved outer wall.
 * Pure SVG on the house grid: hairlines in `hull`, furniture in `mist`,
 * the window (the point of the room) in `solar-soft`.
 */

const C = { x: 400, y: -900 } as const;
const R_INNER = 1150;
const R_OUTER = 1640;

const rad = (deg: number) => (deg * Math.PI) / 180;
const at = (r: number, deg: number) =>
  `${(C.x + r * Math.sin(rad(deg))).toFixed(1)} ${(C.y + r * Math.cos(rad(deg))).toFixed(1)}`;
// Arcs run from larger to smaller angle so the sweep stays on the outside.
const arc = (r: number, from: number, to: number) =>
  `M ${at(r, from)} A ${r} ${r} 0 0 ${from > to ? 1 : 0} ${at(r, to)}`;

export function CabinPlan({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 800 1000"
      role="img"
      aria-labelledby="cabin-plan-title"
      className={className}
      fill="none"
    >
      <title id="cabin-plan-title">
        Plan of an Aurora cabin: a curved room twelve square metres in size, with a bed facing a
        window that runs the full width of the outer wall.
      </title>
      <defs>
        <radialGradient
          id="cabin-earthlight"
          cx="400"
          cy="900"
          r="420"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" style={{ stopColor: 'var(--color-ion)', stopOpacity: 0.22 }} />
          <stop offset="1" style={{ stopColor: 'var(--color-ion)', stopOpacity: 0 }} />
        </radialGradient>
        <pattern id="cabin-grid" width="40" height="40" patternUnits="userSpaceOnUse">
          <path d="M40 0H0V40" className="stroke-hull/40" strokeWidth="1" />
        </pattern>
      </defs>

      <rect width="800" height="1000" fill="url(#cabin-grid)" />
      <rect width="800" height="1000" fill="url(#cabin-earthlight)" />

      <g fontSize={17} className="fill-haze font-mono tracking-widest uppercase">
        <text x="48" y="72" className="fill-bone">
          Aurora · Deck B
        </text>
        <text x="48" y="100">
          12 m² · 2 guests
        </text>
        <text x="752" y="72" textAnchor="end">
          Scale 1:40
        </text>
      </g>

      {/* Walls: inner corridor wall (with the door), outer hull, radial partitions. */}
      <g className="stroke-mist" strokeWidth="3" strokeLinecap="round">
        <path d={arc(R_INNER, 12, 3.5)} />
        <path d={arc(R_INNER, -2.5, -12)} />
        <path d={`M ${at(R_INNER, 12)} L ${at(R_OUTER, 12)}`} />
        <path d={`M ${at(R_INNER, -12)} L ${at(R_OUTER, -12)}`} />
        <path d={arc(R_OUTER, 12, 9.5)} />
        <path d={arc(R_OUTER, -9.5, -12)} />
      </g>
      {/* Door swing. */}
      <path
        d={`M ${at(R_INNER, -2.5)} A 128 128 0 0 0 ${at(R_INNER + 120, 0.6)}`}
        className="stroke-haze"
        strokeDasharray="4 6"
      />

      {/* The window: a double line along the outer wall. */}
      <g className="stroke-solar-soft" strokeWidth="2">
        <path d={arc(R_OUTER - 6, 9.5, -9.5)} />
        <path d={arc(R_OUTER + 6, 9.5, -9.5)} />
      </g>

      {/* Furniture. */}
      <g className="stroke-mist" strokeWidth="1.5">
        <rect x="245" y="560" width="310" height="140" rx="18" />
        <rect x="265" y="576" width="80" height="108" rx="10" className="stroke-haze" />
        <rect x="172" y="326" width="150" height="58" rx="4" />
        <circle cx="247" cy="430" r="24" className="stroke-haze" />
        <rect x="574" y="326" width="66" height="176" rx="4" className="stroke-haze" />
      </g>

      <g fontSize={17} className="fill-mist font-mono tracking-widest uppercase">
        <text x="400" y="640" textAnchor="middle" className="fill-mist">
          Sleep
        </text>
        <text x="247" y="361" textAnchor="middle">
          Desk
        </text>
        <text x="607" y="538" textAnchor="middle" className="fill-haze">
          Store
        </text>
        <text x="400" y="232" textAnchor="middle" className="fill-haze">
          Corridor
        </text>
        <text x="400" y="806" textAnchor="middle" className="fill-solar-soft">
          Earth-facing window
        </text>
      </g>

      {/* Dimension line under the window, and the nadir marker. */}
      <g className="stroke-haze" strokeWidth="1">
        <path d="M128 880H672M128 868v24M672 868v24" />
      </g>
      <g fontSize={17} className="fill-haze font-mono tracking-widest uppercase">
        <text x="400" y="864" textAnchor="middle">
          4.2 m
        </text>
        <text x="400" y="952" textAnchor="middle">
          ↓ Nadir · Earth
        </text>
      </g>
    </svg>
  );
}
