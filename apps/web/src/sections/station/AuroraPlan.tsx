import { AURORA, BED } from './layouts';
import { PlanBed } from './PlanBed';
import { AURORA_RING } from './ringPlan';

/**
 * Architectural plan of an Aurora cabin, for two: a single bed along each side
 * wall with its foot to the window, the fold-away desk between them under the
 * glass, and a wardrobe for each guest either side of the door.
 *
 * Same drawing language as the other plans: hairlines in `hull`, furniture in
 * `mist`, the window in `solar-soft`.
 */

const { S, rIn: R_IN, rOut: R_OUT, half: HALF, xy, arc, polar, place, m } = AURORA_RING;
const WINDOW_HALF = 4.45;
const DOOR = AURORA.door;

export function AuroraPlan({ className }: { className?: string }) {
  const doorFrom = polar(DOOR.from, 0).deg;
  const doorTo = polar(DOOR.to, 0).deg;
  const swing = m(DOOR.to - DOOR.from);
  const [winLeft] = xy(R_OUT, -HALF);
  const [winRight] = xy(R_OUT, HALF);
  const { desk, stools, wardrobes, beds } = AURORA;

  return (
    <svg
      viewBox="0 0 800 1000"
      role="img"
      aria-label="Plan of an Aurora cabin, twelve square metres: two single beds along the left and right walls with their feet to the window, a fold-away desk with two stools under the window between them, and a wardrobe either side of the door."
      className={className}
      fill="none"
    >
      <defs>
        <radialGradient
          id="aurora-earthlight"
          cx="400"
          cy="740"
          r="440"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" style={{ stopColor: 'var(--color-ion)', stopOpacity: 0.22 }} />
          <stop offset="1" style={{ stopColor: 'var(--color-ion)', stopOpacity: 0 }} />
        </radialGradient>
        <pattern id="aurora-grid" width="40" height="40" patternUnits="userSpaceOnUse">
          <path d="M40 0H0V40" className="stroke-hull/40" strokeWidth="1" />
        </pattern>
      </defs>

      <rect width="800" height="1000" fill="url(#aurora-grid)" />
      <rect width="800" height="1000" fill="url(#aurora-earthlight)" />

      <g fontSize={17} className="fill-haze font-mono tracking-widest uppercase">
        <text x="48" y="72" className="fill-bone">
          Aurora · Deck B
        </text>
        <text x="48" y="100">
          12 m² · 2 guests
        </text>
        <text x="752" y="952" textAnchor="end">
          Scale 1:50
        </text>
      </g>

      {/* Walls: corridor wall (with the door), radial partitions, outer hull. */}
      <g className="stroke-mist" strokeWidth="3" strokeLinecap="round">
        <path d={arc(R_IN, HALF, doorTo)} />
        <path d={arc(R_IN, doorFrom, -HALF)} />
        <path d={`M ${AURORA_RING.at(R_IN, HALF)} L ${AURORA_RING.at(R_OUT, HALF)}`} />
        <path d={`M ${AURORA_RING.at(R_IN, -HALF)} L ${AURORA_RING.at(R_OUT, -HALF)}`} />
        <path d={arc(R_OUT, HALF, WINDOW_HALF)} />
        <path d={arc(R_OUT, -WINDOW_HALF, -HALF)} />
      </g>

      {/* Door, hinged on the right, opening into the room. */}
      <g transform={place(DOOR.to, 0)}>
        <path d={`M -3 0 V ${swing}`} className="stroke-mist" strokeWidth="1.5" />
        <path
          d={`M ${-swing} 0 A ${swing} ${swing} 0 0 0 0 ${swing}`}
          className="stroke-haze"
          strokeDasharray="4 6"
        />
      </g>

      {/* The window: a double line along the outer wall. */}
      <g className="stroke-solar-soft" strokeWidth="2">
        <path d={arc(R_OUT - 6, WINDOW_HALF, -WINDOW_HALF)} />
        <path d={arc(R_OUT + 6, WINDOW_HALF, -WINDOW_HALF)} />
      </g>

      <g className="stroke-mist" strokeWidth="1.5">
        {/* A wardrobe for each guest, hanging rail dashed. */}
        {wardrobes.u.map((u) => (
          <g key={u} transform={place(u, wardrobes.v)}>
            <rect
              x={-m(wardrobes.width / 2)}
              y={-m(wardrobes.depth / 2)}
              width={m(wardrobes.width)}
              height={m(wardrobes.depth)}
              rx="3"
            />
            <path
              d={`M ${-m(wardrobes.width / 2 - 0.1)} ${-m(0.1)} H ${m(wardrobes.width / 2 - 0.1)}`}
              className="stroke-haze"
              strokeDasharray="3 5"
            />
          </g>
        ))}

        {/* Two single beds against the side walls. */}
        {[-beds.singleU, beds.singleU].map((u) => (
          <g key={u} transform={place(u, beds.v)}>
            <PlanBed width={BED.single} scale={S} />
          </g>
        ))}

        {/* Fold-away desk under the window, two stools. */}
        <g transform={place(desk.u, desk.v)}>
          <rect
            x={-m(desk.width / 2)}
            y={-m(desk.depth / 2)}
            width={m(desk.width)}
            height={m(desk.depth)}
            rx="4"
          />
        </g>
        {stools.u.map((u) => (
          <g key={u} transform={place(u, stools.v)}>
            <circle r={m(stools.radius)} className="stroke-haze" />
          </g>
        ))}
      </g>

      <g fontSize={17} className="fill-mist font-mono tracking-widest uppercase">
        <text x="400" y="300" textAnchor="middle" className="fill-haze">
          Corridor
        </text>
        {wardrobes.u.map((u) => (
          <g key={u} transform={place(u, wardrobes.v + 0.12)}>
            <text textAnchor="middle" fontSize={14} className="fill-haze">
              Wardrobe
            </text>
          </g>
        ))}
        {[-beds.singleU, beds.singleU].map((u) => (
          <g key={u} transform={place(u, beds.v + 0.3)}>
            <text textAnchor="middle">Bed</text>
          </g>
        ))}
        <g transform={place(desk.u, desk.v + 0.05)}>
          <text textAnchor="middle" fontSize={14}>
            Desk
          </text>
        </g>
        <text x="400" y="790" textAnchor="middle" className="fill-solar-soft">
          Earth-facing window
        </text>
      </g>

      {/* Dimension line under the window, and the nadir marker. */}
      <g className="stroke-haze" strokeWidth="1">
        <path
          d={`M${winLeft.toFixed(0)} 880H${winRight.toFixed(0)}M${winLeft.toFixed(0)} 868v24M${winRight.toFixed(0)} 868v24`}
        />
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
