import { type RefObject } from 'react';
import { gsap, useGSAP } from '@/lib/gsap';
import { cameraViewBox } from './trajectory';
import { formatElapsed, formatNumber, stageAt, STAGES, telemetryAt } from './stages';

/**
 * The pinned journey scene. One scrubbed timeline, four units long (one per
 * stage): each unit draws its segment of the route and swaps the caption.
 * The craft and the telemetry are written straight to the DOM on every update,
 * so scrolling never re-renders React.
 * Reduced motion: nothing runs; the section renders its static version.
 */
export function useJourneyScroll(scope: RefObject<HTMLElement | null>, reducedMotion: boolean) {
  useGSAP(
    () => {
      if (reducedMotion) return;
      const root = scope.current;
      const stage = root?.querySelector<HTMLElement>('[data-journey-stage]');
      const craft = root?.querySelector<SVGGElement>('[data-journey-craft]');
      const svg = root?.querySelector<SVGSVGElement>('[data-journey-svg]');
      if (!root || !stage || !craft || !svg) return;
      const narrow = window.matchMedia('(max-width: 63.99rem)');

      const segments = gsap.utils.toArray<SVGPathElement>('[data-journey-segment]');
      const lengths = segments.map((segment) => segment.getTotalLength());
      const captions = gsap.utils.toArray<HTMLElement>('[data-journey-caption]');
      const steps = gsap.utils.toArray<HTMLElement>('[data-journey-step]');
      const field = (name: string) => root.querySelector<HTMLElement>(`[data-telemetry="${name}"]`);
      const out = { t: field('t'), alt: field('alt'), vel: field('vel'), stage: field('stage') };

      const write = (element: HTMLElement | null, text: string) => {
        if (element && element.textContent !== text) element.textContent = text;
      };

      const update = (progress: number) => {
        const { index, local } = stageAt(progress);
        const segment = segments[index];
        const length = lengths[index] ?? 0;
        if (segment) {
          const point = segment.getPointAtLength(local * length);
          craft.setAttribute('transform', `translate(${point.x} ${point.y})`);
          if (narrow.matches) svg.setAttribute('viewBox', cameraViewBox(point.x));
        }
        const telemetry = telemetryAt(progress);
        write(out.t, formatElapsed(telemetry.t));
        write(out.alt, `${formatNumber(telemetry.alt)}\u00a0km`);
        write(out.vel, `${formatNumber(telemetry.vel)}\u00a0km/h`);
        write(out.stage, STAGES[index]?.label ?? '');
        steps.forEach((step, i) => {
          step.dataset.state = i < index ? 'done' : i === index ? 'active' : 'next';
        });
      };

      gsap.set(captions.slice(1), { autoAlpha: 0, y: 32 });

      const timeline = gsap.timeline({
        defaults: { ease: 'none' },
        onUpdate: () => {
          update(timeline.progress());
        },
        scrollTrigger: {
          trigger: stage,
          pin: true,
          start: 'top top',
          end: () => `+=${window.innerHeight * 3.2}`,
          scrub: 0.8,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });

      segments.forEach((segment, i) => {
        timeline.to(segment, { attr: { 'stroke-dashoffset': 0 }, duration: 1 }, i);
      });
      timeline.to('[data-journey-progress]', { scaleX: 1, duration: STAGES.length }, 0);
      timeline.to('[data-journey-station]', { opacity: 1, duration: 0.25 }, 1.7);

      captions.forEach((caption, i) => {
        const previous = captions[i - 1];
        if (!previous) return;
        timeline
          .to(previous, { autoAlpha: 0, y: -32, duration: 0.25, ease: 'power2.in' }, i - 0.2)
          .to(caption, { autoAlpha: 1, y: 0, duration: 0.3, ease: 'power3.out' }, i + 0.05);
      });

      update(timeline.progress());
    },
    { scope, dependencies: [reducedMotion], revertOnUpdate: true },
  );
}
