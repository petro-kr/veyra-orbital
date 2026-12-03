import { lazy, Suspense, useCallback, useId, useMemo, useRef, useState } from 'react';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { Button } from '@/components/ui/Button';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { useDragRotate } from '@/lib/useDragRotate';
import { useInView } from '@/lib/useInView';
import { supportsWebGL } from '@/lib/webglSupport';
import { AuroraPlan } from './AuroraPlan';
import { CABIN_START, cabinModel, type PlannedCabin } from './cabin';
import { type BedLayout } from './layouts';
import { MeridianPlan } from './MeridianPlan';
import { SuitePlan } from './SuitePlan';

const loadScene = () => import('./CabinScene');
// three.js is fetched on the first "Enter cabin" (or when the pointer heads for it).
const CabinScene = lazy(() => loadScene().then((module) => ({ default: module.CabinScene })));

type Mode = 'plan' | 'inside';

const BED_OPTIONS = [
  { value: 'twin', label: 'Twin' },
  { value: 'double', label: 'Double' },
] as const satisfies readonly { value: BedLayout; label: string }[];

/**
 * A cabin in two modes: its plan, and a 3D view from the door that you can
 * look around with a mouse, a touchpad, a finger or the arrow keys. Without
 * WebGL only the plan is offered. The Cupola Suite adds two switches, shared
 * by both modes: two single beds or one double, and the floor cupola.
 */
export function CabinViewer({ cabin }: { cabin: PlannedCabin }) {
  const frame = useRef<HTMLDivElement>(null);
  const view = useRef<HTMLDivElement>(null);
  const hintId = useId();
  const [mode, setMode] = useState<Mode>('plan');
  const [ready, setReady] = useState(false);
  const [beds, setBeds] = useState<BedLayout>('twin');
  const [cupola, setCupola] = useState(true);
  // Switching cabins always lands on the plan.
  const [shownCabin, setShownCabin] = useState(cabin);
  if (shownCabin !== cabin) {
    setShownCabin(cabin);
    setMode('plan');
    setReady(false);
  }
  const webgl = useMemo(() => supportsWebGL(), []);
  const visible = useInView(frame);
  const { orientation, handlers } = useDragRotate(view, {
    initial: CABIN_START,
    pitchLimit: 0.9,
    yawLimit: 2.6,
  });

  const onReady = useCallback(() => {
    setReady(true);
  }, []);

  const model = useMemo(() => cabinModel(cabin, { beds, cupola }), [cabin, beds, cupola]);
  const suite = cabin === 'cupola-suite';
  const inside = mode === 'inside';
  const showScene = inside && ready;

  const toggle = () => {
    if (inside) {
      setMode('plan');
      setReady(false);
    } else {
      orientation.reset();
      setMode('inside');
    }
  };

  return (
    <div ref={frame} className="relative aspect-4/5 w-full">
      <div
        data-hidden={showScene}
        className="absolute inset-0 transition-opacity duration-(--duration-reveal) ease-out-expo data-[hidden=true]:opacity-0"
      >
        {cabin === 'meridian' && <MeridianPlan className="size-full" />}
        {cabin === 'aurora' && <AuroraPlan className="size-full" />}
        {suite && <SuitePlan beds={beds} cupola={cupola} className="size-full" />}
      </div>

      {inside && (
        <div
          ref={view}
          tabIndex={0}
          role="group"
          aria-roledescription="3D view"
          aria-label={`Inside the ${model.name}`}
          aria-describedby={hintId}
          {...handlers}
          className="absolute inset-0 cursor-grab touch-pan-y select-none active:cursor-grabbing"
        >
          <ErrorBoundary fallback={null}>
            <Suspense fallback={null}>
              <div
                data-ready={ready}
                className="absolute inset-0 opacity-0 transition-opacity duration-(--duration-reveal) ease-out-expo data-[ready=true]:opacity-100"
              >
                <CabinScene
                  model={model}
                  orientation={orientation}
                  running={visible}
                  onReady={onReady}
                />
              </div>
            </Suspense>
          </ErrorBoundary>
          <p
            id={hintId}
            className={[
              'pointer-events-none absolute inset-x-0 text-center eyebrow text-mist',
              suite ? 'top-36' : 'top-20',
            ].join(' ')}
          >
            {ready ? (
              <>
                <span className="pointer-coarse:hidden">
                  Drag or use the arrow keys to look around
                </span>
                <span className="hidden pointer-coarse:inline">Swipe sideways to look around</span>
              </>
            ) : (
              'Entering the cabin…'
            )}
          </p>
        </div>
      )}

      <div className="absolute inset-x-4 top-4 flex flex-col items-end gap-1.5 sm:inset-x-6 sm:top-6">
        {webgl && (
          <Button
            arrow={inside ? 'back' : 'forward'}
            onClick={toggle}
            onPointerEnter={() => void loadScene()}
            onFocus={() => void loadScene()}
            className="bg-void/60 backdrop-blur-md"
          >
            {inside ? 'Back to plan' : 'Enter cabin'}
          </Button>
        )}
        {suite && (
          <div className="flex flex-wrap justify-end gap-1.5">
            <SegmentedControl
              label="Bed layout"
              options={BED_OPTIONS}
              value={beds}
              onChange={setBeds}
              className="bg-void/60 backdrop-blur-md"
            />
            <button
              type="button"
              aria-pressed={cupola}
              onClick={() => {
                setCupola((on) => !on);
              }}
              className="group inline-flex min-h-11 items-center gap-2.5 rounded-pill border hairline bg-void/60 px-4 text-small text-mist backdrop-blur-md transition-colors duration-(--duration-ui) ease-out-quart hover:text-bone aria-pressed:text-bone"
            >
              <span
                aria-hidden="true"
                className="size-2 rounded-full border border-mist transition-colors duration-(--duration-ui) group-aria-pressed:border-ion group-aria-pressed:bg-ion"
              />
              Floor cupola
            </button>
          </div>
        )}
      </div>

      {showScene && (
        <ul
          aria-label="Look at"
          className="absolute inset-x-4 bottom-4 flex flex-wrap justify-center gap-2 sm:bottom-6"
        >
          {model.spots.map((spot) => (
            <li key={spot.id}>
              <button
                type="button"
                onClick={() => {
                  orientation.turnTo(spot.view);
                }}
                className="inline-flex min-h-11 items-center rounded-pill border hairline bg-void/60 px-4 text-small text-bone backdrop-blur-md transition-colors duration-(--duration-ui) hover:bg-bone/10"
              >
                {spot.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
