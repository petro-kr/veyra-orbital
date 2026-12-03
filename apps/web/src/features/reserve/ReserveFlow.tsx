import { zodResolver } from '@hookform/resolvers/zod';
import {
  type MissionTier,
  RESERVATION_STEPS,
  type ReservationDraft,
  type ReservationInput,
  reservationSchema,
} from '@veyra/shared';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { type DefaultValues, FormProvider, type Path, useForm } from 'react-hook-form';
import { Button } from '@/components/ui/Button';
import { useReducedMotion } from '@/lib/useReducedMotion';
import { DetailsStep } from './DetailsStep';
import { FlightStep } from './FlightStep';
import { FormAlert } from './FormAlert';
import { MissionStep } from './MissionStep';
import { ReservationSuccess } from './ReservationSuccess';
import { ReviewStep } from './ReviewStep';
import { StepProgress } from './StepProgress';
import { type RequestError } from './api';
import { useCreateReservation } from './useCreateReservation';
import { useFlights } from './useFlights';

const STEP_HEADINGS = [
  'Choose your launch date',
  'Choose your mission',
  'Who should we contact?',
  'Review and hold your seat',
] as const;

const LAST_STEP = RESERVATION_STEPS.length - 1;
const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const;

function defaultsFor(tier: MissionTier | undefined): DefaultValues<ReservationDraft> {
  return {
    ...(tier ? { tier } : {}),
    guests: 1,
    contact: { firstName: '', lastName: '', email: '', phone: '' },
    notes: '',
    consent: false,
  };
}

/** Which step owns a field path such as `contact.email`. */
function stepOf(path: string): number {
  const root = path.split('.')[0];
  const index = RESERVATION_STEPS.findIndex((step) =>
    (step.fields as readonly string[]).includes(root ?? ''),
  );
  return index === -1 ? LAST_STEP : index;
}

/**
 * The multi-step reservation form. One React Hook Form instance spans every
 * step and validates with the shared Zod schema; each step checks only its
 * own fields before moving on. Code-split: loaded when the section is near.
 */
export function ReserveFlow({ initialTier }: { initialTier?: MissionTier | undefined }) {
  const reducedMotion = useReducedMotion();
  const flights = useFlights();
  const { reservation, submit, reset: resetReservation } = useCreateReservation();
  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [submitError, setSubmitError] = useState<RequestError | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);

  const form = useForm<ReservationDraft, unknown, ReservationInput>({
    resolver: zodResolver(reservationSchema),
    defaultValues: defaultsFor(initialTier),
    mode: 'onTouched',
  });
  const { handleSubmit, trigger, setError, getValues, setValue, reset, formState } = form;

  // The flow replaces the button that opened it: take focus so keyboard and
  // screen reader users land on the first question.
  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
  }, []);

  // A mission card clicked while the form is already open picks that tier.
  useEffect(() => {
    if (initialTier) setValue('tier', initialTier);
  }, [initialTier, setValue]);

  const goTo = (next: number) => {
    setDirection(next > step ? 1 : -1);
    setSubmitError(null);
    moved.current = true;
    setStep(next);
  };

  const onContinue = async () => {
    const current = RESERVATION_STEPS[step];
    if (!current) return;
    if (await trigger(current.fields, { shouldFocus: true })) goTo(step + 1);
  };

  const onSubmit = async (input: ReservationInput) => {
    setSubmitError(null);
    const result = await submit(input);
    if (result.ok) {
      moved.current = true;
      return;
    }

    const { error } = result;
    const fields = Object.entries(error.fields ?? {});
    if (fields.length === 0) {
      setSubmitError(error);
      return;
    }
    // Put each server message on its field and go back to the first step with a problem.
    for (const [path, message] of fields) {
      setError(path as Path<ReservationDraft>, {
        type: 'server',
        // “Only 1 seat left on VO-06.” says more than the generic field message.
        message: error.code === 'not_enough_seats' ? error.message : message,
      });
    }
    if (error.code === 'not_enough_seats') flights.reload();
    goTo(Math.min(...fields.map(([path]) => stepOf(path))));
  };

  const startOver = () => {
    resetReservation();
    reset(defaultsFor(undefined));
    flights.reload();
    setDirection(-1);
    moved.current = true;
    setStep(0);
  };

  // Move focus to the new heading once the previous step has faded out, so
  // screen readers announce it and keyboard users continue from the top.
  const focusHeading = () => {
    if (moved.current) heading.current?.focus({ preventScroll: true });
  };

  const offset = reducedMotion ? 0 : 24 * direction;
  const variants = {
    enter: { opacity: 0, x: offset },
    center: {
      opacity: 1,
      x: 0,
      transition: reducedMotion ? { duration: 0.15 } : { duration: 0.7, ease: EASE_OUT_EXPO },
    },
    exit: {
      opacity: 0,
      x: -offset,
      transition: { duration: reducedMotion ? 0.1 : 0.2, ease: 'easeIn' as const },
    },
  };

  return (
    <FormProvider {...form}>
      <form
        noValidate
        aria-labelledby="reserve-step-title"
        onSubmit={(event) => void handleSubmit(onSubmit)(event)}
        className="flex flex-col gap-8"
      >
        {!reservation && <StepProgress current={step} />}

        <AnimatePresence mode="wait" initial={false} onExitComplete={focusHeading}>
          <motion.div
            key={reservation ? 'done' : step}
            variants={variants}
            initial="enter"
            animate="center"
            exit="exit"
            className="flex flex-col gap-8"
          >
            {reservation ? (
              <ReservationSuccess
                reservation={reservation}
                firstName={getValues('contact.firstName')}
                onReset={startOver}
                headingRef={heading}
              />
            ) : (
              <>
                <h3
                  ref={heading}
                  id="reserve-step-title"
                  tabIndex={-1}
                  className="text-display-sm text-bone focus-visible:outline-none"
                >
                  {STEP_HEADINGS[step]}
                </h3>
                {step === 0 && <FlightStep flights={flights} />}
                {step === 1 && <MissionStep />}
                {step === 2 && <DetailsStep />}
                {step === 3 && (
                  <ReviewStep
                    flights={flights.status === 'ready' ? flights.flights : []}
                    onEdit={goTo}
                  />
                )}
              </>
            )}
          </motion.div>
        </AnimatePresence>

        {!reservation && (
          <>
            {submitError && (
              <FormAlert title="Your seat isn’t held yet.">
                <p className="text-small text-mist">{submitError.message}</p>
              </FormAlert>
            )}
            <div className="flex flex-wrap-reverse items-center justify-between gap-3 border-t hairline pt-6">
              {step > 0 ? (
                <Button
                  arrow="back"
                  onClick={() => { goTo(step - 1); }}
                  disabled={formState.isSubmitting}
                >
                  Back
                </Button>
              ) : (
                <span />
              )}
              {step < LAST_STEP ? (
                <Button
                  variant="primary"
                  size="md"
                  arrow="forward"
                  onClick={() => void onContinue()}
                  disabled={step === 0 && flights.status !== 'ready'}
                >
                  Continue
                </Button>
              ) : (
                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  arrow="forward"
                  disabled={formState.isSubmitting}
                >
                  {formState.isSubmitting ? 'Holding your seat…' : 'Hold my seat'}
                </Button>
              )}
            </div>
          </>
        )}
      </form>
    </FormProvider>
  );
}
