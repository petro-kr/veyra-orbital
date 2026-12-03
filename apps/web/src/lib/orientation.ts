export interface View {
  yaw: number;
  pitch: number;
}

export interface OrientationOptions {
  initial: View;
  /** Pitch is clamped to ± this many radians. */
  pitchLimit: number;
  /** Yaw is clamped to ± this many radians; omit for unlimited turning. */
  yawLimit?: number;
}

/**
 * A target orientation: a tiny mutable store shared by input handlers (outside
 * WebGL) and a render loop (inside it), which eases towards it every frame.
 * A store with methods rather than a ref keeps all the mutation in one place,
 * which is also what the React Compiler lint rules want.
 */
export interface Orientation {
  read: () => Readonly<View>;
  /** Adds to the target from user input and marks the time. */
  rotate: (dYaw: number, dPitch: number) => void;
  /** Turns to a view along the shortest way round. */
  turnTo: (view: View) => void;
  reset: () => void;
  /** Idle rotation: only after `quietMs` without input. */
  drift: (dYaw: number, quietMs: number) => void;
}

const clamp = (value: number, limit: number) => Math.min(Math.max(value, -limit), limit);

export function createOrientation({
  initial,
  pitchLimit,
  yawLimit = Infinity,
}: OrientationOptions): Orientation {
  const view: View = { ...initial };
  let lastInput = 0;
  const touch = () => {
    lastInput = performance.now();
  };

  return {
    read: () => view,
    rotate(dYaw, dPitch) {
      view.yaw = clamp(view.yaw + dYaw, yawLimit);
      view.pitch = clamp(view.pitch + dPitch, pitchLimit);
      touch();
    },
    turnTo(target) {
      // With unlimited yaw, add whole turns so the shortest way round is taken.
      const turns = Number.isFinite(yawLimit)
        ? 0
        : Math.round((view.yaw - target.yaw) / (Math.PI * 2));
      view.yaw = clamp(target.yaw + turns * Math.PI * 2, yawLimit);
      view.pitch = clamp(target.pitch, pitchLimit);
      touch();
    },
    reset() {
      view.yaw = initial.yaw;
      view.pitch = initial.pitch;
      touch();
    },
    drift(dYaw, quietMs) {
      if (performance.now() - lastInput > quietMs) view.yaw = clamp(view.yaw + dYaw, yawLimit);
    },
  };
}
