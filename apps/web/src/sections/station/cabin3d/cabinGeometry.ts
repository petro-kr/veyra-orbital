import { Path, Shape } from 'three';
import { type CabinModel, type CabinRoom } from '../cabin';

/** The plan's trapezoid as a shape in the floor plane (shape y = −z). */
export function floorShape(room: CabinRoom, cupola?: CabinModel['cupola']) {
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

export const hexagon = (r: number) =>
  Array.from({ length: 6 }, (_, i) => {
    const a = ((30 + i * 60) * Math.PI) / 180;
    return [r * Math.cos(a), r * Math.sin(a)] as const;
  });
