import { type RefObject, useCallback, useRef, useState } from 'react';
import { useEarthRenderer } from './useEarthRenderer';

interface HeroSceneProps {
  scrollProgress: RefObject<number>;
  reducedMotion: boolean;
}

/**
 * The WebGL Earth. Loaded lazily: the hero (and its CSS poster underneath)
 * is already on screen before this module arrives. The canvas fades in only
 * once its first frame is drawn, and stays hidden if WebGL fails.
 */
export function HeroScene({ scrollProgress, reducedMotion }: HeroSceneProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [state, setState] = useState<'loading' | 'ready' | 'failed'>('loading');

  const onReady = useCallback(() => {
    setState('ready');
  }, []);
  const onError = useCallback(() => {
    setState('failed');
  }, []);

  useEarthRenderer(canvasRef, { scrollProgress, reducedMotion, onReady, onError });

  if (state === 'failed') return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="absolute inset-0 size-full transition-opacity duration-(--duration-slow) ease-out-expo data-[ready=false]:opacity-0"
      data-ready={state === 'ready'}
    />
  );
}
