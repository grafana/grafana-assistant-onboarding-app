import { useEffect, useRef } from 'react';
import { css } from '@emotion/css';

/** A field's canvas fills its positioned parent. */
export const fieldCanvas = css({ position: 'absolute', inset: 0, display: 'block', width: '100%', height: '100%' });

/** Where the pointer is over a field, in px from its top-left corner. */
export interface FieldPointer {
  x: number;
  y: number;
}

/** What a field paints one frame from: its size in CSS px, the time in ms and the pointer, or null when it's away. */
export interface FieldFrame {
  width: number;
  height: number;
  now: number;
  pointer: FieldPointer | null;
}

/** Paints one frame onto a context scaled to CSS px, and says whether the field is still moving. */
export type FieldPainter = (ctx: CanvasRenderingContext2D, frame: FieldFrame) => boolean;

/**
 * The element whose pointer a field follows: the first ancestor that receives pointer events. A field usually sits
 * in a layer that ignores the pointer, behind content that doesn't, such as a card's row.
 */
const pointerHost = (canvas: HTMLCanvasElement) => {
  let element = canvas.parentElement;
  while (element && getComputedStyle(element).pointerEvents === 'none') {
    element = element.parentElement;
  }
  return element;
};

/**
 * Drives a canvas that fills its positioned parent. It's sized at the screen's pixel density and repainted on resize.
 * While the painter says it's moving, it's repainted every frame. The painter sees the pointer while it's over the
 * field's host. Motion pauses while the canvas is off screen, and under reduced motion the field paints once, never
 * follows the pointer and never animates. Memoise `createPainter`: the field starts again whenever it changes.
 */
export const useFieldCanvas = (createPainter: () => FieldPainter) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) {
      return;
    }
    const paint = createPainter();
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let width = 0;
    let height = 0;
    let frame = 0;
    let isVisible = true;
    let pointer: FieldPointer | null = null;

    /** Paints a frame and says whether to paint another. */
    const draw = (now: number) => paint(ctx, { width, height, now, pointer }) && isVisible && !reducedMotion.matches;
    const tick = (now: number) => {
      frame = draw(now) ? requestAnimationFrame(tick) : 0;
    };
    const animate = () => {
      if (frame === 0 && isVisible) {
        frame = requestAnimationFrame(tick);
      }
    };

    const resize = () => {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      const ratio = window.devicePixelRatio || 1;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      // While the field is moving its next frame repaints it.
      if (frame === 0 && draw(performance.now())) {
        animate();
      }
    };

    const onMove = (event: PointerEvent) => {
      if (reducedMotion.matches) {
        return;
      }
      const rect = canvas.getBoundingClientRect();
      pointer = { x: event.clientX - rect.left, y: event.clientY - rect.top };
      animate();
    };
    const onLeave = () => {
      pointer = null;
      animate();
    };

    const host = pointerHost(canvas);
    host?.addEventListener('pointermove', onMove);
    host?.addEventListener('pointerleave', onLeave);
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      isVisible = entry?.isIntersecting ?? true;
      animate();
    });
    visibilityObserver.observe(canvas);
    return () => {
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      host?.removeEventListener('pointermove', onMove);
      host?.removeEventListener('pointerleave', onLeave);
      cancelAnimationFrame(frame);
    };
  }, [createPainter]);

  return canvasRef;
};
