import { DEFAULT_VIEW } from './modules';

export interface View {
  yaw: number;
  pitch: number;
}

/**
 * The station's target orientation: a tiny mutable store shared by the input
 * handlers (outside WebGL) and the render loop (inside it). A store with
 * methods rather than a ref keeps all the mutation in one place.
 */
export interface Orientation {
  read: () => Readonly<View>;
  /** Adds yaw from user input and marks the time. */
  rotate: (dYaw: number, dPitch: number) => void;
  /** Turns to a view along the shortest way round. */
  turnTo: (view: View) => void;
  reset: () => void;
  /** Idle rotation: only after `quietMs` without input. */
  drift: (dYaw: number, quietMs: number) => void;
}

const PITCH_LIMIT = 1.1;
const clampPitch = (pitch: number) => Math.min(Math.max(pitch, -PITCH_LIMIT), PITCH_LIMIT);

export function createOrientation(): Orientation {
  const view: View = { ...DEFAULT_VIEW };
  let lastInput = 0;
  const touch = () => {
    lastInput = performance.now();
  };

  return {
    read: () => view,
    rotate(dYaw, dPitch) {
      view.yaw += dYaw;
      view.pitch = clampPitch(view.pitch + dPitch);
      touch();
    },
    turnTo(target) {
      const turns = Math.round((view.yaw - target.yaw) / (Math.PI * 2));
      view.yaw = target.yaw + turns * Math.PI * 2;
      view.pitch = clampPitch(target.pitch);
      touch();
    },
    reset() {
      view.yaw = DEFAULT_VIEW.yaw;
      view.pitch = DEFAULT_VIEW.pitch;
      touch();
    },
    drift(dYaw, quietMs) {
      if (performance.now() - lastInput > quietMs) view.yaw += dYaw;
    },
  };
}
