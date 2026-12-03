import { RESERVATION_STEPS } from '@veyra/shared';

/** Four hairline segments and “Step 2 of 4 · Mission”. */
export function StepProgress({ current }: { current: number }) {
  const total = RESERVATION_STEPS.length;
  const step = RESERVATION_STEPS[current];

  return (
    <div className="flex flex-col gap-3">
      <ol className="flex gap-1.5" aria-label="Reservation steps">
        {RESERVATION_STEPS.map((item, index) => (
          <li
            key={item.id}
            aria-current={index === current ? 'step' : undefined}
            className="relative h-0.5 flex-1 overflow-hidden rounded-pill bg-hull/70"
          >
            <span className="sr-only">
              {item.title}
              {index < current ? ' (done)' : ''}
            </span>
            <span
              aria-hidden="true"
              className={[
                'absolute inset-0 origin-left bg-solar transition-transform duration-(--duration-reveal) ease-out-expo',
                index <= current ? 'scale-x-100' : 'scale-x-0',
              ].join(' ')}
            />
          </li>
        ))}
      </ol>
      <p className="eyebrow text-haze" aria-hidden="true">
        Step {current + 1} of {total}
        {step ? <span className="text-mist"> · {step.title}</span> : null}
      </p>
    </div>
  );
}
