/**
 * Architectural plan of a Cupola Suite: the widest segment of the habitation
 * ring, seen from above. The outer wall is one panoramic window; a table for
 * two sits against it, the beds run along the side walls, and the wardrobes,
 * an open bath and the door share the corridor wall.
 *
 * Same drawing language as the other plans: hairlines in `hull`, furniture in
 * `mist`, glass in `ion`, the window in `solar-soft`. Everything is placed in
 * room metres (`u` across, `v` from the corridor wall to the window) and bent
 * onto the ring, so the furniture follows the curve of the station.
 */

import { type BedLayout, BED, SUITE } from './layouts';
import { PlanBed } from './PlanBed';
import { PlanChair } from './PlanChair';
import { PlanCupola } from './PlanCupola';
import { SUITE_RING } from './ringPlan';

const { S, rIn: R_IN, rOut: R_OUT, half: HALF, xy, at, arc, polar, point, pointXY, place, m } =
  SUITE_RING;
const WINDOW_HALF = 5.75;

const DOOR = SUITE.door;
const BATH_EDGE = SUITE.bathEdge;
const BED_V = SUITE.beds.v;
const TABLE_V = SUITE.table.v;
const TABLE_U = SUITE.table.u;
const CUPOLA = SUITE.cupola;

function tableShift(beds: BedLayout) {
  const [x0, y0] = pointXY(TABLE_U.twin, TABLE_V);
  const [x1, y1] = pointXY(TABLE_U[beds], TABLE_V);
  return `translate(${(x1 - x0).toFixed(1)}px, ${(y1 - y0).toFixed(1)}px)`;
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
        {SUITE.wardrobes.u.map((u) => (
          <g key={u} transform={place(u, SUITE.wardrobes.v)}>
            <rect
              x={-m(SUITE.wardrobes.width / 2)}
              y={-m(SUITE.wardrobes.depth / 2)}
              width={m(SUITE.wardrobes.width)}
              height={m(SUITE.wardrobes.depth)}
              rx="3"
            />
            <path
              d={`M ${-m(0.26)} 0 H ${m(0.26)}`}
              className="stroke-haze"
              strokeDasharray="3 5"
            />
          </g>
        ))}

        {/* Open bath: walk-in shower with a glass screen, basin, toilet. */}
        <g transform={place(SUITE.shower.u, SUITE.shower.v)}>
          <rect x={-m(0.425)} y={-m(0.425)} width={m(0.85)} height={m(0.85)} rx="3" />
          <circle r="6" className="stroke-haze" />
          <path
            d={`M ${m(0.425)} ${-m(0.425)} V ${m(0.15)}`}
            className="stroke-ion"
            strokeWidth="2.5"
          />
        </g>
        <g transform={place(SUITE.basin.u, SUITE.basin.v)}>
          <rect x={-m(0.25)} y={-m(0.22)} width={m(0.5)} height={m(0.44)} rx="3" />
          <ellipse cy="3" rx={m(0.16)} ry={m(0.12)} className="stroke-haze" />
        </g>
        <g transform={place(SUITE.toilet.u, SUITE.toilet.v)}>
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
            <PlanCupola scale={S} />
          </g>
        </g>

        {/* Beds: two singles against the side walls, or one double. */}
        <g
          data-active={twin}
          className="transition-opacity duration-(--duration-reveal) ease-out-expo data-[active=false]:opacity-0"
          aria-hidden={!twin}
        >
          <g transform={place(-SUITE.beds.singleU, BED_V)}>
            <PlanBed width={BED.single} scale={S} />
          </g>
          <g transform={place(SUITE.beds.singleU, BED_V)}>
            <PlanBed width={BED.single} scale={S} />
          </g>
        </g>
        <g
          data-active={!twin}
          className="transition-opacity duration-(--duration-reveal) ease-out-expo data-[active=false]:opacity-0"
          aria-hidden={twin}
        >
          <g transform={place(SUITE.beds.doubleU, BED_V)}>
            <PlanBed width={BED.double} scale={S} />
          </g>
        </g>

        {/* Table for two against the window. */}
        <g
          style={{ transform: tableShift(beds) }}
          className="transition-transform duration-(--duration-slow) ease-in-out-quint"
        >
          <g transform={place(TABLE_U.twin, TABLE_V)}>
            <circle r={m(SUITE.table.radius)} />
            <g transform={`translate(${-m(SUITE.table.chairOffset)} 0)`}>
              <PlanChair back="left" scale={S} />
            </g>
            <g transform={`translate(${m(SUITE.table.chairOffset)} 0)`}>
              <PlanChair back="right" scale={S} />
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
          <g transform={place(-SUITE.beds.singleU, BED_V + 0.3)}>
            <text textAnchor="middle">Bed</text>
          </g>
          <g transform={place(SUITE.beds.singleU, BED_V + 0.3)}>
            <text textAnchor="middle">Bed</text>
          </g>
        </g>
        <g
          data-active={!twin}
          className="transition-opacity duration-(--duration-reveal) ease-out-expo data-[active=false]:opacity-0"
        >
          <g transform={place(SUITE.beds.doubleU, BED_V + 0.3)}>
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
