import { useId, useState } from 'react';

interface FaqItemProps {
  index: number;
  question: string;
  answer: string;
}

/**
 * One row of the FAQ index list. A real button with aria-expanded and a
 * labelled region; the panel opens by animating grid rows 0fr → 1fr (200 ms),
 * which needs no height measuring and stays a pure CSS transition.
 */
export function FaqItem({ index, question, answer }: FaqItemProps) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const buttonId = `${id}-button`;
  const panelId = `${id}-panel`;

  return (
    <li className="border-b hairline">
      <h3 className="font-sans">
        <button
          id={buttonId}
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => {
            setOpen((value) => !value);
          }}
          className="group grid min-h-16 w-full grid-cols-[3rem_1fr_auto] items-baseline gap-x-4 py-6 text-left md:grid-cols-[5rem_1fr_auto]"
        >
          <span
            aria-hidden="true"
            className="eyebrow text-haze tabular-nums group-aria-expanded:text-solar"
          >
            {String(index + 1).padStart(2, '0')}
          </span>
          <span className="text-lead text-bone">{question}</span>
          <span
            aria-hidden="true"
            className="relative size-3 self-center text-mist transition-transform duration-(--duration-ui) ease-out-quart group-aria-expanded:rotate-45"
          >
            <span className="absolute inset-x-0 top-1/2 h-px bg-current" />
            <span className="absolute inset-y-0 left-1/2 w-px bg-current" />
          </span>
        </button>
      </h3>
      <div
        id={panelId}
        role="region"
        aria-labelledby={buttonId}
        data-open={open}
        className="grid grid-rows-[0fr] transition-[grid-template-rows] duration-(--duration-ui) ease-out-quart data-[open=true]:grid-rows-[1fr]"
      >
        <div className="overflow-hidden" inert={!open}>
          <p className="max-w-prose pb-8 pl-16 text-body text-mist md:pl-24">{answer}</p>
        </div>
      </div>
    </li>
  );
}
