import { useCallback } from 'react';
import { createHoverMotion } from './hoverMotion';
import { type DotFieldRecipe, paintDotField } from './paintDotField';
import { type FieldPainter, fieldCanvas, useFieldCanvas } from './useFieldCanvas';

/** Props for DotField: its recipe, and the seed that makes this field its own, such as an artifact's ID. */
export interface DotFieldProps {
  recipe: DotFieldRecipe;
  seed: string;
}

/**
 * A dot field that fills its positioned parent. While the pointer is over the field's host, the dots around it
 * shimmer, each catching up at its own pace.
 */
export const DotField = ({ recipe, seed }: DotFieldProps) => {
  const createPainter = useCallback((): FieldPainter => {
    const motion = createHoverMotion(recipe, seed);
    return (ctx, { width, height, now, pointer }) => {
      motion.frame(recipe.hoverBoost > 0 ? pointer : null, now);
      paintDotField(ctx, recipe, seed, width, height, motion.hover);
      return motion.isMoving();
    };
  }, [recipe, seed]);
  const canvasRef = useFieldCanvas(createPainter);
  return <canvas ref={canvasRef} aria-hidden className={fieldCanvas} />;
};
