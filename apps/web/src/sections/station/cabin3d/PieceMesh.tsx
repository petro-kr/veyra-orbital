import { type Piece } from '../cabin';
import { type Materials } from './cabinMaterials';

/** One piece of furniture, drawn from a few boxes and cylinders. */
export function PieceMesh({ piece, m }: { piece: Piece; m: Materials }) {
  switch (piece.kind) {
    case 'bed': {
      const { width, length } = piece;
      const pillows = width > 1.2 ? [-width / 4, width / 4] : [0];
      return (
        <>
          <mesh position={[0, 0.15, 0]} material={m.wood}>
            <boxGeometry args={[width, 0.3, length]} />
          </mesh>
          <mesh position={[0, 0.38, 0]} material={m.fabric}>
            <boxGeometry args={[width - 0.06, 0.16, length - 0.06]} />
          </mesh>
          {/* The blanket covers the foot end. */}
          <mesh position={[0, 0.47, -length * 0.19]} material={m.blanket}>
            <boxGeometry args={[width - 0.02, 0.04, length * 0.62]} />
          </mesh>
          {pillows.map((x) => (
            <mesh key={x} position={[x, 0.51, length / 2 - 0.24]} material={m.fabric}>
              <boxGeometry args={[Math.min(0.7, width * 0.7), 0.1, 0.4]} />
            </mesh>
          ))}
          {/* Headboard. */}
          <mesh position={[0, 0.55, length / 2 + 0.02]} material={m.wood}>
            <boxGeometry args={[width, 0.5, 0.04]} />
          </mesh>
        </>
      );
    }
    case 'wardrobe': {
      const { width, depth, height, doors } = piece;
      const doorWidth = width / doors;
      return (
        <group position={[0, height / 2, 0]}>
          <mesh material={m.cabinet}>
            <boxGeometry args={[width, height, depth]} />
          </mesh>
          {Array.from({ length: doors }, (_, i) => {
            const x = -width / 2 + doorWidth * (i + 0.5);
            return (
              <group key={x}>
                {i > 0 && (
                  <mesh position={[x - doorWidth / 2, 0, depth / 2 + 0.001]} material={m.wood}>
                    <boxGeometry args={[0.006, height - 0.1, 0.004]} />
                  </mesh>
                )}
                <mesh
                  position={[
                    x + (i % 2 === 0 ? doorWidth / 2 - 0.08 : -doorWidth / 2 + 0.08),
                    0,
                    depth / 2 + 0.012,
                  ]}
                  material={m.frame}
                >
                  <boxGeometry args={[0.02, 0.4, 0.02]} />
                </mesh>
              </group>
            );
          })}
        </group>
      );
    }
    case 'desk': {
      const { width, depth, height, panels } = piece;
      return (
        <>
          <mesh position={[0, height, 0]} material={m.wood}>
            <boxGeometry args={[width, 0.04, depth]} />
          </mesh>
          {panels.map((x) => (
            <mesh key={x} position={[x, height / 2, 0]} material={m.wood}>
              <boxGeometry args={[0.04, height, depth]} />
            </mesh>
          ))}
          {panels.length === 0 && (
            // Fold-away: hinged on the wall, held by two slim brackets.
            <>
              {[-width / 2 + 0.1, width / 2 - 0.1].map((x) => (
                <mesh
                  key={x}
                  position={[x, height - 0.15, -depth / 2 + 0.12]}
                  rotation={[0.8, 0, 0]}
                  material={m.frame}
                >
                  <boxGeometry args={[0.02, 0.36, 0.02]} />
                </mesh>
              ))}
            </>
          )}
        </>
      );
    }
    case 'stool':
      return (
        <>
          <mesh position={[0, 0.46, 0]} material={m.frame}>
            <cylinderGeometry args={[0.2, 0.2, 0.05, 32]} />
          </mesh>
          <mesh position={[0, 0.23, 0]} material={m.frame}>
            <cylinderGeometry args={[0.03, 0.12, 0.46, 16]} />
          </mesh>
        </>
      );
    case 'table':
      return (
        <>
          <mesh position={[0, 0.74, 0]} material={m.wood}>
            <cylinderGeometry args={[piece.radius, piece.radius, 0.04, 48]} />
          </mesh>
          <mesh position={[0, 0.37, 0]} material={m.frame}>
            <cylinderGeometry args={[0.04, 0.04, 0.72, 16]} />
          </mesh>
          <mesh position={[0, 0.01, 0]} material={m.frame}>
            <cylinderGeometry args={[0.22, 0.24, 0.02, 32]} />
          </mesh>
        </>
      );
    case 'chair':
      return (
        <>
          <mesh position={[0, 0.45, 0]} material={m.fabric}>
            <boxGeometry args={[0.46, 0.08, 0.46]} />
          </mesh>
          <mesh position={[-0.21, 0.72, 0]} material={m.fabric}>
            <boxGeometry args={[0.06, 0.48, 0.44]} />
          </mesh>
          <mesh position={[0, 0.2, 0]} material={m.frame}>
            <cylinderGeometry args={[0.03, 0.16, 0.4, 16]} />
          </mesh>
        </>
      );
    case 'shower': {
      const { size } = piece;
      return (
        <>
          <mesh position={[0, 0.02, 0]} material={m.ceramic}>
            <boxGeometry args={[size, 0.04, size]} />
          </mesh>
          {/* Glass screen on the room side, open at the front. */}
          <mesh position={[size / 2, 1.05, size / 2 - (size / 2 + 0.15) / 2]} material={m.glass}>
            <boxGeometry args={[0.01, 2.0, size / 2 + 0.15]} />
          </mesh>
          <mesh position={[size / 2, 2.06, size / 2 - (size / 2 + 0.15) / 2]} material={m.frame}>
            <boxGeometry args={[0.02, 0.02, size / 2 + 0.15]} />
          </mesh>
          {/* Rain head. */}
          <mesh position={[0, 2.15, 0]} material={m.frame}>
            <cylinderGeometry args={[0.15, 0.15, 0.02, 32]} />
          </mesh>
        </>
      );
    }
    case 'toilet':
      return (
        <>
          <mesh position={[-0.08, 0.55, 0]} material={m.cabinet}>
            <boxGeometry args={[0.16, 1.1, 0.42]} />
          </mesh>
          <mesh position={[0.2, 0.38, 0]} scale={[1.3, 1, 1]} material={m.ceramic}>
            <cylinderGeometry args={[0.2, 0.16, 0.36, 32]} />
          </mesh>
        </>
      );
    case 'basin': {
      const { width, depth } = piece;
      return (
        <>
          <mesh position={[0, 0.65, 0]} material={m.wood}>
            <boxGeometry args={[width, 0.4, depth]} />
          </mesh>
          <mesh position={[0, 0.9, -0.02]} scale={[1.3, 1, 1]} material={m.ceramic}>
            <cylinderGeometry args={[0.16, 0.12, 0.12, 32]} />
          </mesh>
          <mesh
            position={[0, 1.45, depth / 2 - 0.005]}
            rotation={[0, Math.PI, 0]}
            material={m.mirror}
          >
            <planeGeometry args={[width - 0.04, 0.7]} />
          </mesh>
        </>
      );
    }
  }
}
