import { useEffect, useState } from 'react';

export interface HeaderState {
  /** The page has scrolled past the top: the header needs its own backdrop. */
  scrolled: boolean;
  /** Scrolling down, away from the top: tuck the header out of the way. */
  hidden: boolean;
}

const THRESHOLD = 24;

/** Reads scroll position once per frame at most; no state change while it stays the same. */
export function useHeaderState(): HeaderState {
  const [state, setState] = useState<HeaderState>({ scrolled: false, hidden: false });

  useEffect(() => {
    let last = window.scrollY;
    let frame = 0;

    const update = () => {
      frame = 0;
      const y = window.scrollY;
      const delta = y - last;
      if (Math.abs(delta) < 4) return;
      last = y;
      const next = { scrolled: y > THRESHOLD, hidden: delta > 0 && y > window.innerHeight * 0.6 };
      setState((prev) =>
        prev.scrolled === next.scrolled && prev.hidden === next.hidden ? prev : next,
      );
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  return state;
}
