import { useFrame, useThree } from '@react-three/fiber';
import { useEffect } from 'react';
import { MathUtils } from 'three';
import { type Orientation } from '@/lib/orientation';

/** Eases the camera towards the target orientation; yaw first, then pitch (no roll). */
export function CameraLook({ orientation }: { orientation: Orientation }) {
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
