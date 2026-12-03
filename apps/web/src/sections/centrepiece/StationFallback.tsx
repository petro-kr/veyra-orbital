import { type ModuleId } from './modules';

/**
 * A line elevation of the station, shown before WebGL arrives and instead of
 * it where WebGL is unavailable. The selected module is drawn in `solar`.
 */
export function StationFallback({ active }: { active: ModuleId | null }) {
  const tone = (id: ModuleId) => (id === active ? 'stroke-solar' : 'stroke-mist/70');

  return (
    <svg
      viewBox="0 0 600 600"
      aria-hidden="true"
      className="size-full"
      fill="none"
      strokeWidth="1.5"
    >
      <g className={tone('arrays')}>
        <path d="M40 190h520" />
        {[60, 160, 340, 440].map((x) => (
          <rect key={x} x={x} y="172" width="100" height="36" />
        ))}
      </g>
      <g className={tone('dock')}>
        <path d="M288 150l4-26h16l4 26" />
        <path d="M290 118h20" />
      </g>
      <g className={tone('core')}>
        <rect x="284" y="150" width="32" height="320" />
        {[230, 300, 370, 430].map((y) => (
          <path key={y} d={`M278 ${y}h44`} />
        ))}
      </g>
      <g className={tone('ring')}>
        <ellipse cx="300" cy="350" rx="200" ry="48" />
        <ellipse cx="300" cy="350" rx="184" ry="40" />
        <path d="M300 350l-160 26M300 350l170 20M300 350l-10-40" />
      </g>
      <g className={tone('cupola')}>
        <path d="M280 470h40l-6 22h-28z" />
        <path d="M288 492a12 12 0 0 0 24 0" />
      </g>
    </svg>
  );
}
