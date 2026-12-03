import { type RefObject, useEffect } from 'react';
import { createFullscreenProgram } from '@/lib/webgl';
import { EARTH_FRAGMENT_SHADER, EARTH_VERTEX_SHADER } from './earthShader';

interface EarthRendererOptions {
  /** 0 → 1 as the hero scrolls out; read every frame, never triggers a re-render. */
  scrollProgress: RefObject<number>;
  reducedMotion: boolean;
  onReady: () => void;
  onError: () => void;
}

/** Time for the sunrise intro, seconds. */
const DAWN_DURATION = 4.2;
/** Cap on rendered pixels: the scene is soft, so CSS upscaling is invisible. */
const MAX_PIXELS = 2_000_000;
const MAX_DPR = 1.5;
/** Frames averaged before deciding the GPU is struggling, and the frame time that means it is. */
const SAMPLE_FRAMES = 45;
const SLOW_FRAME_MS = 24;
/** Lowest render scale; below this the soft scene starts to look blurry. */
const MIN_SCALE = 0.5;

const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

/** Horizon height in shader units: lower on tall screens, where the text needs more room. */
function horizonFor(width: number, height: number): number {
  const aspect = width / height;
  if (aspect < 0.8) return -0.5;
  if (aspect < 1.3) return -0.48;
  return -0.46;
}

/**
 * Software rasterisers (GPU blocklisted, virtual machines, headless audits) draw this shader
 * on the CPU and block the main thread for hundreds of milliseconds a frame.
 */
function isSoftwareRenderer(gl: WebGLRenderingContext): boolean {
  const info = gl.getExtension('WEBGL_debug_renderer_info');
  const renderer: unknown = gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER);
  return typeof renderer === 'string' && /swiftshader|llvmpipe|softpipe|software/i.test(renderer);
}

/**
 * Drives the procedural Earth on a canvas: sizing, the render loop,
 * pausing when hidden or off-screen, and full cleanup on unmount.
 */
export function useEarthRenderer(
  canvasRef: RefObject<HTMLCanvasElement | null>,
  { scrollProgress, reducedMotion, onReady, onError }: EarthRendererOptions,
): void {
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext('webgl', {
      antialias: false,
      alpha: false,
      depth: false,
      stencil: false,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: false,
    });
    if (!gl) {
      onError();
      return;
    }

    let program: ReturnType<typeof createFullscreenProgram>;
    try {
      program = createFullscreenProgram(gl, EARTH_VERTEX_SHADER, EARTH_FRAGMENT_SHADER);
    } catch (error) {
      console.error(error);
      onError();
      return;
    }

    // A still frame, like reduced motion, when there is no real GPU to animate it.
    const still = reducedMotion || isSoftwareRenderer(gl);

    const uResolution = program.uniform('u_resolution');
    const uTime = program.uniform('u_time');
    const uDawn = program.uniform('u_dawn');
    const uScroll = program.uniform('u_scroll');
    const uHorizon = program.uniform('u_horizon');

    let frame = 0;
    let visible = true;
    let ready = false;
    let start = performance.now();
    // Render scale, lowered step by step while frames stay slow on weaker GPUs.
    let scale = 1;
    let sampled = 0;
    let sampleStart = 0;
    // A fixed moment of the drift, so the reduced-motion still frame is always the same.
    const STILL_TIME = 40;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      let dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR) * scale;
      const pixels = rect.width * rect.height * dpr * dpr;
      if (pixels > MAX_PIXELS) dpr *= Math.sqrt(MAX_PIXELS / pixels);
      const width = Math.max(1, Math.round(rect.width * dpr));
      const height = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      gl.viewport(0, 0, width, height);
      gl.uniform2f(uResolution, width, height);
      gl.uniform1f(uHorizon, horizonFor(rect.width, rect.height));
    };

    const render = (now: number) => {
      const elapsed = (now - start) / 1000;
      const dawn = still ? 1 : easeOutCubic(Math.min(elapsed / DAWN_DURATION, 1));
      gl.uniform1f(uTime, still ? STILL_TIME : STILL_TIME + elapsed);
      gl.uniform1f(uDawn, dawn);
      gl.uniform1f(uScroll, still ? 0 : scrollProgress.current);
      program.draw();
      if (!ready) {
        ready = true;
        onReady();
      }
    };

    const adapt = (now: number) => {
      if (scale <= MIN_SCALE) return;
      if (sampled === 0) sampleStart = now;
      sampled += 1;
      if (sampled <= SAMPLE_FRAMES) return;
      const average = (now - sampleStart) / SAMPLE_FRAMES;
      sampled = 0;
      if (average > SLOW_FRAME_MS) {
        scale = Math.max(MIN_SCALE, scale * 0.75);
        resize();
      }
    };

    const loop = (now: number) => {
      render(now);
      adapt(now);
      frame = requestAnimationFrame(loop);
    };

    const play = () => {
      if (still || frame || !visible || document.hidden) return;
      frame = requestAnimationFrame(loop);
    };
    const pause = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      // A paused tab or an off-screen canvas says nothing about the GPU: start sampling afresh.
      sampled = 0;
    };

    resize();
    if (still) {
      render(performance.now());
    } else {
      start = performance.now();
      play();
    }

    const resizeObserver = new ResizeObserver(() => {
      resize();
      // Redraw at once so a resize never shows a stretched frame.
      render(performance.now());
    });
    resizeObserver.observe(canvas);

    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry?.isIntersecting ?? true;
      if (visible) play();
      else pause();
    });
    intersection.observe(canvas);

    const onVisibility = () => {
      if (document.hidden) pause();
      else play();
    };
    document.addEventListener('visibilitychange', onVisibility);

    const onContextLost = (event: Event) => {
      event.preventDefault();
      pause();
      onError();
    };
    canvas.addEventListener('webglcontextlost', onContextLost);

    return () => {
      pause();
      resizeObserver.disconnect();
      intersection.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      program.dispose();
    };
  }, [canvasRef, scrollProgress, reducedMotion, onReady, onError]);
}
