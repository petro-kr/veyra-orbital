import { useThree } from '@react-three/fiber';
import { useEffect } from 'react';
import { type CabinModel } from '../cabin';

/** Moves the camera when the model (and so the door) changes. */
export function CameraEye({ eye }: { eye: CabinModel['eye'] }) {
  const camera = useThree((state) => state.camera);
  useEffect(() => {
    camera.position.set(eye.x, eye.y, eye.z);
  }, [camera, eye.x, eye.y, eye.z]);
  return null;
}
