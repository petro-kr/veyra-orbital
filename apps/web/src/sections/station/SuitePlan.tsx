/**
 * Architectural plan of a Cupola Suite: the widest segment of the habitation
 * ring, seen from above. The outer wall is one panoramic window; a table for
 * two sits against it, the beds run along the side walls, and the wardrobes,
 * an open bath and the door share the corridor wall.
 *
 * Same drawing language as the Aurora plan: hairlines in `hull`, furniture in
 * `mist`, glass in `ion`, the window in `solar-soft`. Everything is placed in
 * room metres (`u` across, `v` from the corridor wall to the window) and bent
 * onto the ring, so the furniture follows the curve of the station.
 */

export type BedLayout = 'twin' | 'double';

/** Plan units per metre. */
const S = 120;
const C = { x: 400, y: -2256 } as const;
/** Ring radii of the corridor wall and the window, in plan units: 3.7 m apart. */
const R_IN = 2556;
const R_OUT = 3000;
/** Half the angle the suite takes on the ring: 5.3 m of window, 18 m² of floor. */
const HALF = 6.085;
const WINDOW_HALF = 5.75;

const rad = (deg: number) => (deg * Math.PI) / 180;
const xy = (r: number, deg: number) =>
  [C.x + r * Math.sin(rad(deg)), C.y + r * Math.cos(rad(deg))] as const;
const at = (r: number, deg: number) => {
  const [x, y] = xy(r, deg);
  return `${x.toFixed(1)} ${y.toFixed(1)}`;
};
// Arcs run from larger to smaller angle so the sweep stays on the outside.
const arc = (r: number, from: number, to: number) =>
  `M ${at(r, from)} A ${r} ${r} 0 0 ${from > to ? 1 : 0} ${at(r, to)}`;

/** Room metres to ring radius and angle. */
const polar = (u: number, v: number) => {
  const r = R_IN + v * S;
  return { r, deg: ((u * S) / r) * (180 / Math.PI) };
};
const point = (u: number, v: number) => {
  const { r, deg } = polar(u, v);
  return at(r, deg);
};
/** A local frame at (u, v): +x along the ring, +y towards the window. */
const place = (u: number, v: number) => {
  const { r, deg } = polar(u, v);
  return `translate(${at(r, deg)}) rotate(${(-deg).toFixed(2)})`;
};
const m = (metres: number) => metres * S;

const DOOR = { from: 1.38, to: 2.16 } as const;
const BATH_EDGE = { u: -0.84, v: 1.45 } as const;
const BED_V = 2.6;
const TABLE_V = 3.15;
/** The private cupola: seven panes set into the floor between the beds. */
const CUPOLA = { u: 0, v: 1.85, radius: 0.65, centre: 0.26 } as const;
/** The table slides to the middle of the free floor when the double bed is in. */
const TABLE_U: Record<BedLayout, number> = { twin: 0, double: 0.8 };

function tableShift(beds: BedLayout) {
  const [x0, y0] = xy(polar(TABLE_U.twin, TABLE_V).r, polar(TABLE_U.twin, TABLE_V).deg);
  const { r, deg } = polar(TABLE_U[beds], TABLE_V);
  const [x1, y1] = xy(r, deg);
  return `translate(${(x1 - x0).toFixed(1)}px, ${(y1 - y0).toFixed(1)}px)`;
}

function Bed({ width, pillows }: { width: number; pillows: 1 | 2 }) {
  const w = m(width);
  const h = m(2);
  const pillow = pillows === 1 ? [0] : [-w / 4, w / 4];
  return (
    <>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx="8" />
      {pillow.map((cx) => (
        <rect
          key={cx}
          x={cx - m(0.32)}
          y={-h / 2 + 10}
          width={m(0.64)}
          height={m(0.26)}
          rx="8"
          className="stroke-haze"
        />
      ))}
      <path d={`M ${-w / 2} ${-h / 2 + m(0.62)} H ${w / 2}`} className="stroke-haze" />
    </>
  );
}

