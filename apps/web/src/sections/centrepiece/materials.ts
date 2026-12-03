import { MathUtils, MeshStandardMaterial } from 'three';
import { type ModuleId, MODULE_IDS } from './modules';
import { type Palette } from '@/lib/threePalette';

/** Every material in the station scene. Hulls are per module so each can glow on its own. */
export function createMaterials(palette: Palette) {
  const hull = () =>
    new MeshStandardMaterial({
      color: palette.bone,
      metalness: 0.25,
      roughness: 0.6,
      emissive: palette.solar,
      emissiveIntensity: 0,
    });
  return {
    hull: Object.fromEntries(MODULE_IDS.map((id) => [id, hull()])) as Record<
      ModuleId,
      MeshStandardMaterial
    >,
    panel: new MeshStandardMaterial({
      color: palette.void,
      metalness: 0.85,
      roughness: 0.32,
      emissive: palette.ion,
      emissiveIntensity: 0.06,
    }),
    radiator: new MeshStandardMaterial({ color: palette.mist, metalness: 0.1, roughness: 0.85 }),
    lamp: new MeshStandardMaterial({
      color: palette.solarSoft,
      emissive: palette.solarSoft,
      emissiveIntensity: 2.2,
    }),
    glass: new MeshStandardMaterial({
      color: palette.void,
      metalness: 0.9,
      roughness: 0.08,
      emissive: palette.solarSoft,
      emissiveIntensity: 0.12,
    }),
  };
}

export type StationMaterials = ReturnType<typeof createMaterials>;

export function disposeMaterials(materials: StationMaterials): void {
  for (const material of Object.values(materials.hull)) material.dispose();
  materials.panel.dispose();
  materials.radiator.dispose();
  materials.lamp.dispose();
  materials.glass.dispose();
}

/** Eases each module's warm glow towards on (selected) or off; called every frame. */
export function fadeGlow(materials: StationMaterials, active: ModuleId | null, k: number): void {
  for (const id of MODULE_IDS) {
    const material = materials.hull[id];
    material.emissiveIntensity = MathUtils.lerp(
      material.emissiveIntensity,
      id === active ? 0.22 : 0,
      k,
    );
  }
}
