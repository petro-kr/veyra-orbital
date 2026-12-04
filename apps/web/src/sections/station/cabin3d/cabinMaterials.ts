import { DoubleSide, MeshStandardMaterial } from 'three';
import { type Palette } from '@/lib/threePalette';

/** Every surface of a cabin, from the site's palette. The owner disposes them. */
export function createMaterials(palette: Palette) {
  return {
    wall: new MeshStandardMaterial({ color: palette.mist, roughness: 0.92, side: DoubleSide }),
    floor: new MeshStandardMaterial({ color: palette.hull, roughness: 0.8, side: DoubleSide }),
    stone: new MeshStandardMaterial({ color: palette.deep, roughness: 0.35, metalness: 0.1 }),
    frame: new MeshStandardMaterial({ color: palette.bone, roughness: 0.5, metalness: 0.2 }),
    fabric: new MeshStandardMaterial({ color: palette.bone, roughness: 1 }),
    blanket: new MeshStandardMaterial({ color: palette.deep, roughness: 1 }),
    wood: new MeshStandardMaterial({ color: palette.hull, roughness: 0.6, metalness: 0.1 }),
    ceramic: new MeshStandardMaterial({ color: palette.bone, roughness: 0.25 }),
    glass: new MeshStandardMaterial({
      color: palette.ion,
      transparent: true,
      opacity: 0.08,
      roughness: 0.05,
      metalness: 0.9,
      side: DoubleSide,
    }),
    mirror: new MeshStandardMaterial({ color: palette.ion, roughness: 0.05, metalness: 1 }),
    cabinet: new MeshStandardMaterial({ color: palette.mist, roughness: 0.7, metalness: 0.1 }),
    lamp: new MeshStandardMaterial({
      color: palette.solarSoft,
      emissive: palette.solarSoft,
      emissiveIntensity: 3,
    }),
  };
}

export type Materials = ReturnType<typeof createMaterials>;
