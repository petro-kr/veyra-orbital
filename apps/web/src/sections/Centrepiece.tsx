import { lazy, Suspense, useCallback, useId, useMemo, useRef, useState } from 'react';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { useInView } from '@/lib/useInView';
import { useReducedMotion } from '@/lib/useReducedMotion';
import { useRevealOnScroll } from '@/lib/useRevealOnScroll';
import { type ModuleId, MODULES } from './centrepiece/modules';
import { StationFallback } from './centrepiece/StationFallback';
import { useStationControls } from './centrepiece/useStationControls';

// three.js and R3F are only fetched when the reader gets close to this section.
const StationCanvas = lazy(() =>
  import('./centrepiece/StationCanvas').then((module) => ({ default: module.StationCanvas })),
);

function supportsWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2') ?? canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

/** Chapter 04: the station in 3D, rotatable by pointer, touch and keyboard. */
export function Centrepiece() {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const hintId = useId();
  const reducedMotion = useReducedMotion();
  const [active, setActive] = useState<ModuleId | null>(null);
  const [ready, setReady] = useState(false);
  const webgl = useMemo(() => supportsWebGL(), []);
  const near = useInView(stage, { rootMargin: '100% 0px', once: true });
  const visible = useInView(stage);
  const { orientation, handlers } = useStationControls();

  useRevealOnScroll(root);

  const onReady = useCallback(() => {
    setReady(true);
  }, []);

  const select = (id: ModuleId) => {
    const module = MODULES.find((item) => item.id === id);
    if (!module) return;
    setActive(id);
    orientation.turnTo(module.view);
  };

  const current = MODULES.find((item) => item.id === active);
  const fallback = <StationFallback active={active} />;

  return (
    <section
      ref={root}
      id="explore"
      aria-labelledby="explore-title"
      className="relative isolate overflow-hidden py-section"
    >
      <div aria-hidden="true" className="absolute inset-0 -z-10 explore-backdrop" />

      <div className="page-grid gap-y-section-sm">
        <SectionHeader
          index="04"
          eyebrow="Explore the station"
          id="explore-title"
          title={
            <>
              Turn it over in <em>your hands.</em>
            </>
          }
        />

        <div className="col-span-12 grid grid-cols-subgrid gap-y-10">
          <div
            ref={stage}
            tabIndex={0}
            role="group"
            aria-roledescription="3D model"
            aria-label="The Veyra station"
            aria-describedby={hintId}
            {...handlers}
            className="relative col-span-12 aspect-square cursor-grab touch-pan-y rounded-lg select-none active:cursor-grabbing sm:aspect-4/3 lg:col-span-8 lg:aspect-auto lg:min-h-explore"
          >
            <div
              data-ready={ready}
              className="absolute inset-[12%] transition-opacity duration-(--duration-slow) ease-out-expo data-[ready=true]:opacity-0"
            >
              {fallback}
            </div>
            {webgl && near && (
              <ErrorBoundary fallback={null}>
                <Suspense fallback={null}>
                  <div
                    data-ready={ready}
                    className="absolute inset-0 opacity-0 transition-opacity duration-(--duration-slow) ease-out-expo data-[ready=true]:opacity-100"
                  >
                    <StationCanvas
                      orientation={orientation}
                      active={active}
                      running={visible}
                      reducedMotion={reducedMotion}
                      onReady={onReady}
                    />
                  </div>
                </Suspense>
              </ErrorBoundary>
            )}
            <p
              id={hintId}
              className="pointer-events-none absolute inset-x-0 bottom-4 text-center eyebrow text-haze"
            >
              {webgl ? (
                <>
                  <span className="pointer-coarse:hidden">
                    Drag or use the arrow keys to rotate
                  </span>
                  <span className="hidden pointer-coarse:inline">Swipe sideways to rotate</span>
                </>
              ) : (
                'Choose a module to highlight it'
              )}
            </p>
          </div>

          <div className="col-span-12 flex flex-col gap-8 lg:col-span-4 lg:justify-center">
            <ul className="border-t hairline" aria-label="Station modules">
              {MODULES.map((module, i) => (
                <li key={module.id} className="border-b hairline">
                  <button
                    type="button"
                    aria-pressed={active === module.id}
                    onClick={() => {
                      select(module.id);
                    }}
                    className="group flex min-h-14 w-full items-baseline gap-5 py-3 text-left text-mist transition-colors duration-(--duration-ui) hover:text-bone aria-pressed:text-bone"
                  >
                    <span
                      aria-hidden="true"
                      className="eyebrow text-haze tabular-nums group-aria-pressed:text-solar"
                    >
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span className="font-display text-display-sm">{module.name}</span>
                  </button>
                </li>
              ))}
            </ul>

            <div aria-live="polite" className="min-h-explore-detail">
              {current ? (
                <div key={current.id} className="flex animate-rise flex-col gap-3">
                  <p className="font-mono text-small text-solar-soft tabular-nums">
                    {current.spec}
                  </p>
                  <p className="max-w-prose text-body text-mist">{current.body}</p>
                </div>
              ) : (
                <p className="max-w-prose text-body text-haze">
                  Choose a module to turn the station towards it, or rotate it yourself.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
