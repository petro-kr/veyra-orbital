import { useRef, useState } from 'react';
import { CABINS } from '@veyra/shared';
import { Picture } from '@/components/ui/Picture';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { useReducedMotion } from '@/lib/useReducedMotion';
import { useRevealOnScroll } from '@/lib/useRevealOnScroll';
import { CabinViewer, type PlannedCabin } from './station/CabinViewer';
import { StationFeature } from './station/StationFeature';
import { useMaskReveal } from './station/useMaskReveal';

const VIEW_FACTS = [
  { value: '7', label: 'Panes of glass' },
  { value: '80 cm', label: 'Across the centre' },
  { value: '16', label: 'Sunrises a day' },
] as const;

const DAY = [
  { time: '06:10', title: 'Sunrise in the cupola', note: 'The first of sixteen.' },
  { time: '08:00', title: 'Breakfast at the window', note: 'Slowly, over the Pacific.' },
  { time: '11:30', title: 'Earth observation', note: 'With a member of the flight crew.' },
  { time: '15:00', title: 'The open module', note: 'An hour of free floating.' },
  { time: '19:30', title: 'Dinner', note: 'A tasting menu by the station chef.' },
  { time: '22:40', title: 'The night pass', note: 'Cities, storms and, some nights, aurora.' },
] as const;

const PLANNED: readonly string[] = ['aurora', 'cupola-suite'] satisfies PlannedCabin[];
const isPlanned = (id: string): id is PlannedCabin => PLANNED.includes(id);

/** Chapter 03: cabins, views, experiences, in the alternating split pattern. */
export function Station() {
  const root = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();
  const [plan, setPlan] = useState<PlannedCabin>('aurora');
  useRevealOnScroll(root);
  useMaskReveal(root, reducedMotion);

  return (
    <section
      ref={root}
      id="station"
      aria-labelledby="station-title"
      className="page-grid gap-y-section py-section"
    >
      <div className="col-span-12 grid grid-cols-subgrid gap-y-section-sm">
        <SectionHeader
          index="03"
          eyebrow="The station"
          id="station-title"
          title={
            <>
              Twelve guests, and one long window <em>on the world.</em>
            </>
          }
        />
        <p
          data-reveal
          className="col-span-12 max-w-prose text-lead text-mist md:col-span-6 md:col-start-7"
        >
          Veyra was drawn around a single idea: wherever you are on board, the Earth should be in
          view. Six modules, a slowly turning ring and more glass than any station before it.
        </p>
      </div>

      <StationFeature
        id="station-cabins"
        label="Cabins"
        title={
          <>
            A room that <em>faces home.</em>
          </>
        }
        media={<CabinViewer cabin={plan} />}
      >
        <p data-reveal className="text-body text-mist">
          Every cabin sits on the outer ring, where gentle spin gives you a floor, a bed and a
          shower that behaves. The outer wall is a window, and the bed faces it.
        </p>
        <dl data-reveal className="border-t hairline">
          {CABINS.map((cabin) => {
            const planned = isPlanned(cabin.id);
            const shown = cabin.id === plan;
            return (
              <div
                key={cabin.id}
                className="relative flex items-baseline justify-between gap-4 border-b hairline py-4"
              >
                <dt className="font-display text-display-sm text-bone">
                  {planned ? (
                    <button
                      type="button"
                      aria-pressed={shown}
                      onClick={() => {
                        if (isPlanned(cabin.id)) setPlan(cabin.id);
                      }}
                      className="group/plan text-left after:absolute after:inset-0 after:content-['']"
                    >
                      {cabin.name}
                      <span className="ml-3 align-middle eyebrow text-haze transition-colors duration-(--duration-ui) group-hover/plan:text-mist group-aria-pressed/plan:text-solar">
                        {shown ? 'On plan' : 'View plan'}
                      </span>
                    </button>
                  ) : (
                    cabin.name
                  )}
                </dt>
                <dd className="font-mono text-small text-mist tabular-nums">
                  {cabin.area}&nbsp;m² · {cabin.guests}&nbsp;{cabin.guests > 1 ? 'guests' : 'guest'}
                </dd>
              </div>
            );
          })}
        </dl>
      </StationFeature>

      <StationFeature
        id="station-views"
        label="Views"
        flip
        title={
          <>
            The <em>cupola.</em>
          </>
        }
        media={
          <Picture
            src="/images/station/cupola"
            widths={[640, 1080]}
            width={1080}
            height={1350}
            sizes="(min-width: 48rem) 58vw, 100vw"
            alt="The Sun about to rise over the curve of the Earth, its light spreading along the thin blue line of the atmosphere."
            className="aspect-4/5 size-full object-cover"
          />
        }
      >
        <p data-reveal className="text-body text-mist">
          Seven panes of glass at the bottom of the station, pointed straight at the planet. Lie
          back, and the oceans, deserts and weather slide past at nearly eight kilometres a second.
        </p>
        <dl data-reveal className="grid grid-cols-3 gap-x-gutter">
          {VIEW_FACTS.map((fact) => (
            <div
              key={fact.label}
              className="flex flex-col justify-between gap-2 border-t hairline pt-4"
            >
              <dt className="eyebrow text-haze">{fact.label}</dt>
              <dd className="font-display text-display-sm text-bone tabular-nums">{fact.value}</dd>
            </div>
          ))}
        </dl>
      </StationFeature>

      <StationFeature
        id="station-days"
        label="Experiences"
        title={
          <>
            A day, <em>unhurried.</em>
          </>
        }
        media={
          <Picture
            src="/images/station/night"
            widths={[800, 1600]}
            width={1600}
            height={1200}
            sizes="(min-width: 48rem) 58vw, 100vw"
            alt="The night side of the Earth from orbit: city lights scattered across a dark continent under a faint warm glow on the horizon."
            className="aspect-4/3 size-full object-cover object-bottom md:aspect-4/5"
          />
        }
      >
        <ol data-reveal className="border-t hairline">
          {DAY.map((item) => (
            <li
              key={item.time}
              className="grid grid-cols-[auto_1fr] gap-x-6 border-b hairline py-4"
            >
              <time
                dateTime={item.time}
                className="pt-1 font-mono text-small text-solar tabular-nums"
              >
                {item.time}
              </time>
              <div>
                <p className="text-body text-bone">{item.title}</p>
                <p className="text-small text-haze">{item.note}</p>
              </div>
            </li>
          ))}
        </ol>
        <p data-reveal className="text-small text-haze">
          Station time is UTC. Nothing on the schedule is compulsory.
        </p>
      </StationFeature>
    </section>
  );
}
