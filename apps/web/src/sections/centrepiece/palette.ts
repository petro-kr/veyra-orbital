import { Color } from 'three';

/**
 * Reads colours from the design tokens at runtime, so the 3D scene uses the
 * same palette as the CSS and nothing is hard-coded twice.
 */
export function readPalette() {
  const style = getComputedStyle(document.documentElement);
  const token = (name: string) => new Color(style.getPropertyValue(`--color-${name}`).trim());
  return {
    void: token('void'),
    hull: token('hull'),
    deep: token('deep'),
    mist: token('mist'),
    bone: token('bone'),
    solar: token('solar'),
    solarSoft: token('solar-soft'),
    ion: token('ion'),
  };
}

export type Palette = ReturnType<typeof readPalette>;
