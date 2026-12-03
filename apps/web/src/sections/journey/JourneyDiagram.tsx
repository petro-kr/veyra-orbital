import { ANGLE, EARTH, KARMAN_R, ORBIT_R, POINTS, polar, SEGMENTS } from './trajectory';

interface JourneyDiagramProps {
  /** SVG viewBox; narrower screens crop to the part of the route that matters. */
  viewBox: string;
  /** Draw the whole trajectory at once (reduced motion, or before JS runs). */
  complete?: boolean;
  className?: string;
}

const label = (r: number, deg: number) => {
  const p = polar(r, deg);
  return { x: p.x, y: p.y, transform: `rotate(${deg} ${p.x} ${p.y})` };
};

/**
 * The trajectory, launch to splashdown, as a quiet engineering drawing.
 * Purely presentational: `useJourneyScroll` animates the `data-journey-*` parts.
 */
export function JourneyDiagram({ viewBox, complete = false, className }: JourneyDiagramProps) {
  const reached = complete ? 0 : 1;

  return (
    <svg
      aria-hidden="true"
      viewBox={viewBox}
      preserveAspectRatio="xMidYMax meet"
      data-journey-svg
      className={className}
      fill="none"
    >
      <defs>
        <radialGradient
          id="journey-earth"
          cx={EARTH.cx}
          cy={EARTH.cy - EARTH.r}
          r="900"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" style={{ stopColor: 'var(--color-abyss)' }} />
          <stop offset="1" style={{ stopColor: 'var(--color-void)' }} />
        </radialGradient>
        <linearGradient id="journey-heat" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" style={{ stopColor: 'var(--color-bone)' }} />
          <stop offset="0.6" style={{ stopColor: 'var(--color-solar)' }} />
          <stop offset="1" style={{ stopColor: 'var(--color-solar-soft)' }} />
        </linearGradient>
        <filter id="journey-glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
      </defs>

      {/* Atmosphere and planet. */}
      <circle
        cx={EARTH.cx}
        cy={EARTH.cy}
        r={EARTH.r + 10}
        className="stroke-ion/40"
        strokeWidth="14"
        filter="url(#journey-glow)"
      />
      <circle cx={EARTH.cx} cy={EARTH.cy} r={EARTH.r} fill="url(#journey-earth)" />
      <circle
        cx={EARTH.cx}
        cy={EARTH.cy}
        r={EARTH.r}
        className="stroke-ion/70"
        strokeWidth="1.25"
      />

      {/* Reference altitudes. */}
      <circle
        cx={EARTH.cx}
        cy={EARTH.cy}
        r={KARMAN_R}
        className="stroke-hull"
        strokeDasharray="2 8"
      />
      <circle
        cx={EARTH.cx}
        cy={EARTH.cy}
        r={ORBIT_R}
        className="stroke-hull"
        strokeDasharray="2 8"
      />
      <g fontSize={13} className="fill-haze font-mono tracking-widest uppercase max-lg:hidden">
        <text {...label(KARMAN_R + 10, -17)}>Kármán line · 100 km</text>
        <text {...label(ORBIT_R + 12, -17)}>Station orbit · 400 km</text>
      </g>

      {/* The whole route, faint, so the reader sees where it is going. */}
      {SEGMENTS.map((d) => (
        <path key={d} d={d} className="stroke-hull" strokeWidth="1.25" strokeDasharray="1 7" />
      ))}

      {/* The route travelled so far. pathLength="1" lets the dash offset run 1 → 0. */}
      {SEGMENTS.map((d, index) => (
        <path
          key={d}
          d={d}
          data-journey-segment={index}
          pathLength={1}
          strokeDasharray="1 1"
          strokeDashoffset={reached}
          strokeWidth={index === 3 ? 2.5 : 1.5}
          strokeLinecap="round"
          className={index === 3 ? undefined : 'stroke-bone'}
          stroke={index === 3 ? 'url(#journey-heat)' : undefined}
        />
      ))}

      {/* Ground markers. */}
      <g fontSize={13} className="fill-mist font-mono tracking-widest uppercase">
        <circle cx={POINTS.pad.x} cy={POINTS.pad.y} r="4" className="fill-bone" />
        <text {...label(EARTH.r + 26, ANGLE.pad - 0.6)} textAnchor="end" className="max-lg:hidden">
          Launch site
        </text>
        <circle cx={POINTS.landing.x} cy={POINTS.landing.y} r="4" className="fill-solar" />
        <text {...label(EARTH.r + 26, ANGLE.landing + 0.6)} className="max-lg:hidden">
          Splashdown
        </text>
      </g>

      {/* The station: a ring and two arrays, drawn at its point on the orbit. */}
      <g
        data-journey-station
        opacity={complete ? 1 : 0}
        transform={`translate(${POINTS.station.x} ${POINTS.station.y}) rotate(${ANGLE.station})`}
      >
        <circle r="34" className="fill-solar/10" filter="url(#journey-glow)" />
        <ellipse rx="15" ry="6" className="stroke-bone" strokeWidth="1.5" />
        <path d="M-34 0h-8M34 0h8M-42-7v14M42-7v14" className="stroke-bone" strokeWidth="1.5" />
        <text
          y="-26"
          textAnchor="middle"
          fontSize={13}
          className="fill-bone font-mono tracking-widest uppercase max-lg:hidden"
        >
          Veyra
        </text>
      </g>

      {/* The craft. Positioned along the active segment by the scroll hook. */}
      <g
        data-journey-craft
        opacity={complete ? 0 : 1}
        transform={`translate(${POINTS.pad.x} ${POINTS.pad.y})`}
      >
        <circle r="22" className="fill-solar/30" filter="url(#journey-glow)" />
        <circle r="5" className="fill-bone" />
      </g>
    </svg>
  );
}
