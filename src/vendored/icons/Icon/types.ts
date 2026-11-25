export type SVGComponentProps = React.SVGProps<SVGSVGElement> & {
  title?: string | null;
  className?: string;
  /** Fill color for the foreground detail in two-color solid icons. */
  foregroundColor?: string;
  /** Fill color for the background shape in two-color solid icons. */
  backgroundColor?: string;
};

export type SVGComponent = ((
  props: SVGComponentProps,
) => React.ReactElement) & {
  fill?: 'solid' | 'none';
};

export type IconSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'xxl' | 'xxxl';

export const ICON_SIZES: Record<IconSize, number> = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 18,
  xl: 24,
  xxl: 36,
  xxxl: 48,
};

export const ICON_STROKE_WIDTHS: Record<IconSize, number> = {
  xs: 2.5,
  sm: 2.5,
  md: 2,
  lg: 2,
  xl: 2,
  xxl: 1.5,
  xxxl: 1.5,
};
