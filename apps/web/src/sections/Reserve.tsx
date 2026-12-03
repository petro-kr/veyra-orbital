import { useRef } from 'react';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { useRevealOnScroll } from '@/lib/useRevealOnScroll';

/**
 * The closing call to action and the anchor every "Reserve a seat" link points
 * to. The multi-step reservation flow will mount here in the next stage.
 */
export function Reserve() {
  const root = useRef<HTMLElement>(null);
  useRevealOnScroll(root);

  return (
    <section
      ref={root}
      id="reserve"
      aria-labelledby="reserve-title"
      className="relative isolate overflow-hidden"
    >
      <div aria-hidden="true" className="absolute inset-0 -z-10 reserve-glow" />
      <div className="page-grid justify-items-center gap-y-10 py-section-lg text-center">
        <p data-reveal className="col-span-12 eyebrow">
          Six missions · seventy-two seats
        </p>
        <h2
          data-reveal
          id="reserve-title"
          className="col-span-12 max-w-headline text-display-lg text-bone"
        >
          The 2031 season is <em className="text-solar-soft">open.</em>
        </h2>
        <p data-reveal className="col-span-12 max-w-prose text-lead text-mist">
          Choose a mission date and a cabin, and a reservation advisor will be in touch within a
          day. A 10% deposit holds your seat.
        </p>
        <div data-reveal className="col-span-12">
          <ButtonLink href="mailto:reservations@veyra.example" arrow>
            Reserve a seat
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
