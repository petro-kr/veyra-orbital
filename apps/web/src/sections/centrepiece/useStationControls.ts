import { type KeyboardEvent, type PointerEvent, useRef, useState } from 'react';
import { createOrientation } from './orientation';

const KEY_STEP = 0.18;
const KEYS: Partial<Record<string, [number, number]>> = {
  ArrowLeft: [-KEY_STEP, 0],
  ArrowRight: [KEY_STEP, 0],
  ArrowUp: [0, -KEY_STEP],
  ArrowDown: [0, KEY_STEP],
};

/**
 * Rotation input for the station, independent of WebGL: pointer drag and arrow
 * keys update a shared orientation store, which the 3D scene eases towards
 * every frame. Living outside the canvas, it also drives the module buttons.
 */
export function useStationControls() {
  const [orientation] = useState(createOrientation);
  const drag = useRef<{ id: number; x: number; y: number } | null>(null);

  const handlers = {
    onPointerDown(event: PointerEvent<HTMLElement>) {
      if (event.button !== 0) return;
      drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
      event.currentTarget.setPointerCapture(event.pointerId);
    },
    onPointerMove(event: PointerEvent<HTMLElement>) {
      const current = drag.current;
      if (current?.id !== event.pointerId) return;
      const { width } = event.currentTarget.getBoundingClientRect();
      const speed = (Math.PI * 1.6) / Math.max(width, 1);
      // Touch keeps vertical drags for page scrolling (touch-action: pan-y).
      const dy = event.pointerType === 'touch' ? 0 : event.clientY - current.y;
      orientation.rotate((event.clientX - current.x) * speed, dy * speed);
      current.x = event.clientX;
      current.y = event.clientY;
    },
    onPointerUp(event: PointerEvent<HTMLElement>) {
      if (drag.current?.id === event.pointerId) drag.current = null;
    },
    onPointerCancel(event: PointerEvent<HTMLElement>) {
      if (drag.current?.id === event.pointerId) drag.current = null;
    },
    onKeyDown(event: KeyboardEvent<HTMLElement>) {
      const step = KEYS[event.key];
      if (step) orientation.rotate(step[0], step[1]);
      else if (event.key === 'Home') orientation.reset();
      else return;
      event.preventDefault();
    },
  };

  return { orientation, handlers };
}
