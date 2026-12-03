import { useRef } from 'react';
import { MISSIONS } from '@veyra/shared';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { useRevealOnScroll } from '@/lib/useRevealOnScroll';
import { MissionCard } from './missions/MissionCard';

/** Chapter 05: three tiers, one recommended. No checkout here; every CTA leads to reservations. */
export function Missions() {
  const root = useRef<HTMLElement>(null);
  useRevealOnScroll(root);

  return (
    <section
      ref={root}
      id="missions"
      aria-labelledby="missions-title"
      className="page-grid gap-y-section-sm py-section"
    >
      <SectionHeader
        index="05"
        eyebrow="Missions · 2031 season"
        id="missions-title"
        title={
          <>
            Three ways to spend <em>a week</em> in orbit.
          </>
        }
      />
      <p
        data-reveal
        className="col-span-12 max-w-prose text-lead text-mist md:col-span-6 md:col-start-7"
      >
        Every mission is seven nights aboard, with the same flight, crew and preparation. The tiers
        differ in the cabin, the time at the window and how much of the week is yours alone.
      </p>

      <div className="col-span-12 grid gap-gutter md:grid-cols-2 lg:grid-cols-3">
        {MISSIONS.map((mission, index) => (
          <MissionCard key={mission.id} mission={mission} index={index} />
        ))}
      </div>

      <p data-reveal className="col-span-12 text-small text-haze">
        Prices per guest, in US dollars, before taxes. A 10% deposit holds a seat and is refundable
        until medical clearance.
      </p>
    </section>
  );
}
