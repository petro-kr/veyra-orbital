import Lenis from 'lenis';
import { useEffect } from 'react';
import { gsap, ScrollTrigger } from './gsap';
import { useReducedMotion } from './useReducedMotion';

let instance: Lenis | null = null;

/**
 * Locks page scroll (mobile menu, dialogs). Works with and without Lenis:
 * Lenis is stopped when present, and `overflow: clip` covers native scroll.
 */
export function setScrollLocked(locked: boolean): void {
  if (locked) instance?.stop();
  else instance?.start();
  document.documentElement.style.overflow = locked ? 'clip' : '';
}

/**
 * Scrolls to an in-page anchor, smoothly when Lenis runs, natively otherwise.
 * `immediate` jumps without the glide, for a deep link on page load.
 */
export function scrollToHash(hash: string, { immediate = false } = {}): void {
  const target = document.querySelector<HTMLElement>(hash);
  if (!target) return;
  if (instance) instance.scrollTo(target, immediate ? { immediate: true } : { duration: 1.4 });
  else target.scrollIntoView({ block: 'start' });
}

/**
 * Brings an element back into view if it sits above the header or low on the
 * screen, e.g. the top of a form whose previous step was taller than the next.
 */
export function revealElement(element: HTMLElement): void {
  const { top } = element.getBoundingClientRect();
  const header = 96; // the overlaid site header plus a little air
  if (top >= header && top <= window.innerHeight * 0.6) return;
  if (instance) instance.scrollTo(element, { offset: -header - 24, duration: 0.9 });
  else window.scrollBy({ top: top - header - 24 });
}

/**
 * Smooth scroll for the whole page, driven by the GSAP ticker so ScrollTrigger
 * and Lenis read the same frame. Not created at all under reduced motion:
 * the browser's own scroll is the most predictable thing we can offer.
 */
export function useLenis(): void {
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion) return;

    const lenis = new Lenis({ autoRaf: false, anchors: { duration: 1.4 }, lerp: 0.09 });
    instance = lenis;

    lenis.on('scroll', () => {
      ScrollTrigger.update();
    });
    const raf = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(raf);
      gsap.ticker.lagSmoothing(500, 33);
      lenis.destroy();
      instance = null;
    };
  }, [reducedMotion]);
}
