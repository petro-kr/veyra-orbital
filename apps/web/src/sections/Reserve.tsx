import { lazy, Suspense, useEffect, useId, useRef, useState } from 'react';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { Button } from '@/components/ui/Button';
import { useInView } from '@/lib/useInView';
import { useReserveIntent } from '@/lib/useReserveIntent';
import { useRevealOnScroll } from '@/lib/useRevealOnScroll';

const RESERVATIONS_EMAIL = 'reservations@veyra.example';

// The form, React Hook Form and Motion are fetched as the reader approaches.
const loadFlow = () => import('@/features/reserve/ReserveFlow');
const ReserveFlow = lazy(() => loadFlow().then((module) => ({ default: module.ReserveFlow })));
const ReservationLookup = lazy(() =>
  import('@/features/reserve/ReservationLookup').then((module) => ({
    default: module.ReservationLookup,
  })),
);

/**
 * The closing call to action and the anchor every "Reserve a seat" link points
 * to. The button opens the multi-step reservation form in place.
 */
export function Reserve() {
  const root = useRef<HTMLElement>(null);
  const near = useInView(root, { rootMargin: '100% 0px', once: true });
  const { open, tier, openFlow } = useReserveIntent();
  const [lookupOpen, setLookupOpen] = useState(false);
  const lookupId = useId();
  useRevealOnScroll(root);

  useEffect(() => {
    if (near) void loadFlow();
  }, [near]);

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
        <div data-reveal className="col-span-12 w-full max-w-form">
          {open ? (
            <div className="rounded-lg border hairline bg-abyss/85 p-5 text-left backdrop-blur-md sm:p-8 md:p-10">
              <ErrorBoundary
                fallback={
                  <p role="alert" className="text-body text-mist">
                    The reservation form didn’t load. Write to{' '}
                    <a className="text-bone underline" href={`mailto:${RESERVATIONS_EMAIL}`}>
                      {RESERVATIONS_EMAIL}
                    </a>{' '}
                    and an advisor will hold your seat.
                  </p>
                }
              >
                <Suspense
                  fallback={
                    <p role="status" className="min-h-96 eyebrow text-haze">
                      Loading the 2031 schedule…
                    </p>
                  }
                >
                  <ReserveFlow initialTier={tier} />
                </Suspense>
              </ErrorBoundary>
            </div>
          ) : (
            <Button
              variant="primary"
              size="md"
              arrow="forward"
              onClick={() => {
                openFlow();
              }}
            >
              Reserve a seat
            </Button>
          )}
        </div>
        <div className="col-span-12 flex w-full max-w-form flex-col items-center gap-6">
          <button
            type="button"
            aria-expanded={lookupOpen}
            aria-controls={lookupId}
            onClick={() => {
              setLookupOpen((value) => !value);
            }}
            className="min-h-11 px-2 text-small text-mist underline decoration-hull underline-offset-4 transition-colors duration-(--duration-ui) hover:text-bone"
          >
            {lookupOpen ? 'Hide reservation lookup' : 'Already reserved? Find your reservation'}
          </button>
          {lookupOpen && (
            <div
              id={lookupId}
              className="w-full rounded-lg border hairline bg-abyss/85 p-5 backdrop-blur-md sm:p-8"
            >
              <Suspense
                fallback={
                  <p role="status" className="eyebrow text-haze">
                    Loading…
                  </p>
                }
              >
                <ReservationLookup />
              </Suspense>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
