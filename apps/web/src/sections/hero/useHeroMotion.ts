import { type RefObject } from 'react';
import { gsap, REDUCED_FADE, useGSAP } from '@/lib/gsap';

/**
 * Hero choreography.
 *
 * Intro (≈2.4 s): the headline lines rise out of their masks, then the lead,
 * CTAs and telemetry settle in. The Earth's sunrise runs in parallel in the shader.
 * Scroll-out: the copy fades while the planet rises (the shader reads `scrollProgress`).
 * Reduced motion: one 200 ms fade, no scrubbing, the copy never moves.
 */
export function useHeroMotion(
  scope: RefObject<HTMLElement | null>,
  scrollProgress: RefObject<number>,
  reducedMotion: boolean,
): void {
  useGSAP(
    () => {
      if (reducedMotion) {
        gsap.from('[data-hero-intro]', { opacity: 0, ...REDUCED_FADE });
        return;
      }

      const intro = gsap.timeline({ delay: 0.15 });
      intro
        .from('[data-hero-line] > span', { yPercent: 112, duration: 1.4, stagger: 0.12 })
        .from('[data-hero-eyebrow]', { opacity: 0, duration: 1 }, 0.1)
        .from('[data-hero-fade]', { opacity: 0, y: 16, duration: 1.1, stagger: 0.08 }, 0.65)
        .from('[data-hero-telemetry]', { opacity: 0, duration: 1.2 }, 1.1);

      gsap.to('[data-hero-copy], [data-hero-telemetry]', {
        opacity: 0,
        ease: 'none',
        scrollTrigger: {
          trigger: scope.current,
          start: 'top top',
          end: '60% top',
          scrub: true,
        },
      });

      gsap.to(
        {},
        {
          scrollTrigger: {
            trigger: scope.current,
            start: 'top top',
            end: 'bottom top',
            onUpdate: (self) => {
              scrollProgress.current = self.progress;
            },
          },
        },
      );
    },
    { scope, dependencies: [reducedMotion], revertOnUpdate: true },
  );
}