function Chair({ back }: { back: 'left' | 'right' }) {
  const half = m(0.24);
  const x = back === 'left' ? -half : half;
  return (
    <>
      <rect x={-half} y={-half} width={half * 2} height={half * 2} rx="14" />
      <path d={`M ${x} ${-half + 8} V ${half - 8}`} strokeWidth="5" strokeLinecap="round" />
    </>
  );
}

function Cupola() {
  const corners = Array.from({ length: 6 }, (_, i) => {
    const a = rad(30 + i * 60);
    return [Math.cos(a), Math.sin(a)] as const;
  });
  const outer = corners
    .map(([x, y]) => `${(x * m(CUPOLA.radius)).toFixed(1)} ${(y * m(CUPOLA.radius)).toFixed(1)}`)
    .join(' L ');
  const inner = m(CUPOLA.centre);
  return (
    <>
      <circle r={m(CUPOLA.radius) + 10} className="stroke-hull" />
      <path d={`M ${outer} Z`} className="fill-ion/10 stroke-ion" />
      <circle r={inner} className="fill-ion/10 stroke-ion" />
      {corners.map(([x, y]) => (
        <path
          key={`${x.toFixed(2)}${y.toFixed(2)}`}
          d={`M ${(x * inner).toFixed(1)} ${(y * inner).toFixed(1)} L ${(x * m(CUPOLA.radius)).toFixed(1)} ${(y * m(CUPOLA.radius)).toFixed(1)}`}
          className="stroke-ion"
        />
      ))}
    </>
  );
}

interface SuitePlanProps {
  beds: BedLayout;
  /** Show the floor cupola. */
  cupola: boolean;
  className?: string;
}

