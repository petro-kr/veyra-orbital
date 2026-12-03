import { useFrame } from '@react-three/fiber';
import { useEffect, useRef, useState } from 'react';
import { type Group, MathUtils } from 'three';
import { createMaterials, disposeMaterials, fadeGlow } from './materials';
import { type ModuleId } from './modules';
import { type Palette } from '@/lib/threePalette';
import { type Orientation } from '@/lib/orientation';

interface StationModelProps {
  palette: Palette;
  orientation: Orientation;
  active: ModuleId | null;
  reducedMotion: boolean;
}

const CABINS = 12;
const RING_RADIUS = 1.7;
/** Seconds of calm after the last input before the idle drift resumes. */
const IDLE_AFTER_MS = 2500;

/**
 * The station, built from primitives: a core, a turning habitation ring with
 * twelve lit cabin windows, a cupola at nadir, solar wings and a docking port.
 * Each module has its own hull material so it can glow softly when selected.
 */
export function StationModel({ palette, orientation, active, reducedMotion }: StationModelProps) {
  const root = useRef<Group>(null);
  const ring = useRef<Group>(null);

  const [materials] = useState(() => createMaterials(palette));
  useEffect(
    () => () => {
      disposeMaterials(materials);
    },
    [materials],
  );

  useFrame((_, delta) => {
    if (!root.current) return;
    if (!reducedMotion) orientation.drift(delta * 0.07, IDLE_AFTER_MS);
    const { yaw, pitch } = orientation.read();

    // Exponential approach: frame-rate independent and never overshoots.
    const k = 1 - Math.exp(-delta * 4);
    const { rotation } = root.current;
    rotation.y = MathUtils.lerp(rotation.y, yaw, k);
    rotation.x = MathUtils.lerp(rotation.x, pitch, k);

    if (ring.current && !reducedMotion) ring.current.rotation.y += delta * 0.12;
    fadeGlow(materials, active, k);
  });

  const m = materials;

  return (
    <group ref={root} rotation={[0.28, 0.6, 0]}>
      {/* Core: the spine, with a few structural collars. */}
      <group>
        <mesh material={m.hull.core}>
          <cylinderGeometry args={[0.3, 0.3, 3.2, 32]} />
        </mesh>
        {[-1.15, 0.25, 0.95].map((y) => (
          <mesh key={y} position={[0, y, 0]} material={m.hull.core}>
            <cylinderGeometry args={[0.34, 0.34, 0.06, 32]} />
          </mesh>
        ))}
        {/* Radiators. */}
        {[-1, 1].map((side) => (
          <mesh key={side} position={[0, 0.6, side * 0.75]} material={m.radiator}>
            <boxGeometry args={[0.015, 0.3, 0.9]} />
          </mesh>
        ))}
      </group>

      {/* Habitation ring, its spokes and twelve cabin windows. */}
      <group ref={ring} position={[0, -0.35, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} material={m.hull.ring}>
          <torusGeometry args={[RING_RADIUS, 0.12, 24, 120]} />
        </mesh>
        {[0, 1, 2].map((i) => (
          <mesh
            key={i}
            rotation={[0, (i * Math.PI * 2) / 3, Math.PI / 2]}
            position={[
              Math.cos((i * Math.PI * 2) / 3) * (RING_RADIUS / 2),
              0,
              -Math.sin((i * Math.PI * 2) / 3) * (RING_RADIUS / 2),
            ]}
            material={m.hull.ring}
          >
            <cylinderGeometry args={[0.035, 0.035, RING_RADIUS - 0.3, 12]} />
          </mesh>
        ))}
        {Array.from({ length: CABINS }, (_, i) => {
          const a = (i / CABINS) * Math.PI * 2;
          const r = RING_RADIUS + 0.115;
          return (
            <mesh
              key={i}
              position={[Math.cos(a) * r, 0, Math.sin(a) * r]}
              rotation={[0, -a, 0]}
              material={m.lamp}
            >
              <boxGeometry args={[0.012, 0.09, 0.16]} />
            </mesh>
          );
        })}
      </group>

      {/* Cupola at nadir. */}
      <group position={[0, -1.72, 0]}>
        <mesh material={m.hull.cupola}>
          <cylinderGeometry args={[0.3, 0.38, 0.24, 7]} />
        </mesh>
        <mesh position={[0, -0.12, 0]} rotation={[Math.PI, 0, 0]} material={m.glass}>
          <sphereGeometry args={[0.26, 7, 6, 0, Math.PI * 2, 0, Math.PI / 2]} />
        </mesh>
      </group>

      {/* Solar wings on a truss. */}
      <group position={[0, 1.2, 0]}>
        <mesh material={m.hull.arrays}>
          <boxGeometry args={[5.4, 0.06, 0.06]} />
        </mesh>
        {[-1, 1].map((side) =>
          [0, 1].map((j) => (
            <mesh
              key={`${side}-${j}`}
              position={[side * (0.9 + j * 1.15), 0, 0]}
              rotation={[0.35, 0, 0]}
              material={m.panel}
            >
              <boxGeometry args={[1.05, 0.015, 0.95]} />
            </mesh>
          )),
        )}
      </group>

      {/* Docking port at zenith. */}
      <group position={[0, 1.78, 0]}>
        <mesh material={m.hull.dock}>
          <cylinderGeometry args={[0.18, 0.24, 0.28, 24]} />
        </mesh>
        <mesh position={[0, 0.16, 0]} rotation={[Math.PI / 2, 0, 0]} material={m.hull.dock}>
          <torusGeometry args={[0.18, 0.025, 12, 32]} />
        </mesh>
      </group>
    </group>
  );
}
