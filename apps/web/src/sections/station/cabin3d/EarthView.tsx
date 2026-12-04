import { useLoader } from '@react-three/fiber';
import { useEffect } from 'react';
import { SRGBColorSpace, TextureLoader } from 'three';
import { type CabinModel } from '../cabin';

const EARTH_IMAGE = '/images/station/night-1600.webp';

/**
 * The planet outside: the night-pass still on a large plane beyond the glass,
 * and, under a floor cupola, the same still far below, looking straight down.
 */
export function EarthView({
  onReady,
  cupola,
}: {
  onReady: () => void;
  cupola: CabinModel['cupola'];
}) {
  const texture = useLoader(TextureLoader, EARTH_IMAGE);

  useEffect(() => {
    onReady();
  }, [onReady]);

  // The still's horizon sits ~62% down the frame; this puts it near eye level.
  // R3F disposes these materials (not the cached texture) on unmount.
  return (
    <>
      <mesh position={[0, 3.6, -8]}>
        <planeGeometry args={[19, 14.25]} />
        <meshBasicMaterial map={texture} map-colorSpace={SRGBColorSpace} toneMapped={false} />
      </mesh>
      {cupola && (
        // Close under the glass, so the city lights fill the panes.
        <mesh position={[cupola.x - 0.6, -1, cupola.z - 1.7]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[5, 3.75]} />
          <meshBasicMaterial map={texture} map-colorSpace={SRGBColorSpace} toneMapped={false} />
        </mesh>
      )}
    </>
  );
}
