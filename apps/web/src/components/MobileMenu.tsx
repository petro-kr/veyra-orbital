import { type MouseEvent, useEffect, useRef, useState } from 'react';
import { scrollToHash, setScrollLocked } from '@/lib/useLenis';
import { NAV } from './nav';
import { ButtonLink } from './ui/ButtonLink';
import { Wordmark } from './ui/Wordmark';

/**
 * Full-screen menu below `lg`. A native modal <dialog> gives focus trapping,
 * Escape to close and an inert page for free; we only add the scroll lock
 * and close-then-scroll for the links.
 */
export function MobileMenu({ active }: { active: string | null }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (open && !element.open) element.showModal();
    if (!open && element.open) element.close();
    setScrollLocked(open);
  }, [open]);

  useEffect(
    () => () => {
      setScrollLocked(false);
    },
    [],
  );

  const go = (href: string) => (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    setOpen(false);
    // Wait one frame so the scroll lock is released before we scroll.
    requestAnimationFrame(() => {
      scrollToHash(href);
    });
  };

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => {
          setOpen(true);
        }}
        className="inline-flex min-h-11 items-center gap-3 rounded-pill border hairline px-4 text-small text-bone transition-colors duration-(--duration-ui) hover:bg-bone/5 lg:hidden"
      >
        Menu
        <span aria-hidden="true" className="flex w-4 flex-col gap-1.25">
          <span className="h-px bg-current" />
          <span className="h-px w-2/3 bg-current" />
        </span>
      </button>

      <dialog
        ref={dialog}
        aria-label="Menu"
        onClose={() => {
          setOpen(false);
        }}
        className="m-0 h-dvh max-h-none w-full max-w-none bg-void text-bone backdrop:bg-void open:animate-fade-in lg:hidden"
      >
        <div className="page-container flex h-full flex-col">
          <div className="flex h-header items-center justify-between">
            <Wordmark />
            <button
              type="button"
              onClick={() => {
                setOpen(false);
              }}
              className="inline-flex min-h-11 items-center gap-3 rounded-pill border hairline px-4 text-small text-bone"
            >
              Close
              <svg aria-hidden="true" viewBox="0 0 16 16" className="size-3.5" fill="none">
                <path d="m3 3 10 10M13 3 3 13" stroke="currentColor" strokeWidth="1.25" />
              </svg>
            </button>
          </div>

          <nav aria-label="Mobile" className="flex flex-1 flex-col justify-center">
            <ol className="border-t hairline">
              {NAV.map((item, index) => (
                <li key={item.href} className="border-b hairline">
                  <a
                    href={item.href}
                    onClick={go(item.href)}
                    aria-current={active === item.href.slice(1) ? 'location' : undefined}
                    style={{ animationDelay: `${80 + index * 60}ms` }}
                    className="flex min-h-16 animate-rise items-baseline gap-5 py-4 text-bone aria-[current=location]:text-solar-soft"
                  >
                    <span aria-hidden="true" className="eyebrow text-solar tabular-nums">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span className="font-display text-display-sm">{item.label}</span>
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          <div className="flex flex-col gap-6 pb-safe pt-8">
            <ButtonLink href="#reserve" onClick={go('#reserve')} arrow className="w-full">
              Reserve a seat
            </ButtonLink>
            <p className="eyebrow text-haze">400&nbsp;km · First flights 2031</p>
          </div>
        </div>
      </dialog>
    </>
  );
}
