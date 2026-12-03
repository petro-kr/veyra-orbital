import { useRef } from 'react';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { useMediaQuery } from '@/lib/useMediaQuery';
import { useReducedMotion } from '@/lib/useReducedMotion';
import { useRevealOnScroll } from '@/lib/useRevealOnScroll';
import { JourneyDiagram } from './journey/JourneyDiagram';
import { formatElapsed, formatNumber, STAGES } from './journey/stages';
import { VIEWBOX } from './journey/trajectory';
import { useJourneyScroll } from './journey/useJourneyScroll';

const index = (i: number) => String(i + 1).padStart(2, '0');

/**
 * Chapter 02: launch → orbit → station → return. A pinned, scrubbed scene;
 * under reduced motion the same content becomes a static drawing and a list.
 */
export function Journey() {
  const root = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();
  const wide = useMediaQuery('(min-width: 64rem)');
  const viewBox = wide ? VIEWBOX.wide : VIEWBOX.narrow;

  useRevealOnScroll(root);
  useJourneyScroll(root, reducedMotion);

  return (
    <section ref={root} id="journey" aria-labelledby="journey-title" className="relative">
      <div className="page-grid gap-y-section-sm pt-section">
        <SectionHeader
          index="02"
          eyebrow="The journey"
          id="journey-title"
          title={
            <>
              Eight minutes up. A week of <em>looking down.</em>
            </>
          }
        />
        <p
          data-reveal
          className="col-span-12 max-w-prose text-lead text-mist md:col-span-6 md:col-start-7"
        >
          From the pad to the station and home again, every stage is planned to the second, so that
          the only thing you have to do is look.
        </p>
      </div>

      {reducedMotion ? (
        <StaticJourney viewBox={viewBox} />
      ) : (
        <div data-journey-stage className="relative isolate h-svh overflow-hidden">
          <div className="page-grid h-full grid-rows-[auto_1fr_auto] pt-hero-top pb-8 lg:pb-12">
            <div className="relative col-span-12 row-start-2 -mx-margin lg:static">
              <JourneyDiagram
                viewBox={viewBox}
                className="absolute inset-0 -z-10 size-full lg:inset-0"
              />
            </div>

            <ol className="col-span-12 row-start-1 grid sm:col-span-8 lg:col-span-4">
              {STAGES.map((stage, i) => (
                <li
                  key={stage.id}
                  data-journey-caption
                  className="col-start-1 row-start-1 flex flex-col gap-4"
                >
                  <p className="eyebrow">
                    <span className="text-solar">{index(i)}</span>
                    <span className="text-haze"> / 04 · </span>
                    {stage.label}
                  </p>
                  <h3 className="text-display-md text-bone">{stage.title}</h3>
                  <p className="max-w-caption text-body text-mist">{stage.body}</p>
                </li>
              ))}
            </ol>

            <div className="col-span-12 row-start-3 flex flex-col gap-6">
              <JourneyRail />
              <dl className="grid grid-cols-2 gap-x-gutter gap-y-4 md:grid-cols-4">
                <Readout label="Mission time" name="t" initial={formatElapsed(0)} />
                <Readout label="Altitude" name="alt" initial={'0 km'} />
                <Readout label="Velocity" name="vel" initial={'0 km/h'} />
                <Readout label="Stage" name="stage" initial={STAGES[0]?.label ?? ''} />
              </dl>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

function Readout({ label, name, initial }: { label: string; name: string; initial: string }) {
  return (
    <div className="flex flex-col gap-1.5">
      <dt className="eyebrow text-haze">{label}</dt>
      <dd data-telemetry={name} className="font-mono text-ui text-bone tabular-nums">
        {initial}
      </dd>
    </div>
  );
}

function JourneyRail() {
  return (
    <div aria-hidden="true" className="relative">
      <div className="h-px bg-hull/70" />
      <div
        data-journey-progress
        className="absolute inset-x-0 top-0 h-px origin-left scale-x-0 bg-solar"
      />
      <ol className="mt-3 grid grid-cols-4 gap-x-gutter">
        {STAGES.map((stage, i) => (
          <li
            key={stage.id}
            data-journey-step
            data-state={i === 0 ? 'active' : 'next'}
            className="eyebrow text-haze transition-colors duration-(--duration-ui) data-[state=active]:text-bone data-[state=done]:text-mist"
          >
            {stage.label}
          </li>
        ))}
      </ol>
    </div>
  );
}

function StaticJourney({ viewBox }: { viewBox: string }) {
  return (
    <div className="page-grid gap-y-section-sm pt-section-sm pb-section">
      <JourneyDiagram
        viewBox={viewBox}
        complete
        className="col-span-12 h-auto w-full fade-bottom"
      />
      <ol className="col-span-12 border-t hairline">
        {STAGES.map((stage, i) => (
          <li
            key={stage.id}
            className="grid grid-cols-12 gap-x-gutter gap-y-3 border-b hairline py-8"
          >
            <p className="col-span-12 eyebrow md:col-span-2">
              <span className="text-solar">{index(i)}</span> {stage.label}
            </p>
            <h3 className="col-span-12 text-display-sm text-bone md:col-span-5">{stage.title}</h3>
            <div className="col-span-12 flex flex-col gap-3 md:col-span-5">
              <p className="text-body text-mist">{stage.body}</p>
              <p className="font-mono text-small text-haze tabular-nums">
                {formatElapsed(stage.to.t)} · {formatNumber(stage.to.alt)}&nbsp;km
              </p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
