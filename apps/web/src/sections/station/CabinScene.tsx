import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber';
import { Suspense, useEffect, useMemo, useState } from 'react';
import {
  DoubleSide,
  MathUtils,
  MeshStandardMaterial,
  Shape,
  SRGBColorSpace,
  TextureLoader,
} from 'three';
import { type Orientation } from '@/lib/orientation';
import { type Palette, readPalette } from '@/lib/threePalette';
import { EYE, FURNITURE, ROOM } from './cabin';

interface CabinSceneProps {
  orientation: Orientation;
  running: boolean;
  onReady: () => void;
}

const EARTH_IMAGE = '/images/station/night-1600.webp';

/**
 * Inside an Aurora cabin, built from the same measurements as the plan.
 * Lit the way the art direction asks: cool Earth-light through the window,
 * one warm bedside lamp, nothing else.
 */
export function CabinScene({ orientation, running, onReady }: CabinSceneProps) {
  const palette = useMemo(() => readPalette(), []);

  return (
    <Canvas
      aria-hidden="true"
      dpr={[1, 1.75]}
      frameloop={running ? 'always' : 'never'}
      camera={{ fov: 74, position: [EYE.x, EYE.y, EYE.z], near: 0.05, far: 40 }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
    >
      <color attach="background" args={[palette.void]} />
      <ambientLight color={palette.ion} intensity={0.35} />
      {/* Earth-light, flooding in through the window. */}
      <directionalLight color={palette.ion} intensity={1.1} position={[0.5, 2.5, -6]} />
      {/* The one warm lamp, by the head of the bed. */}
      <pointLight
        color={palette.solarSoft}
        intensity={2.4}
        distance={4.5}
        decay={1.6}
        position={[-1.7, 1.05, -0.95]}
      />
      <Look orientation={orientation} />
      <Room palette={palette} />
      <Suspense fallback={null}>
        <EarthView onReady={onReady} />
      </Suspense>
    </Canvas>
  );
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

/** The planet outside: the night-pass still on a large plane beyond the glass. */
function EarthView({ onReady }: { onReady: () => void }) {
  const texture = useLoader(TextureLoader, EARTH_IMAGE);

  useEffect(() => {
    onReady();
  }, [onReady]);

  // The still's horizon sits ~62% down the frame; this puts it near eye level.
  // R3F disposes this material (not the cached texture) on unmount.
  return (
    <mesh position={[0, 3.6, -8]}>
      <planeGeometry args={[19, 14.25]} />
      <meshBasicMaterial map={texture} map-colorSpace={SRGBColorSpace} toneMapped={false} />
    </mesh>
  );
}

function createMaterials(palette: Palette) {
  return {
    wall: new MeshStandardMaterial({ color: palette.mist, roughness: 0.92, side: DoubleSide }),
    floor: new MeshStandardMaterial({ color: palette.hull, roughness: 0.8, side: DoubleSide }),
    frame: new MeshStandardMaterial({ color: palette.bone, roughness: 0.5, metalness: 0.2 }),
    fabric: new MeshStandardMaterial({ color: palette.bone, roughness: 1 }),
    blanket: new MeshStandardMaterial({ color: palette.deep, roughness: 1 }),
    wood: new MeshStandardMaterial({ color: palette.hull, roughness: 0.6, metalness: 0.1 }),
    glass: new MeshStandardMaterial({
      color: palette.ion,
      transparent: true,
      opacity: 0.06,
      roughness: 0.05,
      metalness: 0.9,
    }),
    cabinet: new MeshStandardMaterial({ color: palette.mist, roughness: 0.7, metalness: 0.1 }),
    lamp: new MeshStandardMaterial({
      color: palette.solarSoft,
      emissive: palette.solarSoft,
      emissiveIntensity: 3,
    }),
  };
}

/** A wall standing on the floor between two points, with its centre and angle worked out. */
function Wall({
  from,
  to,
  bottom = 0,
  top = ROOM.height,
  material,
}: {
  from: [number, number];
  to: [number, number];
  bottom?: number;
  top?: number;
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

function Room({ palette }: { palette: Palette }) {
  const [m] = useState(() => createMaterials(palette));
  useEffect(
    () => () => {
      for (const material of Object.values(m)) material.dispose();
    },
    [m],
  );

  const floorShape = useMemo(() => {
    const { window: w, corridor: c } = ROOM;
    const shape = new Shape();
    shape.moveTo(-w.halfWidth, -w.z);
    shape.lineTo(w.halfWidth, -w.z);
    shape.lineTo(c.halfWidth, -c.z);
    shape.lineTo(-c.halfWidth, -c.z);
    shape.closePath();
    return shape;
  }, []);

  const w = ROOM.window;
  const c = ROOM.corridor;
  const { bed, desk, chair, store } = FURNITURE;
  const mullions = [-1.31, 0, 1.31];

  return (
    <group>
      {/* Floor and ceiling share the plan's trapezoid. */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={m.floor}>
        <shapeGeometry args={[floorShape]} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, ROOM.height, 0]} material={m.wall}>
        <shapeGeometry args={[floorShape]} />
      </mesh>

      {/* Side partitions and the corridor wall. */}
      <Wall from={[-c.halfWidth, c.z]} to={[-w.halfWidth, w.z]} material={m.wall} />
      <Wall from={[c.halfWidth, c.z]} to={[w.halfWidth, w.z]} material={m.wall} />
      <Wall from={[-c.halfWidth, c.z]} to={[c.halfWidth, c.z]} material={m.wall} />
      {/* Door frame on the corridor wall. */}
      <group position={[0.2, 0, c.z - 0.01]}>
        {[
          [-0.45, 1.02, 0.04, 2.04],
          [0.45, 1.02, 0.04, 2.04],
          [0, 2.04, 0.94, 0.04],
        ].map(([x = 0, y = 0, sx = 0, sy = 0]) => (
          <mesh key={`${x}-${y}`} position={[x, y, 0]} material={m.frame}>
            <boxGeometry args={[sx, sy, 0.03]} />
          </mesh>
        ))}
      </group>

      {/* The outer wall: a sill, a head, and between them the window. */}
      <Wall from={[-w.halfWidth, w.z]} to={[w.halfWidth, w.z]} top={w.sill} material={m.wall} />
      <Wall from={[-w.halfWidth, w.z]} to={[w.halfWidth, w.z]} bottom={w.head} material={m.wall} />
      <mesh position={[0, (w.sill + w.head) / 2, w.z - 0.02]} material={m.glass}>
        <planeGeometry args={[w.halfWidth * 2, w.head - w.sill]} />
      </mesh>
      {mullions.map((x) => (
        <mesh key={x} position={[x, (w.sill + w.head) / 2, w.z]} material={m.frame}>
          <boxGeometry args={[0.05, w.head - w.sill, 0.06]} />
        </mesh>
      ))}
      {[w.sill, w.head].map((y) => (
        <mesh key={y} position={[0, y, w.z + 0.02]} material={m.frame}>
          <boxGeometry args={[w.halfWidth * 2, 0.05, 0.1]} />
        </mesh>
      ))}

      {/* Bed, facing the window. */}
      <group position={[bed.x, 0, bed.z]}>
        <mesh position={[0, 0.15, 0]} material={m.wood}>
          <boxGeometry args={[bed.width, 0.3, bed.depth]} />
        </mesh>
        <mesh position={[0, 0.38, 0]} material={m.fabric}>
          <boxGeometry args={[bed.width - 0.06, 0.16, bed.depth - 0.06]} />
        </mesh>
        <mesh position={[0.3, 0.47, 0]} material={m.blanket}>
          <boxGeometry args={[bed.width * 0.62, 0.04, bed.depth - 0.02]} />
        </mesh>
        <mesh position={[FURNITURE.pillowX, 0.51, 0]} material={m.fabric}>
          <boxGeometry args={[0.5, 0.1, bed.depth * 0.7]} />
        </mesh>
      </group>
      {/* Bedside lamp. */}
      <mesh position={[-1.7, 1.05, -0.95]} material={m.lamp}>
        <sphereGeometry args={[0.05, 16, 12]} />
      </mesh>

      {/* Desk and stool. */}
      <group position={[desk.x, 0, desk.z]}>
        <mesh position={[0, desk.height, 0]} material={m.wood}>
          <boxGeometry args={[desk.width, 0.04, desk.depth]} />
        </mesh>
        <mesh position={[-desk.width / 2 + 0.03, desk.height / 2, 0]} material={m.wood}>
          <boxGeometry args={[0.04, desk.height, desk.depth]} />
        </mesh>
      </group>
      <group position={[chair.x, 0, chair.z]}>
        <mesh position={[0, 0.46, 0]} material={m.frame}>
          <cylinderGeometry args={[0.2, 0.2, 0.05, 32]} />
        </mesh>
        <mesh position={[0, 0.23, 0]} material={m.frame}>
          <cylinderGeometry args={[0.03, 0.12, 0.46, 16]} />
        </mesh>
      </group>

      {/* Storage, floor to near-ceiling, with door seams. */}
      <group position={[store.x, store.height / 2, store.z]}>
        <mesh material={m.cabinet}>
          <boxGeometry args={[store.width, store.height, store.depth]} />
        </mesh>
        <mesh position={[-store.width / 2 - 0.001, 0, 0]} material={m.wood}>
          <boxGeometry args={[0.002, store.height - 0.1, 0.01]} />
        </mesh>
        <mesh position={[-store.width / 2 - 0.01, 0, -0.1]} material={m.frame}>
          <boxGeometry args={[0.02, 0.4, 0.02]} />
        </mesh>
      </group>
    </group>
  );
}
