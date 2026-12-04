import { type CabinModel } from '../cabin';
import { Wall } from './Wall';
import { type Materials } from './cabinMaterials';
import { hexagon } from './cabinGeometry';

/** The seven-pane cupola under the floor: a hexagonal well, mullions, glass. */
export function FloorCupola({
  cupola,
  m,
}: {
  cupola: NonNullable<CabinModel['cupola']>;
  m: Materials;
}) {
  const corners = hexagon(cupola.radius);
  const depth = 0.35;
  return (
    <group position={[cupola.x, 0, cupola.z]}>
      {corners.map(([x, z], i) => {
        const [nx, nz] = corners[(i + 1) % 6] ?? corners[0] ?? [0, 0];
        return (
          <Wall
            key={`well-${String(i)}`}
            from={[x, z]}
            to={[nx, nz]}
            bottom={-depth}
            top={0}
            material={m.wall}
          />
        );
      })}
      {/* Mullions from the round centre pane out to the corners. */}
      {corners.map(([x, z], i) => {
        const angle = Math.atan2(z, x);
        const r = (cupola.radius + cupola.centre) / 2;
        return (
          <mesh
            key={`mullion-${String(i)}`}
            position={[Math.cos(angle) * r, -depth + 0.02, Math.sin(angle) * r]}
            rotation={[0, -angle, 0]}
            material={m.frame}
          >
            <boxGeometry args={[cupola.radius - cupola.centre, 0.04, 0.04]} />
          </mesh>
        );
      })}
      <mesh position={[0, -depth + 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} material={m.frame}>
        <torusGeometry args={[cupola.centre, 0.02, 8, 48]} />
      </mesh>
      <mesh position={[0, -depth, 0]} rotation={[-Math.PI / 2, 0, Math.PI / 6]} material={m.glass}>
        <circleGeometry args={[cupola.radius, 6]} />
      </mesh>
    </group>
  );
}
