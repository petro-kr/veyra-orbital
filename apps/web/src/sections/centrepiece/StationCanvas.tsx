import { Canvas, useThree } from '@react-three/fiber';
import { useEffect } from 'react';
import { useMemo } from 'react';
import { type ModuleId } from './modules';
import { readPalette } from '@/lib/threePalette';
import { StationModel } from './StationModel';
import { type Orientation } from '@/lib/orientation';

interface StationCanvasProps {
  orientation: Orientation;
  active: ModuleId | null;
  /** False while the section is off-screen: the render loop stops. */
  running: boolean;
  reducedMotion: boolean;
  onReady: () => void;
}

/**
 * The lazy WebGL half of the centrepiece. One warm key light low from the side
 * (the Sun on the limb), cool Earth-light from below, nothing else.
 */
export function StationCanvas({
  orientation,
  active,
  running,
  reducedMotion,
  onReady,
}: StationCanvasProps) {
  const palette = useMemo(() => readPalette(), []);

  return (
    <Canvas
      aria-hidden="true"
      dpr={[1, 1.75]}
      frameloop={running ? 'always' : 'never'}
      camera={{ fov: 30, position: [0, 0, 9.5], near: 0.1, far: 50 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      onCreated={() => {
        onReady();
      }}
    >
      <ambientLight color={palette.ion} intensity={0.18} />
      <FitCamera />
      {/* Key: sunlight, warm but close to white so the hull reads as painted white, not brass. */}
      <directionalLight color={palette.bone} intensity={2.8} position={[-6, 1.5, 3]} />
      {/* A low, warmer rim from behind, the Sun grazing the atmosphere. */}
      <directionalLight color={palette.solar} intensity={1.2} position={[4, 0.5, -5]} />
      <directionalLight color={palette.ion} intensity={0.45} position={[2, -6, 1]} />
      <StationModel
        palette={palette}
        orientation={orientation}
        active={active}
        reducedMotion={reducedMotion}
      />
    </Canvas>
  );
}

/** Pulls the camera back on tall viewports so the solar wings never leave the frame. */
function FitCamera() {
  const camera = useThree((state) => state.camera);
  const aspect = useThree((state) => state.size.width / Math.max(state.size.height, 1));

  useEffect(() => {
    camera.position.setZ(aspect < 1.2 ? 11 : 10.5);
  }, [camera, aspect]);

  return null;
}
