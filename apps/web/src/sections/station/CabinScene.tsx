import { Canvas } from '@react-three/fiber';
import { Suspense, useMemo } from 'react';
import { type Orientation } from '@/lib/orientation';
import { readPalette } from '@/lib/threePalette';
import { type CabinModel } from './cabin';
import { CameraEye } from './cabin3d/CameraEye';
import { CameraLook } from './cabin3d/CameraLook';
import { EarthView } from './cabin3d/EarthView';
import { Room } from './cabin3d/Room';

interface CabinSceneProps {
  model: CabinModel;
  orientation: Orientation;
  running: boolean;
  onReady: () => void;
}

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
      <CameraEye eye={eye} />
      <CameraLook orientation={orientation} />
      <Room model={model} palette={palette} />
      <Suspense fallback={null}>
        <EarthView onReady={onReady} cupola={model.cupola} />
      </Suspense>
    </Canvas>
  );
}
