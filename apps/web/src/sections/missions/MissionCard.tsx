import { CABINS, type Mission } from '@veyra/shared';
import { ButtonLink } from '@/components/ui/ButtonLink';

const price = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

/** One tier. The featured tier is the only card on the page with a warm edge. */
export function MissionCard({ mission, index }: { mission: Mission; index: number }) {
  const featured = mission.featured === true;
  const cabin = CABINS.find((item) => item.id === mission.cabin);
  const titleId = `mission-${mission.id}`;

  return (
    <article
      data-reveal
      aria-labelledby={titleId}
      className={[
        'relative flex flex-col gap-8 rounded-lg border bg-abyss p-7 md:p-8 lg:row-span-4 lg:grid lg:grid-rows-subgrid',
        featured ? 'border-solar/50 shadow-glow-solar' : 'hairline',
      ].join(' ')}
    >
      <header className="flex flex-col gap-4">
        <p className="flex items-center justify-between eyebrow">
          <span>
            <span className="text-solar">{String(index + 1).padStart(2, '0')}</span>
            <span className="text-haze"> · {cabin?.name ?? ''}</span>
          </span>
          {featured && <span className="text-solar-soft">Most chosen</span>}
        </p>
        <h3 id={titleId} className="text-display-md text-bone">
          {mission.name}
        </h3>
        <p className="text-body text-mist">{mission.tagline}</p>
      </header>

      <p className="flex items-baseline justify-between gap-3 border-y hairline py-5">
        <span className="font-mono text-lead text-bone tabular-nums">
          {price.format(mission.price)}
        </span>
        <span className="eyebrow text-haze">per guest</span>
      </p>

      <ul className="flex flex-1 flex-col gap-3 self-start">
        {mission.includes.map((item) => (
          <li key={item} className="flex gap-3 text-ui text-mist">
            <svg
              aria-hidden="true"
              viewBox="0 0 16 16"
              className={['mt-1 size-3.5 shrink-0', featured ? 'text-solar' : 'text-haze'].join(
                ' ',
              )}
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            >
              <path d="M3 8.5 6.5 12 13 4.5" />
            </svg>
            {item}
          </li>
        ))}
      </ul>

      <ButtonLink
        href="#reserve"
        data-reserve-tier={mission.id}
        variant={featured ? 'primary' : 'ghost'}
        arrow
        aria-label={`Reserve a seat on ${mission.name}`}
        className="w-full"
      >
        Reserve a seat
      </ButtonLink>
    </article>
  );
}
