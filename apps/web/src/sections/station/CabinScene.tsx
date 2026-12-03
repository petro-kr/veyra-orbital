import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber';
import { Suspense, useEffect, useMemo, useState } from 'react';
import {
  DoubleSide,
  MathUtils,
  MeshStandardMaterial,
  Path,
  Shape,
  SRGBColorSpace,
  TextureLoader,
} from 'three';
import { type Orientation } from '@/lib/orientation';
import { type Palette, readPalette } from '@/lib/threePalette';
import { type CabinModel, type CabinRoom, type Piece } from './cabin';

interface CabinSceneProps {
  model: CabinModel;
  orientation: Orientation;
  running: boolean;
  onReady: () => void;
}

const EARTH_IMAGE = '/images/station/night-1600.webp';

/**
 * Inside a cabin, built from the same measurements as its plan. Lit the way
 * the art direction asks: cool Earth-light through the window, warm bedside
 * lamps, nothing else.
 */
export function CabinScene({ model, orientation, running, onReady }: CabinSceneProps) {
  const palette = useMemo(() => readPalette(), []);
  const { eye } = model;

  return (
    <Canvas
      aria-hidden="true"
      dpr={[1, 1.75]}
      frameloop={running ? 'always' : 'never'}
      camera={{ fov: 74, position: [eye.x, eye.y, eye.z], near: 0.05, far: 40 }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
    >
      <color attach="background" args={[palette.void]} />
      <ambientLight color={palette.ion} intensity={0.35} />
      {/* Earth-light, flooding in through the window. */}
      <directionalLight color={palette.ion} intensity={1.1} position={[0.5, 2.5, -6]} />
      {model.lamps.map((lamp) => (
        <pointLight
          key={`${lamp.x}-${lamp.z}`}
          color={palette.solarSoft}
          intensity={model.lamps.length > 1 ? 1.3 : 2.4}
          distance={4.5}
          decay={1.6}
          position={[lamp.x, lamp.y, lamp.z]}
        />
      ))}
      <Eye eye={eye} />
      <Look orientation={orientation} />
      <Room model={model} palette={palette} />
      <Suspense fallback={null}>
        <EarthView onReady={onReady} cupola={model.cupola} />
      </Suspense>
    </Canvas>
  );
}

/** Moves the camera when the model (and so the door) changes. */
function Eye({ eye }: { eye: CabinModel['eye'] }) {
  const camera = useThree((state) => state.camera);
  useEffect(() => {
    camera.position.set(eye.x, eye.y, eye.z);
  }, [camera, eye.x, eye.y, eye.z]);
  return null;
}

/** Eases the camera towards the target orientation; yaw first, then pitch (no roll). */
function Look({ orientation }: { orientation: Orientation }) {
  const camera = useThree((state) => state.camera);

  useEffect(() => {
    camera.rotation.reorder('YXZ');
  }, [camera]);

  useFrame((_, delta) => {
    const { yaw, pitch } = orientation.read();
    const k = 1 - Math.exp(-delta * 5);
    camera.rotation.set(
      MathUtils.lerp(camera.rotation.x, pitch, k),
      MathUtils.lerp(camera.rotation.y, yaw, k),
      0,
    );
  });

  return null;
}

/**
 * The planet outside: the night-pass still on a large plane beyond the glass,
 * and, under a floor cupola, the same still far below, looking straight down.
 */
function EarthView({ onReady, cupola }: { onReady: () => void; cupola: CabinModel['cupola'] }) {
  const texture = useLoader(TextureLoader, EARTH_IMAGE);

  useEffect(() => {
    onReady();
  }, [onReady]);

  // The still's horizon sits ~62% down the frame; this puts it near eye level.
  // R3F disposes these materials (not the cached texture) on unmount.
  return (
    <>
      <mesh position={[0, 3.6, -8]}>
        <planeGeometry args={[19, 14.25]} />
        <meshBasicMaterial map={texture} map-colorSpace={SRGBColorSpace} toneMapped={false} />
      </mesh>
      {cupola && (
        // Close under the glass, so the city lights fill the panes.
        <mesh position={[cupola.x - 0.6, -1, cupola.z - 1.7]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[5, 3.75]} />
          <meshBasicMaterial map={texture} map-colorSpace={SRGBColorSpace} toneMapped={false} />
        </mesh>
      )}
    </>
  );
}

function createMaterials(palette: Palette) {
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

type Materials = ReturnType<typeof createMaterials>;

/** A wall standing on the floor between two points, with its centre and angle worked out. */
function Wall({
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

/** The plan's trapezoid as a shape in the floor plane (shape y = −z). */
function floorShape(room: CabinRoom, cupola?: CabinModel['cupola']) {
  const { window: w, corridor: c } = room;
  const shape = new Shape();
  shape.moveTo(-w.halfWidth, -w.z);
  shape.lineTo(w.halfWidth, -w.z);
  shape.lineTo(c.halfWidth, -c.z);
  shape.lineTo(-c.halfWidth, -c.z);
  shape.closePath();
  if (cupola) {
    const hole = new Path();
    hexagon(cupola.radius).forEach(([x, z], i) => {
      if (i === 0) hole.moveTo(cupola.x + x, -(cupola.z + z));
      else hole.lineTo(cupola.x + x, -(cupola.z + z));
    });
    hole.closePath();
    shape.holes.push(hole);
  }
  return shape;
}

const hexagon = (r: number) =>
  Array.from({ length: 6 }, (_, i) => {
    const a = ((30 + i * 60) * Math.PI) / 180;
    return [r * Math.cos(a), r * Math.sin(a)] as const;
  });

function Room({ model, palette }: { model: CabinModel; palette: Palette }) {
  const [m] = useState(() => createMaterials(palette));
  useEffect(
    () => () => {
      for (const material of Object.values(m)) material.dispose();
    },
    [m],
  );

  const { room, cupola, wetFloor } = model;
  const floor = useMemo(() => floorShape(room, cupola), [room, cupola]);
  const ceiling = useMemo(() => floorShape(room), [room]);
  const wet = useMemo(() => {
    if (!wetFloor) return null;
    const shape = new Shape();
    wetFloor.forEach(([x, z], i) => {
      if (i === 0) shape.moveTo(x, -z);
      else shape.lineTo(x, -z);
    });
    shape.closePath();
    return shape;
  }, [wetFloor]);

  const w = room.window;
  const c = room.corridor;
  const h = room.height;

  return (
    <group>
      {/* Floor and ceiling share the plan's trapezoid. */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={m.floor}>
        <shapeGeometry args={[floor]} />
      </mesh>
      {wet && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.003, 0]} material={m.stone}>
          <shapeGeometry args={[wet]} />
        </mesh>
      )}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, h, 0]} material={m.wall}>
        <shapeGeometry args={[ceiling]} />
      </mesh>

      {/* Side partitions and the corridor wall. */}
      <Wall from={[-c.halfWidth, c.z]} to={[-w.halfWidth, w.z]} top={h} material={m.wall} />
      <Wall from={[c.halfWidth, c.z]} to={[w.halfWidth, w.z]} top={h} material={m.wall} />
      <Wall from={[-c.halfWidth, c.z]} to={[c.halfWidth, c.z]} top={h} material={m.wall} />
      {/* Door frame on the corridor wall. */}
      <group position={[room.door.x, 0, c.z - 0.01]}>
        {[
          [-room.door.width / 2, 1.02, 0.04, 2.04],
          [room.door.width / 2, 1.02, 0.04, 2.04],
          [0, 2.04, room.door.width, 0.04],
        ].map(([x = 0, y = 0, sx = 0, sy = 0]) => (
          <mesh key={`${x}-${y}`} position={[x, y, 0]} material={m.frame}>
            <boxGeometry args={[sx, sy, 0.03]} />
          </mesh>
        ))}
      </group>

      {/* The outer wall: a sill, a head, and between them the window. */}
      <Wall from={[-w.halfWidth, w.z]} to={[w.halfWidth, w.z]} top={w.sill} material={m.wall} />
      <Wall
        from={[-w.halfWidth, w.z]}
        to={[w.halfWidth, w.z]}
        bottom={w.head}
        top={h}
        material={m.wall}
      />
      <mesh position={[0, (w.sill + w.head) / 2, w.z - 0.02]} material={m.glass}>
        <planeGeometry args={[w.halfWidth * 2, w.head - w.sill]} />
      </mesh>
      {w.mullions.map((x) => (
        <mesh key={x} position={[x, (w.sill + w.head) / 2, w.z]} material={m.frame}>
          <boxGeometry args={[0.05, w.head - w.sill, 0.06]} />
        </mesh>
      ))}
      {[w.sill, w.head].map((y) => (
        <mesh key={y} position={[0, y, w.z + 0.02]} material={m.frame}>
          <boxGeometry args={[w.halfWidth * 2, 0.05, 0.1]} />
        </mesh>
      ))}

      {model.lamps.map((lamp) => (
        <mesh key={`${lamp.x}-${lamp.z}`} position={[lamp.x, lamp.y, lamp.z]} material={m.lamp}>
          <sphereGeometry args={[0.05, 16, 12]} />
        </mesh>
      ))}

      {model.pieces.map((piece) => (
        <group
          key={`${piece.kind}-${piece.x.toFixed(2)}-${piece.z.toFixed(2)}`}
          position={[piece.x, 0, piece.z]}
          rotation={[0, piece.rot, 0]}
        >
          <PieceMesh piece={piece} m={m} />
        </group>
      ))}

      {cupola && <FloorCupola cupola={cupola} m={m} />}
    </group>
  );
}

/** The seven-pane cupola under the floor: a hexagonal well, mullions, glass. */
function FloorCupola({ cupola, m }: { cupola: NonNullable<CabinModel['cupola']>; m: Materials }) {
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

function PieceMesh({ piece, m }: { piece: Piece; m: Materials }) {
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
