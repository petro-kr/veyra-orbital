import { type MeshStandardMaterial } from 'three';

/** A wall standing on the floor between two points, with its centre and angle worked out. */
export function Wall({
  from,
  to,
  bottom = 0,
  top,
  material,
}: {
  from: [number, number];
  to: [number, number];
  bottom?: number;
  top: number;
  material: MeshStandardMaterial;
}) {
  const dx = to[0] - from[0];
  const dz = to[1] - from[1];
  const length = Math.hypot(dx, dz);
  return (
    <mesh
      position={[(from[0] + to[0]) / 2, (bottom + top) / 2, (from[1] + to[1]) / 2]}
      rotation={[0, Math.atan2(-dz, dx), 0]}
      material={material}
    >
      <planeGeometry args={[length, top - bottom]} />
    </mesh>
  );
}
