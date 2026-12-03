import { useRef } from 'react';
import { STAY_NIGHTS } from '@veyra/shared';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { useRevealOnScroll } from '@/lib/useRevealOnScroll';

const FACTS = [
  { value: '16', label: 'Sunrises every day' },
  { value: '12', label: 'Guests per flight' },
  { value: String(STAY_NIGHTS), label: 'Nights in orbit' },
] as const;

/** First chapter after the hero: the proposition, and the template for later sections. */
export function Intro() {
  const root = useRef<HTMLElement>(null);
  useRevealOnScroll(root);

  return (
    <section
      ref={root}
      id="intro"
      aria-labelledby="intro-title"
      className="page-grid gap-y-section-sm py-section"
    >
      <SectionHeader
        index="01"
        eyebrow="The proposition"
        id="intro-title"
        title={
          <>
            Ninety-two minutes to circle the planet. <em>Seven days</em> to finally see it.
          </>
        }
      />

      <p
        data-reveal
        className="col-span-12 max-w-prose text-lead text-mist md:col-span-6 md:col-start-7"
      >
        Veyra is a small station built for one thing: the view. Every cabin faces the Earth, every
        day brings sixteen sunrises, and there are never more than twelve guests aboard.
      </p>

      <dl className="col-span-12 grid grid-cols-1 gap-x-gutter gap-y-10 sm:grid-cols-3">
        {FACTS.map((fact) => (
          <div key={fact.label} data-reveal className="border-t hairline pt-6">
            <dt className="eyebrow">{fact.label}</dt>
            <dd className="mt-4 font-display text-display-lg text-bone tabular-nums">
              {fact.value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
