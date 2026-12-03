import { useGSAP } from '@gsap/react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

// Register once, import from here everywhere so plugins are never missing.
gsap.registerPlugin(ScrollTrigger, useGSAP);

gsap.defaults({ ease: 'expo.out', duration: 1.2 });

/** Reduced-motion fades: opacity only, never longer than 200 ms (see CLAUDE.md). */
export const REDUCED_FADE = { duration: 0.2, ease: 'none' } as const;

export { gsap, ScrollTrigger, useGSAP };
