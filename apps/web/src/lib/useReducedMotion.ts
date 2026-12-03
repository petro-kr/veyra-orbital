import { useSyncExternalStore } from 'react';

const QUERY = '(prefers-reduced-motion: reduce)';

function subscribe(onChange: () => void): () => void {
  const media = window.matchMedia(QUERY);
  media.addEventListener('change', onChange);
  return () => {
    media.removeEventListener('change', onChange);
  };
}

function getSnapshot(): boolean {
  return window.matchMedia(QUERY).matches;
}

/** Server/first render assumes reduced motion so nothing animates before we know. */
function getServerSnapshot(): boolean {
  return true;
}

/**
 * Single source of truth for "reduce motion". Every animated component
 * (GSAP timelines, Lenis, R3F auto-rotation) must branch on this.
 */
export function useReducedMotion(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
