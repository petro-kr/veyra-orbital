import { type RefObject } from 'react';
import { gsap, ScrollTrigger, useGSAP } from '@/lib/gsap';

/**
 * Station imagery: each `[data-mask]` frame opens from a narrow inset as it
 * enters, while its `[data-mask-media]` settles from 1.04 to 1 over the whole
 * pass through the viewport. Transform and clip-path only.
 * Reduced motion: frames are shown open and still.
 */
export function useMaskReveal(scope: RefObject<HTMLElement | null>, reducedMotion: boolean) {
  useGSAP(
    () => {
      if (reducedMotion) return;
      const frames = gsap.utils.toArray<HTMLElement>('[data-mask]');

      for (const frame of frames) {
        const media = frame.querySelector<HTMLElement>('[data-mask-media]');
        gsap.fromTo(
          frame,
          { clipPath: 'inset(14% 10% 14% 10% round 1.25rem)' },
          {
            clipPath: 'inset(0% 0% 0% 0% round 0rem)',
            duration: 1.4,
            ease: 'expo.out',
            scrollTrigger: { trigger: frame, start: 'top 85%', once: true },
          },
        );
        if (media) {
          gsap.fromTo(
            media,
            { scale: 1.04 },
            {
              scale: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: frame,
                start: 'top bottom',
                end: 'bottom top',
                scrub: true,
              },
            },
          );
        }
      }
      ScrollTrigger.refresh();
    },
    { scope, dependencies: [reducedMotion], revertOnUpdate: true },
  );
}
