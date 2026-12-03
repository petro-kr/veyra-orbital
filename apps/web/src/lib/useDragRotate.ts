import {
  type KeyboardEvent,
  type PointerEvent,
  type RefObject,
  useEffect,
  useRef,
  useState,
} from 'react';
import { createOrientation, type OrientationOptions } from './orientation';

const KEY_STEP = 0.18;
const KEYS: Partial<Record<string, [number, number]>> = {
  ArrowLeft: [KEY_STEP, 0],
  ArrowRight: [-KEY_STEP, 0],
  ArrowUp: [0, KEY_STEP],
  ArrowDown: [0, -KEY_STEP],
};
/** Radians per pixel of horizontal trackpad scroll. */
const WHEEL_SPEED = 0.004;

/**
 * Rotation input that works without WebGL: pointer drag (mouse, touchpad
 * click-drag, touch), sideways two-finger trackpad swipes and the arrow keys
 * update an orientation store, which a 3D scene eases towards every frame.
 * Touch and vertical trackpad scrolling are left to the page, so the
 * element never traps scrolling (pair it with `touch-action: pan-y`).
 */
export function useDragRotate(element: RefObject<HTMLElement | null>, options: OrientationOptions) {
  const [orientation] = useState(() => createOrientation(options));
  const drag = useRef<{ id: number; x: number; y: number } | null>(null);

  // React's onWheel is passive and cannot preventDefault, so attach natively.
  useEffect(() => {
    const target = element.current;
    if (!target) return;
    const onWheel = (event: WheelEvent) => {
      if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
      event.preventDefault();
      orientation.rotate(-event.deltaX * WHEEL_SPEED, 0);
    };
    target.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      target.removeEventListener('wheel', onWheel);
    };
  }, [element, orientation]);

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