export function SuitePlan({ beds, cupola, className }: SuitePlanProps) {
  const doorFrom = polar(DOOR.from, 0).deg;
  const doorTo = polar(DOOR.to, 0).deg;
  const bathEdge = polar(BATH_EDGE.u, 0).deg;
  const bathR = R_IN + BATH_EDGE.v * S;
  const twin = beds === 'twin';
  const [winLeft] = xy(R_OUT, -HALF);
  const [winRight] = xy(R_OUT, HALF);

  return (
    <svg
      viewBox="0 0 800 1000"
      role="img"
      aria-label={`Plan of a Cupola Suite, eighteen square metres: a panoramic window across the whole outer wall with a table and two chairs in front of it, ${
        twin ? 'two single beds along the left and right walls' : 'a double bed along the left wall'
      }, an open bath with a shower, a basin and a toilet, and wardrobes along the corridor wall.${
        cupola ? ' Between the beds, a cupola of seven glass panes is set into the floor.' : ''
      }`}
      className={className}
      fill="none"
    >
      <defs>
        <radialGradient
          id="suite-earthlight"
          cx="400"
          cy="760"
          r="480"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" style={{ stopColor: 'var(--color-ion)', stopOpacity: 0.22 }} />
          <stop offset="1" style={{ stopColor: 'var(--color-ion)', stopOpacity: 0 }} />
        </radialGradient>
        <pattern id="suite-grid" width="40" height="40" patternUnits="userSpaceOnUse">
          <path d="M40 0H0V40" className="stroke-hull/40" strokeWidth="1" />
        </pattern>
      </defs>

      <rect width="800" height="1000" fill="url(#suite-grid)" />
      <rect width="800" height="1000" fill="url(#suite-earthlight)" />

      <g fontSize={17} className="fill-haze font-mono tracking-widest uppercase">
        <text x="48" y="72" className="fill-bone">
          Cupola Suite · Ring end
        </text>
        <text x="48" y="100">
          18 m² · 2 guests
        </text>
        <text x="752" y="952" textAnchor="end">
          Scale 1:50
        </text>
      </g>

      {/* The bath has no door: its floor is marked by a change of finish only. */}
      <path
        d={`M ${point(BATH_EDGE.u, 0)} L ${point(BATH_EDGE.u, BATH_EDGE.v)} A ${bathR} ${bathR} 0 0 1 ${at(bathR, -HALF)} L ${at(R_IN, -HALF)} A ${R_IN} ${R_IN} 0 0 0 ${at(R_IN, bathEdge)} Z`}
        className="fill-hull/25"
        stroke="none"
      />
      <path
        d={`M ${point(BATH_EDGE.u, 0)} L ${point(BATH_EDGE.u, BATH_EDGE.v)} A ${bathR} ${bathR} 0 0 1 ${at(bathR, -HALF)}`}
        className="stroke-haze"
        strokeDasharray="4 6"
      />

      {/* Walls: corridor wall (with the door), radial partitions, outer hull. */}
      <g className="stroke-mist" strokeWidth="3" strokeLinecap="round">
        <path d={arc(R_IN, HALF, doorTo)} />
        <path d={arc(R_IN, doorFrom, -HALF)} />
        <path d={`M ${at(R_IN, HALF)} L ${at(R_OUT, HALF)}`} />
        <path d={`M ${at(R_IN, -HALF)} L ${at(R_OUT, -HALF)}`} />
        <path d={arc(R_OUT, HALF, WINDOW_HALF)} />
        <path d={arc(R_OUT, -WINDOW_HALF, -HALF)} />
      </g>

      {/* Door, hinged on the right, opening into the room. */}
      <g transform={place(DOOR.to, 0)}>
        <path
          d={`M -3 0 V ${m(DOOR.to - DOOR.from)}`}
          className="stroke-mist"
          strokeWidth="1.5"
        />
        <path
          d={`M ${-m(DOOR.to - DOOR.from)} 0 A ${m(DOOR.to - DOOR.from)} ${m(DOOR.to - DOOR.from)} 0 0 0 0 ${m(DOOR.to - DOOR.from)}`}
          className="stroke-haze"
          strokeDasharray="4 6"
        />
      </g>

      {/* The window: a double line along the whole outer wall. */}
      <g className="stroke-solar-soft" strokeWidth="2">
        <path d={arc(R_OUT - 6, WINDOW_HALF, -WINDOW_HALF)} />
        <path d={arc(R_OUT + 6, WINDOW_HALF, -WINDOW_HALF)} />
      </g>

      <g className="stroke-mist" strokeWidth="1.5">
        {/* Wardrobes: three units on the corridor wall, hanging rail dashed. */}
        {[-0.38, 0.3, 0.98].map((u) => (
          <g key={u} transform={place(u, 0.34)}>
            <rect x={-m(0.34)} y={-m(0.3)} width={m(0.68)} height={m(0.6)} rx="3" />
            <path
              d={`M ${-m(0.26)} 0 H ${m(0.26)}`}
              className="stroke-haze"
              strokeDasharray="3 5"
            />
          </g>
        ))}

        {/* Open bath: walk-in shower with a glass screen, basin, toilet. */}
        <g transform={place(-1.84, 0.48)}>
          <rect x={-m(0.425)} y={-m(0.425)} width={m(0.85)} height={m(0.85)} rx="3" />
          <circle r="6" className="stroke-haze" />
          <path
            d={`M ${m(0.425)} ${-m(0.425)} V ${m(0.15)}`}
            className="stroke-ion"
            strokeWidth="2.5"
          />
        </g>
        <g transform={place(-1.11, 0.27)}>
          <rect x={-m(0.25)} y={-m(0.22)} width={m(0.5)} height={m(0.44)} rx="3" />
          <ellipse cy="3" rx={m(0.16)} ry={m(0.12)} className="stroke-haze" />
        </g>
        <g transform={place(-2.12, 1.12)}>
          <rect x={-19} y={-24} width={19} height={48} rx="3" />
          <ellipse cx="27" rx="30" ry="21" className="stroke-haze" />
        </g>

        {/* The floor cupola, looking straight down at the Earth. */}
        <g
          data-active={cupola}
          className="transition-opacity duration-(--duration-reveal) ease-out-expo data-[active=false]:opacity-0"
          aria-hidden={!cupola}
        >
          <g transform={place(CUPOLA.u, CUPOLA.v)}>
            <Cupola />
          </g>
        </g>

        {/* Beds: two singles against the side walls, or one double. */}
        <g
          data-active={twin}
          className="transition-opacity duration-(--duration-reveal) ease-out-expo data-[active=false]:opacity-0"
          aria-hidden={!twin}
        >
          <g transform={place(-2.03, BED_V)}>
            <Bed width={0.9} pillows={1} />
          </g>
          <g transform={place(2.03, BED_V)}>
            <Bed width={0.9} pillows={1} />
          </g>
        </g>
        <g
          data-active={!twin}
          className="transition-opacity duration-(--duration-reveal) ease-out-expo data-[active=false]:opacity-0"
          aria-hidden={twin}
        >
          <g transform={place(-1.68, BED_V)}>
            <Bed width={1.6} pillows={2} />
          </g>
        </g>

        {/* Table for two against the window. */}
        <g
          style={{ transform: tableShift(beds) }}
          className="transition-transform duration-(--duration-slow) ease-in-out-quint"
        >
          <g transform={place(TABLE_U.twin, TABLE_V)}>
            <circle r={m(0.36)} />
            <g transform={`translate(${-m(0.66)} 0)`}>
              <Chair back="left" />
            </g>
            <g transform={`translate(${m(0.66)} 0)`}>
              <Chair back="right" />
            </g>
          </g>
        </g>
      </g>

      <g fontSize={14} className="fill-haze font-mono tracking-widest uppercase">
        <g transform={place(-1.84, 0.48)}>
          <text y="5" textAnchor="middle" dy="-14">
            Shower
          </text>
        </g>
        <g transform={place(-1.11, 0.68)}>
          <text textAnchor="middle">Basin</text>
        </g>
        <g transform={place(-1.42, 1.3)}>
          <text textAnchor="middle">WC</text>
        </g>
        <g transform={place(-1.27, 0.9)}>
          <text textAnchor="middle" className="fill-mist">
            Open bath
          </text>
        </g>
      </g>

      <g fontSize={17} className="fill-mist font-mono tracking-widest uppercase">
        <text x="400" y="272" textAnchor="middle" className="fill-haze">
          Corridor
        </text>
        <g transform={place(0.3, 0.98)}>
          <text textAnchor="middle" className="fill-haze">
            Wardrobes
          </text>
        </g>
        <g
          data-active={twin}
          className="transition-opacity duration-(--duration-reveal) ease-out-expo data-[active=false]:opacity-0"
        >
          <g transform={place(-2.03, BED_V + 0.3)}>
            <text textAnchor="middle">Bed</text>
          </g>
          <g transform={place(2.03, BED_V + 0.3)}>
            <text textAnchor="middle">Bed</text>
          </g>
        </g>
        <g
          data-active={!twin}
          className="transition-opacity duration-(--duration-reveal) ease-out-expo data-[active=false]:opacity-0"
        >
          <g transform={place(-1.68, BED_V + 0.3)}>
            <text textAnchor="middle">Double</text>
          </g>
        </g>
        <g
          data-active={cupola}
          className="transition-opacity duration-(--duration-reveal) ease-out-expo data-[active=false]:opacity-0"
        >
          <g transform={place(CUPOLA.u, CUPOLA.v + CUPOLA.radius + 0.25)}>
            <text textAnchor="middle" fontSize={14} className="fill-ion">
              Floor cupola
            </text>
          </g>
        </g>
        <text x="400" y="806" textAnchor="middle" className="fill-solar-soft">
          Panoramic Earth window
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
          5.3 m
        </text>
        <text x="400" y="952" textAnchor="middle">
          ↓ Nadir · Earth
        </text>
      </g>
    </svg>
  );
}
