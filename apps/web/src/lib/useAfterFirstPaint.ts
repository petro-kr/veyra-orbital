import { startTransition, useEffect, useState } from 'react';

/** A deep link (`/#faq`) needs its section in the DOM before the browser scrolls to it. */
function hasDeepLink(): boolean {
  const { hash } = window.location;
  return hash.length > 1 && hash !== '#top' && hash !== '#main';
}

/**
 * False for the first paint, then true. Lets the page paint the hero on its own and
 * mount everything below the fold in the next task, so neither blocks the main thread
 * for as long as both would together. True at once when the URL points below the fold.
 */
export function useAfterFirstPaint(): boolean {
  const [ready, setReady] = useState(hasDeepLink);

  useEffect(() => {
    if (ready) return;
    let timeout = 0;
    // rAF runs just before the paint; the timeout then lands in the task after it.
    const frame = requestAnimationFrame(() => {
      timeout = window.setTimeout(() => {
        startTransition(() => {
          setReady(true);
        });
      }, 0);
    });
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(timeout);
    };
  }, [ready]);

  return ready;
}
