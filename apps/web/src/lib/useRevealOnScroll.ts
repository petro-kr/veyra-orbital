import { type RefObject } from 'react';
import { gsap, REDUCED_FADE, ScrollTrigger, useGSAP } from './gsap';
import { useReducedMotion } from './useReducedMotion';

/**
 * The house reveal for landing sections: every `[data-reveal]` element inside
 * `scope` rises 24px and fades in once, in reading order, as it enters the viewport.
 * Reduced motion: a 200 ms opacity fade, no movement.
 */
export function useRevealOnScroll(scope: RefObject<HTMLElement | null>): void {
  const reducedMotion = useReducedMotion();

  useGSAP(
    () => {
      const targets = gsap.utils.toArray<HTMLElement>('[data-reveal]');
      if (targets.length === 0) return;

      gsap.set(targets, reducedMotion ? { opacity: 0 } : { opacity: 0, y: 24 });
      ScrollTrigger.batch(targets, {
        start: 'top 88%',
        once: true,
        onEnter: (batch) =>
          gsap.to(
            batch,
            reducedMotion
              ? { opacity: 1, ...REDUCED_FADE }
              : { opacity: 1, y: 0, duration: 1.1, stagger: 0.08, overwrite: true },
          ),
      });
    },
    { scope, dependencies: [reducedMotion], revertOnUpdate: true },
  );
}
