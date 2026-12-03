import { useOrbitClock } from '@/lib/useOrbitClock';

/**
 * A strip of live-looking orbital data along the bottom of the hero.
 * Values tick every second, so it is not announced to screen readers
 * (no aria-live): the same facts are in the copy above.
 */
export function HeroTelemetry() {
  const { utc, nextSunrise } = useOrbitClock();

  const items = [
    { label: 'Altitude', value: '408 km', always: true },
    { label: 'Velocity', value: '7.66 km/s', always: true },
    { label: 'One orbit', value: '92 min', always: false },
    { label: 'Next sunrise', value: nextSunrise, always: true },
    { label: 'UTC', value: utc, always: false },
  ];

  return (
    <div data-hero-telemetry className="relative page-container pb-6 md:pb-8">
      <dl className="flex items-end justify-between gap-6 border-t hairline pt-4 md:pt-5">
        {items.map((item) => (
          <div key={item.label} className={item.always ? 'min-w-0' : 'hidden min-w-0 md:block'}>
            <dt className="eyebrow text-haze">{item.label}</dt>
            <dd className="mt-1.5 font-mono text-small text-bone tabular-nums">{item.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
