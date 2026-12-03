import { lazy, Suspense, useRef } from 'react';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { useReducedMotion } from '@/lib/useReducedMotion';
import { HeroTelemetry } from './hero/HeroTelemetry';
import { useHeroMotion } from './hero/useHeroMotion';

// WebGL is code-split: the copy and the CSS poster paint first.
const HeroScene = lazy(() =>
  import('./hero/HeroScene').then((module) => ({ default: module.HeroScene })),
);

export function Hero() {
  const root = useRef<HTMLElement>(null);
  const scrollProgress = useRef(0);
  const reducedMotion = useReducedMotion();

  useHeroMotion(root, scrollProgress, reducedMotion);

  return (
    <section
      ref={root}
      id="top"
      aria-labelledby="hero-title"
      className="relative isolate flex min-h-svh flex-col overflow-hidden"
    >
      {/* Poster: a CSS approximation of the scene, shown until (or instead of) WebGL. */}
      <div aria-hidden="true" className="absolute inset-0 -z-20 hero-poster" />
      <div aria-hidden="true" className="absolute inset-0 -z-20">
        <Suspense fallback={null}>
          <HeroScene scrollProgress={scrollProgress} reducedMotion={reducedMotion} />
        </Suspense>
      </div>
      <div aria-hidden="true" className="grain absolute inset-0 -z-10" />

      <div
        data-hero-intro
        data-hero-copy
        className="page-grid flex-1 content-center gap-y-6 pt-hero-top pb-hero-earth md:gap-y-8"
      >
        <p data-hero-eyebrow className="col-span-12 eyebrow">
          Low Earth orbit <span className="text-haze">·</span> 400&nbsp;km
          <span className="hidden sm:inline">
            {' '}
            <span className="text-haze">·</span> First flights 2031
          </span>
        </p>

        <h1 id="hero-title" className="col-span-12 text-display-hero text-bone lg:col-span-11">
          <span data-hero-line className="hero-line">
            <span>Seven nights</span>
          </span>
          <span data-hero-line className="hero-line">
            <span>
              <em className="text-solar-soft">above</em> everything.
            </span>
          </span>
        </h1>

        <div className="col-span-12 flex flex-col items-start gap-8 md:col-span-8 lg:col-span-6">
          <p data-hero-fade className="max-w-hero-lead text-lead text-mist">
            A private station 400&nbsp;km above the Earth. Sixteen sunrises a day, twelve guests on
            board, and nothing between you and the view.
          </p>
          <div data-hero-fade className="flex flex-wrap items-center gap-3">
            <ButtonLink href="#reserve" arrow>
              Reserve a seat
            </ButtonLink>
            <ButtonLink href="#intro" variant="ghost">
              Begin the journey
            </ButtonLink>
          </div>
        </div>
      </div>

      <HeroTelemetry />
    </section>
  );
}
