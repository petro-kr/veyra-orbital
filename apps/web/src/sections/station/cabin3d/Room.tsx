import { useEffect, useMemo, useState } from 'react';
import { Shape } from 'three';
import { type Palette } from '@/lib/threePalette';
import { type CabinModel } from '../cabin';
import { FloorCupola } from './FloorCupola';
import { PieceMesh } from './PieceMesh';
import { Wall } from './Wall';
import { createMaterials } from './cabinMaterials';
import { floorShape } from './cabinGeometry';

/** Walls, floor, ceiling, window and furniture of one cabin, from its model. */
export function Room({ model, palette }: { model: CabinModel; palette: Palette }) {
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
